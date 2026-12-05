import { ENV, ApiTransportMode } from '../../config/env';
import {
  ApiError,
  ApiRequestLog,
  ApiRequestOptions,
  ApiResponse,
  HttpMethod,
  isRetryableHttpStatus,
  mapHttpStatusToErrorCode,
} from '../../types/api/common';
import { RefreshTokenResponseDTO } from '../../types/api/dto';
import { parseAuthTokenDTO, safeJsonParse } from '../../types/api/parsers';
import { TokenStorage } from '../auth/tokenStorage';
import { isSecureUrl } from '../../utils/urlSafety';
import { API_ENDPOINTS } from './endpoints';
import { executeMockApiRequest } from './mockApiAdapter';

/**
 * REST API Client Terpusat — IHSANKU Tahap 3
 * Fitur:
 * - Base URL dari environment variable (config/env.ts)
 * - Mendukung GET, POST, PUT, PATCH, DELETE
 * - Automatic Authorization Bearer Token injection dari expo-secure-store
 * - Penanganan HTTP 401 dengan single-flight token refresh
 * - Timeout terukur menggunakan AbortController
 * - Retry selektif dengan Exponential Backoff + Jitter (aman untuk idempotency)
 * - Logging aman tanpa membocorkan Authorization token atau password
 */

type UnauthorizedCallback = () => void;
type LogListener = (logs: ApiRequestLog[]) => void;

const MAX_LOG_HISTORY = 30;
let requestLogs: ApiRequestLog[] = [];
const logListeners = new Set<LogListener>();
let onUnauthorizedHandler: UnauthorizedCallback | null = null;
let runtimeTransportMode: ApiTransportMode = ENV.API_MODE;
let activeRefreshPromise: Promise<string | null> | null = null;

export const setApiTransportMode = (mode: ApiTransportMode): void => {
  runtimeTransportMode = mode;
};

export const getApiTransportMode = (): ApiTransportMode => runtimeTransportMode;

export const registerUnauthorizedHandler = (cb: UnauthorizedCallback): void => {
  onUnauthorizedHandler = cb;
};

export const getApiRequestLogs = (): ApiRequestLog[] => [...requestLogs];

export const clearApiRequestLogs = (): void => {
  requestLogs = [];
  logListeners.forEach((fn) => fn([]));
};

export const subscribeApiRequestLogs = (listener: LogListener): (() => void) => {
  logListeners.add(listener);
  listener([...requestLogs]);
  return () => {
    logListeners.delete(listener);
  };
};

export const sanitizeHeadersForLog = (headers: Record<string, string>): Record<string, string> => {
  const sanitized: Record<string, string> = {};
  Object.entries(headers).forEach(([k, v]) => {
    const lower = k.toLowerCase();
    if (
      lower === 'authorization' ||
      lower === 'cookie' ||
      lower.includes('token') ||
      lower.includes('secret') ||
      lower.includes('api-key') ||
      lower.includes('apikey')
    ) {
      sanitized[k] = '[REDACTED]';
    } else {
      sanitized[k] = v;
    }
  });
  return sanitized;
};

const recordLog = (entry: ApiRequestLog): void => {
  requestLogs = [entry, ...requestLogs].slice(0, MAX_LOG_HISTORY);
  logListeners.forEach((fn) => fn([...requestLogs]));
};

const waitWithBackoff = (attempt: number): Promise<void> => {
  const jitter = Math.floor(Math.random() * 150);
  const delayMs = ENV.API_RETRY_BASE_DELAY_MS * Math.pow(2, attempt) + jitter;
  return new Promise((resolve) => setTimeout(resolve, delayMs));
};

const canSafelyRetry = (method: HttpMethod, options: ApiRequestOptions): boolean => {
  if (options.retryable === false) return false;
  if (method === 'GET' || method === 'PUT' || method === 'DELETE') return true;
  // Untuk POST/PATCH hanya retry otomatis jika eksplisit diminta atau memiliki idempotencyKey
  return Boolean(options.retryable || options.idempotencyKey);
};

const executeRemoteFetch = async <T>(params: {
  method: HttpMethod;
  endpoint: string;
  body?: unknown;
  headers: Record<string, string>;
  timeoutMs: number;
}): Promise<ApiResponse<T>> => {
  const startedAt = Date.now();
  const url = `${ENV.API_BASE_URL}${params.endpoint.startsWith('/') ? '' : '/'}${params.endpoint}`;

  if (!isSecureUrl(url)) {
    throw new ApiError({
      message:
        'Transport tidak aman: mode remote mewajibkan HTTPS (atau HTTP localhost untuk pengembangan). Permintaan dibatalkan sebelum data sensitif dikirim.',
      statusCode: 0,
      code: 'INSECURE_TRANSPORT',
      retryable: false,
    });
  }

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const res = await fetch(url, {
      method: params.method,
      headers: params.headers,
      body: params.body !== undefined ? JSON.stringify(params.body) : undefined,
      signal: controller.signal,
    });

    const rawText = await res.text();
    const parsedBody = rawText ? safeJsonParse<Record<string, unknown>>(rawText) : {};

    if (!res.ok) {
      const serverMsg =
        typeof parsedBody.message === 'string'
          ? parsedBody.message
          : `Permintaan API gagal dengan status HTTP ${res.status}.`;
      throw new ApiError({
        message: serverMsg,
        statusCode: res.status,
        code: mapHttpStatusToErrorCode(res.status),
        retryable: isRetryableHttpStatus(res.status),
        details: parsedBody,
      });
    }

    const dataPayload = ('data' in parsedBody ? parsedBody.data : parsedBody) as T;
    return {
      success: true,
      statusCode: res.status,
      message: typeof parsedBody.message === 'string' ? parsedBody.message : 'OK',
      data: dataPayload,
      meta: {
        requestId: res.headers.get('x-request-id') || `REM-${Date.now()}`,
        timestamp: new Date().toISOString(),
        source: 'remote',
        latencyMs: Math.max(1, Date.now() - startedAt),
      },
    };
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError({
        message: `Permintaan melebihi batas waktu ${params.timeoutMs} ms (Timeout).`,
        statusCode: 408,
        code: 'TIMEOUT',
        retryable: true,
      });
    }
    throw new ApiError({
      message: 'Gagal terhubung ke server. Periksa koneksi internet perangkat Anda.',
      statusCode: 0,
      code: 'NETWORK_ERROR',
      retryable: true,
    });
  } finally {
    clearTimeout(timeoutHandle);
  }
};

const refreshAccessTokenSingleFlight = async (): Promise<string | null> => {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    try {
      const refreshToken = await TokenStorage.getRefreshToken();
      if (!refreshToken) return null;

      const response = await requestInternal<RefreshTokenResponseDTO>(
        API_ENDPOINTS.AUTH.REFRESH,
        {
          method: 'POST',
          body: { refresh_token: refreshToken },
          requiresAuth: false,
          retryable: false,
          skipAuthRefresh: true,
        }
      );

      const validatedTokens = parseAuthTokenDTO(response.data.tokens);
      await TokenStorage.updateTokens(validatedTokens);
      return validatedTokens.access_token;
    } catch {
      await TokenStorage.clearSession();
      if (onUnauthorizedHandler) {
        onUnauthorizedHandler();
      }
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
};

async function requestInternal<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const method: HttpMethod = options.method || 'GET';
  const requiresAuth = options.requiresAuth !== false;
  const timeoutMs = options.timeoutMs || ENV.API_TIMEOUT_MS;
  const maxRetries = canSafelyRetry(method, options)
    ? options.maxRetries ?? ENV.API_MAX_RETRIES
    : 0;

  let attempt = 0;
  let refreshedOnce = false;

  while (true) {
    const startedAt = Date.now();
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Client-Platform': 'ihsanku-mobile-expo-sdk58',
      ...(options.headers || {}),
    };

    if (options.idempotencyKey) {
      headers['X-Idempotency-Key'] = options.idempotencyKey;
    }

    if (requiresAuth) {
      const token = await TokenStorage.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    try {
      const response =
        runtimeTransportMode === 'remote'
          ? await executeRemoteFetch<T>({
              method,
              endpoint,
              body: options.body,
              headers,
              timeoutMs,
            })
          : await executeMockApiRequest<T>({
              method,
              endpoint,
              body: options.body,
              headers,
              requiresAuth,
            });

      recordLog({
        id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toLocaleTimeString('id-ID'),
        method,
        endpoint,
        statusCode: response.statusCode,
        durationMs: Math.max(1, Date.now() - startedAt),
        source: response.meta.source,
        success: true,
        retryAttempt: attempt,
        sanitizedHeaders: sanitizeHeadersForLog(headers),
      });

      return response;
    } catch (error) {
      const apiErr =
        error instanceof ApiError
          ? error
          : new ApiError({
              message: error instanceof Error ? error.message : 'Terjadi kesalahan tidak terduga.',
              statusCode: 0,
              code: 'UNKNOWN',
              retryable: false,
            });

      recordLog({
        id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toLocaleTimeString('id-ID'),
        method,
        endpoint,
        statusCode: apiErr.statusCode || null,
        durationMs: Math.max(1, Date.now() - startedAt),
        source: runtimeTransportMode,
        success: false,
        retryAttempt: attempt,
        sanitizedHeaders: sanitizeHeadersForLog(headers),
        errorMessage: apiErr.message,
      });

      // Penanganan HTTP 401 -> coba token refresh sekali
      if (
        apiErr.statusCode === 401 &&
        requiresAuth &&
        !options.skipAuthRefresh &&
        !refreshedOnce
      ) {
        refreshedOnce = true;
        const newAccessToken = await refreshAccessTokenSingleFlight();
        if (newAccessToken) {
          continue;
        }
      }

      // Kebijakan retry selektif dengan exponential backoff
      if (apiErr.retryable && attempt < maxRetries) {
        await waitWithBackoff(attempt);
        attempt += 1;
        continue;
      }

      throw apiErr;
    }
  }
}

export const httpClient = {
  request: requestInternal,

  get<T>(endpoint: string, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}) {
    return requestInternal<T>(endpoint, { ...options, method: 'GET' });
  },

  post<T>(endpoint: string, body?: unknown, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}) {
    return requestInternal<T>(endpoint, { ...options, method: 'POST', body });
  },

  put<T>(endpoint: string, body?: unknown, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}) {
    return requestInternal<T>(endpoint, { ...options, method: 'PUT', body });
  },

  patch<T>(endpoint: string, body?: unknown, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}) {
    return requestInternal<T>(endpoint, { ...options, method: 'PATCH', body });
  },

  delete<T>(endpoint: string, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}) {
    return requestInternal<T>(endpoint, { ...options, method: 'DELETE' });
  },
};

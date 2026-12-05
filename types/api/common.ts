/**
 * Tipe Umum REST API Client, Error Handling, dan Request Logging — IHSANKU Tahap 3
 */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'INSECURE_TRANSPORT'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'VALIDATION_ERROR'
  | 'UNKNOWN';

export interface ApiMeta {
  requestId: string;
  timestamp: string;
  source: 'remote' | 'mock';
  latencyMs: number;
  total?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta: ApiMeta;
}

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  requiresAuth?: boolean;
  retryable?: boolean;
  maxRetries?: number;
  idempotencyKey?: string;
  skipAuthRefresh?: boolean;
}

export interface ApiRequestLog {
  id: string;
  timestamp: string;
  method: HttpMethod;
  endpoint: string;
  statusCode: number | null;
  durationMs: number;
  source: 'remote' | 'mock';
  success: boolean;
  retryAttempt: number;
  sanitizedHeaders: Record<string, string>;
  errorMessage?: string;
}

export type MockFailureMode =
  | 'none'
  | 'network_offline'
  | 'timeout'
  | 'http_400'
  | 'http_401'
  | 'http_403'
  | 'http_404'
  | 'http_408'
  | 'http_409'
  | 'http_429'
  | 'http_500';

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: ApiErrorCode;
  public readonly retryable: boolean;
  public readonly requestId?: string;
  public readonly details?: Record<string, unknown>;

  constructor(params: {
    message: string;
    statusCode: number;
    code: ApiErrorCode;
    retryable: boolean;
    requestId?: string;
    details?: Record<string, unknown>;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.retryable = params.retryable;
    this.requestId = params.requestId;
    this.details = params.details;
  }
}

export const mapHttpStatusToErrorCode = (status: number): ApiErrorCode => {
  switch (status) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 408:
      return 'TIMEOUT';
    case 409:
      return 'CONFLICT';
    case 429:
      return 'RATE_LIMITED';
    default:
      if (status >= 500) return 'SERVER_ERROR';
      return 'UNKNOWN';
  }
};

export const isRetryableHttpStatus = (status: number): boolean => {
  return status === 408 || status === 429 || (status >= 500 && status <= 504);
};

import {
  clearApiRequestLogs,
  getApiRequestLogs,
  httpClient,
  sanitizeHeadersForLog,
  setApiTransportMode,
} from '../../services/api/httpClient';
import { resetMockDatabase, setMockFailureMode } from '../../services/api/mockApiAdapter';
import { TokenStorage } from '../../services/auth/tokenStorage';
import { ApiError } from '../../types/api/common';
import { ENV } from '../../config/env';

const createResponse = (status: number, body: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => JSON.stringify(body),
  headers: {
    get: (name: string) => (name.toLowerCase() === 'x-request-id' ? 'REQ-TEST' : null),
  },
});

const originalFetch = global.fetch;
const originalBaseUrl = ENV.API_BASE_URL;

const tokenDTO = {
  access_token: 'old-access-token',
  refresh_token: 'refresh-token-1',
  token_type: 'Bearer' as const,
  expires_in: 3600,
  issued_at: new Date().toISOString(),
  auth_provider: 'jwt_credentials' as const,
  is_mock_token: true,
};

const userDTO = {
  id: 'USR-001',
  name: 'Uji Pengguna',
  role: 'ustadz' as const,
  role_label: 'Ustadz',
  identifier: 'NIP-1',
  identifier_label: 'NIP',
  email: 'uji@ihsanku.id',
  phone: '081234567890',
  unit: 'Unit Uji',
};

describe('services/api/httpClient', () => {
  beforeEach(async () => {
    setApiTransportMode('mock');
    setMockFailureMode('none');
    resetMockDatabase();
    clearApiRequestLogs();
    jest.useRealTimers();
    await TokenStorage.clearSession();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    (ENV as { API_BASE_URL: string }).API_BASE_URL = originalBaseUrl;
    jest.useRealTimers();
  });

  test('sanitizeHeadersForLog menyamarkan header sensitif', () => {
    const sanitized = sanitizeHeadersForLog({
      Authorization: 'Bearer rahasia',
      Cookie: 'session=abc',
      'X-Api-Key': 'key',
      'X-Idempotency-Key': 'idem-1',
      Accept: 'application/json',
    });

    expect(sanitized.Authorization).toBe('[REDACTED]');
    expect(sanitized.Cookie).toBe('[REDACTED]');
    expect(sanitized['X-Api-Key']).toBe('[REDACTED]');
    expect(sanitized['X-Idempotency-Key']).toBe('idem-1');
    expect(sanitized.Accept).toBe('application/json');
  });

  test('mode mock mengembalikan response sukses dan mencatat log tanpa token', async () => {
    jest.useFakeTimers();
    const requestPromise = httpClient.get<unknown>('/api/v1/students', { requiresAuth: false });
    await jest.advanceTimersByTimeAsync(400);
    const response = await requestPromise;

    expect(response.statusCode).toBe(200);
    expect(response.success).toBe(true);
    expect(response.meta.source).toBe('mock');

    const logs = getApiRequestLogs();
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[0].endpoint).toBe('/api/v1/students');
    expect(logs[0].success).toBe(true);
  });

  test('mode mock memetakan HTTP 400 menjadi ApiError tanpa retry', async () => {
    setMockFailureMode('http_400');
    jest.useFakeTimers();

    const requestPromise = httpClient.get('/api/v1/students', { requiresAuth: false });
    const guarded = requestPromise.catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(400);
    const error = await guarded;

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).statusCode).toBe(400);
    expect((error as ApiError).retryable).toBe(false);
  });

  test('mode remote mengirim request dan memetakan body data', async () => {
    setApiTransportMode('remote');
    const fetchMock = jest.fn(async () => createResponse(200, { data: { total: 42 } }));
    global.fetch = fetchMock as unknown as typeof fetch;

    const response = await httpClient.get<{ total: number }>('/api/v1/reports/executive', {
      requiresAuth: false,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(response.statusCode).toBe(200);
    expect(response.data.total).toBe(42);
    expect(response.meta.requestId).toBe('REQ-TEST');
  });

  test('mode remote melakukan retry dengan backoff saat HTTP 500 lalu sukses', async () => {
    setApiTransportMode('remote');
    jest.useFakeTimers();
    let callCount = 0;
    const fetchMock = jest.fn(async () => {
      callCount += 1;
      return callCount === 1
        ? createResponse(500, { message: 'server sibuk' })
        : createResponse(200, { data: { ok: true } });
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const requestPromise = httpClient.get('/api/v1/ping', {
      requiresAuth: false,
      maxRetries: 1,
    });
    await jest.advanceTimersByTimeAsync(5000);
    const response = await requestPromise;

    expect(response.statusCode).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const logs = getApiRequestLogs();
    expect(logs.some((log) => log.statusCode === 500)).toBe(true);
    expect(logs.some((log) => log.retryAttempt === 1)).toBe(true);
  });

  test('HTTP 401 memicu single-flight refresh lalu mengulang request dengan token baru', async () => {
    setApiTransportMode('remote');
    await TokenStorage.saveSession(tokenDTO, userDTO);

    const calls: { url: string; method: string; authorization?: string }[] = [];
    const fetchMock = jest.fn(async (url: string, init: { method: string; headers: Record<string, string> }) => {
      calls.push({ url, method: init.method, authorization: init.headers.Authorization });
      if (url.endsWith('/api/v1/students')) {
        if (init.headers.Authorization === 'Bearer old-access-token') {
          return createResponse(401, { message: 'token kedaluwarsa' });
        }
        return createResponse(200, { data: { ok: true } });
      }
      if (url.endsWith('/api/v1/auth/refresh')) {
        return createResponse(200, {
          data: {
            tokens: {
              access_token: 'new-access-token',
              refresh_token: 'refresh-token-2',
              expires_in: 3600,
              issued_at: new Date().toISOString(),
              auth_provider: 'jwt_credentials',
            },
          },
        });
      }
      return createResponse(404, { message: 'tidak ditemukan' });
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const response = await httpClient.get('/api/v1/students');

    expect(response.statusCode).toBe(200);
    expect(calls.some((call) => call.url.includes('/api/v1/auth/refresh'))).toBe(true);
    expect(calls.filter((call) => call.url.endsWith('/api/v1/students')).length).toBe(2);
    expect(await TokenStorage.getAccessToken()).toBe('new-access-token');
  });

  test('mode remote menolak base URL HTTP non-lokal sebelum data terkirim', async () => {
    setApiTransportMode('remote');
    (ENV as { API_BASE_URL: string }).API_BASE_URL = 'http://api-tidak-aman.example.id';
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;

    const error = await httpClient
      .get('/api/v1/students', { requiresAuth: false })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('INSECURE_TRANSPORT');
    expect((error as ApiError).retryable).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('timeout membatalkan request dengan AbortController dan menghasilkan TIMEOUT', async () => {
    setApiTransportMode('remote');
    jest.useFakeTimers();
    const fetchMock = jest.fn(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () => {
            const abortError = new Error('Aborted');
            abortError.name = 'AbortError';
            reject(abortError);
          });
        })
    );
    global.fetch = fetchMock as unknown as typeof fetch;

    const requestPromise = httpClient.get('/api/v1/ping', {
      requiresAuth: false,
      timeoutMs: 50,
      maxRetries: 0,
    });
    const guarded = requestPromise.catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(120);
    const error = await guarded;

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).statusCode).toBe(408);
    expect((error as ApiError).code).toBe('TIMEOUT');
  });
});

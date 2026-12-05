import {
  executeMockApiRequest,
  resetMockDatabase,
  setMockFailureMode,
} from '../../services/api/mockApiAdapter';
import { ApiError } from '../../types/api/common';

const authHeaders = { Authorization: 'Bearer mock-token-uji' };

const tahfidzPayload = {
  student_id: 'STD-1',
  type: 'Ziyadah' as const,
  juz: 30,
  surah: 'Al-Mulk',
  ayah_start: 1,
  ayah_end: 10,
  predicate: 'Mumtaz' as const,
  notes: '-',
  ustadz_name: 'Ustadz Ahmad',
};

const withTimers = async <T>(promise: Promise<T>): Promise<T> => {
  await jest.advanceTimersByTimeAsync(400);
  return promise;
};

describe('services/api/mockApiAdapter', () => {
  beforeEach(() => {
    resetMockDatabase();
    setMockFailureMode('none');
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('login mengembalikan user DTO dan token JWT mock', async () => {
    const response = await withTimers(
      executeMockApiRequest<{ user: { role: string }; tokens: { access_token: string } }>({
        method: 'POST',
        endpoint: '/api/v1/auth/login',
        body: { identifier: 'ustadz@ihsanku.id', password: 'rahasia123', role_hint: 'ustadz' },
        headers: {},
        requiresAuth: false,
      })
    );

    expect(response.statusCode).toBe(200);
    expect(response.data.user.role).toBe('ustadz');
    expect(response.data.tokens.access_token.split('.')).toHaveLength(3);
  });

  test('login menolak kata sandi kurang dari 6 karakter dengan HTTP 400', async () => {
    const guarded = executeMockApiRequest({
      method: 'POST',
      endpoint: '/api/v1/auth/login',
      body: { identifier: 'ustadz@ihsanku.id', password: '123' },
      headers: {},
      requiresAuth: false,
    }).catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(400);
    const error = await guarded;

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).statusCode).toBe(400);
  });

  test('endpoint terproteksi menolak request tanpa Bearer token', async () => {
    const guarded = executeMockApiRequest({
      method: 'GET',
      endpoint: '/api/v1/students',
      headers: {},
      requiresAuth: true,
    }).catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(400);
    const error = await guarded;

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).statusCode).toBe(401);
  });

  test('GET students mengembalikan daftar santri dengan Bearer token', async () => {
    const response = await withTimers(
      executeMockApiRequest<unknown[]>({
        method: 'GET',
        endpoint: '/api/v1/students',
        headers: authHeaders,
        requiresAuth: true,
      })
    );

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.data)).toBe(true);
    expect(response.data.length).toBeGreaterThan(0);
  });

  test('POST tahfidz dengan idempotency key yang sama tidak menduplikasi data', async () => {
    const before = await withTimers(
      executeMockApiRequest<unknown[]>({
        method: 'GET',
        endpoint: '/api/v1/tahfidz',
        headers: authHeaders,
        requiresAuth: true,
      })
    );

    const headers = { ...authHeaders, 'X-Idempotency-Key': 'idem-sama' };
    await withTimers(
      executeMockApiRequest({
        method: 'POST',
        endpoint: '/api/v1/tahfidz',
        body: tahfidzPayload,
        headers,
        requiresAuth: true,
      })
    );
    await withTimers(
      executeMockApiRequest({
        method: 'POST',
        endpoint: '/api/v1/tahfidz',
        body: tahfidzPayload,
        headers,
        requiresAuth: true,
      })
    );

    const after = await withTimers(
      executeMockApiRequest<unknown[]>({
        method: 'GET',
        endpoint: '/api/v1/tahfidz',
        headers: authHeaders,
        requiresAuth: true,
      })
    );

    expect(after.data.length).toBe(before.data.length + 1);
  });

  test('simulasi 401 sekali pakai tidak memblokir endpoint refresh', async () => {
    setMockFailureMode('http_401');

    const first = executeMockApiRequest({
      method: 'GET',
      endpoint: '/api/v1/students',
      headers: authHeaders,
      requiresAuth: true,
    }).catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(400);
    expect(await first).toBeInstanceOf(ApiError);

    const refresh = await withTimers(
      executeMockApiRequest<{ tokens: { access_token: string } }>({
        method: 'POST',
        endpoint: '/api/v1/auth/refresh',
        body: { refresh_token: 'refresh-token' },
        headers: {},
        requiresAuth: false,
      })
    );
    expect(refresh.statusCode).toBe(200);
    expect(refresh.data.tokens.access_token).toBeTruthy();
  });

  test('simulasi HTTP 500 menghasilkan ApiError retryable', async () => {
    setMockFailureMode('http_500');

    const guarded = executeMockApiRequest({
      method: 'GET',
      endpoint: '/api/v1/students',
      headers: authHeaders,
      requiresAuth: true,
    }).catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(400);
    const error = await guarded;

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).statusCode).toBe(500);
    expect((error as ApiError).retryable).toBe(true);
  });
});

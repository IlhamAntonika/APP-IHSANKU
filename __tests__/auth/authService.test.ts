jest.mock('../../services/api/httpClient', () => ({
  httpClient: {
    post: jest.fn(),
  },
}));

import { httpClient } from '../../services/api/httpClient';
import {
  AuthService,
  canRoleAccessRouteGroup,
  ROLE_HOME_ROUTE,
} from '../../services/auth/authService';
import { TokenStorage } from '../../services/auth/tokenStorage';
import { ApiError } from '../../types/api/common';

const mockedPost = httpClient.post as jest.Mock;

const userDTO = {
  id: 'USR-UST-01',
  name: 'Ustadz Ahmad Fauzi',
  role: 'ustadz',
  role_label: 'Ustadz / Pengajar',
  identifier: 'NIP. 1992',
  identifier_label: 'NIP Pengajar',
  email: 'ahmad.fauzi@ihsanku.pesantren.id',
  phone: '0812-3456-7810',
  unit: 'Pengampu Tahfidz',
};

const tokenDTO = {
  access_token: 'access-token-1',
  refresh_token: 'refresh-token-1',
  token_type: 'Bearer',
  expires_in: 3600,
  issued_at: new Date().toISOString(),
  auth_provider: 'jwt_credentials',
  is_mock_token: true,
};

describe('services/auth/authService', () => {
  beforeEach(async () => {
    mockedPost.mockReset();
    await TokenStorage.clearSession();
  });

  test('RBAC hanya mengizinkan role group milik sendiri, shared, dan auth', () => {
    expect(canRoleAccessRouteGroup('ustadz', '(ustadz)')).toBe(true);
    expect(canRoleAccessRouteGroup('ustadz', '(wali)')).toBe(false);
    expect(canRoleAccessRouteGroup('musyrif', '(shared)')).toBe(true);
    expect(canRoleAccessRouteGroup('musyrif', '(auth)')).toBe(true);
    expect(ROLE_HOME_ROUTE.wali).toBe('/(wali)/dashboard');
  });

  test('login memvalidasi DTO, menyimpan sesi aman, dan mengembalikan user', async () => {
    mockedPost.mockResolvedValueOnce({ data: { user: userDTO, tokens: tokenDTO } });

    const result = await AuthService.login({
      identifier: 'ahmad.fauzi@ihsanku.pesantren.id',
      password: 'rahasia123',
    });

    expect(mockedPost).toHaveBeenCalledWith(
      '/api/v1/auth/login',
      expect.objectContaining({ identifier: 'ahmad.fauzi@ihsanku.pesantren.id' }),
      expect.objectContaining({ requiresAuth: false, retryable: false })
    );
    expect(result.user.role).toBe('ustadz');
    expect(await TokenStorage.getAccessToken()).toBe('access-token-1');
  });

  test('login menolak response user yang tidak valid', async () => {
    mockedPost.mockResolvedValueOnce({
      data: { user: { ...userDTO, role: 'admin' }, tokens: tokenDTO },
    });

    await expect(
      AuthService.login({ identifier: 'x@ihsanku.id', password: 'rahasia123' })
    ).rejects.toBeInstanceOf(ApiError);
  });

  test('restoreSession mengembalikan null saat tidak ada sesi', async () => {
    expect(await AuthService.restoreSession()).toBeNull();
  });

  test('restoreSession memulihkan sesi yang masih berlaku', async () => {
    await TokenStorage.saveSession(tokenDTO as never, userDTO as never);

    const restored = await AuthService.restoreSession();
    expect(restored?.user.email).toBe(userDTO.email);
    expect(restored?.session.accessToken).toBe('access-token-1');
  });

  test('restoreSession memperbarui token saat token kedaluwarsa', async () => {
    await TokenStorage.saveSession(
      {
        ...tokenDTO,
        issued_at: new Date(Date.now() - 7200_000).toISOString(),
        expires_in: 60,
      } as never,
      userDTO as never
    );
    mockedPost.mockResolvedValueOnce({
      data: { tokens: { ...tokenDTO, access_token: 'access-token-refresh' } },
    });

    const restored = await AuthService.restoreSession();
    expect(restored).not.toBeNull();
    expect(await TokenStorage.getAccessToken()).toBe('access-token-refresh');
  });

  test('refreshToken mengembalikan false tanpa refresh token', async () => {
    expect(await AuthService.refreshToken()).toBe(false);
  });

  test('refreshToken memperbarui token dan menangani kegagalan', async () => {
    await TokenStorage.saveSession(tokenDTO as never, userDTO as never);
    mockedPost.mockResolvedValueOnce({
      data: { tokens: { ...tokenDTO, access_token: 'access-token-2' } },
    });
    expect(await AuthService.refreshToken()).toBe(true);
    expect(await TokenStorage.getAccessToken()).toBe('access-token-2');

    mockedPost.mockRejectedValueOnce(new ApiError({
      message: 'gagal',
      statusCode: 500,
      code: 'SERVER_ERROR',
      retryable: true,
    }));
    expect(await AuthService.refreshToken()).toBe(false);
  });

  test('logout tetap membersihkan sesi meskipun request logout gagal', async () => {
    await TokenStorage.saveSession(tokenDTO as never, userDTO as never);
    mockedPost.mockRejectedValueOnce(new Error('offline'));

    await AuthService.logout();

    expect(await TokenStorage.getSession()).toBeNull();
  });
});

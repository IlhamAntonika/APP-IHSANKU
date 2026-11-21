import { UserAccount, UserRole } from '../../data/mockData';
import { LoginRequestDTO, LoginResponseDTO, RefreshTokenResponseDTO } from '../../types/api/dto';
import { parseAuthTokenDTO, parseUserDTO } from '../../types/api/parsers';
import { API_ENDPOINTS } from '../api/endpoints';
import { httpClient } from '../api/httpClient';
import { StoredAuthSession, TokenStorage } from './tokenStorage';

/**
 * AuthService — Autentikasi JWT, Pemulihan Sesi SecureStore, dan Proteksi Role (RBAC)
 */

export const ROLE_HOME_ROUTE: Record<UserRole, string> = {
  ustadz: '/(ustadz)/dashboard',
  musyrif: '/(musyrif)/dashboard',
  wali: '/(wali)/dashboard',
  pimpinan: '/(pimpinan)/dashboard',
  santri: '/(santri)/dashboard',
};

export const canRoleAccessRouteGroup = (role: UserRole, routeGroup: string): boolean => {
  if (routeGroup === '(shared)' || routeGroup === '(auth)') return true;
  return routeGroup === `(${role})`;
};

export const AuthService = {
  async login(payload: LoginRequestDTO): Promise<{ user: UserAccount; session: StoredAuthSession }> {
    const response = await httpClient.post<LoginResponseDTO>(
      API_ENDPOINTS.AUTH.LOGIN,
      payload,
      {
        requiresAuth: false,
        retryable: false,
      }
    );

    const validatedUser = parseUserDTO(response.data.user);
    const validatedTokens = parseAuthTokenDTO(response.data.tokens);
    const session = await TokenStorage.saveSession(validatedTokens, response.data.user);

    return { user: validatedUser, session };
  },

  async restoreSession(): Promise<{ user: UserAccount; session: StoredAuthSession } | null> {
    const stored = await TokenStorage.getSession();
    if (!stored) return null;

    const expired = await TokenStorage.isTokenExpired(15);
    if (expired) {
      const refreshed = await this.refreshToken();
      if (!refreshed) {
        await TokenStorage.clearSession();
        return null;
      }
      const updated = await TokenStorage.getSession();
      if (!updated) return null;
      return { user: parseUserDTO(updated.user), session: updated };
    }

    return { user: parseUserDTO(stored.user), session: stored };
  },

  async refreshToken(): Promise<boolean> {
    const currentRefresh = await TokenStorage.getRefreshToken();
    if (!currentRefresh) return false;

    try {
      const response = await httpClient.post<RefreshTokenResponseDTO>(
        API_ENDPOINTS.AUTH.REFRESH,
        { refresh_token: currentRefresh },
        {
          requiresAuth: false,
          retryable: false,
          skipAuthRefresh: true,
        }
      );
      const validated = parseAuthTokenDTO(response.data.tokens);
      await TokenStorage.updateTokens(validated);
      return true;
    } catch {
      return false;
    }
  },

  async logout(): Promise<void> {
    try {
      const accessToken = await TokenStorage.getAccessToken();
      if (accessToken) {
        await httpClient.post(
          API_ENDPOINTS.AUTH.LOGOUT,
          {},
          {
            requiresAuth: true,
            retryable: false,
            skipAuthRefresh: true,
          }
        );
      }
    } catch {
      // Tetap lanjutkan pembersihan token lokal meskipun request logout gagal/offline
    } finally {
      await TokenStorage.clearSession();
    }
  },
};

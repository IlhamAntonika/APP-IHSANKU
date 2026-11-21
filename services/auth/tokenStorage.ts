import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { AuthTokenDTO, UserDTO } from '../../types/api/dto';

/**
 * Layanan Penyimpanan Token Aman — IHSANKU Tahap 3
 * Menggunakan expo-secure-store (Keychain pada iOS, EncryptedSharedPreferences/Keystore pada Android).
 * Token sensitif TIDAK PERNAH disimpan pada AsyncStorage.
 * Pada platform Web (dimana expo-secure-store tidak didukung secara native), token hanya disimpan di memori sesi.
 */

const ACCESS_TOKEN_KEY = 'ihsanku_secure_access_token_v3';
const REFRESH_TOKEN_KEY = 'ihsanku_secure_refresh_token_v3';
const TOKEN_META_KEY = 'ihsanku_secure_token_meta_v3';
const USER_SESSION_KEY = 'ihsanku_secure_user_session_v3';

export interface StoredTokenMetadata {
  tokenType: 'Bearer';
  expiresIn: number;
  issuedAt: string;
  expiresAtMs: number;
  authProvider: 'jwt_credentials' | 'oauth2_pkce';
  isMockToken: boolean;
}

export interface StoredAuthSession {
  accessToken: string;
  refreshToken: string;
  metadata: StoredTokenMetadata;
  user: UserDTO;
}

export interface DecodedJwtClaims {
  sub?: string;
  role?: string;
  email?: string;
  iss?: string;
  iat?: number;
  exp?: number;
  mock?: boolean;
}

// Fallback memori khusus platform Web agar tidak pernah jatuh ke AsyncStorage/localStorage
const memoryFallback = new Map<string, string>();

const canUseSecureStore = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
};

const writeSecure = async (key: string, value: string): Promise<void> => {
  if (await canUseSecureStore()) {
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  } else {
    memoryFallback.set(key, value);
  }
};

const readSecure = async (key: string): Promise<string | null> => {
  if (await canUseSecureStore()) {
    return SecureStore.getItemAsync(key);
  }
  return memoryFallback.get(key) ?? null;
};

const deleteSecure = async (key: string): Promise<void> => {
  if (await canUseSecureStore()) {
    await SecureStore.deleteItemAsync(key);
  } else {
    memoryFallback.delete(key);
  }
};

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';

export const base64UrlEncode = (input: string): string => {
  let output = '';
  let i = 0;
  while (i < input.length) {
    const chr1 = input.charCodeAt(i++);
    const chr2 = i < input.length ? input.charCodeAt(i++) : Number.NaN;
    const chr3 = i < input.length ? input.charCodeAt(i++) : Number.NaN;

    const enc1 = chr1 >> 2;
    const enc2 = ((chr1 & 3) << 4) | (Number.isNaN(chr2) ? 0 : chr2 >> 4);
    const enc3 = Number.isNaN(chr2) ? 64 : ((chr2 & 15) << 2) | (Number.isNaN(chr3) ? 0 : chr3 >> 6);
    const enc4 = Number.isNaN(chr3) ? 64 : chr3 & 63;

    output +=
      BASE64_CHARS.charAt(enc1) +
      BASE64_CHARS.charAt(enc2) +
      BASE64_CHARS.charAt(enc3) +
      BASE64_CHARS.charAt(enc4);
  }
  return output.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export const base64UrlDecode = (input: string): string => {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const str = padded + '='.repeat(padLen);
  let output = '';
  let i = 0;

  while (i < str.length) {
    const enc1 = BASE64_CHARS.indexOf(str.charAt(i++));
    const enc2 = BASE64_CHARS.indexOf(str.charAt(i++));
    const enc3 = BASE64_CHARS.indexOf(str.charAt(i++));
    const enc4 = BASE64_CHARS.indexOf(str.charAt(i++));

    const chr1 = (enc1 << 2) | (enc2 >> 4);
    const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
    const chr3 = ((enc3 & 3) << 6) | enc4;

    output += String.fromCharCode(chr1);
    if (enc3 !== 64 && enc3 !== -1) output += String.fromCharCode(chr2);
    if (enc4 !== 64 && enc4 !== -1) output += String.fromCharCode(chr3);
  }
  return output;
};

export const decodeJwtPayload = (token: string): DecodedJwtClaims | null => {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const jsonStr = base64UrlDecode(parts[1]);
    return JSON.parse(jsonStr) as DecodedJwtClaims;
  } catch {
    return null;
  }
};

export const maskTokenForDisplay = (token: string | null): string => {
  if (!token) return 'Tidak ada token';
  if (token.length <= 18) return '••••••••';
  return `${token.slice(0, 12)}••••••${token.slice(-6)}`;
};

export const TokenStorage = {
  async saveSession(tokens: AuthTokenDTO, user: UserDTO): Promise<StoredAuthSession> {
    const issuedMs = Date.parse(tokens.issued_at) || Date.now();
    const metadata: StoredTokenMetadata = {
      tokenType: tokens.token_type,
      expiresIn: tokens.expires_in,
      issuedAt: tokens.issued_at,
      expiresAtMs: issuedMs + tokens.expires_in * 1000,
      authProvider: tokens.auth_provider,
      isMockToken: Boolean(tokens.is_mock_token),
    };

    await Promise.all([
      writeSecure(ACCESS_TOKEN_KEY, tokens.access_token),
      writeSecure(REFRESH_TOKEN_KEY, tokens.refresh_token),
      writeSecure(TOKEN_META_KEY, JSON.stringify(metadata)),
      writeSecure(USER_SESSION_KEY, JSON.stringify(user)),
    ]);

    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      metadata,
      user,
    };
  },

  async updateTokens(tokens: AuthTokenDTO): Promise<StoredTokenMetadata> {
    const issuedMs = Date.parse(tokens.issued_at) || Date.now();
    const metadata: StoredTokenMetadata = {
      tokenType: tokens.token_type,
      expiresIn: tokens.expires_in,
      issuedAt: tokens.issued_at,
      expiresAtMs: issuedMs + tokens.expires_in * 1000,
      authProvider: tokens.auth_provider,
      isMockToken: Boolean(tokens.is_mock_token),
    };

    await Promise.all([
      writeSecure(ACCESS_TOKEN_KEY, tokens.access_token),
      writeSecure(REFRESH_TOKEN_KEY, tokens.refresh_token),
      writeSecure(TOKEN_META_KEY, JSON.stringify(metadata)),
    ]);

    return metadata;
  },

  async getAccessToken(): Promise<string | null> {
    return readSecure(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    return readSecure(REFRESH_TOKEN_KEY);
  },

  async getSession(): Promise<StoredAuthSession | null> {
    const [accessToken, refreshToken, metaRaw, userRaw] = await Promise.all([
      readSecure(ACCESS_TOKEN_KEY),
      readSecure(REFRESH_TOKEN_KEY),
      readSecure(TOKEN_META_KEY),
      readSecure(USER_SESSION_KEY),
    ]);

    if (!accessToken || !refreshToken || !metaRaw || !userRaw) {
      return null;
    }

    try {
      const metadata = JSON.parse(metaRaw) as StoredTokenMetadata;
      const user = JSON.parse(userRaw) as UserDTO;
      return { accessToken, refreshToken, metadata, user };
    } catch {
      return null;
    }
  },

  async isTokenExpired(bufferSeconds = 30): Promise<boolean> {
    const metaRaw = await readSecure(TOKEN_META_KEY);
    if (!metaRaw) return true;
    try {
      const meta = JSON.parse(metaRaw) as StoredTokenMetadata;
      return Date.now() >= meta.expiresAtMs - bufferSeconds * 1000;
    } catch {
      return true;
    }
  },

  async clearSession(): Promise<void> {
    await Promise.all([
      deleteSecure(ACCESS_TOKEN_KEY),
      deleteSecure(REFRESH_TOKEN_KEY),
      deleteSecure(TOKEN_META_KEY),
      deleteSecure(USER_SESSION_KEY),
    ]);
  },

  async getStorageBackendLabel(): Promise<string> {
    return (await canUseSecureStore())
      ? 'expo-secure-store (Hardware Keystore/Keychain)'
      : 'In-Memory Session Only (Web Fallback)';
  },
};

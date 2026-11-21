/**
 * Konfigurasi Environment Terpusat — IHSANKU Tahap 3
 * Membaca variabel EXPO_PUBLIC_* secara aman tanpa hardcode URL di halaman UI.
 */

export type ApiTransportMode = 'mock' | 'remote';

const parsePositiveNumber = (raw: string | undefined, fallback: number): number => {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseCoordinate = (raw: string | undefined, fallback: number): number => {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const rawApiMode = (process.env.EXPO_PUBLIC_API_MODE || 'mock').trim().toLowerCase();

export const ENV = {
  API_MODE: (rawApiMode === 'remote' ? 'remote' : 'mock') as ApiTransportMode,
  API_BASE_URL: (
    process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.ihsanku.pesantren.example.id'
  ).replace(/\/+$/, ''),
  API_TIMEOUT_MS: parsePositiveNumber(process.env.EXPO_PUBLIC_API_TIMEOUT_MS, 12000),
  API_MAX_RETRIES: 3,
  API_RETRY_BASE_DELAY_MS: 600,

  // OAuth 2.0 (Authorization Code + PKCE)
  OAUTH_CLIENT_ID: (process.env.EXPO_PUBLIC_OAUTH_CLIENT_ID || '').trim(),
  OAUTH_DISCOVERY_ISSUER: (process.env.EXPO_PUBLIC_OAUTH_DISCOVERY_ISSUER || '').trim(),
  OAUTH_REDIRECT_SCHEME: (process.env.EXPO_PUBLIC_OAUTH_REDIRECT_SCHEME || 'ihsanku').trim(),

  // EAS Project ID untuk Remote Push Notification (Expo Push Service)
  EAS_PROJECT_ID: (process.env.EXPO_PUBLIC_EAS_PROJECT_ID || '').trim(),

  // Referensi lokasi statis Pondok Pesantren Al-Ihsan Malang (bukan koordinat GPS perangkat)
  PESANTREN_REFERENCE: {
    name: 'Pondok Pesantren Al-Ihsan Malang',
    address: 'Jl. Raya Tlogomas No. 246, Lowokwaru, Kota Malang, Jawa Timur',
    latitude: parseCoordinate(process.env.EXPO_PUBLIC_PESANTREN_LAT, -7.9211),
    longitude: parseCoordinate(process.env.EXPO_PUBLIC_PESANTREN_LNG, 112.5993),
    referenceRadiusMeters: parsePositiveNumber(process.env.EXPO_PUBLIC_PESANTREN_RADIUS_M, 250),
    callCenterPhone: '0341-464318',
    uksEmergencyPhone: '0812-3000-9119',
  },
} as const;

export const isOAuthConfigured = (): boolean => {
  return Boolean(ENV.OAUTH_CLIENT_ID && ENV.OAUTH_DISCOVERY_ISSUER);
};

export const isRemotePushConfigured = (): boolean => {
  return Boolean(ENV.EAS_PROJECT_ID);
};

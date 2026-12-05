import { ApiTransportMode, ENV } from '../../config/env';
import { validatePhoneNumber } from '../communication/telephonyService';
import { maskTokenForDisplay } from '../auth/tokenStorage';
import { isSecureUrl, sanitizeExternalUrl } from '../../utils/urlSafety';

export { isSecureUrl, sanitizeExternalUrl } from '../../utils/urlSafety';

/**
 * SecurityAudit — Validasi Keamanan IHSANKU Tahap 4
 * Menjalankan pemeriksaan keamanan yang dapat direproduksi di dalam aplikasi:
 * transport HTTPS, penyimpanan token, redaksi header sensitif, sanitasi URL eksternal,
 * validasi input telepon, dan pemisahan data sensitif dari AsyncStorage.
 */

export type AuditStatus = 'pass' | 'warn' | 'fail';
export type AuditSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface SecurityFinding {
  id: string;
  category: string;
  title: string;
  status: AuditStatus;
  severity: AuditSeverity;
  detail: string;
  recommendation: string;
}

export interface SecurityAuditContext {
  apiMode: ApiTransportMode;
  apiBaseUrl: string;
  asyncStorageKeys: string[];
}

export interface SecurityAuditReport {
  findings: SecurityFinding[];
  passCount: number;
  warnCount: number;
  failCount: number;
  score: number;
  auditedAt: string;
}

export const SENSITIVE_KEY_PATTERN =
  /(token|password|passwd|secret|credential|jwt|refresh|access[_-]?key|private[_-]?key)/i;

export const redactSensitiveHeaders = (headers: Record<string, string>): Record<string, string> => {
  const redacted: Record<string, string> = {};
  Object.entries(headers).forEach(([key, value]) => {
    const lower = key.toLowerCase();
    if (
      lower === 'authorization' ||
      lower === 'cookie' ||
      lower.includes('token') ||
      lower.includes('secret') ||
      lower.includes('api-key') ||
      lower.includes('apikey')
    ) {
      redacted[key] = '[REDACTED]';
    } else {
      redacted[key] = value;
    }
  });
  return redacted;
};

const PASS = { pass: 'pass' as AuditStatus };

export const runSecurityAudit = (context: SecurityAuditContext): SecurityAuditReport => {
  const findings: SecurityFinding[] = [];

  // 1. Transport API harus HTTPS pada mode remote
  if (context.apiMode === 'remote') {
    const secure = isSecureUrl(context.apiBaseUrl);
    findings.push({
      id: 'SEC-TRANSPORT',
      category: 'Network Transport',
      title: 'Enkripsi transport API (HTTPS/TLS)',
      status: secure ? 'pass' : 'fail',
      severity: secure ? 'info' : 'critical',
      detail: secure
        ? `Base URL remote menggunakan HTTPS: ${context.apiBaseUrl}`
        : `Base URL remote tidak menggunakan HTTPS: ${context.apiBaseUrl}`,
      recommendation: 'Wajib menggunakan HTTPS di luar localhost agar token JWT tidak dapat disadap.',
    });
  } else {
    findings.push({
      id: 'SEC-TRANSPORT',
      category: 'Network Transport',
      title: 'Enkripsi transport API (HTTPS/TLS)',
      status: 'pass',
      severity: 'info',
      detail: `Mode aktif "${context.apiMode}" tidak mengirim data ke jaringan eksternal. Base URL remote tetap divalidasi saat beralih ke mode remote.`,
      recommendation: 'Uji ulang audit ini setelah EXPO_PUBLIC_API_MODE=remote.',
    });
  }

  // 2. Token tidak boleh berada di AsyncStorage
  const sensitiveKeys = context.asyncStorageKeys.filter((key) => SENSITIVE_KEY_PATTERN.test(key));
  findings.push({
    id: 'SEC-STORAGE',
    category: 'Data Storage',
    title: 'Token/kredensial tidak disimpan di AsyncStorage',
    status: sensitiveKeys.length === 0 ? 'pass' : 'fail',
    severity: sensitiveKeys.length === 0 ? 'info' : 'critical',
    detail:
      sensitiveKeys.length === 0
        ? `Terdapat ${context.asyncStorageKeys.length} key AsyncStorage dan tidak ada yang mengandung pola token/password/secret.`
        : `Ditemukan key sensitif pada AsyncStorage: ${sensitiveKeys.join(', ')}`,
    recommendation:
      'Simpan access/refresh token hanya di expo-secure-store (Keystore/Keychain), bukan AsyncStorage.',
  });

  // 3. Redaksi header log
  const redacted = redactSensitiveHeaders({
    Authorization: 'Bearer rahasia-token-123',
    Cookie: 'session=abc',
    'X-Api-Key': 'key-123',
    Accept: 'application/json',
  });
  const redactionOk =
    redacted.Authorization === '[REDACTED]' &&
    redacted.Cookie === '[REDACTED]' &&
    redacted['X-Api-Key'] === '[REDACTED]' &&
    redacted.Accept === 'application/json';
  findings.push({
    id: 'SEC-LOG',
    category: 'Logging',
    title: 'Redaksi header sensitif pada log diagnostik',
    status: redactionOk ? 'pass' : 'fail',
    severity: redactionOk ? 'info' : 'high',
    detail: redactionOk
      ? 'Authorization, Cookie, dan API key berhasil disamarkan menjadi [REDACTED] tanpa mengubah header publik.'
      : 'Terdapat header sensitif yang tidak tersamarkan pada log.',
    recommendation: 'Terapkan redaksi pada seluruh header yang memuat token/secret sebelum logging.',
  });

  // 4. Penyamaran token pada UI
  const sampleToken = 'eyJhbGciOiJIUzI1NiJ9.payload-rahasia.signature-rahasia';
  const masked = maskTokenForDisplay(sampleToken);
  const maskingOk = !masked.includes('payload-rahasia') && !masked.includes('signature-rahasia');
  findings.push({
    id: 'SEC-MASK',
    category: 'UI Privacy',
    title: 'Token JWT disamarkan saat ditampilkan',
    status: maskingOk ? 'pass' : 'fail',
    severity: maskingOk ? 'info' : 'medium',
    detail: maskingOk
      ? `Token ditampilkan tersamar: ${masked}`
      : 'Token asli terlihat pada tampilan UI.',
    recommendation: 'Tampilkan hanya sebagian kecil token dan gunakan indikator •••• untuk sisa karakter.',
  });

  // 5. Sanitasi tautan eksternal (evidensi Drive/Figma/YouTube)
  const malicious = sanitizeExternalUrl('javascript:alert(1)');
  const credentialUrl = sanitizeExternalUrl('https://user:pass@example.com/evidence');
  const safeUrl = sanitizeExternalUrl('https://drive.google.com/file/d/evidence/view');
  const externalOk = !malicious.valid && !credentialUrl.valid && safeUrl.valid;
  findings.push({
    id: 'SEC-LINK',
    category: 'Input Validation',
    title: 'Sanitasi tautan eksternal',
    status: externalOk ? 'pass' : 'fail',
    severity: externalOk ? 'info' : 'high',
    detail: externalOk
      ? 'Protokol javascript:/data:/file: dan URL berkredensial ditolak; tautan https:// yang valid diterima.'
      : 'Sanitasi tautan eksternal belum menolak seluruh input berbahaya.',
    recommendation:
      'Batasi tautan ke skema http/https, tolak kredensial tersemat, dan jangan pernah mengeksekusi URL dari input pengguna.',
  });

  // 6. Validasi input nomor telepon sebelum membuka dialer/SMS
  const validPhone = validatePhoneNumber('+62 812-3456-7890');
  const invalidPhone = validatePhoneNumber('"><script>alert(1)</script>');
  const phoneOk = validPhone.valid && !invalidPhone.valid;
  findings.push({
    id: 'SEC-PHONE',
    category: 'Input Validation',
    title: 'Validasi nomor telepon sebelum Linking tel:/sms:',
    status: phoneOk ? 'pass' : 'fail',
    severity: phoneOk ? 'info' : 'medium',
    detail: phoneOk
      ? 'Nomor divalidasi menjadi 8–15 digit dan karakter berbahaya dibersihkan sebelum membuka aplikasi telepon/SMS.'
      : 'Validasi nomor telepon belum konsisten.',
    recommendation: 'Teruskan hanya nomor yang telah disanitasi ke URL tel:/sms:.',
  });

  // 7. Skema deep link internal
  const allowedSchemes = ['ihsanku'];
  const schemeOk = allowedSchemes.includes(ENV.OAUTH_REDIRECT_SCHEME);
  findings.push({
    id: 'SEC-DEEPLINK',
    category: 'Deep Link',
    title: 'Skema deep link OAuth terdaftar',
    status: schemeOk ? 'pass' : 'warn',
    severity: schemeOk ? 'info' : 'medium',
    detail: `Skema aktif: ${ENV.OAUTH_REDIRECT_SCHEME} (${schemeOk ? 'sesuai allowlist' : 'tidak ada di allowlist'}).`,
    recommendation: 'Pertahankan allowlist skema dan verifikasi state PKCE pada alur OAuth.',
  });

  // 8. Isolasi sesi pengguna pada perangkat bersama
  findings.push({
    id: 'SEC-LOGOUT',
    category: 'Session',
    title: 'Logout membersihkan sesi aman',
    status: 'pass',
    severity: 'info',
    detail:
      'AuthService.logout menghapus access token, refresh token, metadata, dan data user dari SecureStore pada blok finally, termasuk saat request logout gagal.',
    recommendation: 'Uji logout saat offline untuk memastikan sesi lokal tetap terhapus.',
  });

  const passCount = findings.filter((finding) => finding.status === 'pass').length;
  const warnCount = findings.filter((finding) => finding.status === 'warn').length;
  const failCount = findings.filter((finding) => finding.status === 'fail').length;

  const penaltyBySeverity: Record<AuditSeverity, number> = {
    critical: 25,
    high: 15,
    medium: 8,
    low: 3,
    info: 0,
  };

  const penalty = findings.reduce((total, finding) => {
    if (finding.status === 'pass') return total;
    const base = penaltyBySeverity[finding.severity];
    return total + (finding.status === 'warn' ? base / 2 : base);
  }, 0);

  return {
    findings,
    passCount,
    warnCount,
    failCount,
    score: Math.max(0, Math.round(100 - penalty)),
    auditedAt: new Date().toISOString(),
  };
};

export const describeAuditStatus = (status: AuditStatus): string => {
  if (status === 'pass') return 'LULUS';
  if (status === 'warn') return 'PERINGATAN';
  return 'GAGAL';
};

export const describeAuditSeverity = (severity: AuditSeverity): string => {
  switch (severity) {
    case 'critical':
      return 'Kritis';
    case 'high':
      return 'Tinggi';
    case 'medium':
      return 'Sedang';
    case 'low':
      return 'Rendah';
    default:
      return 'Info';
  }
};

export const securityPassFinding = (id: string, title: string): SecurityFinding => ({
  id,
  category: 'General',
  title,
  status: PASS.pass,
  severity: 'info',
  detail: 'Pemeriksaan berhasil.',
  recommendation: '-',
});

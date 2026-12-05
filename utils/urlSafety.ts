/**
 * URL Safety — Utilitas validasi transport & tautan eksternal IHSANKU Tahap 4
 */

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '10.0.2.2', '10.0.3.2'];

export const isSecureUrl = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') return true;
    return parsed.protocol === 'http:' && LOCAL_HOSTS.includes(parsed.hostname);
  } catch {
    return false;
  }
};

export const sanitizeExternalUrl = (
  rawUrl: string
): { valid: boolean; sanitized: string; reason?: string } => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { valid: false, sanitized: '', reason: 'URL kosong.' };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        valid: false,
        sanitized: '',
        reason: `Protokol "${parsed.protocol}" tidak diizinkan. Gunakan http:// atau https://.`,
      };
    }
    if (parsed.username || parsed.password) {
      return {
        valid: false,
        sanitized: '',
        reason: 'URL tidak boleh memuat kredensial pengguna (user:password@host).',
      };
    }
    return { valid: true, sanitized: parsed.toString() };
  } catch {
    return { valid: false, sanitized: '', reason: 'Format URL tidak valid.' };
  }
};

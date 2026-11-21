import { Linking, Platform } from 'react-native';

/**
 * TelephonyService — Komunikasi Perangkat Aman via Linking (tel: & sms:)
 * Memvalidasi nomor telepon, memeriksa dukungan perangkat, dan selalu meminta tindakan eksplisit pengguna.
 * Aplikasi TIDAK mengirim SMS diam-diam dan TIDAK membaca riwayat panggilan perangkat.
 */

export interface TelephonyActionResult {
  ok: boolean;
  sanitizedPhone?: string;
  message: string;
}

export const sanitizePhoneNumber = (rawPhone: string): string => {
  return rawPhone.replace(/[^0-9+]/g, '').trim();
};

export const validatePhoneNumber = (rawPhone: string): { valid: boolean; sanitized: string; reason?: string } => {
  const sanitized = sanitizePhoneNumber(rawPhone);
  if (!sanitized || sanitized === '-') {
    return { valid: false, sanitized: '', reason: 'Nomor telepon kontak belum tersedia.' };
  }
  const digitsOnly = sanitized.replace(/\+/g, '');
  if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    return {
      valid: false,
      sanitized,
      reason: 'Format nomor telepon tidak valid (harus 8–15 digit angka).',
    };
  }
  return { valid: true, sanitized };
};

export const TelephonyService = {
  async openPhoneDialer(rawPhone: string, contactName?: string): Promise<TelephonyActionResult> {
    const check = validatePhoneNumber(rawPhone);
    if (!check.valid) {
      return { ok: false, message: check.reason || 'Nomor telepon tidak valid.' };
    }

    const url = `tel:${check.sanitized}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        return {
          ok: false,
          sanitizedPhone: check.sanitized,
          message:
            'Aplikasi telepon tidak tersedia pada perangkat ini (misalnya pada simulator/tablet tanpa modul seluler).',
        };
      }
      await Linking.openURL(url);
      return {
        ok: true,
        sanitizedPhone: check.sanitized,
        message: `Membuka dialer telepon untuk menghubungi ${contactName || check.sanitized}.`,
      };
    } catch {
      return {
        ok: false,
        sanitizedPhone: check.sanitized,
        message: 'Gagal membuka aplikasi telepon perangkat.',
      };
    }
  },

  async openSmsComposer(
    rawPhone: string,
    defaultMessage?: string,
    contactName?: string
  ): Promise<TelephonyActionResult> {
    const check = validatePhoneNumber(rawPhone);
    if (!check.valid) {
      return { ok: false, message: check.reason || 'Nomor telepon tidak valid.' };
    }

    const separator = Platform.OS === 'ios' ? '&' : '?';
    const bodyParam = defaultMessage
      ? `${separator}body=${encodeURIComponent(defaultMessage)}`
      : '';
    const url = `sms:${check.sanitized}${bodyParam}`;

    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        return {
          ok: false,
          sanitizedPhone: check.sanitized,
          message: 'Aplikasi SMS tidak tersedia pada perangkat ini.',
        };
      }
      await Linking.openURL(url);
      return {
        ok: true,
        sanitizedPhone: check.sanitized,
        message: `Membuka aplikasi SMS untuk mengirim pesan ke ${contactName || check.sanitized}.`,
      };
    } catch {
      return {
        ok: false,
        sanitizedPhone: check.sanitized,
        message: 'Gagal membuka aplikasi SMS perangkat.',
      };
    }
  },
};

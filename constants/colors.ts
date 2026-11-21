/**
 * IHSANKU Design System — Color Palette (WCAG 2.1 AA Compliant)
 * Mencerminkan identitas pendidikan pesantren yang tenang, bersih, minimalis, dan inklusif.
 */
export const Colors = {
  // Warna Utama Identitas Pesantren (Emerald Green)
  primary: '#065F46',        // Kontras terhadap putih: 7.48:1 (Lulus WCAG AAA)
  primaryDark: '#064E3B',    // Kontras terhadap putih: 9.42:1
  primaryLight: '#D1FAE5',   // Permukaan aksen lembut
  primarySoft: '#ECFDF5',    // Latar kartu sorotan lembut

  // Warna Latar Belakang & Permukaan (Clean & Minimalis)
  background: '#F8FAFC',     // Off-white sejuk agar mata tidak cepat lelah
  surface: '#FFFFFF',        // Putih murni untuk kartu utama
  surfaceSecondary: '#F1F5F9', // Abu-abu sangat muda untuk input & tab pasif

  // Warna Teks (Kontras Tinggi untuk Keterbacaan Luar Ruangan / Masjid)
  textPrimary: '#0F172A',    // Kontras terhadap putih: 17.8:1 (Sangat Tajam)
  textSecondary: '#475569',  // Kontras terhadap putih: 7.5:1 (Lulus WCAG AAA)
  textMuted: '#64748B',      // Kontras terhadap putih: 4.7:1 (Lulus WCAG AA)
  textOnPrimary: '#FFFFFF',  // Putih bersih di atas tombol/header hijau

  // Warna Garis Batas & Pembagi
  border: '#E2E8F0',         // Garis 1px tipis tanpa dekorasi berlebihan
  divider: '#F1F5F9',

  // Warna Status Konsisten (Selalu dipadukan dengan Ikon + Label Teks)
  success: '#15803D',
  successBg: '#DCFCE7',
  successBorder: '#86EFAC',

  warning: '#B45309',
  warningBg: '#FEF3C7',
  warningBorder: '#FDE68A',

  error: '#B91C1C',
  errorBg: '#FEE2E2',
  errorBorder: '#FCA5A5',

  info: '#1D4ED8',
  infoBg: '#DBEAFE',
  infoBorder: '#93C5FD',

  // Overlay Modal & Interactive Onboarding
  overlay: 'rgba(15, 23, 42, 0.68)',
} as const;

export type ColorToken = keyof typeof Colors;

# VALIDASI KEAMANAN & AKSESIBILITAS — IHSANKU TAHAP 4

**Tanggal audit:** 3 Desember 2026  
**Alat:** `services/security/securityAudit.ts`, `services/accessibility/accessibilityAudit.ts`, unit test Jest, audit manual Lab T4, checklist TalkBack/VoiceOver  
**Skor audit otomatis (mode mock):** Keamanan **100/100** (8/8 kontrol lulus) • Aksesibilitas **100/100** (14/14 pemeriksaan otomatis lulus)

---

# BAGIAN A — VALIDASI KEAMANAN

## A.1 Ruang Lingkup & Model Ancaman

| Aset | Ancaman | Kontrol |
| :--- | :--- | :--- |
| Access/refresh token JWT | Penyadapan jaringan, pencurian dari storage, kebocoran log | HTTPS wajib, `expo-secure-store`, redaksi header, masking UI |
| Data santri & keuangan | Akses lintas role | RBAC route guard + validasi DTO |
| Input pengguna (nomor telepon, tautan evidence) | Injection ke URL/dialer, skema berbahaya | Sanitasi input, allowlist protokol |
| Deep link OAuth | Pengambilalihan callback | Skema terdaftar + PKCE S256 |
| Log diagnostik | Kebocoran kredensial | Redaksi terpusat & dapat diuji |

## A.2 Checklist Keamanan & Hasil

| ID | Kontrol | Implementasi | Hasil | Bukti |
| :--- | :--- | :--- | :---: | :--- |
| SEC-TRANSPORT | HTTPS/TLS untuk API remote | `isSecureUrl()` di `utils/urlSafety.ts`; `httpClient` menolak `INSECURE_TRANSPORT` sebelum `fetch` | **LULUS** | `httpClient.test.ts` TC-API-06, `securityAudit.test.ts` |
| SEC-STORAGE | Token tidak di AsyncStorage | Token hanya di `expo-secure-store`; audit memindai key AsyncStorage terhadap pola token/password/secret | **LULUS** | `tokenStorage.test.ts`, `securityAudit.test.ts` |
| SEC-LOG | Redaksi header sensitif | `Authorization`, `Cookie`, `*token*`, `*secret*`, `*api-key*` → `[REDACTED]` | **LULUS** | `httpClient.test.ts`, `securityAudit.test.ts` |
| SEC-MASK | Token disamarkan di UI | `maskTokenForDisplay()` hanya menampilkan 12 karakter awal & 6 akhir | **LULUS** | `tokenStorage.test.ts` |
| SEC-LINK | Sanitasi tautan eksternal | Hanya `http/https`; tolak `javascript:`, `data:`, `file:`, kredensial `user:pass@host` | **LULUS** | `urlSafety.test.ts`, `securityAudit.test.ts` |
| SEC-PHONE | Validasi nomor telepon | 8–15 digit, karakter non-digit dibuang sebelum `tel:`/`sms:` | **LULUS** | `telephonyService.test.ts`, `securityAudit.test.ts` |
| SEC-DEEPLINK | Skema OAuth allowlist | `ihsanku` terdaftar; PKCE S256 pada `oauthService` | **LULUS** | `securityAudit.test.ts` |
| SEC-LOGOUT | Logout membersihkan sesi | `AuthService.logout()` menghapus token pada blok `finally` | **LULUS** | `authService.test.ts` |

**Catatan skor:** audit dijalankan pada mode `mock` (default). Saat `EXPO_PUBLIC_API_MODE=remote`, kontrol `SEC-TRANSPORT` memvalidasi base URL secara nyata; HTTP publik akan menurunkan skor dan menampilkan temuan `critical`.

## A.3 Temuan & Perbaikan

| ID | Temuan | Severity | Status | Perbaikan |
| :--- | :--- | :---: | :---: | :--- |
| SEC-F-01 | Mode remote menerima HTTP non-lokal | **Kritis** | **FIXED** | Gerbang `isSecureUrl()` + `ApiError INSECURE_TRANSPORT` (BUG-T4-04) |
| SEC-F-02 | `X-Api-Key` tidak diredaksi | Sedang | **FIXED** | Pola `api-key`/`apikey` (BUG-T4-07) |
| SEC-F-03 | Sanitasi header tidak dapat diaudit ulang | Rendah | **FIXED** | Ekspor `sanitizeHeadersForLog` + redaksi terpusat (BUG-T4-05) |
| SEC-F-04 | Token dapat terlihat penuh di UI | Sedang | **LULUS** (sudah dicegah) | Masking token + audit otomatis |
| SEC-F-05 | Tautan evidence berpotensi berbahaya | Tinggi | **LULUS** (sudah dicegah) | Sanitasi URL allowlist |
| SEC-F-06 | Input telepon berpotensi injeksi | Sedang | **LULUS** (sudah dicegah) | Sanitasi & validasi panjang |

Tidak ada temuan terbuka dengan severity Kritis/Tinggi.

## A.4 Cara Menjalankan Audit

1. Di aplikasi: **Lab T4 → 7. Validasi Keamanan → Jalankan Audit Keamanan**.
2. Otomatis: `npm test -- securityAudit httpClient`.
3. Hasil menampilkan status tiap kontrol, severity, detail, dan skor 0–100.

## A.5 Batasan

- Aplikasi tidak melakukan certificate pinning; disarankan untuk produksi jika backend mendukung.
- Deteksi root/jailbreak tidak termasuk lingkup Tugas Besar.
- Remote push/OAuth memerlukan kredensial produksi dan belum diuji end-to-end.

---

# BAGIAN B — VALIDASI AKSESIBILITAS

## B.1 Standar Acuan

- **WCAG 2.1 Level AA**: kontras teks ≥ 4,5:1 (teks normal), ≥ 3:1 (teks besar), target sentuh ≥ 44×44 CSS px (2.5.5).
- **Design System IHSANKU**: target sentuh minimum 48 dp.
- **React Native Accessibility**: `accessibilityRole`, `accessibilityLabel`, `accessibilityState`, pembaca layar TalkBack/VoiceOver.

## B.2 Hasil Kontras Warna (Terukur)

| ID | Pasangan | Foreground | Background | Rasio | Minimum | Hasil |
| :--- | :--- | :--- | :--- | ---: | ---: | :---: |
| A11Y-CONTRAST-01 | Teks utama pada kartu | `#0F172A` | `#FFFFFF` | **17,85:1** | 4,5:1 | Lulus (AAA) |
| A11Y-CONTRAST-02 | Teks sekunder pada kartu | `#475569` | `#FFFFFF` | **7,58:1** | 4,5:1 | Lulus (AAA) |
| A11Y-CONTRAST-03 | Teks muted pada kartu | `#64748B` | `#FFFFFF` | **4,76:1** | 4,5:1 | Lulus (AA) |
| A11Y-CONTRAST-04 | Teks putih pada tombol/header | `#FFFFFF` | `#065F46` | **7,68:1** | 4,5:1 | Lulus (AAA) |
| A11Y-CONTRAST-05 | Teks putih pada header gelap | `#FFFFFF` | `#064E3B` | **9,72:1** | 4,5:1 | Lulus (AAA) |
| A11Y-CONTRAST-06 | Teks warning | `#B45309` | `#FEF3C7` | **4,51:1** | 4,5:1 | Lulus (AA) |
| A11Y-CONTRAST-07 | Teks error | `#B91C1C` | `#FEE2E2` | **5,30:1** | 4,5:1 | Lulus (AA) |
| A11Y-CONTRAST-08 | Teks info | `#1D4ED8` | `#DBEAFE` | **5,49:1** | 4,5:1 | Lulus (AA) |
| A11Y-CONTRAST-09 | Teks sukses | `#15803D` | `#DCFCE7` | **4,57:1** | 4,5:1 | Lulus (AA) |

## B.3 Target Sentuh

| ID | Komponen | Ukuran | Minimum | Hasil |
| :--- | :--- | ---: | ---: | :---: |
| A11Y-TARGET-01 | Tombol utama `AppButton` | 48 dp | 48 dp | Lulus |
| A11Y-TARGET-02 | Input `AppInput` | 48 dp | 48 dp | Lulus |
| A11Y-TARGET-03 | Tab `RoleBottomNav` | 48 dp | 48 dp | Lulus |
| A11Y-TARGET-04 | Aksi `AppHeader` | 48 dp (diperbaiki dari 38) | 48 dp | Lulus |
| A11Y-TARGET-05 | Chip simulasi Lab | 48 dp (diperbaiki dari ±30) | 44 dp | Lulus |

## B.4 Checklist Aksesibilitas

| ID | Kriteria | Status | Bukti |
| :--- | :--- | :---: | :--- |
| A11Y-01 | Role + label tombol | **Lulus** | Kode + test UI (`AppForms.test.tsx`) |
| A11Y-02 | State tab aktif diumumkan | **Lulus** | `accessibilityState.selected` di SegmentedTabs & RoleBottomNav |
| A11Y-03 | Target sentuh ≥ 44/48 dp | **Lulus** | Audit + perbaikan BUG-T4-01/02/03 |
| A11Y-04 | Kontras teks ≥ 4,5:1 | **Lulus** | Tabel B.2 |
| A11Y-05 | Status tidak hanya warna | **Lulus** | `StatusBadge` selalu ikon + teks |
| A11Y-06 | Font scaling 200% | **Manual** | Prosedur: ubah font sistem → dashboard & Lab T4 |
| A11Y-07 | Urutan fokus logis | **Manual** | Prosedur TalkBack/VoiceOver |
| A11Y-08 | Elemen dekoratif tidak membingungkan | **Manual** | Prosedur pembaca layar |

## B.5 Prosedur Uji Manual

1. **TalkBack (Android)**/`VoiceOver (iOS)`: aktifkan → jelajahi header, dashboard, daftar santri, Lab T4, bottom nav. Pastikan setiap tombol terbaca, state aktif diumumkan, dan fokus berpindah logis.
2. **Font scaling**: Pengaturan → Ukuran teks 200% → buka dashboard & Lab T4; tidak boleh ada teks terpotong/overlap.
3. **Kontras di luar ruangan**: uji keterbacaan pada layar redup; palet sudah terukur AA/AAA.
4. **Switch Access**: pastikan seluruh tombol dapat difokuskan berurutan.

## B.6 Hasil & Kesimpulan

Seluruh 9 pasangan warna utama lulus WCAG AA (sebagian AAA), 5 komponen target sentuh lulus, dan role/label/state terpasang pada komponen inti. Tiga bug aksesibilitas nyata ditemukan dan diperbaiki (BUG-T4-01/02/03). Pemeriksaan pembaca layar dan font scaling bersifat manual dan diselesaikan pada perangkat fisik sebelum demo.

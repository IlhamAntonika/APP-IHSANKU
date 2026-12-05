# DOKUMENTASI REST API CLIENT & DTO — IHSANKU TAHAP 3

## 1. Arsitektur API Client Terpusat
Seluruh permintaan jaringan pada aplikasi **IHSANKU** tidak pernah menempatkan URL mentah di halaman UI, melainkan melewati alur terpusat berikut:

`UI Screen / AppContext` → `IhsankuRepository (services/repositories/ihsankuRepository.ts)` → `httpClient (services/api/httpClient.ts)` → `Remote Fetch API` **atau** `Mock API Adapter (services/api/mockApiAdapter.ts)`.

- **Base URL & Mode Transport (`config/env.ts`):**
  - `EXPO_PUBLIC_API_BASE_URL`: alamat root backend REST API (default placeholder `https://api.ihsanku.pesantren.example.id`).
  - `EXPO_PUBLIC_API_MODE`: `'mock'` (default untuk pengujian mandiri tanpa backend produksi) atau `'remote'` (menggunakan `fetch` asli ke server).
  - Kedua mode berbagi kontrak `ApiResponse<T>`, `ApiError`, dan DTO yang identik sehingga penggantian ke server backend produksi tidak membutuhkan perubahan pada layar UI.
- **Fitur Inti `httpClient.ts`:**
  - Mendukung metode `GET`, `POST`, `PUT`, `PATCH`, dan `DELETE`.
  - Header default: `Accept: application/json`, `Content-Type: application/json`, `X-Client-Platform: ihsanku-mobile-expo-sdk58`, serta `Authorization: Bearer <access_token>` otomatis dari `expo-secure-store`.
  - Serialisasi body (`JSON.stringify`) dan parsing response tervalidasi (`safeJsonParse<T>()`).
  - Request timeout terukur menggunakan `AbortController` (`EXPO_PUBLIC_API_TIMEOUT_MS`, default `12000 ms`).
  - Retry selektif dengan *exponential backoff + jitter* (maksimum 3 kali) hanya untuk error jaringan/timeout/HTTP `408`, `429`, `500–504` dan operasi idempotent.
  - Logging debugging aman (`ApiRequestLog`) yang menyamarkan header `Authorization`, `Cookie`, dan field token menjadi `[REDACTED]`.

## 2. Daftar Endpoint REST API (`services/api/endpoints.ts`)

| Metode | Endpoint | Peran Pengguna | Fungsi Utama |
| :---: | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Semua Role | Autentikasi kredensial & penerbitan Access/Refresh Token |
| `POST` | `/api/v1/auth/refresh` | Semua Role | Memperbarui Access Token menggunakan Refresh Token |
| `POST` | `/api/v1/auth/logout` | Semua Role | Mengakhiri sesi server & menghapus token lokal |
| `POST` | `/api/v1/auth/oauth/exchange` | Semua Role | Endpoint penukaran *authorization code* OAuth 2.0 PKCE (memerlukan backend) |
| `GET` | `/api/v1/bootstrap` | Semua Role | Mengambil data inisialisasi terpadu lintas modul |
| `GET` | `/api/v1/students` | Ustadz, Musyrif, Pimpinan | Mengambil daftar santri binaan |
| `POST` | `/api/v1/attendances/batch` | Ustadz | Mengirim presensi batch per sesi kelas/halaqah |
| `POST` | `/api/v1/grades` | Ustadz | Mengirim nilai akademik kurikulum Formal & Diniyah |
| `POST` | `/api/v1/tahfidz` | Ustadz | Mengirim catatan setoran tahfidz (*Ziyadah* / *Murajaah*) |
| `POST` | `/api/v1/violations` | Musyrif | Mencatat pelanggaran kedisiplinan santri |
| `POST` | `/api/v1/permissions` | Musyrif | Mengajukan perizinan keluar-masuk asrama (+ lokasi pendukung opsional) |
| `PATCH` | `/api/v1/permissions/:id/status` | Musyrif | Menyetujui, menolak, atau check-in kembali izin asrama |
| `POST` | `/api/v1/musyrif/patrol-logs` | Musyrif | Mengirim log koordinat GPS & sensor patroli asrama |
| `GET` | `/api/v1/health-records` | Wali, Musyrif, Pimpinan | Mengambil catatan kesehatan UKS |
| `GET` | `/api/v1/payments` | Wali, Pimpinan | Mengambil daftar tagihan SPP & riwayat pembayaran |
| `POST` | `/api/v1/payments/:id/pay` | Wali Santri | Memproses pembayaran tagihan SPP/donasi |
| `GET` | `/api/v1/reports/executive` | Pimpinan | Mengambil ringkasan KPI eksekutif pesantren |
| `GET` | `/api/v1/santri/:id/identity` | Santri | Mengambil data kartu identitas digital santri |
| `GET` | `/api/v1/santri/:id/library` | Santri | Mengambil daftar pinjaman buku perpustakaan |
| `GET` | `/api/v1/santri/:id/cashless` | Santri | Mengambil saldo & mutasi transaksi cashless |
| `POST` | `/api/v1/notifications/push-token` | Semua Role | Mendaftarkan Expo Push Token perangkat ke backend |

## 3. Struktur DTO & Parsing JSON (`types/api/dto.ts` & `types/api/parsers.ts`)
- Seluruh payload diketik secara strict menggunakan TypeScript interface: `UserDTO`, `AuthTokenDTO`, `StudentDTO`, `AttendanceDTO`, `GradeDTO`, `TahfidzDTO`, `ViolationDTO`, `PermissionDTO`, `HealthRecordDTO`, `PaymentDTO`, `NotificationDTO`, `LibraryLoanDTO`, `CashlessTransactionDTO`, `PatrolLocationLogDTO`, dan `ExecutiveReportDTO`.
- Konversi `snake_case` (format standar JSON REST API) ke `camelCase` (model domain aplikasi) dilakukan melalui mapper eksplisit (`mapStudentFromDTO`, `mapTahfidzFromDTO`, dll.) dan validasi runtime (`parseUserDTO`, `parseAuthTokenDTO`) sehingga aplikasi terhindar dari crash akibat response JSON yang tidak lengkap.

## 4. Catatan Status Backend
Saat ini belum ada server backend produksi yang aktif secara publik, sehingga aplikasi berjalan menggunakan **Mock API Adapter** (`services/api/mockApiAdapter.ts`) sebagai default. Mock API Adapter menyediakan response JSON realistis dan mendukung injeksi error (`400`, `401`, `403`, `404`, `408`, `409`, `429`, `500`, `timeout`, `network_offline`) untuk pengujian end-to-end di halaman `Lab T3`.

## 5. Pembaruan Keamanan Tahap 4
- **Wajib HTTPS pada mode remote:** `services/api/httpClient.ts` memanggil `isSecureUrl()` sebelum `fetch`. URL `http://` non-lokal ditolak dengan `ApiError` berkode `INSECURE_TRANSPORT` tanpa retry, sehingga token Bearer tidak pernah terkirim tanpa TLS. HTTP hanya diizinkan untuk `localhost`/emulator (`10.0.2.2`, `10.0.3.2`).
- **Redaksi log diperluas:** `Authorization`, `Cookie`, header yang mengandung `token`/`secret`, serta `X-Api-Key` disamarkan menjadi `[REDACTED]`.
- **Sanitasi tautan eksternal:** `utils/urlSafety.ts` hanya mengizinkan `http/https` dan menolak `javascript:`/`data:`/`file:` serta URL berkredensial.
- Bukti pengujian: `__tests__/api/httpClient.test.ts` (TC-API-06/08), `__tests__/security/securityAudit.test.ts`, dan audit interaktif pada Lab T4.

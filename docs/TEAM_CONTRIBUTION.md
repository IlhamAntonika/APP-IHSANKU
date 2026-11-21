# KONTRIBUSI TIM & JAWABAN DRAFT EDITOR — IHSANKU TAHAP 3

> **Catatan Transparansi:** Pembagian kontribusi di bawah ini merupakan **rancangan pembagian tugas dan tanggung jawab teknis** anggota Kelompok Tim Abu untuk pengerjaan Tahap 3, bukan bukti bahwa setiap anggota telah melakukan commit pada repository Git remote.

## 1. Rancangan Pembagian Tugas Anggota (Kelompok Tim Abu)

| No | Nama Mahasiswa | NIM | Tanggung Jawab Teknis Tahap 3 |
| :---: | :--- | :---: | :--- |
| 1 | **Ilham Antonika Wijaya** *(Ketua)* | `202410370110452` | Arsitektur utama Tahap 3, integrasi `context/AppContext.tsx`, REST API Client (`services/api/httpClient.ts`, `endpoints.ts`, `mockApiAdapter.ts`), `config/env.ts`, konfigurasi `app.json`/`package.json`, koordinasi integrasi Git. |
| 2 | **Muhammad Fayyad Hudzaqi** | `202410370110450` | DTO strict & runtime JSON parser (`types/api/dto.ts`, `parsers.ts`), autentikasi JWT & `expo-secure-store` (`services/auth/tokenStorage.ts`, `authService.ts`), arsitektur OAuth 2.0 PKCE (`oauthService.ts`), RBAC guard (`app/_layout.tsx`), serta `docs/API_DOCUMENTATION.md` & `docs/AUTHENTICATION.md`. |
| 3 | **Abu Bakar Hadun** | `202410370110477` | Pemrosesan asinkron & Offline-First: `services/offline/networkMonitor.ts` (`expo-network`), `syncQueueManager.ts` (antrean persisten, idempotency, retry, konflik 409), peningkatan `components/common/OfflineSyncBanner.tsx`, serta `docs/OFFLINE_SYNC.md`. |
| 4 | **Abid Abdullah Ghani** | `202410370110485` | Integrasi LBS & Sensor Perangkat: `services/device/locationService.ts` (`expo-location`), `sensorService.ts` (`expo-sensors`), halaman baru `app/(musyrif)/patrol-lbs.tsx`, integrasi GPS pada `permission-request.tsx` & `identity-card.tsx`, serta `docs/LBS_SENSOR.md`. |
| 5 | **Rifat Akmal Setianto** | `202410370110494` | Komunikasi, Lifecycle & Pengujian: `services/communication/telephonyService.ts` (`Linking`), `notificationService.ts` (`expo-notifications`), `services/lifecycle/lifecycleService.ts` (`AppState`), integrasi kontak/UKS/notifikasi, halaman `app/(shared)/tahap3-lab.tsx`, serta `docs/TELEPHONY_NOTIFICATION.md`, `docs/APP_LIFECYCLE.md`, & `docs/TESTING_TAHAP_3.md`. |

---

## 2. Jawaban 5 Soal Draft Editor Tahap 3 (Siap Salin)

### SOAL 1 — Endpoint, DTO, parsing JSON, dan token authentication apa yang digunakan?

Aplikasi mobile **IHSANKU** mengimplementasikan arsitektur REST API client terpusat (`services/api/httpClient.ts`, `services/api/endpoints.ts`, dan `services/repositories/ihsankuRepository.ts`) dengan *base URL* terkonfigurasi melalui environment variable `EXPO_PUBLIC_API_BASE_URL` di `config/env.ts`. Seluruh komunikasi data dari lima peran pengguna (**Ustadz, Musyrif, Wali Santri, Pimpinan Pesantren, dan Santri**) melewati satu layer API client dan repository yang sama. Karena backend server produksi pesantren belum di-deploy secara terpisah, aplikasi dilengkapi **Mock API Adapter** (`services/api/mockApiAdapter.ts`) yang menggunakan kontrak JSON dan interface yang identik dengan REST API asli, sehingga pergantian ke server backend produksi cukup dilakukan dengan mengubah `EXPO_PUBLIC_API_MODE` dari `mock` ke `remote` tanpa mengubah antarmuka UI.

**Endpoint dan Metode HTTP yang Diimplementasikan:**
- **Autentikasi:** `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, dan `POST /api/v1/auth/oauth/exchange`.
- **Ustadz:** `GET /api/v1/students`, `POST /api/v1/attendances/batch`, `POST /api/v1/grades`, dan `POST /api/v1/tahfidz`.
- **Musyrif:** `POST /api/v1/violations`, `POST /api/v1/permissions`, `PATCH /api/v1/permissions/:id/status`, dan `POST /api/v1/musyrif/patrol-logs`.
- **Wali Santri:** `GET /api/v1/health-records`, `GET /api/v1/payments`, `POST /api/v1/payments/:id/pay`, serta pengelolaan notifikasi.
- **Pimpinan:** `GET /api/v1/reports/executive` dan `GET /api/v1/bootstrap`.
- **Santri:** `GET /api/v1/santri/:id/identity`, `GET /api/v1/santri/:id/library`, dan `GET /api/v1/santri/:id/cashless`.

**Struktur DTO dan Parsing JSON:**
Seluruh payload didefinisikan secara strict tanpa penggunaan `any` pada `types/api/dto.ts` (`UserDTO`, `AuthTokenDTO`, `StudentDTO`, `AttendanceDTO`, `GradeDTO`, `TahfidzDTO`, `ViolationDTO`, `PermissionDTO`, `HealthRecordDTO`, `PaymentDTO`, `NotificationDTO`, `LibraryLoanDTO`, `CashlessTransactionDTO`, `PatrolLocationLogDTO`, dan `ExecutiveReportDTO`) yang dibungkus dalam `ApiResponse<T>`. Parsing dan validasi JSON runtime dijalankan melalui `safeJsonParse<T>()`, `parseUserDTO()`, `parseAuthTokenDTO()`, serta fungsi mapper `snake_case` → `camelCase` di `types/api/parsers.ts`.

**Token Authentication (JWT & Arsitektur OAuth 2.0 PKCE):**
- Access token dan refresh token disimpan secara aman di **`expo-secure-store`** (`services/auth/tokenStorage.ts`), bukan di `AsyncStorage`.
- Header `Authorization: Bearer <access_token>` disuntikkan otomatis oleh `httpClient.ts`. Apabila terjadi HTTP `401 Unauthorized`, interceptor melakukan *single-flight refresh token* ke `/api/v1/auth/refresh`; jika gagal atau pengguna menekan *Logout*, seluruh token dihapus dari `SecureStore` dan proteksi halaman RBAC pada `app/_layout.tsx` mengarahkan pengguna kembali ke `/(auth)/login`.
- Arsitektur OAuth 2.0 (*Authorization Code Flow + PKCE S256*) disiapkan pada `services/auth/oauthService.ts` menggunakan `expo-auth-session` dan `expo-crypto`. Fitur OAuth hanya aktif jika kredensial `EXPO_PUBLIC_OAUTH_CLIENT_ID`, `EXPO_PUBLIC_OAUTH_DISCOVERY_ISSUER`, dan endpoint backend dikonfigurasi (tidak membuat login OAuth palsu).

---

### SOAL 2 — Bagaimana aplikasi menangani offline, timeout, retry, dan error HTTP?

Aplikasi **IHSANKU** menerapkan arsitektur **Offline-First** yang mengembangkan fitur 7 kondisi jaringan Tahap 2 pada `context/AppContext.tsx` dan `components/common/OfflineSyncBanner.tsx`:
1. **Deteksi Jaringan:** Menggunakan **`expo-network`** (`services/offline/networkMonitor.ts`) untuk memantau status koneksi nyata (`isConnected`, `isInternetReachable`, dan jenis jaringan), sekaligus mempertahankan panel uji 7 kondisi (`online`, `offline`, `saved_local`, `pending_sync`, `sync_success`, `sync_failed`, `conflict`).
2. **Penyimpanan Lokal & Antrean Sinkronisasi:** Saat offline, data input langsung disimpan secara lokal ke `AsyncStorage` (`@ihsanku_cached_entities_v3` & `@ihsanku_sync_queue_v3`) melalui `SyncQueueManager` (`services/offline/syncQueueManager.ts`) dengan penanda `syncStatus: 'pending_local'` dan header unik **`X-Idempotency-Key`** untuk mencegah duplikasi data.
3. **Timeout & Retry:** Setiap request pada `services/api/httpClient.ts` dibatasi timeout menggunakan `AbortController` (`EXPO_PUBLIC_API_TIMEOUT_MS`, default `12000 ms`). Retry otomatis dengan **Exponential Backoff + Jitter** (maksimum 3 percobaan) hanya dijalankan untuk error jaringan sementara, timeout, serta HTTP `408`, `429`, dan `500–504` pada operasi yang aman/idempotent.
4. **Penanganan Error HTTP & Konflik:** Error dipetakan terpusat menjadi `ApiError` (`400` validasi tanpa retry, `401` auto-refresh token, `403`/`404` error akses/resource tanpa retry, `408`/`429`/`500` retryable lalu masuk status `sync_failed` jika tetap gagal, dan `409 Conflict` memicu status `conflict` pada `OfflineSyncBanner` agar pengguna memilih **Gunakan Data Lokal** atau **Gunakan Data Server**).
5. **Sinkronisasi Otomatis:** Saat koneksi kembali online atau aplikasi kembali aktif dari background (`AppState`), `triggerManualSync()` memproses antrean secara berurutan dengan lock `isSyncingRef` agar tidak terjadi sinkronisasi ganda.

---

### SOAL 3 — Bagaimana proses asynchronous mencegah blocking dan ANR?

Untuk menjaga *UI thread* dan *JS thread* tetap responsif serta mencegah *Application Not Responding* (ANR):
1. **Operasi I/O Non-Blocking (`async/await`, `Promise`, `try/catch/finally`):** Seluruh pemanggilan REST API (`httpClient.ts`), baca/tulis token (`SecureStore`), cache & antrean offline (`AsyncStorage`), pengecekan jaringan (`expo-network`), dan GPS (`expo-location`) dieksekusi secara asinkron dengan blok `try/catch/finally` sehingga indikator *loading* selalu berakhir bersih tanpa *unhandled rejection*.
2. **Umpan Balik UI Non-Blocking:** Selama proses berjalan (seperti login di `app/(auth)/login.tsx`, sinkronisasi di `OfflineSyncBanner.tsx`, atau pembacaan GPS di `patrol-lbs.tsx`), komponen menampilkan `ActivityIndicator` / status loading dan menonaktifkan tombol sementara agar mencegah klik berulang. Penyimpanan cache ke `AsyncStorage` di `AppContext.tsx` juga di-*debounce* (`400 ms`) sehingga tidak membebani main thread pada setiap perubahan state.
3. **Throttling Sensor & Pembersihan Listener:** Pembacaan `Accelerometer` dan `Gyroscope` pada `services/device/sensorService.ts` dibatasi interval `300 ms` agar tidak memicu *re-render* berlebih. Seluruh listener (`AppState`, `expo-network`, `expo-notifications`, sensor, dan timer timeout `AbortController`) dibersihkan pada cleanup `useEffect` dan sensor dihentikan otomatis saat aplikasi berpindah ke `background`/`inactive` untuk mencegah *memory leak*.

---

### SOAL 4 — Bagaimana LBS, sensor, telephony, push notification, dan state lifecycle diintegrasikan?

1. **LBS (`expo-location` — `services/device/locationService.ts`):** Memeriksa layanan GPS aktif, meminta izin lokasi foreground, mengambil koordinat `latitude`, `longitude`, dan `accuracy` nyata (tanpa koordinat palsu), serta menghitung jarak Haversine ke titik referensi pesantren. Terintegrasi pada patroli asrama Musyrif (`app/(musyrif)/patrol-lbs.tsx`), lampiran lokasi pendukung opsional pada pengajuan izin (`app/(musyrif)/permission-request.tsx`, ditegaskan bukan bukti otomatis keluar/kembali), dan informasi lokasi pesantren di `app/(santri)/identity-card.tsx`.
2. **Sensor (`expo-sensors` — `services/device/sensorService.ts`):** Memeriksa ketersediaan `Accelerometer` dan `Gyroscope`, membaca sumbu `X, Y, Z` & magnitudo secara *real-time* untuk klasifikasi aktivitas patroli pada `patrol-lbs.tsx` dan `tahap3-lab.tsx`, serta otomatis berhenti saat komponen dilepas atau aplikasi ke background.
3. **Telephony (`Linking` — `services/communication/telephonyService.ts`):** Memvalidasi nomor telepon dan membuka dialer (`tel:`) atau SMS (`sms:`) dengan pemeriksaan `canOpenURL()`. Terintegrasi pada `app/(wali)/child-profile.tsx` (kontak Ustadz, Musyrif, Pesantren), `app/(wali)/health.tsx` (Call Center UKS 24 Jam), `app/(musyrif)/student-detail.tsx` (Wali Santri), dan `app/(santri)/identity-card.tsx`.
4. **Notifikasi (`expo-notifications` — `services/communication/notificationService.ts`):** Mengelola izin notifikasi, channel Android, *Local Notification* otomatis saat ada setoran tahfidz/pelanggaran/izin/pembayaran baru, tombol uji pada `app/(wali)/notifications.tsx`, dan listener navigasi di `app/_layout.tsx` saat notifikasi diketuk. Arsitektur `getExpoPushTokenAsync` disiapkan untuk remote push apabila `EXPO_PUBLIC_EAS_PROJECT_ID`, server pengirim, dan development build tersedia.
5. **App Lifecycle (`AppState` — `services/lifecycle/lifecycleService.ts`):** Terintegrasi pada `AppContext.tsx` untuk menangani transisi `active`, `background`, dan `inactive`: menyimpan state ke `AsyncStorage` dan menghentikan sensor saat background, serta mengecek jaringan, memverifikasi token, dan melanjutkan sinkronisasi antrean saat aplikasi kembali `active`.

---

### SOAL 5 — Apa kontribusi setiap anggota dan bagaimana source code dikelola?

**Rancangan Pembagian Kontribusi (Kelompok Tim Abu):**
- **Ilham Antonika Wijaya (202410370110452 — Ketua):** Arsitektur Tahap 3, `AppContext.tsx`, REST API Client (`httpClient.ts`, `endpoints.ts`, `mockApiAdapter.ts`), konfigurasi `env.ts`/`app.json`/`package.json`, dan integrasi branch Git.
- **Muhammad Fayyad Hudzaqi (202410370110450):** DTO strict & JSON parser (`types/api/*`), autentikasi JWT & `expo-secure-store` (`tokenStorage.ts`, `authService.ts`), arsitektur OAuth 2.0 PKCE (`oauthService.ts`), RBAC route guard, serta dokumentasi API & Autentikasi.
- **Abu Bakar Hadun (202410370110477):** Modul Offline-First & Async (`networkMonitor.ts`, `syncQueueManager.ts`), kebijakan timeout/retry/idempotency, peningkatan `OfflineSyncBanner.tsx`, serta dokumentasi `OFFLINE_SYNC.md`.
- **Abid Abdullah Ghani (202410370110485):** Modul LBS & Sensor (`locationService.ts`, `sensorService.ts`), layar `patrol-lbs.tsx`, integrasi lokasi pada `permission-request.tsx` & `identity-card.tsx`, serta dokumentasi `LBS_SENSOR.md`.
- **Rifat Akmal Setianto (202410370110494):** Modul Telephony (`telephonyService.ts`), Notifikasi (`notificationService.ts`), Lifecycle (`lifecycleService.ts`), integrasi kontak/UKS/notifikasi, layar pengujian `tahap3-lab.tsx`, serta dokumentasi komunikasi, lifecycle, dan pengujian.
*(Catatan: Pembagian di atas adalah rancangan pembagian kerja kelompok, bukan catatan riwayat commit Git yang belum terjadi.)*

**Pengelolaan Source Code dengan Git:**
- Menggunakan `.gitignore` untuk mengecualikan `node_modules/`, `.expo/`, `.env`, berkas kunci/sertifikat, dan `.DS_Store`, serta menyediakan `.env.example` sebagai template aman.
- Menerapkan *Feature Branch Workflow* (`main` stabil, `develop` integrasi, serta branch fitur seperti `feat/api-auth`, `feat/offline-sync`, `feat/lbs-sensor`, `feat/comm-lifecycle`, `docs/tahap-3`) tanpa menghapus riwayat commit Tahap 2.
- Pesan commit mengikuti *Conventional Commits* (`feat(...)`, `fix(...)`, `docs(...)`) dan setiap penggabungan branch diverifikasi melalui `npm run typecheck` dan `npx expo-doctor`.

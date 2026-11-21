# IHSANKU — Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri
**Tugas Besar Mata Kuliah Pemrograman Mobile — Tahap 3: Development (API, LBS, Sensor, dan Komunikasi)**  
**Program Studi S-1 Informatika — Fakultas Teknik — Universitas Muhammadiyah Malang (UMM)**

### Tim Pengembang (Kelompok Tim Abu)
| Nama Mahasiswa | NIM |
| :--- | :--- |
| **Muhammad Fayyad Hudzaqi** | `202410370110450` |
| **Ilham Antonika Wijaya** *(Ketua)* | `202410370110452` |
| **Abu Bakar Hadun** | `202410370110477` |
| **Abid Abdullah Ghani** | `202410370110485` |
| **Rifat Akmal Setianto** | `202410370110494` |

---

## 1. Ringkasan Pengembangan Tahap 2 → Tahap 3
Project **APP-IHSANKU-TAHAP-3** merupakan kelanjutan langsung dari **APP-IHSANKU-Tahap-2** dengan mempertahankan 100% identitas visual Emerald Green (`#065F46`), seluruh 5 role (**Ustadz, Musyrif, Wali Santri, Pimpinan, Santri**), 36 screen Tahap 2, *Interactive Onboarding*, dan banner 7 kondisi offline, lalu memperluasnya dengan implementasi nyata 5 checklist wajib Tahap 3:

1. **Repository Git & Kebersihan Project:** `.gitignore`, `.env.example`, pembersihan `.DS_Store`/`.expo/`, dan 9 dokumen teknis Tahap 3.
2. **REST API Client & JWT/OAuth:** Arsitektur terpusat (`config/env.ts`, `types/api/*`, `services/api/*`, `services/auth/*`, `services/repositories/*`), DTO strict TypeScript + JSON runtime parser, penyimpanan JWT aman via `expo-secure-store`, *automatic Bearer injection*, *single-flight HTTP 401 refresh*, RBAC route guard, serta arsitektur OAuth 2.0 + PKCE (`expo-auth-session` + `expo-crypto`).
3. **Async & Offline-First Handling:** Deteksi jaringan nyata via `expo-network`, antrean sinkronisasi persisten di `AsyncStorage` (`SyncQueueManager`), `X-Idempotency-Key`, *request timeout* (`AbortController`), *retry + exponential backoff*, penanganan HTTP `400/401/403/404/408/409/429/500`, serta integrasi penuh dengan `OfflineSyncBanner`.
4. **LBS & Sensor Perangkat:** Pengambilan koordinat GPS nyata (`expo-location`) untuk patroli asrama Musyrif (`app/(musyrif)/patrol-lbs.tsx`), lampiran lokasi pendukung perizinan (`permission-request.tsx`), dan jarak referensi lokasi pesantren (`identity-card.tsx`), serta pembacaan real-time `Accelerometer` & `Gyroscope` (`expo-sensors`) dengan auto-cleanup.
5. **Telephony, Notifikasi & App Lifecycle:** Komunikasi Telepon & SMS via `Linking` pada halaman kontak pembimbing, UKS, detail santri, dan kartu santri; `expo-notifications` (local notification teruji + deep-link navigasi + arsitektur Expo Push Token); serta pengelolaan `AppState` (`active`, `background`, `inactive`) yang menyimpan data, menghentikan sensor, dan melanjutkan sinkronisasi saat resume.

---

## 2. Struktur Direktori Terbaru (`APP-IHSANKU-TAHAP-3`)

```text
APP-IHSANKU-TAHAP-3/
├── .gitignore
├── .env.example
├── app.json
├── package.json
├── tsconfig.json
├── config/
│   └── env.ts                                # Konfigurasi Base URL, timeout, OAuth, EAS & referensi pesantren
├── types/
│   └── api/
│       ├── common.ts                         # HttpMethod, ApiResponse<T>, ApiError, ApiRequestLog
│       ├── dto.ts                            # Kontrak DTO strict untuk seluruh entitas IHSANKU
│       └── parsers.ts                        # Validator runtime JSON & mapper DTO <-> Domain Model
├── services/
│   ├── storageService.ts                     # Wrapper AsyncStorage (data non-sensitif)
│   ├── api/
│   │   ├── endpoints.ts                      # Registry endpoint REST API terpusat
│   │   ├── httpClient.ts                     # Centralized HTTP client (fetch, timeout, retry, 401 refresh, log masking)
│   │   └── mockApiAdapter.ts                 # Mock API Adapter JSON realistis & simulasi error HTTP
│   ├── auth/
│   │   ├── tokenStorage.ts                   # Penyimpanan token JWT aman via expo-secure-store
│   │   ├── authService.ts                    # Login, Refresh, Restore Session, Logout, RBAC guard
│   │   └── oauthService.ts                   # Arsitektur OAuth 2.0 Authorization Code + PKCE
│   ├── repositories/
│   │   └── ihsankuRepository.ts              # Repository data lintas 5 role IHSANKU
│   ├── offline/
│   │   ├── networkMonitor.ts                 # Deteksi koneksi nyata via expo-network
│   │   └── syncQueueManager.ts               # Antrean sinkronisasi persisten + idempotency + resolusi konflik
│   ├── device/
│   │   ├── locationService.ts                # expo-location (izin, GPS aktif, koordinat, Haversine)
│   │   └── sensorService.ts                  # expo-sensors (Accelerometer & Gyroscope + auto-cleanup)
│   ├── communication/
│   │   ├── telephonyService.ts               # Validasi nomor & Linking tel:/sms:
│   │   └── notificationService.ts            # expo-notifications (local notif, deep-link, arsitektur push token)
│   └── lifecycle/
│       └── lifecycleService.ts               # AppState listener (active/background/inactive)
├── app/
│   ├── _layout.tsx                           # Root layout, RBAC route guard & notification tap deep-link
│   ├── index.tsx                             # Splash screen & pemulihan sesi SecureStore
│   ├── (auth)/                               # Login (JWT/OAuth) & Forgot Password
│   ├── (ustadz)/                             # 9 screen Ustadz (Tahap 2 dipertahankan)
│   ├── (musyrif)/                            # 7 screen Musyrif + patrol-lbs.tsx (Baru Tahap 3)
│   ├── (wali)/                               # 10 screen Wali (Telephony & Notifications terintegrasi)
│   ├── (pimpinan)/                           # 7 screen Pimpinan (Tahap 2 dipertahankan)
│   ├── (santri)/                             # 4 screen Santri (LBS & Telephony terintegrasi)
│   └── (shared)/
│       └── tahap3-lab.tsx                    # Pusat demonstrasi & pengujian 8 modul Tahap 3
├── components/                               # AppHeader (+ tombol Lab T3), OfflineSyncBanner, RoleBottomNav, dll.
├── constants/                                # Palet warna Emerald Green, spacing, typography
├── context/
│   └── AppContext.tsx                        # State terpusat terintegrasi API, Auth, Offline, Notif & Lifecycle
├── data/
│   └── mockData.ts                           # Entitas domain & data awal 5 role
└── docs/                                     # Dokumentasi Tahap 2 + 9 dokumen teknis Tahap 3
```

---

## 3. Instalasi, Konfigurasi & Menjalankan Aplikasi

1. **Masuk ke direktori project dan instal dependency:**
   ```bash
   cd APP-IHSANKU-TAHAP-3
   npm install
   npx expo install expo-secure-store expo-network expo-location expo-sensors expo-notifications expo-auth-session expo-crypto expo-web-browser
   ```
2. **Salin template environment variable:**
   ```bash
   cp .env.example .env
   ```
   Secara default `EXPO_PUBLIC_API_MODE=mock` aktif sehingga seluruh endpoint dapat langsung diuji tanpa server eksternal. Ubah ke `remote` dan atur `EXPO_PUBLIC_API_BASE_URL` saat menghubungkan ke backend produksi.
3. **Verifikasi kesehatan project dan TypeScript:**
   ```bash
   npx expo-doctor
   npm run typecheck
   ```
4. **Jalankan Expo Development Server:**
   ```bash
   npx expo start
   ```
5. **Pengujian:**
   - Buka aplikasi menggunakan **Expo Go** di perangkat fisik Android/iOS untuk menguji GPS nyata, Accelerometer/Gyroscope, Dialer/SMS, Local Notification, dan `AppState`.
   - Ketuk tombol **`Lab T3`** pada *App Header* di halaman mana pun untuk membuka halaman pengujian terpadu 8 fitur Tahap 3 (`app/(shared)/tahap3-lab.tsx`).

---

## 4. Daftar Dokumentasi Teknis Tahap 3
- [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md)
- [`docs/AUTHENTICATION.md`](docs/AUTHENTICATION.md)
- [`docs/OFFLINE_SYNC.md`](docs/OFFLINE_SYNC.md)
- [`docs/LBS_SENSOR.md`](docs/LBS_SENSOR.md)
- [`docs/TELEPHONY_NOTIFICATION.md`](docs/TELEPHONY_NOTIFICATION.md)
- [`docs/APP_LIFECYCLE.md`](docs/APP_LIFECYCLE.md)
- [`docs/CHANGELOG_TAHAP_3.md`](docs/CHANGELOG_TAHAP_3.md)
- [`docs/TESTING_TAHAP_3.md`](docs/TESTING_TAHAP_3.md)
- [`docs/TEAM_CONTRIBUTION.md`](docs/TEAM_CONTRIBUTION.md) *(termasuk 5 jawaban siap salin untuk Draft Editor Tahap 3)*

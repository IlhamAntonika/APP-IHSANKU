# CHANGELOG PERUBAHAN — TAHAP 2 KE TAHAP 3 (IHSANKU)

## Ringkasan Rilis `v3.0.0` (Kelanjutan dari `APP-IHSANKU-Tahap-2`)

### 1. File Baru yang Ditambahkan
- **Konfigurasi & Repo:** `.gitignore`, `.env.example`, `config/env.ts`
- **API Types & Parsers:** `types/api/common.ts`, `types/api/dto.ts`, `types/api/parsers.ts`
- **Services API & Auth:** `services/api/endpoints.ts`, `services/api/httpClient.ts`, `services/api/mockApiAdapter.ts`, `services/auth/tokenStorage.ts`, `services/auth/authService.ts`, `services/auth/oauthService.ts`, `services/repositories/ihsankuRepository.ts`
- **Services Offline, LBS, Sensor, Komunikasi & Lifecycle:** `services/offline/networkMonitor.ts`, `services/offline/syncQueueManager.ts`, `services/device/locationService.ts`, `services/device/sensorService.ts`, `services/communication/telephonyService.ts`, `services/communication/notificationService.ts`, `services/lifecycle/lifecycleService.ts`
- **Halaman Baru:** `app/(musyrif)/patrol-lbs.tsx`, `app/(shared)/tahap3-lab.tsx`
- **Dokumentasi Baru:** `docs/API_DOCUMENTATION.md`, `docs/AUTHENTICATION.md`, `docs/OFFLINE_SYNC.md`, `docs/LBS_SENSOR.md`, `docs/TELEPHONY_NOTIFICATION.md`, `docs/APP_LIFECYCLE.md`, `docs/CHANGELOG_TAHAP_3.md`, `docs/TESTING_TAHAP_3.md`, `docs/TEAM_CONTRIBUTION.md`

### 2. File Tahap 2 yang Dikembangkan (Tanpa Menghapus Fitur Lama)
- `package.json` & `app.json` (penambahan dependency & konfigurasi izin/plugin Expo SDK 58)
- `data/mockData.ts` (ekstensi tipe opsional untuk lokasi pendukung perizinan, metadata sync queue, dan `PatrolLocationLog`)
- `services/storageService.ts` (penambahan `removeItem`)
- `context/AppContext.tsx` (integrasi penuh API Client, JWT/SecureStore, SyncQueueManager, `expo-network`, `expo-notifications`, dan `AppState`)
- `app/_layout.tsx` (penambahan RBAC route guard & deep-link tap notifikasi)
- `app/index.tsx` (pemulihan sesi token otomatis dari `SecureStore`)
- `app/(auth)/login.tsx` (login melalui `AuthService` + status OAuth 2.0 PKCE)
- `components/navigation/AppHeader.tsx` (penambahan tombol akses `Lab T3`)
- `components/common/OfflineSyncBanner.tsx` (integrasi `expo-network` & `SyncQueueManager` nyata)
- `app/(musyrif)/dashboard.tsx`, `app/(musyrif)/permission-request.tsx`, `app/(musyrif)/student-detail.tsx`
- `app/(wali)/child-profile.tsx`, `app/(wali)/health.tsx`, `app/(wali)/notifications.tsx`
- `app/(santri)/identity-card.tsx`
- `README.md`

### 3. Dependency Expo SDK 58 yang Ditambahkan
`expo-secure-store`, `expo-network`, `expo-location`, `expo-sensors`, `expo-notifications`, `expo-auth-session`, `expo-crypto`, `expo-web-browser`.

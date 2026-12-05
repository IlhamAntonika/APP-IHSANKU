# CHANGELOG PERUBAHAN — TAHAP 3 KE TAHAP 4 (IHSANKU)

## Ringkasan Rilis `v4.0.0` (Kelanjutan dari `APP-IHSANKU-TAHAP-3`)

Rilis Tahap 4 berfokus pada **testing, profiling, keamanan, dan aksesibilitas** tanpa menghapus fitur Tahap 1–3. Seluruh 36+ screen, 5 role, REST API/JWT/OAuth, offline-first, LBS/sensor, telephony, notifikasi, dan lifecycle dipertahankan.

### 1. File Baru

**Infrastruktur pengujian**
- `jest.setup.ts` — mock modul native Expo (SecureStore, AsyncStorage, Network, Location, Sensors, Notifications, Battery, Crypto)
- `__tests__/` — 22 suite, 129 test (API, auth, offline, device, communication, lifecycle, repository, performance, security, accessibility, UI, storage, utils)
- `docs/evidence/` — `jest-results.json`, `TEST_RUN_LOG.txt`, `COVERAGE_RUN_LOG.txt`, `coverage/coverage-summary.json`

**Instrumentasi & audit**
- `services/performance/performanceMonitor.ts` — frame rate sampler, React Profiler recorder, CPU task budget, heap snapshot
- `services/security/securityAudit.ts` — 8 kontrol keamanan + skor
- `services/accessibility/accessibilityAudit.ts` — kontras WCAG, target sentuh, checklist manual + skor
- `utils/urlSafety.ts` — validasi HTTPS & sanitasi tautan eksternal
- `constants/tahap4Data.ts` — snapshot hasil uji, daftar bug, ambang profiling, panduan perangkat
- `app/(shared)/tahap4-lab.tsx` — Lab T4: test summary, profiling FPS/render/CPU/memori/baterai, audit keamanan & aksesibilitas, bug tracker, panduan

**Dokumentasi Tahap 4**
- `docs/TEST_PLAN_TAHAP_4.md`, `docs/TESTING_TAHAP_4.md`, `docs/BUG_TRACKER_TAHAP_4.md`, `docs/PROFILING_REPORT_TAHAP_4.md`, `docs/SECURITY_ACCESSIBILITY.md`, `docs/CHANGELOG_TAHAP_4.md`

### 2. File Tahap 3 yang Dikembangkan

- `package.json` — versi 4.0.0, dependency `expo-battery`, devDependencies Jest/jest-expo/RNTL/test-renderer, scripts `test`, `test:watch`, `test:coverage`, `test:ci`, konfigurasi Jest & coverage.
- `app.json` — slug `ihsanku-tahap-4`, versi `4.0.0`.
- `tsconfig.json` — menambahkan `types: ["jest", "node", "react"]` agar TypeScript strict mengenali global test.
- `components/navigation/AppHeader.tsx` — tombol Lab T4 (menggantikan Lab T3 di header; Lab T3 tetap dapat diakses dari dalam Lab T4), target sentuh 48 dp.
- `app/(shared)/tahap3-lab.tsx` — role/label/state aksesibilitas pada chip simulasi & tombol bersihkan log, target sentuh 48 dp.
- `app/(musyrif)/dashboard.tsx` — menu “Lab Tahap 4”.
- `types/api/common.ts` — kode error `INSECURE_TRANSPORT`.
- `services/api/httpClient.ts` — gerbang HTTPS sebelum `fetch`, ekspor `sanitizeHeadersForLog`, redaksi `X-Api-Key`.
- `docs/TEAM_CONTRIBUTION.md` — tanggung jawab Tahap 4 + 5 jawaban Draft Editor Tahap 4.
- `README.md` — ringkasan, struktur, instalasi, hasil pengujian Tahap 4.

### 3. Bug yang Diperbaiki

| ID | Perbaikan |
| :--- | :--- |
| BUG-T4-01 | Tombol aksi header 38 → 48 dp |
| BUG-T4-02 | Chip Lab T3 diberi role/label/state + target 48 dp |
| BUG-T4-03 | Target sentuh tombol “Bersihkan” log API |
| BUG-T4-04 | Tolak HTTP non-lokal pada mode remote (`INSECURE_TRANSPORT`) |
| BUG-T4-05 | Redaksi header diekspor & dipusatkan agar dapat diaudit |
| BUG-T4-06 | Throttle progress sampler FPS agar tidak menciptakan jank |
| BUG-T4-07 | Redaksi `X-Api-Key` pada log |

### 4. Dependency Baru

**Runtime:** `expo-battery@~58.0.4`  
**Development:** `jest@^30.5.2`, `jest-expo@~58.0.16`, `@testing-library/react-native@^14.1.1`, `test-renderer@^1.3.2`, `@types/jest@^30.0.0`, `@react-native/jest-preset@^0.88.1`

### 5. Hasil Verifikasi Rilis

- `npm run typecheck` → 0 error
- `npm test` → **129/129 lulus (22 suite)**
- Coverage → statements 66,17%, lines 66,75%, functions 55,33%, branches 51,94%
- Audit keamanan → 100/100 (mode mock)
- Audit aksesibilitas → 100/100 (14 pemeriksaan otomatis)

> Catatan: pengukuran native CPU/memori/baterai dan checklist TalkBack/font scaling dijalankan pada perangkat fisik melalui Lab T4 (prosedur pada `docs/PROFILING_REPORT_TAHAP_4.md` dan `docs/SECURITY_ACCESSIBILITY.md`).

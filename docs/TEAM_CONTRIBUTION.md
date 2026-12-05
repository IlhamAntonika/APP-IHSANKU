# KONTRIBUSI TIM & JAWABAN DRAFT EDITOR — IHSANKU TAHAP 4

> **Catatan transparansi:** pembagian di bawah merupakan rancangan tanggung jawab teknis Kelompok Tim Abu untuk Tahap 4 (Testing dan Profiling), bukan catatan riwayat commit remote.

## 1. Rancangan Pembagian Tugas Tahap 4

| No | Nama Mahasiswa | NIM | Tanggung Jawab Teknis Tahap 4 |
| :---: | :--- | :---: | :--- |
| 1 | **Ilham Antonika Wijaya** *(Ketua)* | `202410370110452` | Koordinasi pengujian & integrasi; konfigurasi Jest/jest-expo/RNTL, scripts `test`, `test:coverage`, `test:ci`; pengujian API client (`__tests__/api/httpClient.test.ts`, `mockApiAdapter.test.ts`); hardening HTTPS `httpClient.ts`; verifikasi typecheck; penyusunan `TESTING_TAHAP_4.md`. |
| 2 | **Muhammad Fayyad Hudzaqi** | `202410370110450` | Pengujian autentikasi & DTO (`__tests__/auth/*`, `__tests__/api/parsers.test.ts`), audit keamanan (`services/security/securityAudit.ts`, `utils/urlSafety.ts`), pengujian keamanan & RBAC, penyusunan `SECURITY_ACCESSIBILITY.md` bagian keamanan. |
| 3 | **Abu Bakar Hadun** | `202410370110477` | Pengujian async/offline (`__tests__/offline/syncQueueManager.test.ts`, `networkMonitor.test.ts`, `__tests__/services/storageService.test.ts`), pengujian retry/timeout/backoff, penyusunan matriks test async pada `TEST_PLAN_TAHAP_4.md`. |
| 4 | **Abid Abdullah Ghani** | `202410370110485` | Pengujian LBS/sensor (`__tests__/device/*`), pengujian telephony & notifikasi (`__tests__/communication/*`), checklist manual GPS/sensor/dialer pada perangkat, kontribusi profil baterai & memori di `PROFILING_REPORT_TAHAP_4.md`. |
| 5 | **Rifat Akmal Setianto** | `202410370110494` | Instrumentasi performa (`services/performance/performanceMonitor.ts`), halaman `app/(shared)/tahap4-lab.tsx`, audit aksesibilitas (`services/accessibility/accessibilityAudit.ts`), pengujian UI `__tests__/components/*`, penyusunan `TESTING_TAHAP_4.md`, `BUG_TRACKER_TAHAP_4.md`, dan `PROFILING_REPORT_TAHAP_4.md`. |

*(Pembagian ini adalah rancangan kerja kelompok; riwayat commit dikelola melalui Git dengan Conventional Commits.)*

---

## 2. Jawaban 5 Soal Draft Editor Tahap 4 (Siap Salin)

### SOAL 1 — Apa saja test case yang dijalankan dan bagaimana hasilnya?

Pengujian Tahap 4 pada aplikasi **IHSANKU** menggunakan **Jest 30 + jest-expo 58 + React Native Testing Library 14** dengan **22 suite dan 129 test otomatis**, serta matriks test case manual untuk perangkat fisik. Test case otomatis dikelompokkan menjadi:

1. **Unit test:** parser DTO & validasi JSON (`types/api/parsers.ts`), pemetaan status HTTP & `ApiError`, formatter Rupiah/masking, sanitasi URL, perhitungan jarak Haversine, klasifikasi gerakan sensor, ringkasan frame rate/CPU/heap, serta rasio kontras WCAG.
2. **Integration/API test:** `httpClient` mode mock & remote (`fetch` di-mock), retry exponential backoff pada HTTP 500, timeout `AbortController`, auto-refresh 401 *single-flight*, idempotency key pada POST, konflik HTTP 409, proteksi Bearer token, login mock, dan penolakan transport HTTP non-lokal.
3. **Async/offline test:** antrean `SyncQueueManager` (persistensi AsyncStorage, status `synced/failed/conflict`, `retryCount`), deteksi jaringan `expo-network`, serta pengujian async menggunakan fake timers (`advanceTimersByTimeAsync`).
4. **UI/component test:** `AppButton` (press/disabled), `SegmentedTabs` (state selected), `AppInput` (onChangeText & error), `StatusBadge` (label + ikon untuk 4 tone) dengan query role/label aksesibilitas.
5. **Security & accessibility test:** 8 kontrol keamanan (HTTPS, redaksi header, sanitasi tautan, validasi telepon, pemisahan SecureStore/AsyncStorage) dan 14 pemeriksaan aksesibilitas otomatis (9 pasangan kontras WCAG + 5 target sentuh).

**Hasil eksekusi terakhir (3 Desember 2026):**

```text
Test Suites: 22 passed, 22 total
Tests:       129 passed, 129 total
Snapshots:   0 total
Time:        ±5,6 s
```

- `npm run typecheck` (`tsc --noEmit`, strict) → **0 error**.
- Coverage: **66,17% statement**, **66,75% line**, **55,33% function**, **51,94% branch** (diukur pada folder `services/`, `components/`, `types/api/`, `utils/`, `config/`).
- Audit keamanan otomatis → **100/100** (8/8 kontrol lulus pada mode mock).
- Audit aksesibilitas otomatis → **100/100** (14/14 pemeriksaan lulus).

Bukti lengkap tersimpan di `docs/evidence/jest-results.json`, `docs/evidence/TEST_RUN_LOG.txt`, `docs/evidence/COVERAGE_RUN_LOG.txt`, dan `docs/evidence/coverage/coverage-summary.json`. Test case manual perangkat (GPS, sensor, dialer/SMS, notifikasi, TalkBack, font scaling, ANR low-memory, baterai 30 menit) didokumentasikan pada `docs/TEST_PLAN_TAHAP_4.md` dan dijalankan melalui Lab T4.

---

### SOAL 2 — Bug, jank, freezing, memory leak, atau ANR apa yang ditemukan?

Tahap 4 menemukan **7 bug nyata**; seluruhnya diperbaiki dan diverifikasi ulang (detail pada `docs/BUG_TRACKER_TAHAP_4.md`):

1. **BUG-T4-04 (Kritis, keamanan jaringan):** mode remote dapat mengirim header `Authorization: Bearer` melalui URL `http://` non-lokal karena base URL tidak divalidasi. **Perbaikan:** `utils/urlSafety.ts#isSecureUrl()` mewajibkan HTTPS (HTTP hanya untuk localhost/emulator), dan `httpClient` menolak request dengan `ApiError INSECURE_TRANSPORT` sebelum `fetch` serta tanpa retry.
2. **BUG-T4-01 (Sedang, aksesibilitas):** tombol aksi `AppHeader` hanya 38 dp (< 48 dp design system). **Perbaikan:** `minHeight: TouchTarget.minSize` (48 dp).
3. **BUG-T4-02 (Sedang, aksesibilitas):** chip simulasi error di Lab T3 tidak memiliki `accessibilityRole`, label, dan state `selected`, serta tingginya ±30 dp sehingga sulit dibaca pembaca layar dan ditekan. **Perbaikan:** role `button`, label dinamis, state selected, target 48 dp.
4. **BUG-T4-03 (Rendah, aksesibilitas):** tautan “Bersihkan” log API hanya berupa teks 12 sp tanpa area sentuh minimum. **Perbaikan:** area sentuh 44×44 + role/label.
5. **BUG-T4-05 (Rendah, keamanan logging):** logika redaksi header bersifat privat sehingga tidak dapat diaudit ulang. **Perbaikan:** fungsi diekspor dan kebijakan redaksi dipusatkan pada `SecurityAudit.redactSensitiveHeaders`.
6. **BUG-T4-06 (Sedang, performa):** instrumen pengukuran FPS berpotensi mengukur jank buatan sendiri karena memperbarui progress setiap frame (`setState` per frame). **Perbaikan:** progress di-throttle maksimum tiap 500 ms, sampler tunggal, dan penghentian sampler sebelumnya agar tidak tumpang tindih.
7. **BUG-T4-07 (Sedang, keamanan logging):** header `X-Api-Key` lolos dari redaksi karena pola hanya mencakup Authorization/Cookie/token/secret. **Perbaikan:** menambahkan pola `api-key`/`apikey`.

**Jank/freezing/ANR:** tidak ditemukan ANR pada jalur otomatis maupun crash. Seluruh I/O (REST API, AsyncStorage, SecureStore, GPS, sensor) berjalan asinkron dengan `try/catch/finally`, dan tombol dinonaktifkan saat loading. **Memory leak:** tidak ditemukan indikasi kebocoran; listener sensor, `AppState`, `expo-network`, notifikasi, dan timer dibersihkan pada cleanup `useEffect`, serta sensor dihentikan saat aplikasi masuk background/inactive. **Jank:** titik risiko utama adalah re-render konteks global ketika log API berubah dan render daftar panjang berbasis `ScrollView`; mitigasi & rekomendasi optimasi (FlatList, `React.memo`, pemecahan context) dicatat pada `docs/PROFILING_REPORT_TAHAP_4.md`.

---

### SOAL 3 — Bagaimana hasil API, UI, asynchronous, dan accessibility testing dibuktikan?

**API testing:** dibuktikan dengan 3 lapis pengujian pada `__tests__/api/` dan `__tests__/auth/`:
- Mode **mock** menguji kontrak endpoint nyata melalui `Mock API Adapter` (login JWT mock, daftar santri, proteksi Bearer, idempotency, simulasi 401 sekali pakai, HTTP 500).
- Mode **remote** memakai `fetch` yang di-mock untuk membuktikan injeksi header `Authorization`, pemetaan `data`, retry backoff 500→200, single-flight refresh 401, timeout `AbortController`, serta penolakan `INSECURE_TRANSPORT` tanpa memanggil `fetch`.
- Log request diuji tidak membocorkan token (`Authorization`, `Cookie`, `X-Api-Key` = `[REDACTED]`).

**UI testing:** dibuktikan dengan `@testing-library/react-native` pada `__tests__/components/`: tombol memanggil handler hanya saat aktif, tab mengumumkan `accessibilityState.selected`, input meneruskan `onChangeText`, pesan error tampil, dan `StatusBadge` selalu menampilkan teks+ikon (tidak hanya warna).

**Asynchronous testing:** dibuktikan dengan fake timers (`jest.useFakeTimers`, `advanceTimersByTimeAsync`) untuk delay Mock API 260 ms, retry exponential backoff, dan timeout 50 ms; serta pengujian antrean `SyncQueueManager` yang memverifikasi status `synced`, `failed` (+`retryCount`), dan `conflict` (HTTP 409) beserta persistensinya di AsyncStorage. Pengujian juga memastikan cleanup listener sensor mengembalikan `remove()`.

**Accessibility testing:** dibuktikan dengan `services/accessibility/accessibilityAudit.ts` yang menghitung rasio kontras memakai rumus luminans WCAG 2.1 (9 pasangan warna; seluruhnya ≥ 4,5:1 — mis. teks utama 17,85:1, teks muted 4,76:1, warning 4,51:1), memeriksa 5 target sentuh (≥44/48 dp), serta unit test perhitungan kontras (hitam-putih = 21:1). Hasil audit 100/100 ditampilkan langsung di Lab T4; checklist manual TalkBack/VoiceOver dan font scaling 200% disediakan untuk perangkat fisik.

**Bukti fisik:** hasil JSON Jest, log eksekusi, dan coverage tersimpan di `docs/evidence/` dan dapat dijalankan ulang dengan `npm test` / `npm run test:coverage`.

---

### SOAL 4 — Bagaimana hasil profiling CPU, memori, baterai, dan frame rate dianalisis?

Analisis profiling dilakukan dengan dua lapis: **instrumentasi in-app** dan **profiler native**.

1. **Instrumen in-app (`services/performance/performanceMonitor.ts` + Lab T4):**
   - **Frame rate:** `FrameRateSampler` mengambil delta `requestAnimationFrame` selama 5/10 detik, menghitung average FPS, slowest FPS, jumlah jank (>33,3 ms), frozen frame (>700 ms), estimasi dropped frame, dan skor kelancaran 0–100. Pengukuran stabil 60 frame menghasilkan ±60 FPS tanpa jank; frame 800 ms terdeteksi sebagai frozen frame.
   - **React render:** komponen pembungkus `React.Profiler` merekam `actualDuration` setiap commit; Lab T4 menampilkan total render, render lambat (>16,7 ms), rata-rata dan maksimum, sehingga render 300 baris dapat diuji terkontrol.
   - **CPU:** `measureTask()` mengukur durasi task JS berat (serialisasi + parsing 500 entitas) terhadap anggaran satu frame (16,7 ms). Sampel disimpan dan ditampilkan.
   - **Memori:** `readMemorySnapshot()` membaca `performance.memory` bila runtime mendukung. Pada Hermes, metrik native diarahkan ke Android Studio Memory Profiler; indikator kebocoran adalah heap yang terus naik setelah GC atau listener yang tetap aktif setelah layar ditutup.
   - **Baterai:** `expo-battery` membaca level, state pengisian, dan mode hemat daya; analisis drainase dilakukan dengan `adb shell dumpsys batterystats` pada skenario 30 menit (idle, GPS+sensor, sinkronisasi).
2. **Profiler native:** Android Studio Profiler (CPU Sample + Call Chart; Memory Heap Dump setelah GC), `adb shell dumpsys gfxinfo ... framestats` untuk frame/jank, dan React DevTools Profiler (Expo Dev Menu) untuk commit duration.
3. **Ambang analisis:** FPS ≥55 baik (45–54 jank ringan, <45 signifikan), render ≤16,7 ms, jank 0, frozen 0, heap idle <200 MB, drainase idle <10%/jam, ANR 0.
4. **Hasil & interpretasi:** hasil otomatis deterministik terdokumentasi pada `docs/PROFILING_REPORT_TAHAP_4.md` §4; tabel hasil perangkat disediakan pada §5 dan diisi dari Lab T4/Android Studio. Risiko teridentifikasi: re-render konteks global akibat log API, daftar `ScrollView` panjang, dan overhead dev mode; rekomendasi: `FlatList`, `React.memo`, pemecahan context, virtualisasi log, dan profiling release build.

---

### SOAL 5 — Perbaikan apa yang dilakukan berdasarkan hasil pengujian?

Berdasarkan hasil pengujian, dilakukan 7 perbaikan kode nyata:

1. **Keamanan transport:** `httpClient` sekarang menolak `http://` non-lokal pada mode remote dengan `ApiError INSECURE_TRANSPORT` sebelum data/token dikirim (`utils/urlSafety.ts`, `services/api/httpClient.ts`).
2. **Keamanan logging:** redaksi header diperluas ke `X-Api-Key`, fungsi sanitasi diekspor dan diuji ulang; kebijakan redaksi dipusatkan di `securityAudit.redactSensitiveHeaders`.
3. **Aksesibilitas header:** tombol aksi `AppHeader` dinaikkan dari 38 dp menjadi 48 dp (`TouchTarget.minSize`).
4. **Aksesibilitas chip Lab T3:** menambahkan `accessibilityRole="button"`, label dinamis, `accessibilityState.selected`, dan target sentuh 48 dp.
5. **Aksesibilitas tombol bersihkan log:** area sentuh 44×44 + role/label.
6. **Performa instrumen:** progress sampling FPS di-throttle 500 ms dan sampler dibuat single-instance agar pengukuran tidak menciptakan jank sendiri.
7. **Kualitas pengujian:** perbaikan konfigurasi TypeScript untuk global Jest (`types`), penyesuaian RNTL v14 async API, isolasi mock `Linking`, dan penetapan `AppState.currentState` pada test lifecycle.

Selain itu, ditambahkan halaman **Lab T4** yang menyatukan hasil test, profiling, audit keamanan/aksesibilitas, dan daftar bug dalam satu dashboard, sehingga setiap perbaikan dapat diverifikasi ulang. Seluruh test regresi lulus: **129/129 test, 22/22 suite, 0 error TypeScript**, dengan audit keamanan dan aksesibilitas otomatis masing-masing **100/100**.

---

## 3. Pengelolaan Source Code

- Branch fitur Tahap 4: `feat/testing-infra`, `feat/profiling-lab`, `fix/security-a11y`, `docs/tahap-4`.
- Conventional Commits: `test(...)`, `feat(...)`, `fix(...)`, `docs(...)`.
- Setiap merge diverifikasi dengan `npm run typecheck`, `npm test`, dan `npm run test:coverage`.
- Bukti pengujian (`docs/evidence/`) disertakan dalam repository agar hasil dapat direproduksi.

# BUG TRACKER — IHSANKU TAHAP 4

**Periode pengujian:** 3 Desember 2026  
**Metode penemuan:** audit statis, unit/integration test, audit keamanan & aksesibilitas otomatis, dan review manual.

---

## 1. Ringkasan

| ID | Judul | Severity | Area | Status | Verifikasi |
| :--- | :--- | :---: | :--- | :---: | :--- |
| BUG-T4-01 | Tombol aksi AppHeader hanya 38 dp | Sedang | Aksesibilitas | **FIXED & VERIFIED** | Audit A11Y-TARGET-04 |
| BUG-T4-02 | Chip simulasi error Lab T3 tidak terbaca pembaca layar | Sedang | Aksesibilitas | **FIXED & VERIFIED** | Audit A11Y-01/02/05 |
| BUG-T4-03 | Tautan “Bersihkan” log API target sentuh terlalu kecil | Rendah | Aksesibilitas | **FIXED & VERIFIED** | Audit target sentuh |
| BUG-T4-04 | Mode remote dapat mengirim token via HTTP non-lokal | **Kritis** | Keamanan jaringan | **FIXED & VERIFIED** | TC-API-06, TC-SEC-05 |
| BUG-T4-05 | Logika redaksi header privat & tidak dapat diaudit | Rendah | Keamanan logging | **FIXED & VERIFIED** | TC-API-08, TC-SEC-03 |
| BUG-T4-06 | Instrumen FPS berpotensi mengukur jank buatan sendiri | Sedang | Performa | **FIXED & VERIFIED** | Review performa Lab T4 |
| BUG-T4-07 | Header `X-Api-Key` tidak diredaksi pada log | Sedang | Keamanan logging | **FIXED & VERIFIED** | TC-API-08, TC-SEC-03 |

Tidak ada bug berstatus terbuka. Tidak ditemukan crash/ANR pada jalur otomatis.

---

## 2. Detail Bug & Perbaikan

### BUG-T4-01 — Tombol aksi AppHeader 38 dp
- **Deskripsi:** `styles.actionPill` memakai `minHeight: 38`, di bawah standar design system 48 dp dan WCAG 2.5.5 (44 dp).
- **Dampak:** Target sentuh sulit ditekan, terutama pada layar kecil dan pengguna dengan keterbatasan motorik.
- **Akar masalah:** Nilai hardcode tidak merujuk `TouchTarget.minSize`.
- **Perbaikan:** `components/navigation/AppHeader.tsx` → `minHeight: TouchTarget.minSize` (48 dp).
- **Verifikasi:** `runAccessibilityAudit()` A11Y-TARGET-04 lulus; pengujian TalkBack manual.

### BUG-T4-02 — Chip Lab T3 tanpa metadata aksesibilitas
- **Deskripsi:** `TouchableOpacity` chip simulasi error tidak memiliki `accessibilityRole`, `accessibilityLabel`, `accessibilityState.selected`, dan tinggi ±30 dp.
- **Dampak:** Pembaca layar membacakan elemen tanpa konteks; pilihan simulasi aktif tidak diumumkan.
- **Perbaikan:** `app/(shared)/tahap3-lab.tsx` → role `button`, label dinamis (`Simulasi error HTTP ...`), state `selected`, `minHeight: TouchTarget.minSize`, `justifyContent: center`.
- **Verifikasi:** A11Y-TARGET-05, A11Y-01, A11Y-02 lulus.

### BUG-T4-03 — Target sentuh tautan “Bersihkan”
- **Deskripsi:** Teks 12 sp tanpa area sentuh minimum dan tanpa label aksesibilitas.
- **Perbaikan:** Dibungkus area sentuh 44×44, role `button`, label “Bersihkan log request API”.
- **Verifikasi:** audit target sentuh + uji TalkBack.

### BUG-T4-04 — Transport HTTP non-lokal pada mode remote (KRITIS)
- **Deskripsi:** `httpClient.executeRemoteFetch` langsung memanggil `fetch` tanpa memvalidasi skema URL. Jika `EXPO_PUBLIC_API_BASE_URL` diset ke `http://`, token Bearer dapat terkirim tanpa TLS.
- **Dampak:** Risiko penyadapan token JWT (MITM), pelanggaran prinsip secure transport.
- **Akar masalah:** Tidak ada gerbang keamanan sebelum request keluar.
- **Perbaikan:**
  - `utils/urlSafety.ts` → `isSecureUrl()` mewajibkan `https:` atau `http:` hanya untuk localhost/emulator (`localhost`, `127.0.0.1`, `10.0.2.2`, `10.0.3.2`).
  - `services/api/httpClient.ts` → menolak request dengan `ApiError` kode `INSECURE_TRANSPORT` sebelum `fetch`, tanpa retry.
- **Verifikasi:** `TC-API-06` memastikan `fetch` tidak dipanggil dan error benar; `TC-SEC-05` memastikan audit menandai temuan `critical`.

### BUG-T4-05 — Sanitasi header privat
- **Deskripsi:** `sanitizeHeadersForLog` tidak diekspor sehingga audit keamanan tidak dapat menguji ulang perilaku yang sama dengan log produksi.
- **Perbaikan:** Mengekspor fungsi dan memusatkan kebijakan redaksi di `securityAudit.redactSensitiveHeaders`.
- **Verifikasi:** `TC-API-08`, `TC-SEC-03`.

### BUG-T4-06 — Instrumen FPS mengukur jank buatan sendiri
- **Deskripsi:** Rencana awal memperbarui progress sampling setiap frame (setState per frame) sehingga UI pengukuran sendiri menciptakan beban render dan menurunkan FPS yang diukur.
- **Perbaikan:** Progress di-throttle maksimum setiap 500 ms (`lastProgressUpdateRef`), sampler menghentikan sampling sebelumnya (`FrameRateSampler.stop`), dan UI Lab T4 tidak memaksa re-render per frame.
- **Verifikasi:** Review implementasi `services/performance/performanceMonitor.ts` + pengukuran Lab T4 pada perangkat.

### BUG-T4-07 — `X-Api-Key` lolos dari redaksi
- **Deskripsi:** Pola redaksi hanya mencakup `authorization`, `cookie`, `token`, dan `secret`. Header `X-Api-Key` tetap tercetak pada log diagnostik.
- **Dampak:** Kebocoran API key melalui log yang dapat diakses pada layar Lab.
- **Perbaikan:** Menambahkan `api-key`/`apikey` pada `sanitizeHeadersForLog` dan `redactSensitiveHeaders`.
- **Verifikasi:** Test keamanan memastikan `X-Api-Key` menjadi `[REDACTED]`.

---

## 3. Isu Pengujian (Bukan Bug Produk)

| Isu | Penyebab | Tindakan |
| :--- | :--- | :--- |
| Timeout 5 detik pada test komponen | RNTL v14 async render lebih lambat pada cold start | Menetapkan `testTimeout: 20000` pada konfigurasi Jest |
| Call log mock `Linking` terbawa antar test | `jest-expo` memock `Linking` dan `restoreAllMocks` tidak mereset mock preset | `mockClear()` pada spy di test telephony |
| `AppState.currentState` berupa mock function di Jest | Perilaku preset React Native | Menetapkan `currentState = 'active'` melalui `Object.defineProperty` di test |
| `isRetryableHttpStatus(501)` dianggap retry | Kebijakan proyek: 500–504 retryable | Ekspektasi test disesuaikan dengan kebijakan (bukan bug) |

---

## 4. Matriks Regresi

| Bug | Test Regresi | Perintah |
| :--- | :--- | :--- |
| BUG-T4-01/02/03 | `accessibilityAudit.test.ts` + audit Lab T4 | `npm test -- accessibility` |
| BUG-T4-04 | `httpClient.test.ts` (TC-API-06) | `npm test -- httpClient` |
| BUG-T4-05/07 | `httpClient.test.ts`, `securityAudit.test.ts` | `npm test -- security` |
| BUG-T4-06 | Review performa + Lab T4 | Manual |

Seluruh test regresi berstatus **lulus** pada eksekusi terakhir (129/129).

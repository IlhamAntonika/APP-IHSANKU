# TEST PLAN — IHSANKU TAHAP 4 (TESTING DAN PROFILING)

**Proyek:** IHSANKU — Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri  
**Tahap:** 4 (Testing dan Profiling)  
**Kelompok:** Tim Abu — S-1 Informatika UMM  
**Tanggal rencana:** 3 Desember 2026

---

## 1. Tujuan dan Ruang Lingkup

Tahap 4 memverifikasi bahwa aplikasi IHSANKU yang dibangun pada Tahap 1–3:

1. Berfungsi sesuai kebutuhan fungsional lintas 5 role (Ustadz, Musyrif, Wali Santri, Pimpinan, Santri).
2. Terintegrasi dengan benar pada layer REST API, autentikasi JWT, antrean offline, LBS, sensor, telephony, notifikasi, dan lifecycle.
3. Tidak mengalami bug, jank, freezing, memory leak, atau ANR pada skenario utama.
4. Memenuhi standar keamanan dasar (transport, penyimpanan token, sanitasi input, logging).
5. Memenuhi standar aksesibilitas WCAG 2.1 AA (kontras, target sentuh, label pembaca layar).
6. Memiliki profil performa (CPU, memori, baterai, frame rate) yang dapat diukur dan dianalisis.

**Di luar ruang lingkup otomatis:** pengukuran native CPU/memori/baterai pada perangkat fisik (dijalankan manual dengan Android Studio Profiler/adb) dan verifikasi remote push notification/OAuth yang memerlukan kredensial produksi.

---

## 2. Strategi Pengujian

| Level | Alat | Cakupan |
| :--- | :--- | :--- |
| **Static analysis** | `tsc --noEmit`, audit struktur impor | Seluruh TypeScript strict, integritas rute & DTO |
| **Unit test** | Jest 30 + jest-expo | Parser DTO, formatter, URL safety, konversi jarak, klasifikasi sensor, kontras warna, ringkasan profiling |
| **Integration/API test** | Jest + Mock API Adapter + mock `fetch` | Endpoint mock & remote, retry/backoff, timeout, 401 refresh single-flight, idempotency, konflik 409, HTTPS guard |
| **UI/Component test** | `@testing-library/react-native` 14 | Render, event handler, disabled state, label/role/state aksesibilitas |
| **Async test** | Jest fake timers + `advanceTimersByTimeAsync` | Delay mock API, retry backoff, timeout, antrean sinkronisasi |
| **Security review** | `services/security/securityAudit.ts` + unit test | HTTPS, redaksi token/header, sanitasi URL, validasi input, pemisahan penyimpanan |
| **Accessibility review** | `services/accessibility/accessibilityAudit.ts` + unit test | Kontras WCAG, target sentuh, role/label/state, checklist TalkBack/VoiceOver |
| **Performance profiling** | Lab T4 (`performanceMonitor`), React Profiler, Android Studio, adb | FPS/jank, render duration, task CPU, heap, baterai |
| **Manual QA perangkat** | Expo Go pada perangkat Android/iOS | GPS, sensor, dialer/SMS, notifikasi, lifecycle, TalkBack, font scaling |

---

## 3. Lingkungan Pengujian

| Komponen | Spesifikasi |
| :--- | :--- |
| OS pengembangan | Windows 11 (Node.js v22.23.5, npm 10.9.9) |
| Framework | Expo SDK 58, React Native 0.88.1, React 19.3.0 |
| Test runner | Jest 30.5.2, jest-expo 58.0.16 |
| UI testing | @testing-library/react-native 14.1.1, test-renderer 1.3.2 |
| TypeScript | 6.0.3, strict mode |
| Target perangkat manual | Android 10+ / iOS 15+ dengan Expo Go (disarankan RAM ≥3 GB) |
| Mode API default | `EXPO_PUBLIC_API_MODE=mock` (Mock API Adapter, latency 260 ms) |

---

## 4. Matriks Test Case Otomatis (Ringkas)

Seluruh test case di bawah ini dapat dijalankan dengan `npm test`. Nama test lengkap dapat dilihat pada `docs/evidence/jest-results.json`.

### 4.1 API Client & Error Handling (`__tests__/api/`)
| ID | Skenario | Ekspektasi | Status |
| :--- | :--- | :--- | :---: |
| TC-API-01 | GET mock `/api/v1/students` | HTTP 200, `meta.source=mock`, log tercatat | Lulus |
| TC-API-02 | Inject HTTP 400 | `ApiError` status 400, tidak retry | Lulus |
| TC-API-03 | Remote GET `reports/executive` | Body `data` dipetakan, request id terbaca | Lulus |
| TC-API-04 | Remote HTTP 500 lalu 200 dengan `maxRetries=1` | Retry sekali dengan backoff, hasil akhir 200 | Lulus |
| TC-API-05 | Remote HTTP 401 lalu refresh token | `POST /auth/refresh`, request ulang dengan token baru, token tersimpan | Lulus |
| TC-API-06 | Remote base URL HTTP non-lokal | `ApiError INSECURE_TRANSPORT`, `fetch` tidak dipanggil | Lulus |
| TC-API-07 | Remote timeout 50 ms | `AbortController` membatalkan, `ApiError TIMEOUT` | Lulus |
| TC-API-08 | Redaksi header log `Authorization`, `Cookie`, `X-Api-Key` | Nilai menjadi `[REDACTED]` | Lulus |
| TC-API-09 | Mock login valid | User DTO + JWT mock 3 segmen | Lulus |
| TC-API-10 | Mock login password < 6 karakter | HTTP 400 | Lulus |
| TC-API-11 | Endpoint terproteksi tanpa Bearer | HTTP 401 | Lulus |
| TC-API-12 | Idempotency key sama pada POST tahfidz | Data tidak terduplikasi | Lulus |
| TC-API-13 | Simulasi 401 sekali pakai | Endpoint refresh tidak diblokir | Lulus |
| TC-API-14 | Simulasi HTTP 500 | `ApiError` retryable | Lulus |
| TC-API-15 | Parser DTO user/token valid & invalid | Mapping benar, field wajib divalidasi | Lulus |
| TC-API-16 | `safeJsonParse` JSON rusak | `ApiError VALIDATION_ERROR` | Lulus |
| TC-API-17 | Pemetaan status HTTP & retryable | 400/401/403/404/408/409/429/5xx tepat | Lulus |

### 4.2 Autentikasi & Sesi (`__tests__/auth/`)
| ID | Skenario | Ekspektasi | Status |
| :--- | :--- | :--- | :---: |
| TC-AUTH-01 | Login valid | Sesi disimpan, access token tersedia | Lulus |
| TC-AUTH-02 | Login dengan role tidak valid | `ApiError` validasi | Lulus |
| TC-AUTH-03 | Restore sesi tanpa token | `null` | Lulus |
| TC-AUTH-04 | Restore sesi berlaku | User & token dipulihkan | Lulus |
| TC-AUTH-05 | Restore sesi kedaluwarsa | Refresh token otomatis | Lulus |
| TC-AUTH-06 | Refresh tanpa refresh token | `false` | Lulus |
| TC-AUTH-07 | Logout saat request gagal | Sesi lokal tetap terhapus | Lulus |
| TC-AUTH-08 | RBAC route group | Hanya role sendiri + shared/auth | Lulus |
| TC-AUTH-09 | Masking token & decode JWT | Token tidak bocor di UI | Lulus |
| TC-AUTH-10 | Penyimpanan token | Backend `expo-secure-store` | Lulus |

### 4.3 Offline, Async & Sinkronisasi (`__tests__/offline/`)
| ID | Skenario | Ekspektasi | Status |
| :--- | :--- | :--- | :---: |
| TC-OFF-01 | Antrean legacy tanpa endpoint | Ditandai `synced` | Lulus |
| TC-OFF-02 | Flush item pending | Request dengan body + idempotency key | Lulus |
| TC-OFF-03 | HTTP 409 saat flush | Status `conflict` + nilai lokal/server | Lulus |
| TC-OFF-04 | Error jaringan saat flush | Status `failed`, `retryCount+1` | Lulus |
| TC-OFF-05 | Persistensi antrean | Tersimpan dan terbaca dari AsyncStorage | Lulus |
| TC-OFF-06 | Normalisasi status jaringan | `isConnected`, tipe jaringan | Lulus |
| TC-OFF-07 | Fallback pembacaan jaringan gagal | Snapshot aman `UNKNOWN` | Lulus |

### 4.4 LBS, Sensor & Komunikasi (`__tests__/device/`, `__tests__/communication/`)
| ID | Skenario | Ekspektasi | Status |
| :--- | :--- | :--- | :---: |
| TC-LBS-01 | Haversine 1° longitude | ±111 km | Lulus |
| TC-LBS-02 | Lokasi valid | Koordinat + jarak pesantren | Lulus |
| TC-LBS-03 | GPS nonaktif | `GPS_DISABLED` | Lulus |
| TC-LBS-04 | Izin lokasi ditolak | `PERMISSION_DENIED` | Lulus |
| TC-LBS-05 | Pembacaan posisi gagal | `UNAVAILABLE` tanpa crash | Lulus |
| TC-SEN-01 | Klasifikasi gerak 1.0 / 1.2 / 1.6 g | Diam / berjalan / aktif | Lulus |
| TC-SEN-02 | Subscription sensor & cleanup | `remove()` dipanggil | Lulus |
| TC-TEL-01 | Sanitasi & validasi nomor | Hanya 8–15 digit, input berbahaya ditolak | Lulus |
| TC-TEL-02 | Buka dialer | URL `tel:` benar | Lulus |
| TC-TEL-03 | Perangkat tanpa dialer | Pesan jelas, tanpa crash | Lulus |
| TC-NOT-01 | Pemetaan kategori → deep link | 7 kategori tepat | Lulus |
| TC-NOT-02 | Local notification izin granted | Dijadwalkan (`trigger: null`) | Lulus |
| TC-NOT-03 | Izin ditolak | Tidak dijadwalkan, pesan jelas | Lulus |

### 4.5 UI, Aksesibilitas & Keamanan (`__tests__/components/`, `__tests__/accessibility/`, `__tests__/security/`)
| ID | Skenario | Ekspektasi | Status |
| :--- | :--- | :--- | :---: |
| TC-UI-01 | AppButton press & disabled | Handler dipanggil / tidak dipanggil | Lulus |
| TC-UI-02 | Role/label aksesibilitas tombol & tab | Terbaca `button`/`tab`, state selected | Lulus |
| TC-UI-03 | Input teks & pesan error | onChangeText & error tampil | Lulus |
| TC-UI-04 | StatusBadge | Label + ikon selalu tampil (tidak warna saja) | Lulus |
| TC-A11Y-01 | Kontras hitam-putih | 21:1 | Lulus |
| TC-A11Y-02 | 9 pasangan warna utama | Semua ≥ 4.5:1 | Lulus |
| TC-A11Y-03 | 5 target sentuh | Semua ≥ 44 dp (mayoritas 48 dp) | Lulus |
| TC-A11Y-04 | Skor audit otomatis | 100/100, 0 gagal | Lulus |
| TC-SEC-01 | HTTPS wajib remote | HTTP publik ditolak, localhost diizinkan | Lulus |
| TC-SEC-02 | Sanitasi tautan eksternal | `javascript:`/kredensial ditolak | Lulus |
| TC-SEC-03 | Redaksi header sensitif | Semua varian token/API key disamarkan | Lulus |
| TC-SEC-04 | Audit penyimpanan | Token di AsyncStorage terdeteksi | Lulus |
| TC-SEC-05 | Audit remote HTTP | Temuan `critical` + skor turun | Lulus |

### 4.6 Performa, Storage & Repository (`__tests__/performance/`, `__tests__/services/`, `__tests__/repositories/`)
| ID | Skenario | Ekspektasi | Status |
| :--- | :--- | :--- | :---: |
| TC-PERF-01 | 60 frame stabil | ~60 FPS, 0 jank | Lulus |
| TC-PERF-02 | Frame 800 ms | Frozen frame terdeteksi, skor turun | Lulus |
| TC-PERF-03 | React Profiler render lambat | `slowRenders` dihitung | Lulus |
| TC-PERF-04 | Task CPU sync/async | Durasi & budget tercatat | Lulus |
| TC-STO-01 | Simpan/baca/hapus cache | JSON utuh, fallback saat rusak | Lulus |
| TC-REPO-01 | Fetch students & bootstrap | DTO → domain model | Lulus |
| TC-REPO-02 | Submit tahfidz | POST + idempotency key | Lulus |

**Total test case otomatis:** 129 (100% lulus) pada 22 suite — lihat `docs/TESTING_TAHAP_4.md`.

---

## 5. Test Case Manual (Perangkat Fisik)

| ID | Skenario | Langkah | Ekspektasi |
| :--- | :--- | :--- | :--- |
| TC-MAN-01 | Login & RBAC | Login tiap role, buka rute role lain | Dialihkan ke dashboard role sendiri |
| TC-MAN-02 | Offline-first | Matikan jaringan → input setoran → aktifkan jaringan → sinkronkan | Data tersimpan lokal lalu tersinkron, tanpa duplikasi |
| TC-MAN-03 | GPS patroli | Musyrif → Patroli LBS → ambil koordinat (izin diberikan/ditolak/GPS mati) | Pesan sesuai kondisi, tanpa crash |
| TC-MAN-04 | Sensor | Aktifkan Accelerometer/Gyroscope → background → resume | Nilai real-time, sensor berhenti saat background, tidak ada listener bocor |
| TC-MAN-05 | Telephony | Wali → Profil Anak → Telepon/SMS | Dialer/SMS terbuka dengan nomor benar |
| TC-MAN-06 | Notifikasi | Wali → Notifikasi → Uji Local Notif → ketuk notifikasi | Navigasi deep-link ke Progres Tahfidz |
| TC-MAN-07 | TalkBack/VoiceOver | Aktifkan pembaca layar → jelajahi 5 layar utama | Semua tombol terbaca, urutan fokus logis, tidak ada elemen tanpa label |
| TC-MAN-08 | Font scaling 200% | Ubah ukuran font sistem → buka dashboard & Lab T4 | Tidak ada teks terpotong/overlap |
| TC-MAN-09 | ANR & low memory | Perangkat 3 GB: buka/tutup 20 layar + sensor + sinkronisasi | Tidak ada ANR, aplikasi responsif |
| TC-MAN-10 | Profiling baterai | Reset batterystats → jalankan skenario 30 menit → baca statistik | Drainase wajar (<10%/jam idle), terdokumentasi |

> **Catatan transparansi:** test manual perangkat memerlukan perangkat fisik dan tidak dapat dieksekusi pada lingkungan build otomatis ini. Prosedur, ambang, dan format pelaporan disediakan pada `docs/PROFILING_REPORT_TAHAP_4.md` dan checklist di Lab T4.

---

## 6. Kriteria Keluar (Exit Criteria)

1. `npm run typecheck` selesai tanpa error.
2. `npm test` menghasilkan 0 test gagal.
3. Seluruh bug severity Kritis/Tinggi pada bug tracker berstatus diperbaiki & terverifikasi.
4. Audit keamanan tidak memiliki temuan `critical`/`high` yang belum ditangani.
5. Audit aksesibilitas otomatis 100% lulus; checklist manual selesai sebelum demo.
6. Profiling report terisi dengan metrik frame rate/CPU/memori/baterai dari perangkat uji.
7. Bukti pengujian diunggah ke `docs/evidence/` dan tautan eksternal (bila ada).

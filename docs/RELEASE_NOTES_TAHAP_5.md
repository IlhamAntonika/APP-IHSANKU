# RELEASE NOTES — IHSANKU v5.0.0

**Tanggal rilis:** 23 Desember 2026  
**Status:** Release Candidate (RC)  
**Mata kuliah:** Pemrograman Mobile — Proyek PjBL Tahap 5  
**Kelompok:** Tim Abu (Universitas Muhammadiyah Malang)

---

## Highlight

IHSANKU v5.0.0 adalah produk akhir aplikasi mobile manajemen pesantren dan portal wali santri. Rilis ini berfokus pada optimasi performa, finalisasi produk, kesiapan distribusi, dan publikasi.

- **5 optimasi performa** diterapkan pada state, daftar, komponen, dan rilis.
- **10 layar daftar** dimigrasikan ke `FlatList` dengan performance props.
- **24 suite / 135 test otomatis lulus 100%**, `tsc --noEmit` 0 error.
- **Audit keamanan 100/100** dan **audit aksesibilitas 100/100**.
- **Web final v5.0.0 live** di **https://ilhamantonika.github.io/** dan arsip `release/IHSANKU-TAHAP5-WEB.zip`.
- **APK preview dan AAB production** berhasil dibangun melalui EAS Build dan tersedia di **GitHub Releases v5.0.0**.
- **Video demo publik** sudah tayang di **https://youtu.be/C-K-8oHC8kY**.
- **Lab Tahap 5** menampilkan checklist rilis, optimasi, publikasi, storyboard video, dan kontribusi tim.
- **Poster, video teknis bernarasi, evidence PDF, release notes, changelog, dan refleksi** tersedia.

---

## Perubahan Sejak v4.0.0

### Baru

- `context/DiagnosticsContext.tsx` — memisahkan log API dari `AppContext`.
- `components/common/listConfig.ts` — properti performa baku untuk `FlatList`.
- `constants/tahap5Data.ts` — data optimasi, checklist rilis, publikasi, tim, dan storyboard.
- `app/(shared)/tahap5-lab.tsx` — pusat informasi final product, optimasi, rilis, dan publikasi.
- `assets/icon.png`, `assets/adaptive-icon.png`, `assets/favicon.png` — identitas aplikasi.
- `eas.json` — profil build Android development, preview (APK), dan production (AAB).
- Test baru: `__tests__/context/diagnosticsContext.test.tsx` dan `__tests__/constants/tahap5Data.test.ts`.
- Dokumentasi Tahap 5: `OPTIMASI_TAHAP_5.md`, `REFLEKSI_TAHAP_5.md`, `RELEASE_NOTES_TAHAP_5.md`, `CHANGELOG_TAHAP_5.md`, `DOKUMENTASI_SINGKAT_TAHAP_5.md`, `DEMO_VIDEO_TAHAP_5.md`, `PENGUMPULAN_KOGNOVA_TAHAP_5.md`.
- Artefak publikasi: `docs/poster/POSTER_TAHAP5.png`, `docs/poster/POSTER_TAHAP5.pdf`, `docs/video/DEMO_TAHAP5.mp4`, `docs/evidence/EVIDENCE_TAHAP5.pdf`, `docs/screenshots/`.

### Diubah

- `context/AppContext.tsx` — `apiLogs` dihapus dari state, interface, subscription, dan value; import `subscribeApiRequestLogs` dipindahkan ke `DiagnosticsContext`.
- `app/_layout.tsx` — menambahkan `DiagnosticsProvider`.
- `app/(shared)/tahap3-lab.tsx` dan `app/(shared)/tahap4-lab.tsx` — memakai `useDiagnostics()` untuk `apiLogs`.
- 10 layar daftar dimigrasikan ke `FlatList`: `students`, `attendance-history`, `tahfidz-history`, `notifications`, `payments`, `payment-history`, `permissions`, `permission-history`, `cashless`, `library`.
- `components/cards/AppCards.tsx` — `RoleProfileCard`, `QuickMenuGrid`, `MetricSummaryRow`, `GradeCircleBadge`, `StatusBadge` dibungkus `React.memo`.
- Filter daftar memakai `useMemo`; handler navigasi pada Daftar Santri memakai `useCallback`; baris `StudentRow` dibungkus `React.memo`.
- `components/navigation/AppHeader.tsx` — tombol Lab diarahkan ke `/(shared)/tahap5-lab` dengan label `Lab T5`.
- `app/(musyrif)/dashboard.tsx` — menu `Lab Tahap 5` ditambahkan.
- `app/index.tsx` dan `app/(auth)/login.tsx` — label Tahap 5.
- `app.json` — versi `5.0.0`, slug `ihsanku-tahap-5`, `android.versionCode` 5, `ios.buildNumber` 5.0.0, ikon, favicon.
- `package.json` — nama `ihsanku-tahap-5`, versi `5.0.0`, skrip `verify`, `export:web`, `build:android:preview`, `build:android:production`; `test:ci` menulis `docs/evidence/jest-results-tahap5.json`.
- `README.md` — diperbarui untuk Tahap 5.

### Diperbaiki

- Re-render global akibat perubahan log API (OPT-01).
- Daftar panjang yang dirender sekaligus dengan `ScrollView` (OPT-02).
- Render ulang komponen kartu dengan props identik (OPT-03).
- Perhitungan filter yang berulang setiap render (OPT-04).
- Kesiapan rilis: ikon, favicon, versi, dan profil build (OPT-05).

### Tidak berubah

- Seluruh fitur Tahap 2–4 dipertahankan: lima peran, 36 lebih layar, onboarding interaktif, autentikasi JWT dan SecureStore, OAuth PKCE, REST API mock dan remote, offline-first tujuh kondisi, GPS, sensor, telephony, notifikasi, lifecycle, keamanan, dan aksesibilitas.

---

## Artefak Rilis

| Artefak | Lokasi |
| :--- | :--- |
| Source code | https://github.com/IlhamAntonika/APP-IHSANKU |
| Web final publik | https://ilhamantonika.github.io/ |
| Web final arsip | `dist/` dan `release/IHSANKU-TAHAP5-WEB.zip` |
| APK preview | https://github.com/IlhamAntonika/APP-IHSANKU/releases/download/v5.0.0/IHSANKU-TAHAP5-PREVIEW.apk |
| AAB production | https://github.com/IlhamAntonika/APP-IHSANKU/releases/download/v5.0.0/IHSANKU-TAHAP5-PRODUCTION.aab |
| GitHub Release | https://github.com/IlhamAntonika/APP-IHSANKU/releases/tag/v5.0.0 |
| Video demo publik | https://youtu.be/C-K-8oHC8kY |
| Video teknis repo | `docs/video/DEMO_TAHAP5.mp4` |
| Konfigurasi build | `app.json`, `eas.json` (EAS project `@ilhamantonika/ihsanku-tahap-5`) |
| Ikon aplikasi | `assets/icon.png`, `assets/adaptive-icon.png`, `assets/favicon.png` |
| Poster | `docs/poster/POSTER_TAHAP5.png`, `docs/poster/POSTER_TAHAP5.pdf` |
| Evidence PDF | `docs/evidence/EVIDENCE_TAHAP5.pdf` |
| Hasil test | `docs/evidence/jest-results-tahap5.json` |
| Coverage | `docs/evidence/coverage/coverage-summary.json` |
| Dokumentasi | `README.md`, `docs/` |

---

## Cara Menjalankan

```bash
npm install
cp .env.example .env
npm run typecheck
npm test
npm run test:coverage
npm run export:web
npx expo start
```

**Menjalankan web final secara lokal:**

```bash
npx serve dist
# atau
python -m http.server 8787 --directory dist
```

**Membangun Android melalui EAS (memerlukan akun Expo):**

```bash
npm run build:android:preview     # APK internal
npm run build:android:production  # AAB untuk Play Store
```

---

## Hasil Verifikasi

| Metrik | Hasil |
| :--- | :--- |
| Test suite | 24 / 24 lulus |
| Test otomatis | 135 / 135 lulus |
| Statement coverage | 66,30% |
| Line coverage | 66,89% |
| Function coverage | 55,33% |
| Branch coverage | 51,94% |
| `tsc --noEmit` | 0 error |
| Audit keamanan | 100/100 |
| Audit aksesibilitas | 100/100 |
| Web build | 1,64 MB (69 berkas, sebelum kompresi); arsip 0,48 MB |
| Web publik | https://ilhamantonika.github.io/ (HTTP 200, smoke test lulus) |
| APK preview | 90,55 MB (EAS Build, versionCode 5) |
| AAB production | 63,25 MB (EAS Build, versionCode 6) |
| Video demo publik | https://youtu.be/C-K-8oHC8kY (public, oEmbed 200) |
| Checklist rilis | 5/5 |

---

## Keterbatasan yang Diketahui

- APK dan AAB sudah dibangun melalui EAS Build, tetapi belum diuji pada perangkat fisik nyata.
- Backend produksi belum tersedia; mode `remote` diuji dengan fetch tiruan dan web publik masih memakai data mock.
- OAuth PKCE dan push notification produksi memerlukan kredensial nyata.
- AAB belum diunggah ke Play Console; publikasi Play Store belum dilakukan.
- Pengujian perangkat fisik (GPS, sensor, TalkBack, low-memory) masih manual.
- Coverage belum menyeluruh pada seluruh layar UI dan alur end-to-end.

---

## Rencana Berikutnya

1. Pasang APK preview dan uji pada perangkat fisik, lalu siapkan unggah AAB ke Play Console.
2. Siapkan backend produksi, OAuth PKCE, push notification, dan pemantauan crash.
3. Tingkatkan coverage dan tambahkan pengujian end-to-end.
4. Kembangkan fitur lanjutan: payment gateway, chat, mode gelap, multi-pesantren.

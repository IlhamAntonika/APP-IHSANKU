# DOKUMENTASI SINGKAT — IHSANKU TAHAP 5 (v5.0.0)

**Aplikasi:** IHSANKU — Manajemen Pesantren & Portal Wali Santri  
**Kelompok:** Tim Abu — Universitas Muhammadiyah Malang  
**Tahap:** 5 — Final Product, Optimasi, dan Reflection (Proyek PjBL)  
**Status:** Release Candidate v5.0.0

---

## 1. Masalah yang Diselesaikan

Pesantren masih mencatat presensi, setoran tahfidz, kedisiplinan, perizinan, kesehatan, keuangan, perpustakaan, dan uang saku santri secara manual dan terpisah. Wali santri sulit memantau perkembangan anak, sementara pimpinan kesulitan memperoleh laporan yang cepat dan akurat.

## 2. Solusi Mobile

IHSANKU adalah aplikasi React Native Expo untuk lima peran:

| Peran | Fitur utama |
| :--- | :--- |
| **Ustadz** | Presensi, nilai, tahfidz, pencarian & detail santri, riwayat |
| **Musyrif** | Perizinan asrama, check-in, kedisiplinan, patroli LBS |
| **Wali Santri** | Profil anak, akademik, tahfidz, kesehatan, tagihan SPP, notifikasi |
| **Pimpinan** | Ringkasan santri, presensi, keuangan, laporan akademik & admin |
| **Santri** | Kartu digital, perpustakaan, cashless, kehadiran, hafalan |

Fitur lintas peran: autentikasi JWT + SecureStore, OAuth 2.0 PKCE, REST API mock/remote, offline-first tujuh kondisi, GPS, sensor, telephony, notifikasi, lifecycle, onboarding interaktif, dan desain aksesibel WCAG 2.1.

## 3. Optimasi Tahap 5

1. **OPT-01 — DiagnosticsContext:** log API tidak lagi memicu render ulang global.
2. **OPT-02 — FlatList pada 10 layar daftar:** baris dirender per batch dengan `LIST_PERF_PROPS`.
3. **OPT-03 — React.memo:** komponen kartu bersama tidak dirender ulang tanpa perubahan props.
4. **OPT-04 — useMemo/useCallback:** filter dan handler daftar lebih stabil.
5. **OPT-05 — Rilis:** web build final, ikon aplikasi, `eas.json` untuk APK/AAB.

## 4. Hasil Pengujian

| Metrik | Hasil |
| :--- | :--- |
| Test suite | 24 / 24 lulus |
| Test otomatis | 135 / 135 lulus |
| Statement coverage | 66,30% |
| Line coverage | 66,89% |
| Function coverage | 55,33% |
| Branch coverage | 51,94% |
| TypeScript | 0 error |
| Audit keamanan | 100/100 |
| Audit aksesibilitas | 100/100 |
| Web build | 1,64 MB (69 berkas, sebelum kompresi); arsip 0,48 MB |
| Web publik | https://ilhamantonika.github.io/ |
| APK preview | 90,55 MB (EAS Build, versionCode 5) |
| AAB production | 63,25 MB (EAS Build, versionCode 6) |
| Video demo publik | https://youtu.be/C-K-8oHC8kY |

## 5. Artefak Rilis

- Web publik https://ilhamantonika.github.io/ serta `dist/` dan `release/IHSANKU-TAHAP5-WEB.zip`.
- APK preview dan AAB production di GitHub Releases `v5.0.0`: https://github.com/IlhamAntonika/APP-IHSANKU/releases/tag/v5.0.0.
- `docs/poster/POSTER_TAHAP5.png` dan `.pdf` — poster.
- `docs/video/DEMO_TAHAP5.mp4` — video demo teknis bernarasi (3:27); video publikasi 1:56 di https://youtu.be/C-K-8oHC8kY.
- `docs/evidence/EVIDENCE_TAHAP5.pdf` — evidence submission.
- `docs/screenshots/` — screenshot lima peran dan Lab T3/T4/T5.
- `docs/PENGUMPULAN_KOGNOVA_TAHAP_5.md` — jawaban, refleksi, job-desk, panduan submit.

## 6. Cara Menjalankan

```bash
npm install
cp .env.example .env
npm run verify        # typecheck + test
npm run export:web    # build web ke dist/
npx expo start        # jalankan Expo
```

Web final dapat dilayani dengan `npx serve dist` atau `python -m http.server 8787 --directory dist`.

## 7. Tautan

- Repository: `https://github.com/IlhamAntonika/APP-IHSANKU`
- Web demo: `https://ilhamantonika.github.io/`
- Rilis APK/AAB: `https://github.com/IlhamAntonika/APP-IHSANKU/releases/tag/v5.0.0`
- Video demo publik: `https://youtu.be/C-K-8oHC8kY`
- Dokumentasi lengkap: `README.md`, `docs/OPTIMASI_TAHAP_5.md`, `docs/RELEASE_NOTES_TAHAP_5.md`, `docs/REFLEKSI_TAHAP_5.md`.

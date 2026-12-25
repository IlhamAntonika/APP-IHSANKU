# BUKTI PENGUJIAN & RILIS TAHAP 5

Folder ini berisi bukti eksekusi pengujian otomatis, build web, dan rilis IHSANKU Tahap 5 (v5.0.0) yang dapat direproduksi.

| Berkas | Deskripsi |
| :--- | :--- |
| `EVIDENCE_TAHAP5.pdf` | Evidence submission Kognova Tahap 5 (di bawah 2 MB) |
| `jest-results-tahap5.json` | Hasil lengkap `npm run test:ci` (24 suite, 135 test) |
| `TEST_RUN_LOG_TAHAP5.txt` | Log konsol eksekusi Jest (24 suite, 135 test) |
| `TEST_CI_RUN_LOG_TAHAP5.txt` | Log konsol `npm run test:ci` |
| `TYPECHECK_RUN_LOG_TAHAP5.txt` | Log konsol `npm run typecheck` (0 error) |
| `COVERAGE_RUN_LOG_TAHAP5.txt` | Log konsol eksekusi coverage per file |
| `WEB_EXPORT_LOG_TAHAP5.txt` | Log konsol `npm run export:web` |
| `WEB_SMOKE_LOG_TAHAP5.txt` | Hasil smoke test web final: Lab Tahap 5 dan Riwayat Pembayaran (0 error konsol) |
| `SHA256SUMS_TAHAP5.txt` | Checksum SHA-256 artefak utama Tahap 5 |
| `coverage/coverage-summary.json` | Ringkasan coverage statement/branch/function/line |
| `TEST_RUN_LOG.txt`, `COVERAGE_RUN_LOG.txt`, `jest-results.json`, `EVIDENCE_TAHAP4.pdf` | Arsip bukti Tahap 4 (dipertahankan) |

## Cara Menghasilkan Ulang

```bash
npm install
npm run typecheck
npm test
npm run test:ci
npm run test:coverage
npm run export:web
npm run build:android:preview
npm run build:android:production
```

## Ringkasan Hasil Terakhir (25 Desember 2026)

- 24/24 suite lulus, 135/135 test lulus
- Statement 66,30% • Line 66,89% • Function 55,33% • Branch 51,94%
- `npm run typecheck` → 0 error
- Audit keamanan 100/100 • Audit aksesibilitas 100/100 (pemeriksaan otomatis)
- Web build: 69 berkas, 1,64 MB sebelum kompresi; arsip `release/IHSANKU-TAHAP5-WEB.zip` 0,48 MB
- Web publik: https://ilhamantonika.github.io/ (HTTP 200, smoke test tanpa error konsol)
- EAS Build: APK preview 90,55 MB (versionCode 5) dan AAB production 63,25 MB (versionCode 6), selesai 25 Desember 2026
- Aset rilis: https://github.com/IlhamAntonika/APP-IHSANKU/releases/tag/v5.0.0
- Video demo publik: https://youtu.be/C-K-8oHC8kY (Public, oEmbed HTTP 200, 1:56)

Untuk bukti perangkat (screenshot lima peran dan Lab T3/T4/T5, video demo, poster), lihat `docs/screenshots/`, `docs/video/`, dan `docs/poster/`.

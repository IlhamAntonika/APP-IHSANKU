# BUKTI PENGUJIAN TAHAP 4

Folder ini berisi bukti eksekusi pengujian otomatis IHSANKU Tahap 4 yang dapat direproduksi.

| Berkas | Deskripsi |
| :--- | :--- |
| `jest-results.json` | Hasil lengkap `npm run test:ci` (nama test, status, durasi) |
| `TEST_RUN_LOG.txt` | Log konsol eksekusi Jest (22 suite, 129 test) |
| `COVERAGE_RUN_LOG.txt` | Log konsol eksekusi coverage per file |
| `coverage/coverage-summary.json` | Ringkasan coverage statement/branch/function/line |

## Cara Menghasilkan Ulang

```bash
npm install
npm run test:ci
npm run test:coverage
```

## Ringkasan Hasil Terakhir (3 Desember 2026)

- 22/22 suite lulus, 129/129 test lulus
- Statement 66,17% • Line 66,75% • Function 55,33% • Branch 51,94%
- `npm run typecheck` → 0 error
- Audit keamanan 100/100 • Audit aksesibilitas 100/100 (pemeriksaan otomatis)

Untuk bukti perangkat (screenshot Lab T4, Android Studio Profiler, `dumpsys gfxinfo`/`batterystats`), simpan berkas gambar/log pada folder ini atau unggah ke tautan eksternal sesuai formulir tugas.

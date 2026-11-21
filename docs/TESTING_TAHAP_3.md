# LAPORAN & PANDUAN PENGUJIAN — IHSANKU TAHAP 3

## 1. Status Verifikasi Lingkungan Pembangunan
> **Catatan Transparansi:** Paket source code ini diaudit secara statis (resolusi seluruh import internal, integritas rute Expo Router, pemetaan DTO, dan struktur konfigurasi `package.json`/`app.json`). Karena lingkungan pembuatan arsip tidak menyediakan runtime `node`, `npm`, `npx`, `tsc`, maupun perangkat fisik, perintah runtime di bawah ini ditandai sebagai **Belum Diverifikasi di Runtime** dan harus dijalankan pada mesin pengembangan Anda.

| No | Item Pemeriksaan | Status | Keterangan / Kebutuhan |
| :---: | :--- | :---: | :--- |
| 1 | Audit struktur & integritas impor/rute statis | **Lulus Audit Statis** | Seluruh impor relatif & rute Expo Router tervalidasi. |
| 2 | `npm install` & `npx expo install ...` | **Belum Diverifikasi** | Jalankan di terminal lokal dengan akses npm registry. |
| 3 | `npx expo-doctor` | **Belum Diverifikasi** | Jalankan setelah instalasi dependency SDK 58. |
| 4 | `npm run typecheck` (`tsc --noEmit`) | **Belum Diverifikasi** | Jalankan di terminal lokal untuk verifikasi strict TypeScript. |
| 5 | `npx expo start` (Expo Go) | **Belum Diverifikasi** | Menguji REST API (Mock), SecureStore, Network, LBS foreground, Sensor, Linking, Local Notif, AppState. |
| 6 | Pengujian GPS, Accelerometer/Gyroscope & Telepon/SMS | **Membutuhkan Perangkat Fisik** | Emulator/simulator tidak memiliki dialer seluler dan sensor fisik asli. |
| 7 | Remote Push Notification (Expo Push Service) | **Membutuhkan Konfigurasi & Dev Build** | Membutuhkan `EXPO_PUBLIC_EAS_PROJECT_ID`, server pengirim, FCM/APNs, dan EAS Development Build (Android SDK modern tidak mendukung remote push penuh di Expo Go). |
| 8 | OAuth 2.0 (Google / SSO Pesantren) | **Membutuhkan Kredensial & Backend** | Membutuhkan `EXPO_PUBLIC_OAUTH_CLIENT_ID`, `EXPO_PUBLIC_OAUTH_DISCOVERY_ISSUER`, dan backend `/api/v1/auth/oauth/exchange`. |
| 9 | Git Commit & Push ke Remote Repository | **Belum Dilakukan** | Jalankan secara manual melalui Git lokal Anda agar riwayat commit asli tetap terjaga. |

## 2. Skenario Pengujian Fungsional di Perangkat (Checklist QA)
1. **Autentikasi JWT & RBAC:** Login sebagai Ustadz pada `/(auth)/login`, buka `Lab T3` → pastikan Access Token tersimpan (ditampilkan tersamar) dan tombol `Uji Refresh Access Token` memperbarui token. Tutup & buka ulang aplikasi → Splash Screen memulihkan sesi dari `SecureStore`.
2. **API Client & Error HTTP:** Di `Lab T3`, pilih simulasi `401 (Auto-Refresh)` lalu klik `GET Laporan KPI` → lihat pada log bahwa terjadi `401`, disusul `POST /api/v1/auth/refresh`, lalu request ulang sukses `200`. Uji juga `500 Retry` (terlihat `retry:3`) dan `409 Konflik`.
3. **Offline & Sync Queue:** Aktifkan mode `2. Offline` pada `OfflineSyncBanner`, input setoran Tahfidz baru di `/(ustadz)/tahfidz`, pastikan status berubah menjadi `TERSIMPAN LOKAL` lalu `MENUNGGU SINKRONISASI`. Klik `Sinkronkan Sekarang` → data terkirim lewat API client dan status berubah `SINKRONISASI BERHASIL`.
4. **LBS & Sensor:** Masuk sebagai Musyrif → buka `Patroli LBS` → klik `Ambil Koordinat GPS Perangkat` (uji skenario izin diberikan, izin ditolak, dan GPS mati) → aktifkan sensor real-time dan gerakkan ponsel untuk melihat perubahan nilai X/Y/Z Accelerometer & Gyroscope → simpan log patroli.
5. **Telephony:** Masuk sebagai Wali Santri → buka `Profil Anak` atau `Kesehatan UKS` → tekan `Telepon` / `Kirim SMS` dan pastikan aplikasi dialer/SMS bawaan terbuka dengan nomor tujuan yang benar.
6. **Notifikasi & Deep-Link:** Buka `Notifikasi` Wali → tekan `Uji Notifikasi Lokal` → ketuk notifikasi yang muncul untuk memverifikasi navigasi otomatis ke halaman `Progres Tahfidz`.
7. **Lifecycle (`AppState`):** Buka `Lab T3` → aktifkan sensor → tekan Home (minimize aplikasi ke background) → buka kembali aplikasi → pastikan sensor berhenti saat background dan log transisi `active → background → active` tercatat.

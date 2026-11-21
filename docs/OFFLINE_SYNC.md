# DOKUMENTASI OFFLINE-FIRST, ASYNC PROCESSING & SINKRONISASI — IHSANKU TAHAP 3

## 1. Pemrosesan Asinkron Non-Blocking
Seluruh proses I/O jaringan (`fetch`), penyimpanan token (`SecureStore`), persistensi lokal (`AsyncStorage`), pengecekan konektivitas (`expo-network`), dan pembacaan GPS (`expo-location`) dijalankan secara asinkron menggunakan `async/await`, `Promise`, dan `try/catch/finally` agar tidak memblokir JS/UI thread dan mencegah *Application Not Responding* (ANR).

## 2. Deteksi Jaringan (`services/offline/networkMonitor.ts`)
- Menggunakan **`expo-network`** (`Network.getNetworkStateAsync()` dan `Network.addNetworkStateListener`) untuk memantau `isConnected`, `isInternetReachable`, dan jenis jaringan (`WIFI`, `CELLULAR`, `NONE`).
- Tetap mendukung *panel uji 7 kondisi jaringan* pada `components/common/OfflineSyncBanner.tsx` untuk demonstrasi pengujian.

## 3. Antrean Sinkronisasi Persisten (`services/offline/syncQueueManager.ts`)
- Setiap transaksi input (presensi, nilai, tahfidz, pelanggaran, perizinan, log patroli, pembayaran) saat offline disimpan ke `AsyncStorage` (`@ihsanku_sync_queue_v3` & `@ihsanku_cached_entities_v3`) dengan status `pending_local`.
- Setiap item antrean memiliki **`idempotencyKey`** (`X-Idempotency-Key`) untuk mencegah duplikasi data apabila request harus diulang.
- Saat jaringan pulih (terdeteksi oleh `expo-network` atau saat aplikasi *resume* dari background pada `AppState`), `triggerManualSync()` memproses antrean secara berurutan dengan *concurrency lock* (`isSyncingRef`).

## 4. Kebijakan Timeout, Retry & Penanganan Error HTTP
- **Timeout:** `AbortController` membatalkan request yang melebihi `EXPO_PUBLIC_API_TIMEOUT_MS` (default `12000 ms`).
- **Retry & Exponential Backoff:** Maksimal 3 percobaan ulang dengan jeda $600 	imes 2^{attempt} + jitter$ ms, **hanya** untuk error jaringan/timeout/HTTP `408`, `429`, `500–504` dan operasi aman/idempotent.
- **Matriks Penanganan Status HTTP:**
  - `400 Bad Request`: tidak di-retry, pesan validasi ditampilkan ke pengguna.
  - `401 Unauthorized`: memicu *single-flight refresh token* otomatis; jika gagal, logout aman.
  - `403 Forbidden` & `404 Not Found`: tidak di-retry, ditampilkan sebagai error otorisasi/resource.
  - `408` / `429` / `500`: di-retry otomatis; jika tetap gagal, item tetap aman di antrean dengan status `sync_failed`.
  - `409 Conflict`: ditandai `conflict` pada `OfflineSyncBanner` agar pengguna memilih **Gunakan Data Lokal** atau **Gunakan Data Server**.

## 5. Tujuh Kondisi Offline-Online (Dipertahankan & Ditingkatkan)
1. `online` — Internet Tersedia
2. `offline` — Internet Terputus
3. `saved_local` — Data Berhasil Disimpan Lokal di AsyncStorage
4. `pending_sync` — Data Menunggu Sinkronisasi (menampilkan jumlah antrean nyata)
5. `sync_success` — Sinkronisasi Berhasil melalui REST API Client
6. `sync_failed` — Sinkronisasi Gagal (menampilkan detail error & tombol coba lagi)
7. `conflict` — Konflik Data (resolusi lokal vs server)

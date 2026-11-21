# DOKUMENTASI LOCATION-BASED SERVICES (LBS) & SENSOR PERANGKAT — IHSANKU TAHAP 3

## 1. Location-Based Services (`services/device/locationService.ts`)
Menggunakan **`expo-location`** yang kompatibel dengan Expo SDK 58.
- **Alur Pemeriksaan & Pengambilan Lokasi:**
  1. Memeriksa apakah GPS perangkat aktif (`Location.hasServicesEnabledAsync()`).
  2. Memeriksa dan meminta izin lokasi *foreground* (`requestForegroundPermissionsAsync()`).
  3. Mengambil koordinat GPS nyata (`getCurrentPositionAsync`) berupa `latitude`, `longitude`, dan `accuracy` (meter).
  4. Menghitung jarak referensi ke titik koordinat Pondok Pesantren Al-Ihsan Malang menggunakan rumus **Haversine** (`calculateDistanceMeters`).
- **Penanganan Error:** Menangani secara eksplisit izin ditolak (`PERMISSION_DENIED`), GPS nonaktif (`GPS_DISABLED`), dan lokasi tidak tersedia (`UNAVAILABLE`). Aplikasi **tidak pernah** mengarang koordinat palsu seolah-olah dari GPS perangkat.
- **Integrasi Fitur Pesantren:**
  - **Musyrif (`app/(musyrif)/patrol-lbs.tsx`):** Mencatat koordinat lokasi saat patroli pengawasan asrama dan menyimpannya via REST API / Offline Queue.
  - **Perizinan (`app/(musyrif)/permission-request.tsx`):** Lampiran opsional koordinat GPS saat mengajukan izin sebagai *informasi pendukung aktivitas pengawasan*, bukan bukti otomatis santri sudah keluar atau kembali.
  - **Santri (`app/(santri)/identity-card.tsx`):** Informasi alamat, koordinat referensi pesantren, dan pengecekan jarak opsional.
- **Catatan Peta:** Saat ini tampilan lokasi menggunakan kartu koordinat & jarak Haversine tanpa membutuhkan Google Maps API Key. Jika ke depan ditambahkan peta interaktif (`react-native-maps`), diperlukan konfigurasi Google Maps API Key (Android) dan Development Build.

## 2. Sensor Perangkat (`services/device/sensorService.ts`)
Menggunakan **`expo-sensors`** (`Accelerometer` dan `Gyroscope`).
- Memeriksa ketersediaan perangkat keras (`isAvailableAsync()`) sebelum berlangganan sensor sehingga perangkat/emulator tanpa sensor tetap aman.
- Menampilkan nilai sumbu `X`, `Y`, `Z` dan magnitudo resultan secara *real-time* (interval `300 ms` agar ringan di JS thread) serta klasifikasi aktivitas gerak (`Diam / Stabil`, `Berjalan Santai (Patroli)`, `Gerakan Aktif / Cepat`).
- **Pencegahan Memory Leak & Pemakaian Background:** Subscription otomatis dibersihkan pada cleanup `useEffect` saat layar *unmount* dan dihentikan otomatis oleh `SensorService.stopAllActiveSensors()` ketika `AppState` berpindah ke `background`/`inactive`.

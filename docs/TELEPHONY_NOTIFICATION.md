# DOKUMENTASI TELEPHONY & PUSH NOTIFICATION — IHSANKU TAHAP 3

## 1. Telephony (`services/communication/telephonyService.ts`)
Menggunakan API **`Linking`** bawaan React Native (`tel:` dan `sms:`):
- Validasi dan sanitasi nomor telepon (`validatePhoneNumber`: menolak nomor kosong/`-` dan memastikan 8–15 digit angka).
- Memeriksa dukungan aplikasi telepon/SMS melalui `Linking.canOpenURL()` sebelum membuka dialer/SMS perangkat.
- Selalu meminta tindakan eksplisit pengguna pada aplikasi telepon/SMS bawaan; aplikasi **tidak** mengirim SMS diam-diam dan **tidak** membaca riwayat panggilan.
- **Integrasi Halaman:**
  - `app/(wali)/child-profile.tsx`: tombol Telepon & SMS ke Ustadz pembimbing, Musyrif wali kamar, dan Sekretariat Pesantren.
  - `app/(wali)/health.tsx`: tombol Telepon & SMS ke Call Center UKS 24 Jam.
  - `app/(musyrif)/student-detail.tsx`: tombol Telepon & SMS ke Wali Santri.
  - `app/(santri)/identity-card.tsx`: tombol Telepon Sekretariat Pesantren.

## 2. Notifikasi (`services/communication/notificationService.ts`)
Menggunakan **`expo-notifications`** (SDK 58):
- Mengelola permintaan izin (`requestPermissionsAsync`), konfigurasi Android Notification Channel (`ihsanku-pesantren-default`), dan foreground handler (`setNotificationHandler`).
- **Integrasi Otomatis:** Pembuatan setoran Tahfidz baru, catatan pelanggaran kedisiplinan, pembaruan status perizinan, dan konfirmasi pelunasan SPP di `AppContext.tsx` otomatis memicu *Local Notification*.
- **Penanganan Tap & Navigasi:** `app/_layout.tsx` memasang `addNotificationResponseReceivedListener` dan `getLastNotificationResponseAsync` sehingga mengetuk notifikasi (saat foreground, background, maupun cold start) langsung membuka halaman terkait (misal `/(wali)/tahfidz`, `/(wali)/payments`, `/(musyrif)/permissions`).

### Perbedaan Local Notification vs Remote Push Notification
| Aspek | Local Notification | Remote Push Notification (Expo Push Service) |
| :--- | :--- | :--- |
| **Sumber Pemicu** | Dijadwalkan langsung oleh aplikasi di perangkat (`scheduleNotificationAsync`) | Dikirim oleh backend server melalui Expo Push API / FCM / APNs |
| **Status pada IHSANKU Tahap 3** | **Aktif & Siap Diuji** pada perangkat/Expo Go | **Arsitektur Siap**, memerlukan `EXPO_PUBLIC_EAS_PROJECT_ID`, server pengirim, kredensial FCM/APNs, dan EAS Development Build (terutama di Android SDK terbaru) |

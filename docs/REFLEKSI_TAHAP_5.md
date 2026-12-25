# REFLEKSI TAHAP 5 — IHSANKU v5.0.0

**Kelompok:** Tim Abu • **Ketua:** Ilham Antonika Wijaya  
**Mata Kuliah:** Pemrograman Mobile — Proyek PjBL Tahap 5 (Final Product, Optimasi, dan Reflection)

Dokumen ini memuat refleksi pembelajaran tim selama mengerjakan IHSANKU dari Tahap 1 hingga Tahap 5. Versi ringkas yang siap disalin ke kolom Kognova tersedia pada `docs/PENGUMPULAN_KOGNOVA_TAHAP_5.md` bagian 2.

---

## 1. Apa yang saya pelajari?

Saya belajar bahwa aplikasi mobile yang baik bukan hanya kumpulan layar, tetapi sistem yang saling terhubung antara kebutuhan pengguna, arsitektur state, integrasi jaringan, keamanan, aksesibilitas, dan kualitas rilis. Dari Tahap 1 sampai Tahap 5, saya memahami pentingnya menerjemahkan masalah nyata menjadi kebutuhan yang terukur, memisahkan tanggung jawab state agar performa tetap stabil, serta membuktikan setiap klaim dengan test, audit, profiling, dan bukti yang dapat diperiksa ulang.

Pembelajaran lain yang paling terasa:

- **Kinerja adalah keputusan arsitektur.** Memindahkan log API ke `DiagnosticsContext` dan mengganti `ScrollView` dengan `FlatList` mengajarkan bahwa optimasi terbaik dimulai dari pemahaman tentang apa yang benar-benar berubah dan apa yang dirender ulang.
- **Aksesibilitas harus dirancang sejak awal.** Kontras warna, target sentuh, label pembaca layar, dan penyampaian status dengan ikon serta teks bukan pekerjaan tambahan di akhir, melainkan bagian dari design system.
- **Bukti mengalahkan asumsi.** Test otomatis, audit keamanan, audit aksesibilitas, dan profiling memberi keyakinan untuk merilis. Tanpa bukti, klaim kualitas hanya opini.
- **Dokumentasi adalah bagian dari produk.** Release notes, changelog, poster, video, dan evidence PDF memudahkan orang lain memahami, menguji ulang, dan mengembangkan aplikasi.
- **Kolaborasi membutuhkan batas yang jelas.** Pembagian job-desk, konvensi penamaan, dan bukti yang tersimpan rapi membuat pekerjaan tim dapat digabungkan tanpa saling menimpa.

---

## 2. Masalah apa yang dihadapi?

Masalah teknis utama yang ditemukan pada produk akhir:

1. **Re-render global akibat log API.** Setiap request menulis log ke `AppContext`, sehingga seluruh layar yang memakai `useApp()` ikut dirender ulang meskipun data domain tidak berubah.
2. **Daftar panjang dengan `ScrollView`.** Sepuluh layar daftar merender semua baris sekaligus dan tetap mempertahankannya di luar viewport.
3. **Komponen kartu tanpa memoization.** Badge status dan kartu profil dirender ulang setiap parent berubah meskipun props identik.
4. **Filter dan pencarian yang dihitung ulang.** Setiap perubahan state kecil memicu perhitungan ulang filter daftar.
5. **Build Android tidak dapat dilakukan di mesin lokal.** Android SDK dan JDK tidak tersedia, sehingga verifikasi rilis diarahkan ke build web dan konfigurasi EAS.
6. **Pengujian modul native membutuhkan mock yang cermat.** Expo Location, Sensor, Notifications, Battery, dan SecureStore perlu dimock agar test deterministik.
7. **Pengujian async rawan flaky.** Delay mock API, retry, dan timeout memerlukan fake timers agar cepat dan stabil.
8. **Konsistensi dokumen lintas tahap.** Banyak angka, tautan, dan bukti harus selaras antara README, release notes, poster, video, dan jawaban Kognova.

Tantangan nonteknis juga muncul: keterbatasan waktu, perbedaan pemahaman istilah antaranggota, serta kebutuhan menyiapkan publikasi (video, poster, tautan) di luar pekerjaan coding.

---

## 3. Bagaimana cara menyelesaikannya?

Kami menyelesaikan masalah dengan urutan **ukur, perbaiki akar masalah, verifikasi, dan dokumentasikan**:

- **Mengukur lebih dulu.** Kami membaca ulang laporan profiling Tahap 4 untuk menemukan titik panas: re-render context dan daftar berbasis `ScrollView`.
- **Memperbaiki akar masalah.** Log API dipindahkan ke `DiagnosticsContext`; sepuluh layar daftar memakai `FlatList` dengan `LIST_PERF_PROPS`; kartu bersama dibungkus `React.memo`; filter dimemoisasi dengan `useMemo`; handler navigasi dibungkus `useCallback`.
- **Memverifikasi dengan otomatis.** Setiap perubahan diuji dengan `tsc --noEmit` dan Jest. Kami menambahkan test untuk `DiagnosticsContext` dan integritas data Tahap 5, sehingga total menjadi 24 suite dan 135 test yang seluruhnya lulus.
- **Membuktikan di build nyata.** Web build diekspor ulang, dijalankan lokal, lalu dijelajahi dengan browser otomatis untuk mengambil screenshot lima peran dan halaman Lab. Tidak ada error konsol pada alur yang direkam.
- **Menjaga keamanan konten.** Jawaban Kognova diperiksa agar tidak memuat tanda pembanding lebih-kecil yang dapat memotong konten di server, dan Job-Desk disimpan pada sesi terpisah.
- **Melengkapi publikasi.** Kami membuat poster, video demo bernarasi Bahasa Indonesia, evidence PDF, release notes, changelog, dan panduan unggah YouTube.

---

## 4. Keputusan penting apa yang dibuat?

| No | Keputusan | Alasan | Konsekuensi |
| :---: | :--- | :--- | :--- |
| 1 | Mempertahankan dua mode transport API: `mock` dan `remote` | Pengujian dapat berjalan tanpa backend, tetapi kontrak endpoint nyata tetap teruji | Tidak bergantung pada server eksternal; mode remote diuji dengan fetch tiruan |
| 2 | Memisahkan `DiagnosticsContext` dari `AppContext` | Log API berubah sangat sering dan tidak relevan bagi sebagian besar layar | Hanya Lab T3/T4/T5 yang berlangganan log; AppContext lebih stabil |
| 3 | Memakai `FlatList` + `LIST_PERF_PROPS` pada sepuluh layar daftar | Virtualisasi adalah pola resmi React Native untuk daftar besar | Jumlah baris per batch dibatasi; memori lebih terkendali |
| 4 | Memakai `React.memo`, `useMemo`, dan `useCallback` secara selektif | Optimasi murah dengan risiko rendah dan mudah diuji | Render ulang komponen dengan props identik dilewati |
| 5 | Menetapkan v5.0.0 sebagai release candidate dengan web build final dan konfigurasi EAS | Build APK/AAB membutuhkan Android SDK atau akun Expo yang belum tersedia | Produk dapat didemokan sebagai web; build Android tinggal menjalankan profil EAS |
| 6 | Menyusun jawaban Kognova tanpa tanda pembanding lebih-kecil | Server memotong konten pada karakter tersebut berdasarkan pengalaman Tahap 4 | Jawaban aman disalin dan tidak terpotong |
| 7 | Menyimpan Job-Desk pada sesi terpisah dari pengisian jawaban | Remount form dapat mereset isian | Data tim tidak hilang saat submit |

---

## 5. Apa yang akan diperbaiki?

**Perbaikan jangka pendek:**

1. Membangun APK preview dan AAB production melalui EAS Build.
2. Men-deploy web build ke hosting HTTPS dan menguji akses dari perangkat mobile.
3. Menyediakan backend produksi dengan basis data nyata, lalu mengaktifkan mode `remote`.
4. Mengonfigurasi OAuth 2.0 PKCE dan EAS Project ID untuk push notification.
5. Mengunggah video demo ke YouTube publik dan melengkapi tautannya di Kognova.

**Perbaikan jangka menengah:**

1. Meningkatkan coverage pengujian layar dan menambahkan pengujian end-to-end.
2. Melakukan profiling pada perangkat fisik kelas menengah dan rendah, termasuk uji low-memory dan TalkBack.
3. Menambahkan mode gelap, ekspor laporan PDF/Excel, dan integrasi payment gateway.
4. Menambahkan chat wali dan ustadz serta notifikasi real-time.

**Perbaikan jangka panjang:**

1. Dukungan multi-pesantren dan integrasi DAPODIK atau EMIS.
2. Analitik pembelajaran dan rekomendasi tahfidz berbasis data.
3. Rilis iOS, CI/CD otomatis, pemantauan crash, dan tata kelola privasi data.

---

## 6. Penutup

IHSANKU v5.0.0 adalah bukti bahwa masalah administrasi pesantren dapat didekati secara sistematis: dimulai dari riset kebutuhan, dirancang inklusif, dibangun bertahap, diuji dengan bukti, dioptimasi berdasarkan pengukuran, lalu disiapkan untuk rilis dan publikasi. Kami menyadari produk ini masih berada pada tahap release candidate dan masih memerlukan backend produksi, build Android, serta pengujian lapangan sebelum rilis publik penuh. Namun, fondasi teknis, kualitas, dan dokumentasinya sudah siap untuk melangkah ke tahap tersebut.

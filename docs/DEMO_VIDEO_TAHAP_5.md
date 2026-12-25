# PANDUAN DEMO VIDEO — IHSANKU TAHAP 5

**Video demo publik (YouTube):** https://youtu.be/C-K-8oHC8kY  
**Judul YouTube:** IHSANKU v5.0.0 — Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri | Demo Produk  
**Durasi video publik:** 1 menit 56 detik, 1920 × 1080, 30 fps  
**Video teknis repo:** `docs/video/DEMO_TAHAP5.mp4`  
**Durasi video teknis:** 3 menit 27 detik, 1920 × 1080, 24 fps, sekitar 5,7 MB  
**Narasi video teknis:** Bahasa Indonesia, suara `id-ID-GadisNeural`  
**Sumber visual:** video publik memakai animasi papan tulis dan screenshot UI asli; video teknis memakai screenshot asli lima peran dan Lab Tahap 3, 4, 5.

---

## 1. Video Publikasi YouTube

- **URL publik:** https://youtu.be/C-K-8oHC8kY
- **Status:** Public, dapat dibuka tanpa login (diverifikasi melalui YouTube oEmbed HTTP 200).
- **Isi:** masalah nyata pesantren, solusi IHSANKU, lima peran, fitur Ustadz dan Wali Santri, alur keuangan transparan, fasilitas digital lain, ekosistem terintegrasi, dan penutup.
- **Timestamp:**
  - 0:00 Masalah nyata di pesantren
  - 0:16 Satu aplikasi, lima peran
  - 0:31 Ustadz: catat lebih mudah
  - 0:43 Wali Santri: pantau dari mana saja
  - 0:57 Keuangan lebih transparan
  - 1:20 Fasilitas digital lainnya
  - 1:34 Ekosistem terintegrasi
  - 1:44 Penutup
- **Catatan prototipe:** alur pembayaran pada video masih simulasi pencatatan dan belum terhubung ke bank.
- **Kelengkapan teknis di deskripsi:** 24 suite / 135 test, TypeScript 0 error, audit 100/100, 5 optimasi, link web demo https://ilhamantonika.github.io/, dan repository https://github.com/IlhamAntonika/APP-IHSANKU.

---

## 2. Storyboard Video Teknis (Repo)

| Scene | Waktu | Judul | Isi |
| :---: | :--- | :--- | :--- |
| 1 | 0:00–0:33 | Pembukaan & masalah | Latar belakang pesantren, lima peran pengguna, janji solusi IHSANKU |
| 2 | 0:33–1:02 | Login lima peran | Autentikasi JWT + SecureStore, pemilihan akun demo, RBAC |
| 3 | 1:02–1:46 | Fitur inti | Dashboard Ustadz, Musyrif, Wali, Pimpinan, Santri; daftar FlatList |
| 4 | 1:46–2:18 | API, offline, perangkat | Lab Tahap 3: mock/remote, antrean offline, GPS, sensor, notifikasi, lifecycle |
| 5 | 2:18–2:48 | Testing & profiling | Lab Tahap 4: 24 suite / 135 test, audit keamanan & aksesibilitas 100/100, profiling |
| 6 | 2:48–3:25 | Optimasi & rilis | Lab Tahap 5: 5 optimasi, checklist 5/5, web build v5.0.0, penutup |

---

## 3. Naskah Narasi Video Teknis

**Scene 1 — Pembukaan & masalah**

Assalamualaikum. Kami dari Tim Abu mempersembahkan IHSANKU, aplikasi mobile manajemen pesantren dan portal wali santri. Selama ini pencatatan presensi, tahfidz, perizinan, kedisiplinan, dan keuangan pesantren masih terpisah-pisah dan manual. IHSANKU hadir sebagai satu solusi mobile inklusif untuk lima peran: Ustadz, Musyrif, Wali Santri, Pimpinan, dan Santri.

**Scene 2 — Login lima peran**

IHSANKU menggunakan autentikasi JWT dengan penyimpanan token aman di SecureStore. Pada layar login, pengguna dapat memilih salah satu dari lima akun demo sesuai perannya. Setiap peran memiliki hak akses dan menu yang berbeda, sehingga data hanya dapat diakses oleh pengguna yang berwenang. Setelah masuk, pengguna langsung diarahkan ke dashboard sesuai perannya.

**Scene 3 — Fitur inti**

Setiap peran mendapatkan pengalaman yang disesuaikan. Ustadz dapat mencari santri, mencatat presensi, nilai, dan setoran tahfidz. Musyrif mengelola perizinan asrama, kedisiplinan, dan patroli lokasi. Wali santri memantau akademik, kesehatan, tagihan SPP, dan notifikasi. Pimpinan melihat ringkasan presensi dan keuangan. Santri mengakses kartu digital, perpustakaan, dan informasi cashless. Daftar data menggunakan FlatList sehingga tetap ringan saat jumlah data bertambah.

**Scene 4 — API, offline, perangkat**

Di balik layar, IHSANKU memiliki lapisan REST API dengan mode mock dan remote, antrean sinkronisasi offline, serta dukungan tujuh kondisi jaringan. Aplikasi juga memanfaatkan GPS untuk patroli asrama, sensor akselerometer dan giroskop, notifikasi lokal dan push, telepon, serta pemantauan siklus hidup aplikasi. Semua fitur ini dapat diuji langsung melalui Lab Tahap Tiga.

**Scene 5 — Testing & profiling**

Kualitas produk dibuktikan melalui pengujian otomatis. Tahap empat menghasilkan dua puluh empat suite dan seratus tiga puluh lima test yang seluruhnya lulus, ditambah audit keamanan dan aksesibilitas dengan skor seratus dari seratus. Profiling performa mengukur frame rate, memori, CPU, dan konsumsi baterai. Hasil profiling menjadi dasar optimasi pada tahap lima.

**Scene 6 — Optimasi & rilis**

Pada tahap lima, kami menerapkan lima optimasi: memisahkan Diagnostics Context agar log API tidak memicu render ulang global, mengubah sepuluh layar daftar menjadi Flat List, membungkus komponen kartu dengan React Memo, memoisasi filter dengan Use Memo, serta menyiapkan build web final dan konfigurasi EAS untuk APK dan AAB. Versi lima nol nol siap dirilis dengan checklist lima dari lima. Terima kasih, semoga IHSANKU bermanfaat bagi pesantren dan pendidikan Indonesia.

---

## 4. Panduan Unggah YouTube (Sudah Dilaksanakan)

**Status:** Video publikasi sudah diunggah dan berstatus **Public** di https://youtu.be/C-K-8oHC8kY. Panduan berikut dipertahankan untuk reproduksi atau unggah ulang.

1. Buka [YouTube Studio](https://studio.youtube.com), pilih **Create → Upload videos**.
2. Unggah file video publikasi (versi 1:56) atau `docs/video/DEMO_TAHAP5.mp4` untuk versi teknis.
3. Isi detail berikut:
   - **Title:** `IHSANKU — Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri | Demo Tahap 5`
   - **Description:**

     ```text
     IHSANKU adalah aplikasi mobile manajemen pesantren dan portal wali santri untuk lima peran: Ustadz, Musyrif, Wali Santri, Pimpinan, dan Santri.

     Video ini mendemonstrasikan produk akhir Tahap 5 (v5.0.0): autentikasi lima peran, fitur inti, integrasi API dan offline-first, GPS dan sensor, testing 24 suite / 135 test, audit keamanan dan aksesibilitas, serta lima optimasi performa dan kesiapan rilis.

     Timestamp:
     0:00 Pembukaan & masalah
     0:33 Login lima peran
     1:02 Fitur inti
     1:46 API, offline, perangkat
     2:18 Testing & profiling
     2:48 Optimasi & rilis

     Repository: https://github.com/IlhamAntonika/APP-IHSANKU
     Kelompok Tim Abu — Program Studi Informatika, Universitas Muhammadiyah Malang.
     ```

   - **Tags:** `IHSANKU, aplikasi pesantren, portal wali santri, React Native Expo, offline-first, aksesibilitas, Pemrograman Mobile, UMM`
   - **Thumbnail:** gunakan `docs/poster/POSTER_TAHAP5.png` atau `docs/poster/THUMBNAIL_TAHAP5.png`.
4. Pada **Visibility**, pilih **Public** (bukan Private). Unlisted hanya boleh jika dosen mengizinkan tautan dapat diakses.
5. Setelah selesai diproses, salin tautan video dan tempel ke kolom **Link Eksternal** di Kognova serta ke `TAHAP5_PUBLICATION.youtubeUrl` di `constants/tahap5Data.ts` bila ingin tautan tampil di Lab T5.
6. Verifikasi video dapat dibuka dari jendela penyamaran (tanpa login) untuk memastikan bersifat publik.

---

## 5. Cara Membuat Ulang Video Teknis

Video dibuat dari screenshot asli aplikasi web (folder `docs/screenshots/`) menggunakan Python PIL dan ffmpeg, dengan narasi dari `edge-tts` (`id-ID-GadisNeural`). Skrip pembuat video tidak disertakan dalam repositori agar ukuran tetap ringan, tetapi langkah reproduksinya:

1. Jalankan web build: `python -m http.server 8787 --directory dist`.
2. Ambil screenshot lima peran dan Lab T3/T4/T5 menggunakan browser otomatis.
3. Susun slide 1920 × 1080 dengan judul, poin, dan dua tangkapan layar ponsel.
4. Buat narasi TTS per scene, samakan panjang slide dengan durasi audio.
5. Gabungkan slide dan narasi dengan ffmpeg (`libx264`, `aac`, `+faststart`).

---

## 6. Catatan

- Video ini merupakan **demo produk akhir**, bukan rekaman perangkat Android fisik. Rekaman perangkat fisik dapat ditambahkan setelah APK dibangun melalui EAS.
- Jika ingin mengganti narasi, gunakan naskah di bagian 2 dan suara Bahasa Indonesia yang jelas.
- Pastikan tidak ada data pribadi nyata dalam video; seluruh data pada aplikasi adalah data demo.

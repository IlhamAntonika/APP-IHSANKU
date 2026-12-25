# PENGUMPULAN KOGNOVA — IHSANKU TAHAP 5

> **Judul Tugas:** Final Product, Optimasi, dan Reflection (Proyek PjBL)  
> **Deadline:** 26 Desember 2026, 23.59 • **Cutoff:** 31 Desember 2026, 13.03  
> **Kelompok:** Tim Abu • **Ketua:** Ilham Antonika Wijaya  
> **Versi produk:** IHSANKU v5.0.0 (Release Candidate)  
> **Catatan penting Kognova:** jangan memakai tanda pembanding lebih-kecil (kurang dari) pada jawaban karena server memotong konten. Simpan Job-Desk di sesi terpisah dari pengisian jawaban.

---

## 0. Checklist 5 Butir (centang semua)

- [x] **APK/Web final** — Web final v5.0.0 live di `https://ilhamantonika.github.io/` dan arsip `release/IHSANKU-TAHAP5-WEB.zip`; APK preview dan AAB production sudah dibangun melalui EAS dan tersedia di GitHub Releases `v5.0.0`.
- [x] **Source Code dan release** — Repository `https://github.com/IlhamAntonika/APP-IHSANKU`, versi `5.0.0`, `app.json`, `eas.json`, ikon aplikasi, `docs/RELEASE_NOTES_TAHAP_5.md`, `docs/CHANGELOG_TAHAP_5.md`, dan aset rilis APK/AAB.
- [x] **Demo video** — Video demo publikasi 1 menit 56 detik sudah diunggah publik di `https://youtu.be/C-K-8oHC8kY`; video teknis 3 menit 27 detik tersedia di `docs/video/DEMO_TAHAP5.mp4` dan `docs/DEMO_VIDEO_TAHAP_5.md`.
- [x] **Poster/dokumentasi** — `docs/poster/POSTER_TAHAP5.png` dan `.pdf`, `README.md`, `docs/DOKUMENTASI_SINGKAT_TAHAP_5.md`, `docs/OPTIMASI_TAHAP_5.md`.
- [x] **Refleksi dan ringkasan publikasi** — `docs/REFLEKSI_TAHAP_5.md` dan jawaban Soal 5 di bawah.

**File evidence yang diunggah:** `docs/evidence/EVIDENCE_TAHAP5.pdf` (ukuran di bawah batas 2 MB).  
**Link eksternal (opsional):** `https://youtu.be/C-K-8oHC8kY` (video demo publik IHSANKU v5.0.0).

---

## 1. Jawaban 5 Soal (Siap Salin ke Kognova)

### SOAL 1 — Apa perubahan dari masalah awal hingga produk akhir?

Produk akhir IHSANKU v5.0.0 merupakan hasil transformasi dari masalah nyata di pesantren, yaitu pencatatan presensi, setoran tahfidz, kedisiplinan, perizinan, kesehatan, keuangan, perpustakaan, dan pengawasan asrama yang masih dilakukan manual, terpisah antarbagian, serta sulit dipantau oleh wali santri dan pimpinan. Pada Tahap 1, masalah tersebut dirumuskan bersama lima peran pengguna: Ustadz, Musyrif, Wali Santri, Pimpinan, dan Santri. Pada Tahap 2, kebutuhan diterjemahkan menjadi SRS, user persona, use case, user flow, design system Emerald Green yang memenuhi WCAG 2.1, serta rancangan UI/UX inklusif.

Pada Tahap 3, rancangan diwujudkan menjadi aplikasi React Native Expo dengan 36 lebih layar untuk lima peran, autentikasi JWT dan SecureStore, OAuth 2.0 PKCE, REST API client dengan mode mock dan remote, offline-first dengan antrean sinkronisasi untuk tujuh kondisi jaringan, GPS dan location-based services, sensor akselerometer dan giroskop, telephony, notifikasi lokal dan push, serta pemantauan siklus hidup aplikasi. Tahap 4 berfokus pada mutu: 22 suite dan 129 test otomatis, audit keamanan, audit aksesibilitas, profiling frame rate, memori, CPU, dan baterai, serta perbaikan tujuh bug nyata.

Pada Tahap 5, produk dimatangkan menjadi release candidate v5.0.0. Lima optimasi diterapkan: memisahkan DiagnosticsContext agar log API tidak memicu render ulang global, mengubah sepuluh layar daftar dari ScrollView menjadi FlatList dengan performance props, membungkus komponen kartu dengan React.memo, memoisasi filter dengan useMemo dan useCallback, serta menyiapkan build web final dan konfigurasi EAS untuk APK dan AAB. Hasil akhirnya adalah 24 suite dan 135 test otomatis yang seluruhnya lulus, typecheck nol error, audit keamanan dan aksesibilitas 100/100, web build statis 1,64 MB yang live di https://ilhamantonika.github.io/, APK preview dan AAB production hasil EAS Build, video demo publik di https://youtu.be/C-K-8oHC8kY, ikon aplikasi, halaman Lab Tahap 5, poster, evidence PDF, serta dokumentasi rilis. Dengan demikian, IHSANKU berubah dari proses administrasi manual yang terfragmentasi menjadi satu aplikasi mobile inklusif yang siap diuji lapangan dan siap dirilis.

---

### SOAL 2 — Apa yang berhasil dan apa yang belum berhasil?

**Yang berhasil:**
1. **Fungsionalitas lima peran:** seluruh peran memiliki autentikasi, RBAC, dashboard, dan menu sesuai tugasnya. Fitur inti seperti presensi, tahfidz, perizinan, kedisiplinan, kesehatan, keuangan, perpustakaan, cashless, kartu digital, dan laporan berjalan di atas satu basis data terpadu.
2. **Arsitektur offline-first dan integrasi:** transport API mock dan remote, JWT dengan SecureStore, OAuth PKCE, antrean sinkronisasi tujuh kondisi, idempotency key, penanganan konflik 409, GPS, sensor, telephony, notifikasi, dan lifecycle telah terimplementasi serta teruji.
3. **Mutu dan keamanan:** 24 suite dan 135 test otomatis lulus 100 persen, typecheck nol error, audit keamanan 100/100, audit aksesibilitas 100/100, coverage statement 66,30 persen, line 66,89 persen, function 55,33 persen, dan branch 51,94 persen. Tujuh bug Tahap 4 telah diperbaiki dan diverifikasi.
4. **Optimasi performa:** lima optimasi Tahap 5 diterapkan dan didokumentasikan dengan bukti kode serta test baru untuk DiagnosticsContext dan data rilis.
5. **Kesiapan rilis dan publikasi:** versi 5.0.0 memiliki web final publik di https://ilhamantonika.github.io/, APK preview dan AAB production melalui EAS Build, video demo publik di https://youtu.be/C-K-8oHC8kY, ikon aplikasi, favicon, eas.json, poster, evidence PDF, release notes, changelog, dan refleksi.

**Yang belum berhasil atau masih terbatas:**
1. **APK dan AAB sudah dibangun melalui EAS Build, tetapi belum diuji pada perangkat fisik nyata.** Pengujian fungsional saat ini dilakukan pada web build, headless browser, dan test otomatis; pengujian GPS, sensor, dialer, notifikasi, TalkBack, dan low-memory pada perangkat Android masih berupa checklist manual.
2. **Backend produksi belum tersedia.** Mode remote diuji dengan fetch tiruan, OAuth PKCE belum dikonfigurasi dengan penyedia identitas nyata, dan push notification memerlukan kredensial produksi.
3. **Coverage belum menyeluruh** pada seluruh layar UI dan alur end-to-end; cakupan saat ini 66,30 persen statement dan 66,89 persen line.
4. **Web final sudah live di GitHub Pages, tetapi masih memakai data mock** dan belum terhubung ke backend produksi; hosting ini cocok untuk demo dan penilaian, bukan operasi pesantren sesungguhnya.
5. **Publikasi Play Store belum dilakukan.** AAB production sudah tersedia, tetapi belum diunggah ke Play Console dan belum melalui penandatanganan rilis toko.
6. **Fitur lanjutan belum dikerjakan**, antara lain pembayaran daring, chat wali dan ustadz, mode gelap, dukungan multi-pesantren, serta integrasi DAPODIK atau EMIS.

---

### SOAL 3 — Bagaimana produk akhir memenuhi empat Sub-CPMK dan kebutuhan pengguna?

Empat Sub-CPMK mata kuliah Pemrograman Mobile dipenuhi melalui bukti yang dapat ditelusuri sebagai berikut.

1. **Sub-CPMK 1 — Menganalisis kebutuhan dan merancang solusi mobile:** dibuktikan dengan proposal Tahap 1, SRS Tahap 2, analisis pengguna, persona, use case, user flow, traceability matrix, design system WCAG 2.1, serta perancangan akses berbasis peran untuk lima pengguna. Kebutuhan pengguna diterjemahkan menjadi 36 lebih layar dan fitur yang terukur.
2. **Sub-CPMK 2 — Mengimplementasikan aplikasi mobile terintegrasi:** dibuktikan dengan aplikasi React Native Expo yang berjalan pada web dan siap dibangun ke Android. Implementasi mencakup REST API client, JWT dan SecureStore, OAuth PKCE, offline queue, GPS, sensor, telephony, notifikasi, lifecycle, dan integrasi lintas layar dengan state global yang dikelola AppContext dan DiagnosticsContext.
3. **Sub-CPMK 3 — Menguji, memprofiling, serta memvalidasi keamanan dan aksesibilitas:** dibuktikan dengan 24 suite dan 135 test otomatis, audit keamanan 100/100, audit aksesibilitas 100/100, laporan profiling frame rate, memori, CPU, dan baterai, tujuh bug yang diperbaiki, serta bukti log dan JSON di folder docs/evidence.
4. **Sub-CPMK 4 — Memfinalisasi, mengoptimasi, merilis, dan mempublikasikan produk:** dibuktikan dengan lima optimasi performa, web final publik v5.0.0 di https://ilhamantonika.github.io/, APK preview dan AAB production melalui EAS Build, video demo publik di https://youtu.be/C-K-8oHC8kY, poster, dokumentasi rilis, refleksi, dan ringkasan publikasi.

**Kebutuhan pengguna yang terpenuhi:**
- **Ustadz:** presensi, nilai, tahfidz, pencarian dan detail santri, riwayat.
- **Musyrif:** perizinan, check-in asrama, kedisiplinan, patroli LBS, pengawasan santri.
- **Wali Santri:** profil anak, akademik, tahfidz, kedisiplinan, kesehatan, tagihan SPP, notifikasi.
- **Pimpinan:** ringkasan santri, presensi, keuangan, laporan akademik dan administrasi.
- **Santri:** kartu digital, perpustakaan, informasi cashless, kehadiran dan hafalan.
- **Inklusivitas:** kontras warna WCAG 2.1, target sentuh minimal 44 sampai 48 dp, informasi status selalu memakai ikon dan teks, serta dukungan onboarding interaktif dan pemindaian teks.

---

### SOAL 4 — Apa rencana pengembangan berikutnya dan kesiapan produk untuk dirilis?

**Kesiapan rilis:** IHSANKU v5.0.0 berada pada status release candidate. Checklist rilis 5/5 terpenuhi, 135 test otomatis lulus, typecheck nol error, audit keamanan dan aksesibilitas 100/100, web final sudah live di https://ilhamantonika.github.io/, APK preview dan AAB production sudah dibangun melalui EAS Build, serta video demo sudah publik di https://youtu.be/C-K-8oHC8kY. Produk siap untuk beta terbatas di satu pesantren setelah tiga langkah berikut: memasang APK preview dan melakukan UAT lima peran pada perangkat fisik, menghubungkan backend produksi yang aman, serta melengkapi konfigurasi OAuth PKCE, push notification, dan pemantauan crash.

**Syarat sebelum rilis publik penuh:** backend produksi dengan HTTPS dan basis data nyata, konfigurasi OAuth PKCE dan push notification produksi, unggah AAB ke Play Console beserta penandatanganan rilis, kebijakan privasi dan persetujuan pengguna, uji perangkat fisik menyeluruh, serta pemantauan crash dan analitik.

**Rencana pengembangan berikutnya:**
1. **Jangka pendek (1 sampai 2 minggu):** pasang APK preview dan lakukan UAT lima peran di perangkat fisik, implementasi backend produksi, konfigurasi OAuth PKCE dan push notification, serta unggah AAB ke Play Console untuk beta.
2. **Jangka menengah (1 sampai 2 bulan):** sinkronisasi real-time, integrasi payment gateway QRIS atau Midtrans untuk tagihan SPP, ekspor laporan PDF dan Excel, chat wali dan ustadz, mode gelap, serta peningkatan coverage test dan pengujian end-to-end.
3. **Jangka panjang:** dukungan multi-pesantren, analitik pembelajaran dan rekomendasi tahfidz berbasis data, integrasi DAPODIK atau EMIS, rilis iOS, CI/CD otomatis, serta pemantauan kualitas produksi.

---

### SOAL 5 — Tuliskan ringkasan proyek untuk publikasi: masalah, solusi mobile, hasil, dan manfaatnya.

**IHSANKU: Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri**

**Masalah.** Pengelolaan administrasi pesantren seperti presensi, setoran tahfidz, kedisiplinan, perizinan asrama, kesehatan, keuangan, perpustakaan, dan uang saku santri masih banyak dilakukan secara manual dan terpisah. Akibatnya data sulit direkonsiliasi, laporan lambat disusun, wali santri tidak memperoleh informasi yang cepat, dan pimpinan kesulitan memantau kinerja lembaga.

**Solusi mobile.** IHSANKU hadir sebagai satu aplikasi mobile inklusif berbasis React Native Expo untuk lima peran: Ustadz, Musyrif, Wali Santri, Pimpinan, dan Santri. Aplikasi menyatukan presensi, tahfidz, perizinan, kedisiplinan, kesehatan, keuangan, perpustakaan, cashless, kartu digital, laporan, dan notifikasi. IHSANKU mendukung autentikasi JWT dengan penyimpanan aman, mode offline-first dengan antrean sinkronisasi, integrasi GPS dan sensor, notifikasi, serta desain yang memenuhi standar aksesibilitas WCAG.

**Hasil.** Produk akhir v5.0.0 memiliki 36 lebih layar, 24 suite dan 135 test otomatis yang seluruhnya lulus, audit keamanan dan aksesibilitas 100/100, serta lima optimasi performa pada state, daftar, dan komponen. Web final tersedia di https://ilhamantonika.github.io/, APK preview dan AAB production sudah dibangun melalui EAS Build, dan video demo publik tersedia di https://youtu.be/C-K-8oHC8kY.

**Manfaat.** IHSANKU mempercepat administrasi pesantren, meningkatkan transparansi kepada wali santri, membantu pimpinan mengambil keputusan berbasis data, dan memberikan pengalaman digital yang inklusif bagi seluruh pengguna. Dengan arsitektur offline-first, aplikasi tetap dapat digunakan pada koneksi terbatas, sehingga cocok untuk lingkungan pesantren di daerah.

**Kata kunci:** manajemen pesantren, portal wali santri, React Native Expo, offline-first, aksesibilitas, IHSANKU.

---

## 2. Refleksi (5 Kolom Kognova)

### Apa yang saya pelajari?

Saya belajar bahwa aplikasi mobile yang baik bukan hanya kumpulan layar, tetapi sistem yang saling terhubung antara kebutuhan pengguna, arsitektur state, integrasi jaringan, keamanan, aksesibilitas, dan kualitas rilis. Dari Tahap 1 sampai Tahap 5, saya memahami pentingnya menerjemahkan masalah nyata menjadi kebutuhan yang terukur, memisahkan tanggung jawab state agar performa tetap stabil, serta membuktikan setiap klaim dengan test, audit, profiling, dan bukti yang dapat diperiksa ulang. Saya juga belajar bahwa aksesibilitas bukan tambahan, melainkan bagian dari desain sejak awal.

### Masalah apa yang dihadapi?

Masalah teknis utama adalah re-render global ketika log API berubah, daftar panjang yang dirender sekaligus dengan ScrollView, komponen kartu yang ikut dirender ulang tanpa perubahan props, serta filter yang dihitung ulang setiap render. Selain itu, pengujian modul native Expo memerlukan mock yang cermat, pengujian async memerlukan fake timers, dan build Android tidak dapat dijalankan di mesin lokal karena ketiadaan Android SDK dan JDK sehingga akhirnya dilakukan melalui EAS Build cloud. Tantangan lain adalah menjaga konsistensi dokumen dan bukti lintas tahap, men-deploy web statis ke subpath GitHub Pages, serta memastikan jawaban Kognova aman dari karakter yang dipotong server.

### Bagaimana cara menyelesaikannya?

Kami mulai dari pengukuran dan bukti: membaca laporan profiling Tahap 4, mengidentifikasi titik panas, lalu memperbaiki akar masalah. Log API dipindahkan ke DiagnosticsContext, sepuluh layar daftar diubah ke FlatList dengan performance props, komponen kartu dibungkus React.memo, dan filter dimemoisasi dengan useMemo serta useCallback. Setiap perubahan diverifikasi dengan typecheck dan test otomatis, lalu dibuktikan ulang melalui build web dan screenshot lintas peran. Untuk rilis, kami menambahkan ikon, konfigurasi EAS, membangun APK/AAB melalui EAS Build, men-deploy web ke GitHub Pages, mengunggah video publik ke YouTube, serta menyiapkan poster, evidence PDF, dan dokumentasi yang dapat direproduksi.

### Keputusan penting apa yang dibuat?

Keputusan penting pertama adalah mempertahankan dua mode transport API, mock dan remote, agar pengujian dapat berjalan tanpa backend tanpa mengorbankan kontrak endpoint nyata. Kedua, memisahkan DiagnosticsContext dari AppContext untuk menghilangkan re-render global akibat log API. Ketiga, memakai FlatList, React.memo, dan useMemo sebagai optimasi yang terukur dan berisiko rendah. Keempat, menetapkan IHSANKU v5.0.0 sebagai release candidate dengan web build final dan konfigurasi EAS, sambil jujur menandai build APK dan deploy publik sebagai langkah berikutnya. Kelima, menulis jawaban Kognova tanpa karakter yang dapat memotong konten server.

### Apa yang akan diperbaiki?

Perbaikan berikutnya adalah menguji APK preview dan AAB production pada perangkat fisik, menyediakan backend produksi dengan autentikasi serta basis data nyata, dan mengonfigurasi OAuth PKCE dan push notification secara penuh. Saya juga akan meningkatkan coverage pengujian layar dan alur end-to-end, melakukan profiling pada perangkat fisik kelas menengah dan rendah, serta menambahkan mode gelap, pembayaran daring, chat wali dan ustadz, dan dukungan multi-pesantren. Untuk publikasi, video demo sudah tersedia publik di YouTube dan web final sudah live di GitHub Pages; langkah berikutnya adalah publikasi Play Store setelah UAT perangkat fisik.

---

## 3. Job-Desk & Skor Kontribusi Tim (Isi di sesi terpisah)

> **Penting:** simpan Job-Desk dan penilaian tim pada sesi terpisah dari pengisian jawaban. Jangan klik "Simpan Job-Desk & Penilaian Tim" di sesi yang sama dengan pengisian jawaban karena remount dapat mereset form.

| No | Nama Mahasiswa | Peran | Job-Desk Tahap 5 | Skor |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Ilham Antonika Wijaya** | Ketua | Koordinasi rilis, optimasi DiagnosticsContext dan FlatList, konfigurasi app.json dan eas.json, build web final, verifikasi akhir. | 100 |
| 2 | **Muhammad Fayyad Hudzaqi** | Anggota | Audit keamanan akhir, verifikasi RBAC dan SecureStore, pengujian ulang suite keamanan, review dokumentasi rilis. | 100 |
| 3 | **Abu Bakar Hadun** | Anggota | Optimasi layar daftar wali dan ustadz, pengujian offline queue dan sinkronisasi, penyusunan bukti test run Tahap 5. | 100 |
| 4 | **Abid Abdullah Ghani** | Anggota | Demo video dan poster, dokumentasi publikasi, pengujian LBS, sensor, dan notifikasi pada perangkat, unggah video YouTube. | 100 |

---

## 4. Bukti & Tautan

- Evidence PDF: `docs/evidence/EVIDENCE_TAHAP5.pdf`
- Hasil test JSON: `docs/evidence/jest-results-tahap5.json`
- Coverage: `docs/evidence/coverage/coverage-summary.json`
- Web demo publik: `https://ilhamantonika.github.io/`
- APK preview: `https://github.com/IlhamAntonika/APP-IHSANKU/releases/download/v5.0.0/IHSANKU-TAHAP5-PREVIEW.apk`
- AAB production: `https://github.com/IlhamAntonika/APP-IHSANKU/releases/download/v5.0.0/IHSANKU-TAHAP5-PRODUCTION.aab`
- Video demo publik: `https://youtu.be/C-K-8oHC8kY`
- Video teknis: `docs/video/DEMO_TAHAP5.mp4`
- Poster: `docs/poster/POSTER_TAHAP5.png` dan `docs/poster/POSTER_TAHAP5.pdf`
- Repository: `https://github.com/IlhamAntonika/APP-IHSANKU`
- Dokumentasi: `README.md`, `docs/RELEASE_NOTES_TAHAP_5.md`, `docs/OPTIMASI_TAHAP_5.md`, `docs/DEMO_VIDEO_TAHAP_5.md`, `docs/REFLEKSI_TAHAP_5.md`

---

## 5. Langkah Submit Kognova Tahap 5 (Hati-Hati)

1. Video sudah diunggah publik: `https://youtu.be/C-K-8oHC8kY`; tempel tautan tersebut di kolom Link Eksternal.
2. Centang kelima checklist.
3. Salin kelima jawaban dari bagian 1 **satu per satu** dan pastikan tidak ada tanda pembanding lebih-kecil di dalam teks. Jika perlu menulis "kurang dari", tulis dengan kata.
4. Isi lima kolom refleksi dari bagian 2.
5. Unggah `docs/evidence/EVIDENCE_TAHAP5.pdf` (ukuran di bawah batas 2 MB).
6. Simpan Job-Desk dan skor tim pada sesi terpisah, lalu kembali ke sesi jawaban.
7. Kirim submission, lalu verifikasi melalui `GET /api/submissions?assignmentId=ASSIGNMENT_ID` (gunakan alat, bukan menebak dari tampilan).
8. Jangan submit ulang jika status sudah `submitted`; cukup verifikasi.

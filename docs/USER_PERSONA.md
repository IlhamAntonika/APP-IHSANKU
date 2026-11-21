# USER PERSONA — IHSANKU
**Proyek:** IHSANKU — Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri  
**Dokumen:** Spesifikasi User Persona Berbasis Role (`docs/USER_PERSONA.md`)

---

## Ringkasan Profil Persona Utama

Dokumen ini mendefinisikan empat **User Persona Utama** sesuai spesifikasi tugas (Ustadz, Musyrif, Wali Santri, dan Pimpinan/Pengelola) serta satu **Persona Pendukung** (Santri) yang menjadi landasan perancangan antarmuka inklusif, aksesibilitas, dan alur interaksi pada aplikasi **IHSANKU**.

---

## 1. Persona Ustadz / Pengajar

| Atribut | Detail Profil |
| :--- | :--- |
| **Nama Persona** | **Ustadz Ahmad Fauzi, S.Pd.I** |
| **Peran (Role)** | Pengajar Tahfidz Al-Qur'an & Fiqih Diniyah |
| **Usia & Lokasi** | 34 Tahun — Pondok Pesantren Al-Ihsan, Malang |
| **Perangkat Utama** | Smartphone Android kelas menengah (layar 6,5 inci, RAM 6 GB), jaringan seluler 4G yang sering lemah di area dalam masjid. |
| **Tingkat Literasi Digital** | Menengah (terbiasa menggunakan WhatsApp dan aplikasi Al-Qur'an digital, namun tidak menyukai form administrasi yang rumit). |

### Tujuan (*Goals*)
1. Mencatat kehadiran santri dan setoran hafalan (*ziyadah* maupun *murajaah*) secara langsung saat halaqah berlangsung tanpa harus membawa buku besar atau laptop.
2. Memantau capaian ayat terakhir setiap santri dengan cepat sebelum santri mulai menyetorkan hafalan baru.
3. Menginput nilai ujian diniyah dan formal dengan cepat dari ponsel di ruang guru maupun asrama.

### Kebutuhan (*Needs*)
- Halaman **Presensi Santri** yang memungkinkan penandaan hadir seluruh kelas hanya dengan satu ketukan (*Tandakan Semua Hadir*), lalu mengubah status santri yang izin/sakit.
- Form **Input Setoran Tahfidz** yang praktis dengan pilihan Juz (1–30), nama Surah, rentang ayat, jenis setoran (*Ziyadah/Murajaah*), dan tombol predikat cepat (*Mumtaz*, *Jayyid Jiddan*, *Jayyid*, *Maqbul*).
- Penyimpanan **Mode Offline** otomatis yang menjamin data setoran tidak hilang meskipun sinyal Wi-Fi masjid terputus.

### Karakteristik Penggunaan
- Menggunakan aplikasi dengan **satu tangan** (tangan kanan memegang ponsel, tangan kiri memegang mushaf Al-Qur'an).
- Mengakses aplikasi pada pagi buta (ba'da Subuh), siang hari di kelas, dan petang (ba'da Maghrib) dengan durasi interaksi singkat (15–30 detik per santri).

### Kesulitan (*Pain Points*)
- Sebelumnya harus menyalin catatan dari buku tulis ke *spreadsheet* laptop setiap akhir pekan sehingga menyita waktu istirahat.
- Sering lupa batas ayat terakhir santri jika buku mutaba'ah santri tertinggal di kamar asrama.
- Aplikasi web akademik lama sering gagal memuat halaman (*timeout*) ketika sinyal di dalam masjid melemah.

### Ekspektasi terhadap IHSANKU
> *"Saya ingin aplikasi yang bersih, tulisannya jelas, tombolnya besar sehingga mudah ditekan satu tangan, dan tetap bisa menyimpan setoran hafalan walau sinyal di masjid sedang hilang."*

---

## 2. Persona Musyrif / Pengasuh Asrama

| Atribut | Detail Profil |
| :--- | :--- |
| **Nama Persona** | **Ustadz Salman Al-Farisi** |
| **Peran (Role)** | Musyrif / Pembina Asrama Putra Gedung Al-Fath (Kamar 1–6) |
| **Usia & Lokasi** | 26 Tahun — Tinggal di dalam kompleks asrama pesantren |
| **Perangkat Utama** | Smartphone Android, sering digunakan sambil berkeliling lorong asrama dan pos gerbang pesantren. |
| **Tingkat Literasi Digital** | Tinggi (generasi muda, cekatan menggunakan aplikasi mobile). |

### Tujuan (*Goals*)
1. Memantau keberadaan seluruh santri asrama binaannya secara *real-time* (siapa yang di asrama, di UKS, atau sedang izin keluar/pulang).
2. Mencatat pelanggaran kedisiplinan santri secara objektif beserta poin dan tindak pembinaannya langsung di lokasi kejadian.
3. Memproses pengajuan dan persetujuan izin keluar-masuk asrama secara tertib dan terverifikasi.

### Kebutuhan (*Needs*)
- **Dashboard Musyrif** yang langsung menampilkan jumlah santri di asrama, jumlah izin aktif, dan peringatan apabila ada santri yang melewati batas waktu izin kembali.
- Halaman **Pencatatan Pelanggaran** dengan kategori terstandar (Ringan, Sedang, Berat) dan kalkulasi poin otomatis.
- Halaman **Pengajuan & Persetujuan Perizinan** yang mencatat waktu keluar, estimasi kembali, alasan, serta validasi *check-in* kembali ke asrama.

### Karakteristik Penggunaan
- Mobilitas sangat tinggi (berkeliling kamar asrama malam hari, memeriksa kerapian pagi hari, dan berjaga di pos perizinan).
- Membutuhkan fitur pencarian nama santri yang instan dan indikator status warna + teks yang jelas.

### Kesulitan (*Pain Points*)
- Surat izin kertas sering hilang atau dipalsukan tanda tangannya oleh santri.
- Rekap poin pelanggaran manual membuat musyrif sulit mengetahui apakah seorang santri sudah berulang kali melakukan pelanggaran serupa.
- Wali santri sering menelepon musyrif di jam istirahat malam hanya untuk memastikan apakah anaknya sudah kembali ke asrama.

### Ekspektasi terhadap IHSANKU
> *"Dengan IHSANKU, begitu saya menyetujui izin pulang atau mencatat santri kembali ke asrama, wali santri otomatis mendapat kepastian tanpa harus menelepon tengah malam."*

---

## 3. Persona Wali Santri

| Atribut | Detail Profil |
| :--- | :--- |
| **Nama Persona** | **Ibu Hj. Siti Nurhaliza** |
| **Peran (Role)** | Wali Santri dari Muhammad Zaki (Santri Kelas VIII / Juz 29–30) |
| **Usia & Lokasi** | 48 Tahun — Domisili di Surabaya (berjarak ~90 km dari pesantren di Malang) |
| **Perangkat Utama** | Smartphone dengan pengaturan ukuran teks agak besar, menggunakan koneksi Wi-Fi rumah dan kuota seluler. |
| **Tingkat Literasi Digital** | Dasar–Menengah (aktif menggunakan WhatsApp dan *mobile banking* dasar, namun bingung jika menu aplikasi terlalu padat atau menggunakan istilah asing tanpa penjelasan). |

### Tujuan (*Goals*)
1. Memantau perkembangan hafalan Al-Qur'an, nilai pelajaran, kedisiplinan, dan kondisi kesehatan anaknya dari rumah setiap hari dengan tenang.
2. Menerima informasi instan melalui notifikasi apabila anaknya sakit di UKS, mendapatkan izin keluar, atau memiliki pengumuman penting.
3. Membayar tagihan SPP bulanan dan makan pesantren secara praktis, aman, dan langsung tercatat lunas tanpa harus mengirim foto bukti transfer via WhatsApp.

### Kebutuhan (*Needs*)
- **Interactive Onboarding (Panduan Pertama Kali)** yang menunjuk dan menjelaskan fungsi setiap menu dengan bahasa sederhana saat pertama kali membuka aplikasi.
- **Dashboard Wali** yang merangkum kondisi anak dalam satu pandangan bersih: status kehadiran hari ini, setoran tahfidz terakhir, status kesehatan, dan tagihan terdekat.
- Halaman **Tagihan SPP & Detail Pembayaran** yang menampilkan rincian biaya secara transparan, mendukung QRIS/Virtual Account, dan meminta konfirmasi jelas sebelum pembayaran diproses.

### Karakteristik Penggunaan
- Membuka aplikasi 1–2 kali sehari (biasanya sore atau malam hari) untuk melihat pembaruan setoran tahfidz anak, serta setiap awal bulan untuk membayar SPP.
- Sangat terbantu oleh ukuran huruf yang nyaman dibaca (`≥ 14sp` untuk isi, `≥ 18sp` untuk judul), kontras tinggi, dan ikon yang selalu disertai label teks.

### Kesulitan (*Pain Points*)
- Merasa cemas karena tidak tahu perkembangan hafalan dan kondisi kesehatan anak kecuali saat jadwal kunjungan bulanan.
- Pernah mengalami keterlambatan verifikasi pembayaran SPP manual karena foto bukti transfer tertumpuk di ruang obrolan WhatsApp bendahara.
- Kesulitan menggunakan aplikasi yang memiliki terlalu banyak ikon kecil tanpa teks penjelas.

### Ekspektasi terhadap IHSANKU
> *"Saya ingin tampilan yang sederhana dan jelas seperti aplikasi perbankan yang mudah dibaca orang tua: begitu dibuka langsung terlihat kabar hafalan anak saya, kesehatannya, dan tagihan SPP yang sudah lunas."*

---

## 4. Persona Pimpinan Pesantren / Pengelola

| Atribut | Detail Profil |
| :--- | :--- |
| **Nama Persona** | **KH. Abdullah Manshur, M.Ag** (didampingi **Ust. Hendra, S.E.** — Kepala Administrasi & Keuangan) |
| **Peran (Role)** | Pimpinan Pondok Pesantren / Pengelola Eksekutif |
| **Usia & Lokasi** | 56 Tahun — Malang (sering bertugas ke luar kota untuk kegiatan dakwah dan kerja sama kelembagaan) |
| **Perangkat Utama** | Smartphone layar besar, membutuhkan tampilan ringkas berefisiensi tinggi. |
| **Tingkat Literasi Digital** | Menengah (fokus pada membaca laporan ringkasan dan indikator kinerja, bukan melakukan input teknis). |

### Tujuan (*Goals*)
1. Memantau jumlah santri aktif, tingkat kehadiran harian, dan stabilitas kegiatan belajar-mengajar dari mana saja.
2. Melihat transparansi kondisi keuangan pesantren (total penerimaan SPP, persentase ketertiban pembayaran, dan dana donasi) secara *real-time*.
3. Mengevaluasi laporan akademik, capaian target tahfidz per angkatan, serta tren kedisiplinan asrama sebagai dasar pengambilan keputusan.

### Kebutuhan (*Needs*)
- **Dashboard Pimpinan** dengan kartu KPI terstruktur (Total Santri, Persentase Presensi, Kolektibilitas Keuangan, Capaian Tahfidz).
- Halaman terpisah untuk **Ringkasan Jumlah Santri**, **Ringkasan Presensi**, **Ringkasan Keuangan**, **Laporan Akademik**, dan **Laporan Administrasi** agar setiap aspek dapat ditinjau secara fokus.
- Pemisahan hak akses yang ketat sehingga data finansial makro hanya dapat dilihat oleh Pimpinan dan Pengelola berwenang.

### Karakteristik Penggunaan
- Mengakses aplikasi saat perjalanan dinas atau sebelum rapat evaluasi mingguan bersama dewan asatidz.
- Mengutamakan keakuratan angka ringkasan, perbandingan persentase, dan tampilan bersih tanpa dekorasi berlebihan.

### Kesulitan (*Pain Points*)
- Harus menunggu laporan bulanan dicetak di kertas oleh staf tata usaha untuk mengetahui jumlah tunggakan SPP atau persentase kehadiran santri.
- Data antara bagian pengajaran (ustadz), pengasuhan (musyrif), dan bendahara sering tidak sinkron saat rapat evaluasi.

### Ekspektasi terhadap IHSANKU
> *"Saya membutuhkan gambaran utuh pesantren dalam satu genggaman yang rapi, akurat, dan terpercaya sehingga evaluasi pendidikan maupun keuangan dapat dilakukan kapan saja."*

---

## 5. Persona Pendukung — Santri

| Atribut | Detail Profil |
| :--- | :--- |
| **Nama Persona** | **Muhammad Zaki** |
| **Peran (Role)** | Santri Putra Kelas VIII MTs / Asrama Al-Fath Kamar 3 |
| **Usia & Lokasi** | 14 Tahun — Pondok Pesantren Al-Ihsan, Malang |
| **Kebutuhan Utama** | Mengakses **Kartu Identitas Digital (QR/Barcode)** untuk transaksi *cashless* di kantin dan peminjaman buku perpustakaan, memantau target hafalan pribadi, serta melihat sisa kuota uang saku harian yang dikirim orang tua. |
| **Karakteristik & Aksesibilitas** | Membutuhkan navigasi cepat tanpa fitur pengubahan data sensitif (hanya baca / *read-only* untuk data akademik & saldo) demi keamanan sistem pesantren. |

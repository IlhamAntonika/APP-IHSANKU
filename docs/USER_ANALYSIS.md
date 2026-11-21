# ANALISIS KEBUTUHAN SISTEM & PENGGUNA — IHSANKU
**Proyek:** IHSANKU — Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri  
**Mata Kuliah:** Pemrograman Mobile (Tahap 2: SRS & UI/UX Mobile Inklusif)  
**Program Studi:** S-1 Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang (UMM)  
**Tim Pengembang (Kelompok Tim Abu):**
- Muhammad Fayyad H (202410370110450)
- Ilham Antonika Wijaya (202410370110452)
- Abu Bakar Hadun (202410370110477)
- Abid Abdullah Ghani (202410370110485)
- Rifat Akmal Setianto (202410370110494)

---

## 1. Analisis Sumber Utama (Proposal & Referensi Visual ZIP)

### 1.1 Hasil Analisis Proposal Proyek IHSANKU
Berdasarkan dokumen `Proposal IHSANKU.docx`, sistem **IhsanKu** dirancang untuk menjawab tantangan digitalisasi di lingkungan pondok pesantren yang memiliki mobilitas kegiatan sangat tinggi (masjid, asrama, lapangan, dan ruang kelas). Fokus utama sistem meliputi:
1. **Digitalisasi Lapangan (Mobile-First):** Memungkinkan ustadz dan musyrif mencatat presensi, nilai kurikulum ganda (formal & diniyah), setoran tahfidz (*ziyadah* dan *murajaah*), *mutaba'ah yaumiyah*, poin pelanggaran, serta perizinan keluar-masuk asrama secara *real-time* dari perangkat mobile tanpa harus kembali ke PC/laptop.
2. **Transparansi Portal Wali Santri:** Menyediakan akses pemantauan perkembangan akademik, capaian hafalan Al-Qur'an, riwayat kedisiplinan, kondisi kesehatan (UKS), notifikasi *push* darurat, serta kemudahan pembayaran tagihan SPP dan donasi via QRIS/Virtual Account (VA).
3. **Ketahanan di Area Minim Sinyal (Offline-First & Auto-Sync):** Menggunakan penyimpanan lokal (*AsyncStorage/SQLite*) dan antrean sinkronisasi (*sync queue*) agar input data tetap berjalan saat sinyal terputus dan otomatis tersinkronisasi ke server saat koneksi kembali stabil.
4. **Otomatisasi Laporan Eksekutif:** Menyajikan ringkasan kehadiran, capaian akademik, kedisiplinan, dan rekonsiliasi keuangan secara visual bagi Pimpinan Pesantren (Kyai) dan Pengelola/Bendahara.

### 1.2 Hasil Analisis File ZIP Referensi Desain (`WhatsApp Unknown 2026-11-13 at 12.48.57.zip`)
Hasil ekstraksi dan inspeksi terhadap 11 gambar referensi di dalam arsip ZIP menunjukkan pola arsitektur antarmuka aplikasi akademik mobile (referensi struktur portal mahasiswa UMM) yang sangat terstruktur dan memisahkan setiap fungsi ke dalam halaman tersendiri:

| No | File Referensi di ZIP | Pola Struktur & Komponen UI pada Referensi | Adaptasi pada Arsitektur UI/UX IHSANKU |
| :--- | :--- | :--- | :--- |
| 1 | `12.47.37.jpeg` | **Dashboard Utama:** Header berwarna dengan profil & kartu status aktif, grid menu ikon 4x2 dengan label jelas, container putih melengkung berisi kartu jadwal terdekat, kartu tagihan & pengumuman, serta *Bottom Navigation Bar* dengan tombol tengah menonjol. | Diadaptasi menjadi **Dashboard Spesifik Role** (Ustadz, Musyrif, Wali, Pimpinan, Santri) dengan palet **Hijau Pesantren (`#0F6E56` / `#065F46`)**, latar putih bersih (`#F8FAFC`), tanpa gradasi berlebihan. |
| 2 | `12.47.38.jpeg` | **Halaman Keuangan:** App Bar dengan tombol kembali, *Segmented Tab Switcher* (`Semester Ini`, `Semua`, `Riwayat`), dan daftar kartu tagihan dengan *badge* status (`Lunas`) serta rincian `Total Tagihan` vs `Total Dibayarkan`. | Diadaptasi pada halaman **Tagihan SPP, Detail Pembayaran, dan Riwayat Pembayaran** (Wali Santri) serta **Ringkasan Keuangan** (Pimpinan). |
| 3 | `12.47.38 (1).jpeg` | **Halaman Jadwal & Presensi:** Daftar kartu per mata pelajaran/sesi dengan ikon waktu, kelas, dan ruangan serta *chevron* (`>`) menuju halaman aksi/detail. | Diadaptasi pada halaman **Presensi Santri** & **Riwayat Presensi** (Ustadz) dengan pemisahan jadwal halaqah/kelas dan formulir input kehadiran. |
| 4 | `12.47.38 (2).jpeg` | **Halaman Nilai Semester (KHS):** Banner ringkasan di bagian atas (pemilih periode & metrik agregat) diikuti daftar kartu nilai per mata pelajaran dengan *badge* nilai melingkar (`A`) di sisi kanan. | Diadaptasi pada halaman **Input Nilai**, **Ringkasan Akademik Wali**, dan **Progres Tahfidz** (menampilkan predikat *Mumtaz/Jayyid Jiddan* atau nilai huruf dalam *badge* lingkaran berlabel). |
| 5 | `12.47.38 (3).jpeg` | **Halaman Transkrip / Riwayat Kumulatif:** Ringkasan total capaian di header diikuti daftar riwayat lengkap lintas periode. | Diadaptasi pada halaman **Riwayat Tahfidz**, **Riwayat Kedisiplinan**, dan **Laporan Akademik**. |
| 6 | `12.47.39.jpeg` | **Halaman Profil Pembimbing (Dosen Wali):** Foto/avatar terpusat, nama & gelar, serta kartu informasi kontak (Email, No. Telepon) dengan ikon terstruktur. | Diadaptasi pada halaman **Detail Santri**, **Profil Anak**, dan **Kartu Kontak Ustadz/Musyrif Wali Kamar**. |
| 7 | `12.47.39 (1).jpeg` | **Halaman Error / Empty State:** Ikon peringatan melingkar di tengah layar, judul tegas (`Gagal Memuat Data`), deskripsi jelas, dan tombol aksi utama (`Coba Lagi`). | Diadaptasi secara konsisten pada komponen reusable **`EmptyState`**, **`ErrorState`**, dan **`OfflineState`** di seluruh modul IHSANKU. |
| 8 | `12.47.39 (2).jpeg` | **Halaman Informasi Kegiatan:** Banner informasi penting di atas diikuti kartu detail kegiatan (jadwal, waktu, lokasi, kontak layanan). | Diadaptasi pada halaman **Informasi Kesehatan UKS**, **Perizinan Asrama**, dan **Notifikasi Wali**. |
| 9 | `12.47.39 (3).jpeg` | **Halaman Menu Lengkap (`Lainnya`):** Daftar vertikal kartu menu dengan ikon di kiri, label tegas, dan *chevron* (`>`) di kanan untuk navigasi yang bersih. | Diadaptasi untuk navigasi modul lengkap per *role* agar tidak ada penumpukan fungsi dalam satu layar. |
| 10 | `12.47.40.jpeg` | **Scroll Bawah Dashboard (Bagian 1):** Preview capaian terbaru dengan metrik ringkas 3 kolom di dalam kartu. | Diadaptasi untuk **Ringkasan Setoran Tahfidz Terakhir** dan **Mutaba'ah Yaumiyah** pada Dashboard. |
| 11 | `12.47.40 (1).jpeg` | **Scroll Bawah Dashboard (Bagian 2):** Grafik batang horizontal progres per periode dan 3 kartu metrik status (Total, Lulus/Hadir, Belum/Izin) dengan ikon status (`✓`, `✕`). | Diadaptasi untuk **Indikator Progres Hafalan Juz**, **Statistik Kehadiran Santri**, dan **Status Sinkronisasi Offline-Online**. |

---

## 2. Tahap Pertama — Analisis Kebutuhan Sistem

### A. Identifikasi Masalah
Berdasarkan analisis operasional pesantren pada proposal IHSANKU, teridentifikasi enam permasalahan utama:

| Kode Masalah | Kategori Permasalahan | Deskripsi Masalah Operasional Saat Ini | Dampak terhadap Pesantren & Stakeholder |
| :--- | :--- | :--- | :--- |
| **PROB-01** | **Permasalahan Operasional Pesantren** | Aktivitas santri tersebar di berbagai lokasi (masjid, asrama, kelas, lapangan) dari bangun tidur hingga malam hari, sedangkan sistem pencatatan terpusat pada komputer kantor. | Ustadz dan musyrif harus membawa buku catatan fisik lalu menyalin ulang ke komputer, memicu keterlambatan data dan beban kerja ganda. |
| **PROB-02** | **Pencatatan Data Manual** | Presensi kelas/halaqah, setoran tahfidz (*ziyadah/murajaah*), poin pelanggaran, dan surat izin keluar asrama masih dicatat di buku kertas. | Risiko kehilangan buku catatan, kesalahan rekapitulasi nilai/hafalan, ketidaksinkronan data antar-pengasuh, dan sulitnya melacak riwayat historis santri. |
| **PROB-03** | **Komunikasi Wali Santri** | Wali santri yang tinggal di luar kota/provinsi mengandalkan pesan WhatsApp personal kepada ustadz/musyrif untuk menanyakan kabar akademik, hafalan, atau kesehatan anak. | Mengganggu waktu mengajar ustadz, respon lambat, informasi terpecah-pecah, dan menimbulkan kecemasan wali santri saat terjadi kondisi darurat. |
| **PROB-04** | **Keterbatasan Jaringan Internet** | Area asrama, sudut masjid, atau bangunan pesantren sering mengalami *blind spot* atau sinyal seluler/Wi-Fi yang tidak stabil. | Aplikasi berbasis web biasa gagal menyimpan data saat koneksi putus, menyebabkan data input ustadz/musyrif hilang di tengah sesi halaqah atau patroli. |
| **PROB-05** | **Transparansi Informasi & Keuangan** | Pembayaran SPP, infaq/donasi, dan konfirmasi bukti transfer masih diverifikasi secara manual oleh bendahara melalui kirim foto struk. | Rekonsiliasi keuangan lambat, rawan selisih pencatatan, wali santri tidak memperoleh status tagihan *real-time*, dan pimpinan sulit melihat arus kas harian. |
| **PROB-06** | **Keamanan & Kerahasiaan Data** | Data sensitif santri (rekam kesehatan UKS, rincian pelanggaran kedisiplinan, dan tunggakan SPP) belum memiliki kontrol hak akses berbasis peran (*Role-Based Access Control*). | Risiko kebocoran privasi santri kepada pihak yang tidak berwenang serta tidak adanya jejak audit (*audit trail*) saat terjadi perubahan nilai atau izin keluar. |

---

### B. Identifikasi Stakeholder
Tabel berikut merinci seluruh pemangku kepentingan (*stakeholder*) sistem IHSANKU sesuai profil pengguna pada proposal:

| No | Nama Stakeholder | Peran dan Tanggung Jawab | Kebutuhan terhadap Aplikasi | Tingkat Kepentingan |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Ustadz / Pengajar** | Mengajar kurikulum formal & diniyah, membimbing halaqah tahfidz, serta mengevaluasi capaian akademik dan ibadah santri. | Input presensi cepat (≤ 3 ketukan), pencatatan setoran tahfidz (*ziyadah/murajaah*) detail juz/surah/ayat, input nilai, dan penyimpanan *offline* otomatis. | **Tinggi (Primary - MVP)** |
| 2 | **Musyrif / Pengasuh Asrama** | Membina santri di asrama 24 jam, memantau kedisiplinan, mengawasi ibadah harian (*mutaba'ah*), serta memverifikasi izin keluar-masuk kompleks pesantren. | Pencatatan poin pelanggaran instan saat patroli, alur persetujuan izin keluar-masuk asrama dengan validasi waktu/lokasi, dan pantauan status santri di kamar. | **Tinggi (Primary - MVP)** |
| 3 | **Wali Santri** | Orang tua/wali yang membiayai dan memantau perkembangan pendidikan, hafalan, akhlak, dan kesehatan anak dari jarak jauh. | Dashboard perkembangan anak *real-time*, notifikasi *push* darurat (sakit/pelanggaran/izin), rincian tagihan & pembayaran SPP praktis (QRIS/VA), serta direktori kontak wali kamar. | **Tinggi (Primary - MVP)** |
| 4 | **Pimpinan Pesantren / Kyai** | Pemegang kebijakan tertinggi yang mengawasi mutu akademik, tahfidz, kedisiplinan santri, dan kesehatan finansial pesantren. | Dashboard eksekutif ringkas berisi KPI jumlah santri aktif, persentase kehadiran, capaian tahfidz, tren kedisiplinan, dan laporan keuangan terintegrasi. | **Tinggi (Primary - MVP)** |
| 5 | **Santri** | Peserta didik yang menjalani kegiatan belajar, menghafal Al-Qur'an, tinggal di asrama, dan mengakses fasilitas pesantren. | Kartu identitas digital (QR/Barcode), pantauan jadwal & progres hafalan pribadi, informasi peminjaman buku perpustakaan, dan informasi saldo *cashless* kantin. | **Sedang–Tinggi (Primary)** |
| 6 | **Petugas UKS** | Menangani pemeriksaan kesehatan santri yang sakit, rawat inap UKS, rujukan klinik/RS, dan pemberian obat. | Pencatatan keluhan medis, diagnosis awal, status istirahat asrama/UKS, dan pengiriman notifikasi kesehatan otomatis ke Wali Santri & Musyrif. *(Diintegrasikan ke modul Kesehatan Santri pada MVP)* | **Sedang (Secondary)** |
| 7 | **Pengelola Kantin & Koperasi** | Melayani transaksi pembelian kebutuhan harian dan makanan santri secara non-tunai (*cashless*). | Pemindaian kartu digital santri (QR/Barcode/RFID) dan pemotongan saldo uang saku harian dengan batas belanja harian. *(Diintegrasikan ke informasi Cashless Santri & Wali pada MVP)* | **Sedang (Secondary)** |
| 8 | **Pengelola Administrasi / Bendahara** | Mengelola administrasi kesiswaan, penerbitan tagihan SPP bulanan, pencatatan donasi, dan pembukuan keuangan. | Otomatisasi status lunas pembayaran QRIS/VA, rekapitulasi tunggakan, dan ekspor laporan administrasi/keuangan bulanan. | **Tinggi (Primary - MVP)** |

---

### C. Identifikasi Kebutuhan Pengguna Berdasarkan Role

#### 1. Role: Ustadz / Pengajar
- **Kebutuhan Fungsional:**
  - Mencatat presensi santri per sesi kelas/halaqah (Hadir, Izin, Sakit, Alfa) dengan fitur *Tandakan Semua Hadir* untuk efisiensi.
  - Mencatat setoran tahfidz (*Ziyadah* / tambah hafalan baru dan *Murajaah* / ulang hafalan) lengkap dengan Juz, Surah, Ayat Awal–Akhir, kelancaran/tajwid, dan predikat (*Mumtaz*, *Jayyid Jiddan*, *Jayyid*, *Maqbul*).
  - Menginput nilai akademik kurikulum ganda (Formal & Diniyah) beserta catatan evaluasi.
  - Menyimpan seluruh input secara lokal ketika sinyal internet di masjid/kelas terputus dan menyinkronkannya saat kembali online.
- **Kebutuhan Informasi:**
  - Daftar santri binaan per kelas/halaqah, riwayat setoran terakhir tiap santri (agar tidak salah menyambung ayat), dan rekap kehadiran bulanan.
- **Kebutuhan Interaksi:**
  - Antarmuka *one-handed friendly* (mudah dioperasikan satu tangan sambil memegang mushaf Al-Qur'an), tombol aksi berukuran minimal `48x48 dp`, dan pemilih nilai/predikat berbasis *chip* (tanpa harus mengetik panjang).
- **Hambatan Penggunaan Perangkat Mobile:**
  - Pencahayaan menyilaukan saat di teras masjid/lapangan (membutuhkan kontras teks tinggi ≥ 4.5:1), koneksi internet tidak stabil, dan waktu input yang sangat singkat di sela menyimak bacaan santri.

#### 2. Role: Musyrif / Pengasuh Asrama
- **Kebutuhan Fungsional:**
  - Mencatat pelanggaran kedisiplinan santri berdasarkan kategori (Ringan, Sedang, Berat), poin pelanggaran otomatis, dan tindakan pembinaan/ta'zir.
  - Mengajukan dan menyetujui perizinan keluar-masuk asrama (Izin Pulang, Sakit, Keperluan Keluarga, Kegiatan Luar) beserta pencatatan waktu kembali (*check-in*) dan validasi lokasi/pos keamanan.
  - Memantau *mutaba'ah yaumiyah* (sholat berjamaah, qiyamul lail, kebersihan kamar) dan kondisi kesehatan santri di kamar asrama.
- **Kebutuhan Informasi:**
  - Daftar santri per kamar asrama, akumulasi poin pelanggaran tiap santri, daftar santri yang sedang berada di luar asrama (izin aktif / terlambat kembali), dan status santri yang sedang dirawat di UKS.
- **Kebutuhan Interaksi:**
  - Pencarian cepat nama/NIS santri, filter status izin (`Menunggu`, `Disetujui`, `Di Luar Asrama`, `Selesai`), serta dialog konfirmasi sebelum menyimpan pelanggaran berat.
- **Hambatan Penggunaan Perangkat Mobile:**
  - Digunakan sambil berjalan/patroli malam di asrama dengan sinyal Wi-Fi lemah di lorong kamar dan menuntut navigasi yang sangat ringkas tanpa menu berlapis-lapis.

#### 3. Role: Wali Santri
- **Kebutuhan Fungsional:**
  - Melihat ringkasan perkembangan anak (kehadiran, nilai akademik formal/diniyah, progres tahfidz, riwayat kedisiplinan, dan rekam kesehatan UKS).
  - Melihat rincian tagihan SPP/makan/asrama, memilih metode pembayaran (QRIS / Virtual Account), mengonfirmasi transaksi pembayaran, dan mengunduh/melihat bukti pembayaran.
  - Menerima dan membaca notifikasi penting/darurat (anak sakit di UKS, izin keluar disetujui, pengumuman pesantren, atau tagihan jatuh tempo).
- **Kebutuhan Informasi:**
  - Identitas lengkap anak & wali kamar (musyrif/ustadz pembimbing), capaian juz/surah terakhir, rincian biaya yang transparan, dan riwayat medis selama di pesantren.
- **Kebutuhan Interaksi:**
  - Tampilan yang sangat ramah bagi pengguna awam/orang tua lintas usia (ukuran teks nyaman dibaca, ikon selalu disertai label teks Bahasa Indonesia yang jelas, dan panduan *Interactive Onboarding* saat pertama kali masuk).
- **Hambatan Penggunaan Perangkat Mobile:**
  - Variasi literasi digital wali santri (usia 35–60+ tahun), gangguan penglihatan ringan (rabun dekat), dan kekhawatiran salah menekan tombol saat melakukan pembayaran online.

#### 4. Role: Pimpinan Pesantren / Kyai & Pengelola
- **Kebutuhan Fungsional:**
  - Memantau indikator kinerja utama (KPI) pesantren pada Dashboard Pimpinan.
  - Mengakses laporan terintegrasi: Ringkasan Jumlah Santri, Ringkasan Presensi, Ringkasan Keuangan (pemasukan SPP, tunggakan, donasi), Laporan Akademik & Tahfidz, serta Laporan Administrasi/Kedisiplinan.
- **Kebutuhan Informasi:**
  - Statistik agregat yang akurat, tren kehadiran bulanan, persentase kelulusan target tahfidz, dan rasio kolektibilitas SPP.
- **Kebutuhan Interaksi:**
  - Visualisasi metrik yang bersih dan mudah dipindai dalam hitungan detik (kartu ringkasan angka tegas & *progress bar* terstruktur tanpa grafik yang membingungkan), serta fitur filter periode semester/bulan.
- **Hambatan Penggunaan Perangkat Mobile:**
  - Keterbatasan waktu pimpinan untuk mempelajari aplikasi rumit; membutuhkan informasi tingkat eksekutif yang langsung tampil begitu aplikasi dibuka.

#### 5. Role: Santri (beserta Integrasi UKS & Kantin Cashless)
- **Kebutuhan Fungsional:**
  - Menampilkan Kartu Identitas Digital Santri dilengkapi kode QR/Barcode untuk presensi, peminjaman perpustakaan, dan transaksi *cashless* kantin.
  - Melihat daftar buku perpustakaan yang dipinjam beserta tenggat pengembalian.
  - Melihat saldo uang saku *cashless*, batas belanja harian, dan riwayat transaksi di kantin/koperasi.
- **Kebutuhan Informasi:**
  - Progres hafalan pribadi, jadwal pelajaran/halaqah harian, status buku pinjaman, dan sisa saldo *cashless*.
- **Kebutuhan Interaksi:**
  - Akses cepat satu ketukan ke kode QR/Barcode kartu santri dari navigasi bawah (mengadopsi pola tombol QR tengah pada referensi ZIP).
- **Hambatan Penggunaan Perangkat Mobile:**
  - Santri tidak membawa ponsel pribadi setiap waktu; akses dilakukan melalui perangkat bersama/kiosk asrama atau saat jam akses digital yang diizinkan pesantren.

---

### D. Daftar Asumsi dan Rekomendasi Eksplisit
Sesuai aturan pengerjaan nomor 9 dan 18 pada Master Prompt, seluruh detail teknis atau operasional yang belum dirinci di dalam dokumen proposal ditetapkan melalui asumsi dan rekomendasi yang ditandai secara eksplisit berikut:

1. **`[ASUMSI-01]` Kebijakan Perangkat Santri:** Karena mayoritas pesantren membatasi kepemilikan ponsel pribadi bagi santri, modul Role **Santri** diasumsikan diakses melalui tablet/perangkat bersama di anjungan (*kiosk*) asrama/perpustakaan atau pada jam khusus yang diizinkan pengasuh, sedangkan kartu fisik ber-QR/RFID tetap terhubung ke akun yang sama.
2. **`[ASUMSI-02]` Cakupan Role UKS & Kantin pada MVP:** Sesuai Bab 3.3 Proposal (*Batasan Ruang Lingkup*) dan Bagian 6.B Master Prompt, antarmuka penuh pada prototype difokuskan pada 5 grup navigasi utama (**Ustadz**, **Musyrif**, **Wali Santri**, **Pimpinan**, dan **Santri**). Fungsi **Petugas UKS** diintegrasikan ke dalam modul **Informasi Kesehatan Santri** (dapat dilihat oleh Wali, Musyrif, dan Pimpinan), sedangkan fungsi **Pengelola Kantin** diintegrasikan ke dalam modul **Informasi Pembayaran Cashless** pada akun Santri dan Wali Santri.
3. **`[ASUMSI-03]` Mekanisme Simulasi Autentikasi & Multi-Role:** Karena tahap ini berfokus pada SRS dan Prototype UI/UX React Native Expo tanpa server Node.js produksi aktif, proses login menyediakan **Pemilihan Akun Demo per Role** (beserta validasi form email/NIP/NIS & kata sandi) agar penguji/dosen dapat menguji seluruh 5 role dan melihat keterhubungan data lintas halaman secara langsung.
4. **`[REKOMENDASI-01]` Target Kuantitatif Kebutuhan Non-Fungsional:** Karena proposal belum mencantumkan angka SLA teknis, ditetapkan target rekomendasi standar industri mobile: waktu muat layar lokal **< 1,5 detik**, ukuran area sentuh minimal **`48x48 dp`**, rasio kontras warna teks minimal **`4.5:1` (WCAG 2.1 AA)**, dan sinkronisasi antrean *offline* otomatis dalam **< 5 detik** setelah koneksi kembali tersedia.
5. **`[REKOMENDASI-02]` Penyelesaian Konflik Sinkronisasi Offline (*Conflict Resolution*):** Direkomendasikan strategi *Server-Timestamp + Role-Authority Priority* dengan dialog peninjauan manual apabila dua pengajar mengedit rekor presensi/tahfidz santri yang sama saat keduanya sedang *offline*.

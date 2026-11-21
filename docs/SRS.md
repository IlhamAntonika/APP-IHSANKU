# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## IHSANKU — Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri

**Kode Dokumen:** SRS-IHSANKU-2026-V2.0  
**Mata Kuliah:** Pemrograman Mobile (Tahap 2: SRS & UI/UX Mobile Inklusif)  
**Program Studi:** S-1 Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang (UMM)  
**Tim Pengembang (Kelompok Tim Abu):**
- Muhammad Fayyad H (202410370110450)
- Ilham Antonika Wijaya (202410370110452)
- Abu Bakar Hadun (202410370110477)
- Abid Abdullah Ghani (202410370110485)
- Rifat Akmal Setianto (202410370110494)

---

## BAB I — PENDAHULUAN

### 1.1 Tujuan Dokumen
Dokumen *Software Requirements Specification* (SRS) ini disusun untuk mendefinisikan secara lengkap, terukur, dan terverifikasi seluruh kebutuhan fungsional (*Functional Requirements*), kebutuhan nonfungsional (*Non-Functional Requirements*), model data, matriks hak akses, diagram alur sistem, serta spesifikasi arsitektur UI/UX inklusif pada aplikasi mobile **IHSANKU**. Dokumen ini menjadi acuan utama bagi tim pengembang, penguji kualitas (*Quality Assurance*), pemangku kepentingan pesantren, serta dosen pengampu mata kuliah Pemrograman Mobile dalam memvalidasi kesesuaian implementasi prototype **React Native Expo**.

### 1.2 Ruang Lingkup Sistem
**IHSANKU** adalah aplikasi mobile terintegrasi berbasis **React Native (Expo + TypeScript + Expo Router)** yang mendigitalisasi operasional manajemen pesantren dan portal informasi wali santri. Ruang lingkup sistem meliputi:
1. **Modul Manajemen Akademik & Tahfidz (Ustadz):** Presensi santri per sesi kelas/halaqah, input nilai kurikulum ganda (Formal & Diniyah), pencatatan setoran hafalan Al-Qur'an (*Ziyadah* dan *Murajaah*), serta *mutaba'ah yaumiyah*.
2. **Modul Kedisiplinan & Asrama (Musyrif):** Pemantauan santri kamar asrama, pencatatan poin pelanggaran dan pembinaan, serta alur pengajuan, persetujuan, dan verifikasi kembali (*check-in*) perizinan keluar-masuk asrama.
3. **Modul Portal Komunikasi & Keuangan Wali Santri (Wali Santri):** Pemantauan perkembangan akademik, tahfidz, kedisiplinan, dan kesehatan anak (UKS) secara *real-time*, penerimaan notifikasi *push* darurat, serta pembayaran tagihan SPP dan donasi via QRIS/Virtual Account.
4. **Modul Eksekutif & Pelaporan (Pimpinan/Pengelola):** Dashboard ringkasan jumlah santri, ringkasan presensi, rekonsiliasi keuangan, laporan akademik, dan laporan administrasi.
5. **Modul Fasilitas Digital Santri (Santri):** Kartu identitas digital berbasis QR/Barcode, informasi peminjaman buku perpustakaan, dan informasi saldo/riwayat transaksi *cashless* kantin.
6. **Modul Ketahanan Offline & Onboarding Inklusif:** Penyimpanan lokal (*AsyncStorage/SQLite*) dengan antrean sinkronisasi otomatis saat koneksi pulih, serta panduan interaktif (*First-Time Guide*) berbasis *pointer/highlight* untuk setiap peran pengguna.

### 1.3 Definisi, Akronim, dan Singkatan

| Istilah / Singkatan | Definisi dan Penjelasan |
| :--- | :--- |
| **IHSANKU** | Nama aplikasi mobile manajemen pesantren dan portal wali santri yang dikembangkan oleh Kelompok Tim Abu. |
| **SRS** | *Software Requirements Specification*, dokumen spesifikasi kebutuhan perangkat lunak. |
| **MVP** | *Minimum Viable Product*, cakupan fitur prioritas utama pada rilis tahap awal aplikasi. |
| **Ustadz** | Tenaga pendidik pesantren yang mengajar mata pelajaran diniyah/formal dan menyimak setoran tahfidz santri. |
| **Musyrif** | Pembina dan pengasuh santri di asrama yang bertanggung jawab atas kedisiplinan, ibadah harian, dan perizinan. |
| **Ziyadah** | Setoran tambahan hafalan Al-Qur'an baru yang belum pernah disetorkan sebelumnya oleh santri. |
| **Murajaah** | Setoran pengulangan hafalan Al-Qur'an yang sudah pernah dihafal untuk menjaga kualitas ingatan santri. |
| **Mutaba'ah Yaumiyah** | Evaluasi dan pencatatan amal ibadah harian santri (sholat berjamaah, dzikir, qiyamul lail, tilawah). |
| **UKS** | Unit Kesehatan Santri/Sekolah yang menangani pemeriksaan dan perawatan kesehatan santri di pesantren. |
| **QRIS / VA** | *Quick Response Code Indonesian Standard* / *Virtual Account*, metode pembayaran digital untuk tagihan SPP dan donasi. |
| **RBAC** | *Role-Based Access Control*, mekanisme pembatasan hak akses halaman dan data berdasarkan peran pengguna. |
| **WCAG 2.1 AA** | *Web Content Accessibility Guidelines* level AA, standar kontras warna (minimal 4.5:1) dan aksesibilitas antarmuka. |

### 1.4 Referensi
1. Kelompok Tim Abu (2026). *Proposal Project Mata Kuliah Pemrograman Mobile — IHSANKU: Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri*. Program Studi Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang.
2. Arsip Referensi Visual Antarmuka Akademik Mobile (`WhatsApp Unknown 2026-11-13 at 12.48.57.zip` — 11 layar referensi struktur pemisahan halaman dan kartu informasi).
3. IEEE Std 830-1998 / ISO/IEC/IEEE 29148:2018 — *Systems and software engineering — Life cycle processes — Requirements engineering*.
4. Dokumentasi Resmi React Native (`https://reactnative.dev/docs/accessibility`) & Expo Router (`https://docs.expo.dev/router/introduction/`).

### 1.5 Gambaran Umum Dokumen
Dokumen ini dibagi menjadi tujuh bab:
- **Bab I (Pendahuluan):** Tujuan, ruang lingkup, definisi istilah, referensi, dan sistematika dokumen.
- **Bab II (Deskripsi Umum Sistem):** Perspektif produk, fungsi utama, karakteristik pengguna, lingkungan operasional, batasan, dan asumsi.
- **Bab III (Kebutuhan Fungsional):** Spesifikasi detail `FR-001` s.d. `FR-036` yang dikelompokkan dalam 14 modul beserta pemisahan MVP dan pengembangan lanjutan.
- **Bab IV (Kebutuhan Nonfungsional):** Spesifikasi `NFR-001` s.d. `NFR-015` dengan indikator kuantitatif terukur.
- **Bab V (Use Case dan Alur Sistem):** Diagram Use Case, deskripsi use case prioritas, Activity Diagram, dan Sequence Diagram dalam format Mermaid.
- **Bab VI (Data dan Hak Akses):** Entitas data, atribut, relasi, ERD konseptual, dan matriks RBAC untuk perlindungan data sensitif santri.
- **Bab VII (Validasi dan Kriteria Penerimaan):** *Acceptance Criteria* berformat *Given-When-Then* dan *Traceability Matrix* ujung-ke-ujung.

---

## BAB II — DESKRIPSI UMUM SISTEM

### 2.1 Perspektif Produk
**IHSANKU** merupakan produk aplikasi mobile *standalone* dengan arsitektur *Offline-First Client-Server*. Di sisi perangkat pengguna (*client*), aplikasi berjalan di atas **React Native + Expo + TypeScript** yang menyimpan *state* dan antrean transaksi pada penyimpanan lokal (*AsyncStorage/SQLite*). Ketika perangkat terhubung ke jaringan internet, *Sync Service* menyinkronkan antrean data dengan layanan REST API berbasis Node.js.

### 2.2 Fungsi Utama Produk
1. **Autentikasi Berbasis Role & Simulasi Demo:** Mengatur masuknya pengguna ke lingkungan navigasi yang terisolasi sesuai perannya (Ustadz, Musyrif, Wali Santri, Pimpinan, Santri).
2. **Interactive First-Time Onboarding:** Menampilkan panduan interaktif bertahap dengan sorotan komponen (*highlight*), *pointer* visual, indikator progres (`1/5`), tombol `Berikutnya`, `Sebelumnya`, `Lewati`, dan `Selesai` yang tersimpan di `AsyncStorage`.
3. **Pencatatan Akademik, Presensi, dan Tahfidz:** Memfasilitasi input kehadiran kelas/halaqah, input nilai rapor formal & diniyah, serta pencatatan setoran *ziyadah/murajaah* dan *mutaba'ah yaumiyah*.
4. **Pengelolaan Kedisiplinan & Perizinan Asrama:** Memfasilitasi pencatatan poin pelanggaran, pengajuan izin keluar, persetujuan musyrif, dan verifikasi *check-in* kembali ke asrama.
5. **Portal Monitoring Wali & Pembayaran SPP:** Menyajikan profil anak, ringkasan akademik, progres tahfidz, riwayat kedisiplinan, rekam medis UKS, notifikasi darurat, serta pembayaran SPP/donasi.
6. **Dashboard & Pelaporan Eksekutif Pimpinan:** Menyediakan ringkasan jumlah santri, statistik presensi, rekonsiliasi keuangan, laporan akademik, dan laporan administrasi.
7. **Layanan Mandiri Santri:** Menampilkan kartu identitas digital ber-QR/Barcode, daftar pinjaman perpustakaan, dan informasi saldo *cashless* kantin.
8. **Manajemen Status Offline & Sinkronisasi:** Menampilkan 7 kondisi jaringan dan sinkronisasi (*Online*, *Offline*, *Tersimpan Lokal*, *Menunggu Sinkronisasi*, *Sinkronisasi Berhasil*, *Sinkronisasi Gagal*, dan *Konflik Data*).

### 2.3 Karakteristik Pengguna

| No | Profil Pengguna | Tingkat Keahlian Teknis | Konteks Penggunaan Utama | Kebutuhan Khusus Aksesibilitas |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Ustadz / Pengajar** | Menengah | Di kelas dan masjid saat menyimak hafalan santri (sering satu tangan). | Area sentuh besar (`≥ 48dp`), kontras tinggi di area terang, bekerja tanpa internet. |
| 2 | **Musyrif / Pengasuh** | Menengah–Tinggi | Patroli lorong kamar asrama dan pos perizinan gerbang. | Pencarian santri instan, konfirmasi tindakan kritis, dukungan *offline*. |
| 3 | **Wali Santri** | Dasar–Menengah | Dari rumah di luar kota (usia beragam 35–60+ tahun). | Huruf mudah dibaca, label teks jelas pada tiap ikon, panduan *onboarding* awal. |
| 4 | **Pimpinan / Kyai** | Dasar–Menengah | Saat bertugas/rapat evaluasi untuk meninjau KPI pesantren. | Ringkasan angka tegas, navigasi langsung per jenis laporan, bebas elemen ramai. |
| 5 | **Santri** | Menengah | Di anjungan (*kiosk*) digital asrama, perpustakaan, dan kantin. | Tampilan QR/Barcode kontras tinggi, akses *read-only* yang aman. |
| 6 | **Petugas UKS** | Menengah | Saat memeriksa santri sakit di ruang UKS. | Status medis ringkas yang langsung terhubung ke Portal Wali & Musyrif. |
| 7 | **Pengelola Kantin** | Menengah | Saat transaksi *cashless* di kasir kantin pesantren. | Validasi QR kartu santri dan transparansi riwayat potong saldo. |

### 2.4 Lingkungan Operasional
- **Platform Perangkat:** Android (Android 8.0+ / API Level 26+) dan iOS (iOS 13.4+) melalui **Expo Go** maupun *standalone build*.
- **Framework & Bahasa:** React Native, Expo SDK, TypeScript, Expo Router, React Native `StyleSheet`.
- **Penyimpanan Lokal:** `@react-native-async-storage/async-storage` untuk persistensi status *onboarding*, sesi role, data transaksi baru, dan antrean sinkronisasi *offline*.
- **Kondisi Jaringan:** Mendukung koneksi Wi-Fi, jaringan seluler 3G/4G/5G, serta kondisi terputus sepenuhnya (*offline mode*).

### 2.5 Batasan Sistem
1. Aplikasi wajib dibangun menggunakan **React Native Expo + TypeScript**, bukan aplikasi web murni (HTML/CSS/Next.js).
2. Setiap fungsi utama wajib ditempatkan pada *screen* terpisah dan dinavigasikan melalui **Expo Router**.
3. Pada tahap prototype ini, layanan backend Node.js disimulasikan melalui *Centralized Reactive Store* + `AsyncStorage` sehingga setiap perubahan data (presensi, tahfidz, nilai, pelanggaran, perizinan, pembayaran) langsung tercermin lintas halaman dan lintas role.
4. Seluruh data santri, wali, dan keuangan pada prototype menggunakan **data dummy realistis** (dilarang menggunakan data pribadi sensitif nyata).

### 2.6 Asumsi dan Ketergantungan
- **`[ASUMSI-01]`** Perangkat pengguna mendukung layar sentuh dengan lebar minimal `320dp` hingga tablet `768dp+`.
- **`[ASUMSI-02]`** Integrasi *payment gateway* QRIS/Virtual Account pada tahap prototype menggunakan simulasi verifikasi pembayaran instan dengan kode referensi unik.
- **`[KETERGANTUNGAN-01]`** Ketepatan laporan pimpinan dan portal wali bergantung pada sinkronisasi data harian yang diinput oleh ustadz dan musyrif.

---

## BAB III — KEBUTUHAN FUNGSIONAL (FUNCTIONAL REQUIREMENTS)

Seluruh kebutuhan fungsional dikodekan dengan **`FR-001`** hingga **`FR-036`**, dikelompokkan ke dalam 14 modul sesuai spesifikasi tugas, serta dilengkapi atribut: **ID, Nama Kebutuhan, Deskripsi, Aktor, Input, Proses, Output, Prioritas (*Must Have / Should Have / Could Have*), dan Cakupan Rilis (*MVP / Next Phase*)**.

### 3.1 Kelompok 1: Autentikasi dan Manajemen Akun

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-001** | Splash Screen & Pemeriksaan Sesi | Menampilkan layar pembuka identitas IHSANKU dan memeriksa sesi pengguna serta status *onboarding* di penyimpanan lokal. | Semua Aktor | Data sesi pada `AsyncStorage` | Membaca token/role aktif; jika belum login arahkan ke `/(auth)/login`, jika sudah login arahkan ke dashboard sesuai role. | Navigasi otomatis ke halaman Login atau Dashboard Role. | **Must Have (MVP)** |
| **FR-002** | Login Multi-Role & Akun Demo | Mengautentikasi pengguna menggunakan email/ID dan kata sandi atau memilih akun simulasi role untuk pengujian prototype. | Ustadz, Musyrif, Wali, Pimpinan, Santri | Email/NIP/NIS, Password, atau pilihan Role Demo | Memvalidasi format input, mencocokkan kredensial akun, menyimpan sesi role ke state & `AsyncStorage`. | Pengguna masuk ke Dashboard spesifik role (`/(ustadz)`, `/(musyrif)`, `/(wali)`, `/(pimpinan)`, atau `/(santri)`). | **Must Have (MVP)** |
| **FR-003** | Pemulihan Kata Sandi (Lupa Password) | Memfasilitasi permintaan instruksi pengaturan ulang kata sandi melalui email atau nomor WhatsApp terdaftar. | Semua Aktor | Email atau Nomor Telepon/NIK | Memvalidasi format input tidak kosong dan mengirimkan kode/tautan pemulihan simulasi. | Pesan konfirmasi pengiriman tautan reset password. | **Should Have (MVP)** |
| **FR-004** | Keluar Sesi (Logout) & Beralih Role | Mengakhiri sesi pengguna aktif dengan konfirmasi keamanan sebelum kembali ke layar login. | Semua Aktor | Ketukan tombol `Keluar / Ganti Role` + Konfirmasi | Menampilkan dialog konfirmasi, menghapus sesi aktif dari memori, dan mengarahkan ke `/(auth)/login`. | Sesi berakhir aman dan layar Login tampil. | **Must Have (MVP)** |

### 3.2 Kelompok 2: Dashboard Berdasarkan Role & Interactive Onboarding

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-005** | Dashboard Spesifik Berdasarkan Role | Menampilkan ringkasan metrik, jadwal/aktivitas terdekat, status jaringan, dan menu cepat yang disesuaikan dengan kewenangan masing-masing role. | Ustadz, Musyrif, Wali, Pimpinan, Santri | Role aktif & data terpusat | Mengambil data relevan sesuai role dan merender kartu ringkasan serta *quick menu grid* terpisah. | Halaman Dashboard khusus untuk masing-masing dari 5 role. | **Must Have (MVP)** |
| **FR-006** | Interactive Onboarding / First-Time Guide | Menampilkan panduan interaktif bertahap dengan overlay redup, *highlight* komponen, *pointer* visual, progres (`1/N`), tombol `Berikutnya`, `Sebelumnya`, `Lewati`, dan `Selesai` saat pertama kali memasuki suatu role. | Semua Aktor | Status `onboarding_completed_<role>` di `AsyncStorage` | Jika belum selesai, tampilkan modal/overlay onboarding sesuai role; simpan status selesai ke `AsyncStorage`; sediakan tombol `Panduan Aplikasi` untuk membuka ulang kapan saja. | Panduan interaktif tampil pada kunjungan pertama dan dapat diakses ulang dari tombol bantuan. | **Must Have (MVP)** |

### 3.3 Kelompok 3: Manajemen Santri

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-007** | Daftar & Pencarian Santri Binaan | Menampilkan daftar santri lengkap dengan pencarian nama/NIS dan filter kelas atau kamar asrama. | Ustadz, Musyrif | Kata kunci pencarian, filter kelas/kamar | Memfilter daftar santri secara *real-time* berdasarkan nama, NIS, kelas, atau asrama. | Daftar kartu santri menampilkan foto/inisial, NIS, kelas, kamar, dan ringkasan capaian. | **Must Have (MVP)** |
| **FR-008** | Detail Profil & Portofolio Santri | Menampilkan halaman detail informasi santri mencakup biodata, kamar asrama, capaian tahfidz, rata-rata nilai, poin disiplin, dan status kesehatan. | Ustadz, Musyrif, Wali | `studentId` yang dipilih | Mengambil rekor lengkap santri dari store berdasarkan ID dan menyajikannya secara terstruktur. | Halaman Detail Santri / Profil Anak dengan informasi komprehensif. | **Must Have (MVP)** |

### 3.4 Kelompok 4: Presensi

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-009** | Pencatatan Presensi Santri per Sesi | Mencatat status kehadiran santri (`Hadir`, `Izin`, `Sakit`, `Alfa`) pada sesi pembelajaran atau halaqah dengan fitur *Tandakan Semua Hadir*. | Ustadz | Pilihan jadwal/sesi, status kehadiran tiap santri, catatan | Memvalidasi sesi, memperbarui status kehadiran santri, menyimpan ke store & antrean sinkronisasi jika *offline*. | Rekor presensi tersimpan, metrik kehadiran diperbarui, dan notifikasi sukses/lokal tampil. | **Must Have (MVP)** |
| **FR-010** | Riwayat Presensi Santri | Menampilkan daftar riwayat presensi yang telah dicatat beserta filter sesi dan status sinkronisasi. | Ustadz | Filter mata pelajaran / tanggal | Mengambil daftar riwayat presensi yang diurutkan dari waktu terbaru. | Halaman Riwayat Presensi menampilkan tanggal, sesi, rekap hadir/izin/sakit/alfa, dan badge sinkronisasi. | **Must Have (MVP)** |

### 3.5 Kelompok 5: Akademik dan Nilai

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-011** | Input Nilai Kurikulum Ganda (Formal & Diniyah) | Menginput dan memperbarui nilai santri untuk mata pelajaran kurikulum Formal maupun Diniyah beserta komponen tugas/UTS/UAS dan catatan ustadz. | Ustadz | Santri, kategori kurikulum, mata pelajaran, nilai angka (0–100), catatan | Memvalidasi rentang nilai (0–100), mengonversi ke predikat huruf (`A`, `B+`, `B`, `C`), dan menyimpan ke data akademik santri. | Data nilai tersimpan dan langsung terhubung ke Ringkasan Akademik Wali Santri serta Laporan Pimpinan. | **Must Have (MVP)** |
| **FR-012** | Ringkasan Akademik & Rapor Santri | Menampilkan kartu hasil studi santri yang dikelompokkan berdasarkan kurikulum Formal dan Diniyah beserta rata-rata nilai dan predikat. | Wali Santri, Pimpinan | Filter kurikulum (`Semua`, `Diniyah`, `Formal`) | Menghitung rata-rata nilai, total mata pelajaran tuntas, dan merender daftar kartu nilai ber-badge predikat. | Halaman Ringkasan Akademik dengan banner rata-rata dan rincian nilai per mata pelajaran. | **Must Have (MVP)** |

### 3.6 Kelompok 6: Tahfidz dan Ibadah

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-013** | Input Setoran Tahfidz (Ziyadah & Murajaah) | Mencatat setoran hafalan Al-Qur'an santri mencakup jenis setoran (*Ziyadah* / *Murajaah*), Juz, nama Surah, rentang ayat, nilai tajwid/kelancaran, dan predikat. | Ustadz | Santri, jenis setoran, Juz (1–30), Surah, ayat awal–akhir, predikat, catatan | Memvalidasi kelengkapan form dan ayat akhir ≥ ayat awal, menyimpan setoran, serta memperbarui capaian juz santri. | Setoran tersimpan (online/lokal) dan tampil di Riwayat Tahfidz serta Portal Wali. | **Must Have (MVP)** |
| **FR-014** | Riwayat & Progres Tahfidz Santri | Menampilkan histori seluruh setoran hafalan santri, target juz, persentase ketuntasan, dan grafik batang progres per juz. | Ustadz, Wali Santri, Santri | Filter jenis (`Semua`, `Ziyadah`, `Murajaah`) | Mengagregasi total halaman/ayat yang telah disetorkan dan menampilkan daftar riwayat kronologis. | Halaman Riwayat Tahfidz (Ustadz) dan Progres Tahfidz (Wali) lengkap dengan indikator capaian. | **Must Have (MVP)** |
| **FR-015** | Pencatatan & Pantauan Mutaba'ah Yaumiyah | Mencatat dan menampilkan kepatuhan ibadah harian santri (Sholat Berjamaah 5 Waktu, Qiyamul Lail, Dzikir Pagi-Petang, Tilawah). | Ustadz, Musyrif, Wali Santri | Checklist ibadah harian santri | Menghitung persentase pelaksanaan ibadah harian dan menyimpannya pada profil aktivitas santri. | Ringkasan skor *Mutaba'ah Yaumiyah* tampil pada Detail Santri dan Portal Wali. | **Should Have (MVP)** |

### 3.7 Kelompok 7: Kedisiplinan

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-016** | Pencatatan Pelanggaran Kedisiplinan | Mencatat pelanggaran santri di asrama/pesantren berdasarkan kategori (`Ringan`, `Sedang`, `Berat`), poin penalti, deskripsi kejadian, dan tindakan pembinaan (*ta'zir*). | Musyrif | Santri, kategori, jenis pelanggaran, poin, tindakan pembinaan | Meminta konfirmasi keamanan, menambahkan poin pelanggaran ke rekor santri, dan membuat notifikasi untuk Wali Santri. | Catatan pelanggaran tersimpan dan otomatis memperbarui Riwayat Kedisiplinan di Portal Wali. | **Must Have (MVP)** |
| **FR-017** | Riwayat Kedisiplinan & Akumulasi Poin | Menampilkan daftar catatan kedisiplinan santri, sisa kuota poin kesantrian, serta status pembinaan. | Musyrif, Wali Santri | `studentId` / filter kategori | Mengambil daftar riwayat pelanggaran serta prestasi ketaatan santri. | Halaman Riwayat Kedisiplinan yang transparan dan edukatif bagi Wali Santri. | **Must Have (MVP)** |

### 3.8 Kelompok 8: Perizinan Asrama

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-018** | Pengajuan Perizinan Keluar-Masuk Asrama | Membuat permohonan izin keluar kompleks pesantren (Pulang Rumah, Berobat/Sakit, Keperluan Keluarga, Lomba/Delegasi) beserta nama penjemput dan estimasi kembali. | Musyrif, Wali Santri | Santri, kategori izin, alasan, tanggal/jam keluar, estimasi kembali, nama penjemput | Memvalidasi kelengkapan form dan menyimpan permohonan dengan status awal `Menunggu Persetujuan`. | Pengajuan izin baru masuk ke daftar Persetujuan Perizinan Musyrif. | **Must Have (MVP)** |
| **FR-019** | Persetujuan Perizinan & Verifikasi Check-In Kembali | Menyetujui atau menolak pengajuan izin, serta memverifikasi waktu kembali (*check-in*) dan titik lokasi gerbang saat santri tiba kembali di asrama. | Musyrif | ID perizinan, aksi (`Setujui`, `Tolak`, atau `Konfirmasi Kembali`) | Mengubah status izin (`Disetujui`, `Ditolak`, atau `Sudah Kembali`), mencatat waktu aktual kembali, dan mengirim notifikasi ke Wali. | Status izin diperbarui secara *real-time* dan tercatat di Riwayat Perizinan. | **Must Have (MVP)** |
| **FR-020** | Riwayat Perizinan Asrama | Menampilkan daftar seluruh perizinan masa lalu dan aktif dengan filter status (`Semua`, `Aktif`, `Selesai`, `Ditolak`). | Musyrif, Pimpinan | Filter status izin | Mengambil dan memfilter seluruh log keluar-masuk asrama. | Halaman Riwayat Perizinan dengan rincian durasi dan ketepatan waktu kembali. | **Must Have (MVP)** |

### 3.9 Kelompok 9: Kesehatan Santri (Integrasi UKS)

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-021** | Informasi & Rekam Kesehatan Santri (UKS) | Menampilkan riwayat pemeriksaan kesehatan santri di UKS, keluhan, suhu tubuh, diagnosis awal, tindakan/obat yang diberikan, status istirahat, dan kontak petugas UKS. | Wali Santri, Musyrif, Petugas UKS | Data pemeriksaan UKS / `studentId` | Mengambil log pemeriksaan medis santri serta menampilkan banner status kesehatan terkini (`Sehat` / `Observasi UKS`). | Halaman Informasi Kesehatan menampilkan rincian perawatan UKS dan kontak darurat. | **Must Have (MVP)** |
| **FR-022** | Pencatatan Pemeriksaan UKS Lanjutan & Rujukan RS | Mengelola stok obat UKS dan integrasi rujukan elektronik ke rumah sakit mitra. | Petugas UKS | Resep obat & surat rujukan | Mencatat pemakaian obat dan mencetak surat rujukan medis. | Dokumen rujukan RS & laporan inventaris obat UKS. | **Could Have (Next Phase)** |

### 3.10 Kelompok 10: Portal Wali Santri

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-023** | Dashboard Terpadu Portal Wali Santri | Menampilkan ringkasan utuh kondisi anak (status kehadiran hari ini, capaian tahfidz terbaru, kondisi kesehatan, tagihan terdekat, dan pengumuman) dalam satu layar bersih. | Wali Santri | ID santri anak yang terhubung dengan akun Wali | Mengagregasi data terbaru anak dari modul presensi, tahfidz, UKS, kedisiplinan, dan keuangan. | Halaman Dashboard Wali dengan akses satu ketukan ke seluruh 9 sub-halaman Wali. | **Must Have (MVP)** |
| **FR-024** | Profil Anak & Kontak Pembimbing Asrama | Menampilkan biodata lengkap anak, informasi kamar asrama, wali kelas, serta kontak langsung Musyrif dan Ustadz pembimbing tahfidz. | Wali Santri | Pemilihan menu `Profil Anak` | Merender kartu identitas santri dan kartu kontak pembimbing sesuai pola desain referensi ZIP. | Halaman Profil Anak beserta informasi kontak resmi ustadz/musyrif. | **Must Have (MVP)** |

### 3.11 Kelompok 11: Keuangan dan Pembayaran

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-025** | Daftar Tagihan SPP & Infaq/Donasi | Menampilkan daftar tagihan SPP bulanan, biaya makan/asrama, daftar ulang, serta opsi donasi pembangunan pesantren dengan filter status (`Belum Lunas`, `Semua`, `Lunas`). | Wali Santri | Filter tab status tagihan | Mengambil daftar tagihan santri beserta nominal, tanggal jatuh tempo, dan status pembayaran. | Halaman Tagihan SPP dengan kartu tagihan terstruktur sesuai pola referensi ZIP. | **Must Have (MVP)** |
| **FR-026** | Detail Pembayaran & Konfirmasi Transaksi (QRIS/VA) | Menampilkan rincian komponen tagihan, pilihan metode pembayaran (`QRIS Pesantren`, `Virtual Account BSI`, `Virtual Account BRI Syariah`), proteksi konfirmasi, dan eksekusi pembayaran. | Wali Santri | ID tagihan, metode pembayaran, konfirmasi dialog transaksi | Memvalidasi tagihan belum lunas, menampilkan kode QRIS/VA dan dialog konfirmasi keamanan, lalu mengubah status menjadi `Lunas` beserta nomor referensi. | Pembayaran berhasil diproses, kuitansi digital diterbitkan, dan saldo penerimaan pesantren bertambah. | **Must Have (MVP)** |
| **FR-027** | Riwayat Pembayaran & Bukti Kuitansi Digital | Menampilkan daftar transaksi pembayaran yang telah lunas beserta tanggal bayar, metode pembayaran, dan kode referensi. | Wali Santri | Filter periode pembayaran | Mengambil seluruh rekor transaksi berstatus `Lunas`. | Halaman Riwayat Pembayaran yang transparan dan dapat diverifikasi kapan saja. | **Must Have (MVP)** |
| **FR-028** | Informasi Saldo & Transaksi Cashless Kantin | Menampilkan sisa saldo uang saku *cashless* santri, batas belanja harian, dan riwayat transaksi di kantin/koperasi pesantren. | Santri, Wali Santri | `studentId` | Mengambil saldo kartu digital santri dan log transaksi kantin terbaru. | Halaman Informasi Pembayaran Cashless dengan rincian mutasi harian. | **Must Have (MVP)** |

### 3.12 Kelompok 12: Notifikasi

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-029** | Pusat Notifikasi & Peringatan Darurat | Menampilkan daftar notifikasi *push* dan dalam-aplikasi mencakup kabar kesehatan UKS, setoran tahfidz baru, status perizinan, catatan disiplin, dan jatuh tempo SPP. | Wali Santri, Semua Role | Filter kategori notifikasi / aksi `Tandai Semua Dibaca` | Mengurutkan notifikasi berdasarkan waktu terbaru, membedakan status belum dibaca, dan memperbarui status baca saat diketuk. | Halaman Notifikasi dengan penanda kategori warna + ikon + label jelas. | **Must Have (MVP)** |

### 3.13 Kelompok 13: Offline dan Sinkronisasi

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-030** | Penyimpanan Offline & Antrean Sinkronisasi Otomatis | Menyimpan setiap transaksi input (presensi, nilai, tahfidz, pelanggaran, izin) ke penyimpanan lokal saat internet terputus dan memasukkannya ke dalam antrean sinkronisasi (*sync queue*). | Ustadz, Musyrif, Semua Role | Data form yang disubmit saat kondisi `Offline` | Menyimpan objek data ke `AsyncStorage` dengan status `pending_sync` dan menambahkan item ke daftar antrean sinkronisasi. | Data tetap tersimpan aman secara lokal dan pengguna melihat indikator `Tersimpan Lokal - Menunggu Sinkronisasi`. | **Must Have (MVP)** |
| **FR-031** | Indikator 7 Kondisi Offline-Online & Resolusi Konflik | Menampilkan banner/panel status jaringan untuk 7 kondisi (Online, Offline, Tersimpan Lokal, Menunggu Sinkronisasi, Sinkronisasi Berhasil, Sinkronisasi Gagal, dan Konflik Data) beserta aksi penyelesaiannya. | Semua Aktor | Perubahan status jaringan / tombol `Sinkronkan Sekarang` / resolusi konflik | Menyinkronkan antrean lokal ke server simulasi, menangani kegagalan koneksi dengan tombol *Retry*, dan menyediakan dialog pilihan data jika terjadi konflik versi. | Umpan balik visual yang transparan mengenai status penyimpanan dan sinkronisasi data. | **Must Have (MVP)** |

### 3.14 Kelompok 14: Laporan, Administrasi, dan Fasilitas Santri

| ID | Nama Kebutuhan | Deskripsi | Aktor | Input | Proses | Output | Prioritas & Rilis |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-032** | Ringkasan Jumlah Santri & Distribusi Asrama | Menampilkan statistik jumlah santri aktif berdasarkan jenjang pendidikan (MTs/MA), gedung asrama, dan status keberadaan saat ini. | Pimpinan | Filter jenjang / asrama | Menghitung agregasi jumlah santri aktif, di asrama, izin keluar, dan di UKS. | Halaman Ringkasan Jumlah Santri untuk Pimpinan. | **Must Have (MVP)** |
| **FR-033** | Ringkasan Presensi & Keuangan Eksekutif | Menampilkan laporan persentase kehadiran santri lintas kelas serta laporan realisasi penerimaan SPP, tunggakan, dan dana donasi. | Pimpinan | Filter bulan / semester | Mengagregasi data presensi dan transaksi pembayaran dari seluruh santri. | Halaman Ringkasan Presensi dan Halaman Ringkasan Keuangan yang terpisah dan akurat. | **Must Have (MVP)** |
| **FR-034** | Laporan Akademik & Laporan Administrasi Pesantren | Menampilkan capaian rata-rata nilai kurikulum formal/diniyah, progres target tahfidz per angkatan, serta rekapitulasi perizinan dan kedisiplinan asrama. | Pimpinan | Pilihan periode laporan | Menyusun metrik capaian akademik/tahfidz dan statistik administrasi asrama. | Halaman Laporan Akademik dan Halaman Laporan Administrasi terpisah. | **Must Have (MVP)** |
| **FR-035** | Kartu Identitas Digital Santri & Peminjaman Perpustakaan | Menampilkan kartu santri digital lengkap dengan QR/Barcode unik serta halaman informasi buku perpustakaan yang sedang dipinjam beserta status jatuh tempo. | Santri | Sesi login Santri | Merender kartu identitas digital ber-barcode/QR dan daftar peminjaman buku perpustakaan santri. | Halaman Kartu Identitas Digital dan Halaman Perpustakaan pada modul Santri. | **Must Have (MVP)** |
| **FR-036** | Crowdfunding Wakaf & Manajemen Aset Pesantren Mendalam | Modul penggalangan dana wakaf publik terpisah dan inventarisasi depresiasi aset fisik gedung pesantren. | Pimpinan, Publik | Data kampanye wakaf & kode inventaris aset | Mengelola donasi publik dan audit fisik barang. | Portal crowdfunding & laporan aset. | **Could Have (Next Phase - Di Luar MVP)** |

### 3.15 Ringkasan Pemisahan Cakupan MVP vs Pengembangan Berikutnya
- **Cakupan Rilis MVP (`FR-001` s.d. `FR-021`, `FR-023` s.d. `FR-035`):** Seluruh kebutuhan berprioritas *Must Have* dan *Should Have* diimplementasikan secara penuh di dalam prototype **React Native Expo IHSANKU Tahap 2**.
- **Cakupan Pengembangan Berikutnya / Next Phase (`FR-022`, `FR-036`):** Manajemen stok farmasi UKS terintegrasi RS rujukan serta platform crowdfunding wakaf publik dan manajemen aset fisik mendalam sesuai batasan pada Bab 3.3 Proposal.

---

## BAB IV — KEBUTUHAN NONFUNGSIONAL (NON-FUNCTIONAL REQUIREMENTS)

Seluruh kebutuhan nonfungsional dikodekan dengan **`NFR-001`** hingga **`NFR-015`**. Angka target yang merupakan rekomendasi standar rekayasa perangkat lunak mobile ditandai secara eksplisit dengan label **`[TARGET REKOMENDASI]`**.

| Kode | Kategori | Spesifikasi Kebutuhan Nonfungsional | Indikator Terukur & Kriteria Verifikasi |
| :--- | :--- | :--- | :--- |
| **NFR-001** | **Performance** | Waktu muat awal (*cold start*) menuju layar pertama dan perpindahan antarhalaman menggunakan Expo Router harus berjalan cepat tanpa jeda visual yang mengganggu. | Waktu transisi halaman lokal **< 300 ms** dan waktu muat data lokal **< 1,5 detik** `[TARGET REKOMENDASI]`. |
| **NFR-002** | **Performance** | Proses penyaringan (*filtering*) dan pencarian daftar santri, riwayat tahfidz, maupun tagihan harus merespons secara instan saat pengguna mengetik. | Waktu respons pencarian daftar hingga 200 item **< 150 ms** tanpa *frame drop* `[TARGET REKOMENDASI]`. |
| **NFR-003** | **Usability** | Antarmuka wajib menerapkan prinsip minimalis, *clean*, dan satu fungsi utama per halaman sehingga pengguna awam (khususnya Wali Santri) dapat menyelesaikan tugas utama tanpa pelatihan khusus. | Tugas utama (cek progres anak / input presensi) dapat diselesaikan dalam **≤ 3 ketukan** dari Dashboard; tingkat keberhasilan uji *walkthrough* **≥ 90%** `[TARGET REKOMENDASI]`. |
| **NFR-004** | **Usability** | Aplikasi wajib menyediakan **Interactive Onboarding (First-Time Guide)** dengan penunjuk visual dan penjelasan Bahasa Indonesia yang lugas untuk setiap role. | 100% role utama (Ustadz, Musyrif, Wali, Pimpinan, Santri) memiliki alur *onboarding* bertahap yang dapat dilewati dan dibuka kembali. |
| **NFR-005** | **Accessibility** | Kontras warna antara teks dan latar belakang wajib memenuhi standar keterbacaan di dalam maupun luar ruangan (teras masjid/lapangan). | Rasio kontras warna teks utama terhadap latar minimal **4.5:1** dan teks besar minimal **3.0:1** sesuai **WCAG 2.1 Level AA** (`#0F172A` di atas `#FFFFFF` = `17.8:1`; `#FFFFFF` di atas `#065F46` = `7.4:1`). |
| **NFR-006** | **Accessibility** | Seluruh elemen interaktif (tombol, tab, *chip* presensi, kartu navigasi) harus memiliki ukuran area sentuh yang nyaman, label teks pendamping ikon, dan atribut pembaca layar (*screen reader*). | Area sentuh minimum **`48x48 dp`** (`minHeight: 48`), 100% ikon navigasi memiliki label teks, dan setiap kontrol interaktif memiliki `accessibilityLabel` serta `accessibilityRole`. |
| **NFR-007** | **Accessibility** | Status informasi (Hadir/Sakit/Izin/Alfa, Lunas/Belum Lunas, Online/Offline) tidak boleh hanya dibedakan melalui warna, melainkan wajib disertai teks status eksplisit dan ikon pendukung. | 100% *badge* status menampilkan kombinasi **Ikon + Label Teks + Warna Semantik** untuk mendukung pengguna buta warna (*color-blind safe*). |
| **NFR-008** | **Security** | Sistem wajib menerapkan pemisahan hak akses berbasis peran (*Role-Based Access Control*) sehingga menu dan halaman milik role lain tidak ditampilkan atau dapat diakses tanpa otorisasi. | 0% kebocoran menu lintas role; setiap grup rute Expo Router memeriksa kesesuaian role aktif. |
| **NFR-009** | **Security** | Tindakan kritikal (konfirmasi pembayaran SPP, pencatatan pelanggaran berat, penolakan izin, dan *logout*) wajib meminta konfirmasi eksplisit serta menyamarkan data sensitif. | 100% aksi finansial dan kedisiplinan menampilkan dialog konfirmasi; nomor Virtual Account/identitas sensitif ditampilkan secara proporsional. |
| **NFR-010** | **Reliability** | Data yang diinput pengguna tidak boleh hilang apabila koneksi internet tiba-tiba terputus atau aplikasi ditutup paksa setelah penyimpanan lokal berhasil. | **0% *data loss*** pada transaksi yang telah berstatus `Tersimpan Lokal` di `AsyncStorage` `[TARGET REKOMENDASI]`. |
| **NFR-011** | **Availability** | Fitur inti pencatatan lapangan (presensi, setoran tahfidz, input nilai, pelanggaran, dan perizinan) harus tetap dapat digunakan kapan saja meskipun tanpa jaringan internet. | Ketersediaan fungsi baca-tulis lokal **100% (24/7)** di perangkat pengguna baik dalam mode *Online* maupun *Offline*. |
| **NFR-012** | **Compatibility** | Aplikasi harus dibangun dengan komponen standar React Native dan Expo SDK yang kompatibel lintas platform Android dan iOS melalui aplikasi **Expo Go**. | Berjalan tanpa ketergantungan *native code* khusus satu OS dan lulus pemeriksaan tipe TypeScript (`tsc --noEmit` = 0 *error*). |
| **NFR-013** | **Responsiveness** | Tata letak (*layout*) harus beradaptasi secara proporsional pada berbagai ukuran layar ponsel (layar kecil `360x640`, layar standar `390x844`, hingga layar lebar/tablet) serta mendukung pembesaran teks sistem. | Menggunakan `ScrollView`/`FlatList`, `SafeAreaView`, dan `flexWrap` dinamis sehingga tidak ada teks atau tooltip *onboarding* yang terpotong layar. |
| **NFR-014** | **Offline Capability** | Aplikasi harus mampu mendeteksi dan menyimulasikan perubahan kondisi jaringan serta menampilkan 7 kondisi penyimpanan/sinkronisasi secara eksplisit kepada pengguna. | Seluruh 7 status (*Internet Tersedia*, *Internet Terputus*, *Tersimpan Lokal*, *Menunggu Sinkronisasi*, *Sinkronisasi Berhasil*, *Sinkronisasi Gagal*, *Konflik Data*) memiliki representasi visual yang jelas. |
| **NFR-015** | **Data Synchronization** | Ketika koneksi internet kembali tersedia, sistem harus memproses antrean data lokal (*sync queue*) secara berurutan (FIFO) dan mendeteksi potensi konflik pembaruan data. | Sinkronisasi antrean lokal tuntas dalam **< 5 detik** setelah koneksi aktif kembali untuk ≤ 50 antrean transaksi `[TARGET REKOMENDASI]`. |

---

## BAB V — USE CASE DAN ALUR SISTEM

Dokumentasi lengkap diagram sistem juga tersedia secara modular pada folder `diagrams/` (`diagrams/use-case.md`, `diagrams/activity.md`, `diagrams/sequence.md`, dan `diagrams/erd.md`) serta `docs/USE_CASE.md`. Berikut adalah spesifikasi terintegrasi untuk 9 alur prioritas utama.

### 5.1 Use Case Diagram (Mermaid)

```mermaid
flowchart LR
    Ustadz(["👤 Ustadz / Pengajar"])
    Musyrif(["👤 Musyrif / Pengasuh"])
    Wali(["👤 Wali Santri"])
    Pimpinan(["👤 Pimpinan / Kyai"])
    Santri(["👤 Santri"])

    subgraph Sistem_IHSANKU ["Sistem Aplikasi Mobile IHSANKU"]
        UC1("UC-01: Login & Panduan Onboarding Role")
        UC2("UC-02: Mencatat Presensi Santri")
        UC3("UC-03: Mencatat Setoran Tahfidz & Nilai")
        UC4("UC-04: Mencatat Pelanggaran Kedisiplinan")
        UC5("UC-05: Mengajukan & Menyetujui Perizinan Asrama")
        UC6("UC-06: Melihat Perkembangan Anak (Akademik, Tahfidz, UKS, Disiplin)")
        UC7("UC-07: Membayar Tagihan SPP & Donasi (QRIS/VA)")
        UC8("UC-08: Melihat Ringkasan & Laporan Eksekutif Pesantren")
        UC9("UC-09: Input Data Mode Offline & Sinkronisasi Otomatis")
        UC10("UC-10: Mengakses Kartu Identitas Digital, Perpustakaan & Cashless")
    end

    Ustadz --> UC1 & UC2 & UC3 & UC9
    Musyrif --> UC1 & UC4 & UC5 & UC9
    Wali --> UC1 & UC5 & UC6 & UC7
    Pimpinan --> UC1 & UC8
    Santri --> UC1 & UC10
```

### 5.2 Ringkasan Deskripsi 9 Use Case Prioritas

| Kode UC | Nama Use Case | Aktor Utama | Kondisi Awal (*Precondition*) | Alur Utama (*Main Flow*) | Kondisi Akhir (*Postcondition*) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UC-01** | **Login & Pemilihan Role** | Semua Aktor | Pengguna berada di halaman Login (`/(auth)/login`). | 1. Pengguna memasukkan email & password atau memilih akun demo role.<br>2. Sistem memvalidasi input dan memuat profil role.<br>3. Jika kunjungan pertama, sistem menampilkan *Interactive Onboarding*. | Pengguna masuk ke Dashboard sesuai role dan sesi tersimpan di `AsyncStorage`. |
| **UC-02** | **Presensi Santri** | Ustadz | Ustadz telah login dan membuka halaman `Presensi Santri`. | 1. Ustadz memilih sesi kelas/halaqah.<br>2. Ustadz menetapkan status `Hadir`, `Izin`, `Sakit`, atau `Alfa` tiap santri.<br>3. Ustadz menekan `Simpan Presensi`. | Data presensi tersimpan, rekap kehadiran terupdate, dan tersinkronisasi (atau masuk antrean *offline*). |
| **UC-03** | **Pencatatan Tahfidz** | Ustadz | Ustadz membuka halaman `Input Setoran Tahfidz`. | 1. Ustadz memilih nama santri dan jenis setoran (*Ziyadah* / *Murajaah*).<br>2. Ustadz mengisi Juz, Surah, ayat awal–akhir, dan predikat.<br>3. Ustadz menekan `Simpan Setoran Tahfidz`. | Rekor tahfidz baru tersimpan dan langsung terlihat pada Riwayat Tahfidz serta Portal Wali Santri. |
| **UC-04** | **Pencatatan Pelanggaran** | Musyrif | Musyrif membuka halaman `Pencatatan Pelanggaran`. | 1. Musyrif memilih santri asrama dan tingkat pelanggaran (`Ringan`/`Sedang`/`Berat`).<br>2. Musyrif mengisi deskripsi dan tindakan pembinaan.<br>3. Musyrif mengonfirmasi dialog penyimpanan. | Poin pelanggaran tercatat pada riwayat santri dan notifikasi dikirim ke Wali Santri. |
| **UC-05** | **Perizinan Asrama** | Musyrif, Wali | Terdapat pengajuan izin keluar asrama santri. | 1. Pengajuan izin dibuat di halaman `Pengajuan Perizinan`.<br>2. Musyrif memeriksa permohonan di `Persetujuan Perizinan` dan menekan `Setujui` atau `Tolak`.<br>3. Saat santri kembali, Musyrif menekan `Konfirmasi Kembali`. | Status izin berubah sesuai tahapan (`Menunggu` → `Disetujui` → `Selesai`) dan tercatat di Riwayat Perizinan. |
| **UC-06** | **Wali Melihat Perkembangan Anak** | Wali Santri | Wali Santri login ke `Dashboard Wali`. | 1. Wali melihat ringkasan status anak di Dashboard.<br>2. Wali membuka halaman `Ringkasan Akademik`, `Progres Tahfidz`, `Riwayat Kedisiplinan`, atau `Informasi Kesehatan`. | Wali memperoleh informasi transparan dan *real-time* mengenai seluruh aspek perkembangan anak. |
| **UC-07** | **Pembayaran Tagihan SPP** | Wali Santri | Wali memiliki tagihan berstatus `Belum Lunas` di halaman `Tagihan SPP`. | 1. Wali memilih tagihan dan membuka `Detail Pembayaran`.<br>2. Wali memilih metode pembayaran (`QRIS` / `Virtual Account`).<br>3. Wali menyetujui dialog konfirmasi pembayaran. | Status tagihan berubah menjadi `Lunas`, tercatat di `Riwayat Pembayaran`, dan memperbarui laporan keuangan Pimpinan. |
| **UC-08** | **Pimpinan Melihat Laporan** | Pimpinan | Pimpinan login ke `Dashboard Pimpinan`. | 1. Pimpinan meninjau KPI utama pesantren.<br>2. Pimpinan membuka halaman `Ringkasan Jumlah Santri`, `Ringkasan Presensi`, `Ringkasan Keuangan`, `Laporan Akademik`, atau `Laporan Administrasi`. | Pimpinan memperoleh data agregat terbaru untuk evaluasi dan pengambilan keputusan. |
| **UC-09** | **Input Offline & Sinkronisasi Online** | Ustadz, Musyrif | Perangkat berada dalam kondisi *Internet Terputus (Mode Offline)*. | 1. Pengguna menginput data presensi/tahfidz/pelanggaran.<br>2. Sistem menyimpan data ke `AsyncStorage` (`Menunggu Sinkronisasi`).<br>3. Saat koneksi internet kembali aktif, sistem menjalankan sinkronisasi otomatis atau manual. | Seluruh antrean data lokal terkirim ke server tanpa kehilangan data; jika terjadi konflik, pengguna dapat memilih resolusi. |

### 5.3 Activity Diagram Utama (Input Offline & Sinkronisasi Otomatis)

```mermaid
flowchart TD
    Start([Mulai: Ustadz/Musyrif Menginput Data]) --> FillForm[Mengisi Form Presensi / Tahfidz / Pelanggaran / Izin]
    FillForm --> Validate{Validasi Input Form}
    Validate -- Tidak Valid --> ShowErr[Tampilkan Pesan Kesalahan Spesifik di Bawah Field]
    ShowErr --> FillForm
    Validate -- Valid --> CheckNet{Cek Status Jaringan}

    CheckNet -- Internet Tersedia (Online) --> SaveRemote[Simpan ke Store & Server Utama]
    SaveRemote --> ShowSynced[Tampilkan Status: 'Sinkronisasi Berhasil']

    CheckNet -- Internet Terputus (Offline) --> SaveLocal[Simpan Data ke AsyncStorage Lokal]
    SaveLocal --> Enqueue[Masukkan ke Antrean Sinkronisasi 'pending_sync']
    Enqueue --> ShowOfflineSaved[Tampilkan Status: 'Data Berhasil Disimpan Lokal - Menunggu Sinkronisasi']
    ShowOfflineSaved --> WaitNet{Koneksi Internet Pulih?}
    WaitNet -- Belum --> ShowOfflineSaved
    WaitNet -- Ya --> ProcessQueue[Proses Antrean Sinkronisasi Otomatis]
    ProcessQueue --> CheckConflict{Terjadi Konflik Versi Data?}
    CheckConflict -- Ya --> ShowConflict[Tampilkan Banner Konflik Data: Pilih Versi Lokal atau Server]
    ShowConflict --> ShowSynced
    CheckConflict -- Tidak --> SyncSuccess{ Pengiriman Berhasil? }
    SyncSuccess -- Gagal --> ShowFail[Tampilkan Status: 'Sinkronisasi Gagal' + Tombol Coba Lagi]
    ShowFail --> ProcessQueue
    SyncSuccess -- Berhasil --> ShowSynced
    ShowSynced --> End([Selesai: Data Terintegrasi di Seluruh Role])
```

### 5.4 Sequence Diagram Utama (Pencatatan Tahfidz, Notifikasi Wali, & Pembayaran SPP)

```mermaid
sequenceDiagram
    autonumber
    actor U as Ustadz
    participant App as Aplikasi IHSANKU (Expo Client)
    participant Local as AsyncStorage & Sync Queue
    participant Store as Pusat Data / Backend Service
    actor W as Wali Santri
    actor P as Pimpinan Pesantren

    Note over U,Store: Alur 1: Pencatatan Setoran Tahfidz (Offline ke Online)
    U->>App: Buka Halaman Input Setoran Tahfidz & Isi Form (Ziyadah QS. An-Naba 1-20)
    App->>App: Validasi Input (Juz, Surah, Ayat, Predikat)
    alt Kondisi Offline
        App->>Local: Simpan Setoran Lokal + Tambah ke Sync Queue
        Local-->>App: Status: Tersimpan Lokal (Menunggu Sinkronisasi)
        App-->>U: Tampilkan Banner Offline & Konfirmasi Simpan Lokal
        Note over App,Store: Saat Internet Kembali Tersedia
        App->>Store: Kirim Antrean Setoran Tahfidz (Auto-Sync)
        Store-->>App: ACK Sinkronisasi Berhasil
    else Kondisi Online
        App->>Store: Simpan Setoran Tahfidz Baru
        Store-->>App: Konfirmasi Tersimpan & Tersinkronisasi
    end
    Store-->>W: Buat Notifikasi Baru: "Setoran Tahfidz Baru Muhammad Zaki"

    Note over W,P: Alur 2: Wali Melihat Progres & Membayar Tagihan SPP
    W->>App: Buka Progres Tahfidz & Halaman Tagihan SPP
    App->>Store: Ambil Data Progres Tahfidz & Tagihan Belum Lunas
    Store-->>App: Data Setoran Terbaru & Tagihan SPP Bulan November
    W->>App: Pilih Tagihan -> Buka Detail Pembayaran -> Pilih QRIS
    App-->>W: Tampilkan Rincian Tagihan & Dialog Konfirmasi Keamanan
    W->>App: Konfirmasi Pembayaran SPP
    App->>Store: Proses Pelunasan Tagihan (Metode QRIS)
    Store-->>App: Status Tagihan = LUNAS + Kode Referensi Transaksi
    App-->>W: Tampilkan Status Berhasil & Riwayat Pembayaran
    Store-->>P: Perbarui Ringkasan Keuangan & Persentase Kolektibilitas SPP
```

---

## BAB VI — DATA DAN HAK AKSES

Spesifikasi detail atribut dan skema relasional juga didokumentasikan pada `docs/DATA_MODEL.md` dan `diagrams/erd.md`.

### 6.1 Entitas Data dan Atribut Utama

| No | Nama Entitas | Kunci Utama (PK) & Tamu (FK) | Atribut Utama |
| :--- | :--- | :--- | :--- |
| 1 | **`USERS`** | `PK: id` | `name`, `email`, `role` (`ustadz`, `musyrif`, `wali`, `pimpinan`, `santri`), `identifier` (NIP/NIS/NIK), `phone`, `unit`, `avatarInitials` |
| 2 | **`STUDENTS`** | `PK: id`, `FK: waliId`, `FK: musyrifId` | `nis`, `name`, `className`, `dormitory`, `roomNumber`, `targetJuz`, `completedJuz`, `currentSurah`, `disciplineScore`, `healthStatus`, `cashlessBalance`, `dailyLimit` |
| 3 | **`ATTENDANCES`** | `PK: id`, `FK: studentId`, `FK: ustadzId` | `date`, `sessionName`, `category` (`Formal` / `Diniyah` / `Halaqah`), `status` (`Hadir`, `Izin`, `Sakit`, `Alfa`), `notes`, `syncStatus` |
| 4 | **`GRADES`** | `PK: id`, `FK: studentId`, `FK: ustadzId` | `semester`, `curriculum` (`Formal` / `Diniyah`), `subjectCode`, `subjectName`, `sksOrJp`, `score` (0–100), `gradeLetter` (`A`, `B+`, `B`, `C`), `notes`, `syncStatus` |
| 5 | **`TAHFIDZ_RECORDS`** | `PK: id`, `FK: studentId`, `FK: ustadzId` | `date`, `type` (`Ziyadah` / `Murajaah`), `juz`, `surah`, `ayahStart`, `ayahEnd`, `predicate` (`Mumtaz`, `Jayyid Jiddan`, `Jayyid`, `Maqbul`), `notes`, `syncStatus` |
| 6 | **`VIOLATIONS`** | `PK: id`, `FK: studentId`, `FK: musyrifId` | `date`, `title`, `category` (`Ringan`, `Sedang`, `Berat`), `points`, `actionTaken`, `status` (`Tercatat`, `Dalam Pembinaan`, `Selesai`), `syncStatus` |
| 7 | **`PERMISSIONS`** | `PK: id`, `FK: studentId`, `FK: musyrifId` | `type` (`Pulang`, `Sakit`, `Keluarga`, `Kegiatan`), `reason`, `startDate`, `endDate`, `pickupPerson`, `locationCheckpoint`, `status` (`Menunggu`, `Disetujui`, `Ditolak`, `Sudah Kembali`), `syncStatus` |
| 8 | **`HEALTH_RECORDS`** | `PK: id`, `FK: studentId` | `date`, `complaint`, `diagnosis`, `temperature`, `treatment`, `restStatus` (`Rawat UKS`, `Istirahat Asrama`, `Pulih`), `handledBy` |
| 9 | **`PAYMENTS`** | `PK: id`, `FK: studentId` | `title`, `semester`, `category` (`SPP`, `Asrama & Makan`, `Her-Registrasi`, `Donasi`), `amount`, `paidAmount`, `dueDate`, `status` (`Lunas`, `Belum Lunas`), `paymentMethod`, `paidAt`, `referenceCode` |
| 10 | **`NOTIFICATIONS`** | `PK: id`, `FK: targetRole` | `title`, `message`, `category` (`Tahfidz`, `Kesehatan`, `Kedisiplinan`, `Keuangan`, `Perizinan`, `Pengumuman`), `createdAt`, `isRead` |
| 11 | **`LIBRARY_LOANS`** | `PK: id`, `FK: studentId` | `bookCode`, `bookTitle`, `author`, `borrowDate`, `dueDate`, `status` (`Dipinjam`, `Dikembalikan`) |
| 12 | **`CASHLESS_TX`** | `PK: id`, `FK: studentId` | `date`, `merchant` (`Kantin Al-Berkah`, `Koperasi Santri`, `Top-Up Wali`), `type` (`Debit`, `Kredit`), `amount`, `balanceAfter` |
| 13 | **`SYNC_QUEUE`** | `PK: id` | `module`, `actionLabel`, `payloadSummary`, `createdAt`, `status` (`pending`, `synced`, `failed`, `conflict`), `conflictDetail` |

### 6.2 ERD Konseptual (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ STUDENTS : "membina / menjadi wali"
    STUDENTS ||--o{ ATTENDANCES : "memiliki presensi"
    STUDENTS ||--o{ GRADES : "memperoleh nilai"
    STUDENTS ||--o{ TAHFIDZ_RECORDS : "menyetorkan hafalan"
    STUDENTS ||--o{ VIOLATIONS : "memiliki catatan disiplin"
    STUDENTS ||--o{ PERMISSIONS : "mengajukan izin asrama"
    STUDENTS ||--o{ HEALTH_RECORDS : "memiliki rekam UKS"
    STUDENTS ||--o{ PAYMENTS : "memiliki tagihan SPP"
    STUDENTS ||--o{ LIBRARY_LOANS : "meminjam buku"
    STUDENTS ||--o{ CASHLESS_TX : "bertransaksi cashless"
```

### 6.3 Matriks Hak Akses Role (Role-Based Access Control / RBAC)
Keterangan: **C** = *Create* (Input), **R** = *Read* (Lihat), **U** = *Update* (Ubah/Verifikasi), **-** = *Tidak Memiliki Akses*.
Catatan Keamanan Privasi: **Wali Santri** dan **Santri** hanya dapat melihat (**R**) data milik santri yang bersangkutan (`own child / own record`), bukan data santri lain.

| Modul / Entitas Data | Ustadz / Pengajar | Musyrif / Asrama | Wali Santri (Anak Sendiri) | Pimpinan / Pengelola | Santri (Diri Sendiri) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Daftar & Detail Santri Binaan** | **R** (Kelas/Halaqah) | **R** (Kamar Asrama) | **R** (Anak Sendiri) | **R** (Agregat & Semua) | **R** (Profil Sendiri) |
| **Presensi Kelas & Halaqah** | **C, R, U** | **R** | **R** | **R** (Ringkasan) | **R** |
| **Nilai Akademik (Formal & Diniyah)** | **C, R, U** | **R** | **R** | **R** (Laporan) | **R** |
| **Setoran Tahfidz & Mutaba'ah** | **C, R, U** | **R, U** (Mutaba'ah) | **R** | **R** (Laporan) | **R** |
| **Pelanggaran Kedisiplinan** | **R** (Terbatas) | **C, R, U** | **R** | **R** (Laporan) | **R** |
| **Perizinan Keluar-Masuk Asrama** | **R** | **C, R, U** (Approve) | **C, R** | **R** (Laporan) | **R** |
| **Rekam Kesehatan UKS (Sensitif)** | **-** (Status Umum) | **R** (Santri Kamar) | **R** (Anak Sendiri) | **R** (Agregat) | **R** |
| **Tagihan SPP & Pembayaran (Sensitif)** | **-** | **-** | **R, U** (Bayar SPP) | **R** (Rekap Keuangan) | **-** |
| **Kartu Digital, Perpustakaan & Cashless** | **-** | **-** | **R** (Pantau Saldo) | **R** (Agregat) | **R** (Akses Kartu) |
| **Laporan Eksekutif & Administrasi** | **-** | **-** | **-** | **R** (Full Access) | **-** |

---

## BAB VII — VALIDASI DAN KRITERIA PENERIMAAN

### 7.1 Acceptance Criteria (Format Given – When – Then)

| Kode AC | Terkait Requirement | Skenario Pengujian | Given (Kondisi Awal) | When (Aksi Pengguna) | Then (Hasil yang Diharapkan) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AC-01** | `FR-002`, `FR-005` | Login & Isolasi Navigasi Role | Pengguna berada di layar `Login` (`/(auth)/login`). | Pengguna memilih akun demo **Ustadz** (atau mengisi kredensial Ustadz) dan menekan `Masuk ke Aplikasi`. | Sistem mengarahkan ke `/(ustadz)/dashboard` dan hanya menampilkan navigasi milik Ustadz tanpa menampilkan menu Keuangan Wali atau Laporan Pimpinan. |
| **AC-02** | `FR-006`, `NFR-004` | Interactive Onboarding Pertama Kali | Pengguna baru pertama kali masuk ke suatu role (status `AsyncStorage` untuk role tersebut masih kosong). | Halaman Dashboard role selesai dimuat. | Sistem otomatis menampilkan overlay **Interactive Onboarding** dengan *pointer* visual, kotak *highlight*, indikator langkah (`1/5`), tombol `Berikutnya`/`Sebelumnya`/`Lewati`, dan menyimpan status selesai ke `AsyncStorage` saat selesai/dilewati. |
| **AC-03** | `FR-009`, `FR-010` | Pencatatan Presensi Santri | Ustadz berada di halaman `Presensi Santri` (`/(ustadz)/attendance`). | Ustadz memilih sesi pembelajaran, mengubah status kehadiran santri (`Hadir`/`Izin`/`Sakit`/`Alfa`), dan menekan `Simpan Presensi`. | Sistem menyimpan presensi, memperbarui persentase kehadiran santri, menampilkan status berhasil, dan menampilkan rekor baru di halaman `Riwayat Presensi`. |
| **AC-04** | `FR-011`, `FR-012` | Input Nilai Kurikulum Ganda | Ustadz berada di halaman `Input Nilai` (`/(ustadz)/grades`). | Ustadz memilih santri, memilih kurikulum (`Diniyah`/`Formal`), mengisi mata pelajaran dan nilai angka (`0–100`), lalu menekan `Simpan Nilai`. | Sistem menghitung predikat huruf secara otomatis, menyimpan nilai, dan langsung menampilkannya pada halaman `Ringkasan Akademik` di akun Wali Santri. |
| **AC-05** | `FR-013`, `FR-014` | Input Setoran Tahfidz Ziyadah/Murajaah | Ustadz berada di halaman `Input Setoran Tahfidz` (`/(ustadz)/tahfidz`). | Ustadz memilih santri, jenis setoran `Ziyadah`, Juz `30`, Surah `An-Naba`, Ayat `1` s.d. `30`, predikat `Mumtaz`, lalu menekan `Simpan Setoran`. | Setoran tercatat pada halaman `Riwayat Tahfidz` Ustadz serta langsung memperbarui halaman `Progres Tahfidz` pada akun Wali Santri. |
| **AC-06** | `FR-016`, `FR-017` | Pencatatan Pelanggaran dengan Konfirmasi | Musyrif berada di halaman `Pencatatan Pelanggaran` (`/(musyrif)/violations`). | Musyrif memilih santri, memilih kategori pelanggaran, mengisi tindakan pembinaan, dan menyetujui dialog konfirmasi. | Poin pelanggaran tercatat, skor disiplin santri diperbarui, notifikasi baru terkirim ke Wali Santri, dan data tampil di `Riwayat Kedisiplinan`. |
| **AC-07** | `FR-018`, `FR-019`, `FR-020` | Pengajuan & Persetujuan Izin Asrama | Musyrif berada di halaman `Pengajuan Perizinan` dan `Persetujuan Perizinan`. | Musyrif mengajukan izin keluar baru, lalu menekan `Setujui Izin` pada halaman `Persetujuan Perizinan`, dan menekan `Konfirmasi Kembali` saat santri tiba kembali. | Status izin beralih dari `Menunggu` → `Disetujui` → `Sudah Kembali` dan terekam lengkap di halaman `Riwayat Perizinan`. |
| **AC-08** | `FR-025`, `FR-026`, `FR-027` | Pembayaran Tagihan SPP oleh Wali | Wali Santri membuka halaman `Tagihan SPP` (`/(wali)/payments`) dan memilih tagihan `Belum Lunas`. | Wali membuka `Detail Pembayaran`, memilih metode `QRIS Pesantren`, dan menekan `Konfirmasi & Bayar Sekarang`. | Status tagihan berubah menjadi `Lunas`, memperoleh nomor referensi transaksi, masuk ke `Riwayat Pembayaran`, dan menambah total penerimaan di `Ringkasan Keuangan` Pimpinan. |
| **AC-09** | `FR-030`, `FR-031`, `NFR-014` | Penyimpanan Mode Offline & Sinkronisasi 7 Kondisi | Pengguna mengaktifkan simulasi **Mode Offline (Internet Terputus)** pada status bar aplikasi. | Pengguna menginput presensi/tahfidz/pelanggaran saat offline, lalu mengaktifkan kembali koneksi internet / menekan `Sinkronkan`. | Saat offline, data tersimpan lokal dengan status `Data Berhasil Disimpan Lokal` & `Menunggu Sinkronisasi`; saat kembali online, antrean disinkronkan menjadi `Sinkronisasi Berhasil` (serta mendukung simulasi `Sinkronisasi Gagal` dan `Konflik Data`). |
| **AC-10** | `FR-032` s.d. `FR-035` | Akses Laporan Pimpinan & Kartu Digital Santri | Pimpinan atau Santri masuk ke akun masing-masing. | Pimpinan membuka 5 halaman ringkasan/laporan; Santri membuka `Kartu Identitas Digital`, `Perpustakaan`, dan `Informasi Pembayaran Cashless`. | Seluruh halaman tampil terpisah sesuai arsitektur fungsi, memuat metrik yang konsisten dengan data terpusat, dan menampilkan QR/Barcode santri dengan jelas. |

### 7.2 Ringkasan Traceability Matrix
Matriks ketertelusuran lengkap juga tersedia pada `docs/TRACEABILITY_MATRIX.md`. Tabel berikut menghubungkan **Permasalahan → Kebutuhan Pengguna → Functional Requirement → Halaman UI (Expo Router) → Acceptance Criteria**:

| Kode Masalah | Kebutuhan Pengguna | Kode FR / NFR | Halaman UI (`app/...`) | Kode AC |
| :--- | :--- | :--- | :--- | :--- |
| **PROB-01, PROB-02** | Input presensi & nilai cepat dari ponsel di kelas/masjid | `FR-009`, `FR-010`, `FR-011` | `/(ustadz)/attendance.tsx`, `/(ustadz)/attendance-history.tsx`, `/(ustadz)/grades.tsx` | `AC-03`, `AC-04` |
| **PROB-01, PROB-02** | Pencatatan setoran tahfidz *ziyadah/murajaah* real-time | `FR-013`, `FR-014`, `FR-015` | `/(ustadz)/tahfidz.tsx`, `/(ustadz)/tahfidz-history.tsx`, `/(wali)/tahfidz.tsx` | `AC-05` |
| **PROB-01, PROB-02** | Pencatatan poin pelanggaran & perizinan keluar-masuk asrama | `FR-016` s.d. `FR-020` | `/(musyrif)/violations.tsx`, `/(musyrif)/permission-request.tsx`, `/(musyrif)/permissions.tsx`, `/(musyrif)/permission-history.tsx` | `AC-06`, `AC-07` |
| **PROB-03** | Portal wali santri transparan (akademik, tahfidz, disiplin, UKS, notifikasi) | `FR-012`, `FR-017`, `FR-021`, `FR-023`, `FR-024`, `FR-029` | `/(wali)/dashboard.tsx`, `/(wali)/child-profile.tsx`, `/(wali)/academic.tsx`, `/(wali)/discipline.tsx`, `/(wali)/health.tsx`, `/(wali)/notifications.tsx` | `AC-04`, `AC-05`, `AC-06` |
| **PROB-04** | Mode offline & sinkronisasi otomatis di area minim sinyal | `FR-030`, `FR-031`, `NFR-010`, `NFR-014`, `NFR-015` | `components/common/OfflineSyncBanner.tsx` (Terintegrasi di seluruh halaman input & dashboard) | `AC-09` |
| **PROB-05** | Pembayaran SPP online (QRIS/VA) & rekonsiliasi keuangan otomatis | `FR-025`, `FR-026`, `FR-027`, `FR-033` | `/(wali)/payments.tsx`, `/(wali)/payment-detail.tsx`, `/(wali)/payment-history.tsx`, `/(pimpinan)/finance-summary.tsx` | `AC-08`, `AC-10` |
| **PROB-05, PROB-06** | Laporan eksekutif pimpinan, RBAC ketat, fasilitas digital santri & onboarding inklusif | `FR-001` s.d. `FR-008`, `FR-028`, `FR-032` s.d. `FR-035`, `NFR-004` s.d. `NFR-009` | `/(auth)/*`, `/(pimpinan)/*`, `/(santri)/*`, `components/onboarding/InteractiveOnboarding.tsx` | `AC-01`, `AC-02`, `AC-10` |

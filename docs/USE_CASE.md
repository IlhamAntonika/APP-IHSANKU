# SPESIFIKASI USE CASE DETAIL — IHSANKU
**Proyek:** IHSANKU — Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri  
**Dokumen:** Deskripsi Detail Use Case Prioritas (`docs/USE_CASE.md`)

---

## Daftar 9 Use Case Prioritas Utama

Dokumen ini menjabarkan spesifikasi teknis dari 9 Use Case prioritas sistem **IHSANKU** yang mencerminkan seluruh alur bisnis dari autentikasi, pencatatan lapangan oleh Ustadz & Musyrif, pemantauan dan pembayaran oleh Wali Santri, pelaporan Pimpinan, hingga mekanisme penyimpanan *offline* dan sinkronisasi otomatis.

---

### UC-01: Login, Pemilihan Role Demo, dan Interactive Onboarding
- **Aktor:** Ustadz, Musyrif, Wali Santri, Pimpinan Pesantren, Santri.
- **Terkait Requirement:** `FR-001`, `FR-002`, `FR-003`, `FR-005`, `FR-006`.
- **Precondition:** Aplikasi telah dibuka dan pengguna berada pada halaman `/(auth)/login`.
- **Alur Utama (*Basic Flow*):**
  1. Pengguna memilih salah satu profil role (atau memasukkan Email/ID dan Password).
  2. Pengguna menekan tombol **Masuk ke Aplikasi**.
  3. Sistem memvalidasi kredensial dan menyimpan sesi aktif ke `AsyncStorage`.
  4. Sistem mengarahkan pengguna ke halaman Dashboard spesifik role (`/(ustadz)/dashboard`, `/(musyrif)/dashboard`, `/(wali)/dashboard`, `/(pimpinan)/dashboard`, atau `/(santri)/dashboard`).
  5. Sistem memeriksa kunci `ihsanku_onboarding_<role>` pada `AsyncStorage`.
  6. Apabila bernilai belum selesai, sistem menampilkan modal **Interactive Onboarding** dengan *pointer* visual, kotak sorotan (*highlight*), penjelasan langkah demi langkah (`1/5` s.d. `5/5`), serta tombol `Berikutnya`, `Sebelumnya`, dan `Lewati`.
- **Alur Alternatif (*Alternative Flow*):**
  - **1a. Lupa Password:** Pengguna menekan tautan `Lupa Password?`, diarahkan ke `/(auth)/forgot-password`, memasukkan email/nomor WhatsApp, dan menerima instruksi pemulihan akun.
  - **6a. Lewati Onboarding:** Pengguna menekan tombol `Lewati` pada langkah mana pun; sistem menyimpan status selesai ke `AsyncStorage` dan menutup overlay. Pengguna tetap dapat membuka ulang panduan melalui tombol **Panduan** di App Bar.
- **Postcondition:** Pengguna berada di Dashboard sesuai kewenangannya dengan status *onboarding* tersimpan.

---

### UC-02: Pencatatan Presensi Santri per Sesi
- **Aktor:** Ustadz / Pengajar.
- **Terkait Requirement:** `FR-009`, `FR-010`, `FR-030`.
- **Precondition:** Ustadz telah login dan membuka halaman **Presensi Santri** (`/(ustadz)/attendance`).
- **Alur Utama:**
  1. Sistem menampilkan pilihan sesi mengajar hari ini (misal: *Halaqah Subuh Juz 29–30*, *Fiqih Muamalah Kelas VIII*, *Bahasa Arab Diniyah*).
  2. Ustadz memilih sesi yang sedang berlangsung.
  3. Sistem menampilkan daftar santri di kelas tersebut beserta tombol aksi cepat **Tandakan Semua Hadir**.
  4. Ustadz mengubah status santri tertentu menjadi `Hadir`, `Izin`, `Sakit`, atau `Alfa` melalui tombol *chip* berlabel jelas.
  5. Ustadz menekan tombol **Simpan Presensi Sesi Ini**.
  6. Sistem menyimpan rekor presensi ke store terpusat dan `AsyncStorage`, memperbarui statistik kehadiran, serta mengarahkan/menampilkan data baru pada halaman **Riwayat Presensi** (`/(ustadz)/attendance-history`).
- **Alur Alternatif (Mode Offline):**
  - **6a. Internet Terputus:** Sistem menyimpan presensi ke penyimpanan lokal dan memasukkannya ke dalam antrean sinkronisasi (`Menunggu Sinkronisasi`).
- **Postcondition:** Rekor presensi tersimpan dan langsung memperbarui persentase kehadiran pada Portal Wali serta Ringkasan Presensi Pimpinan.

---

### UC-03: Pencatatan Setoran Tahfidz (Ziyadah & Murajaah)
- **Aktor:** Ustadz / Pengajar.
- **Terkait Requirement:** `FR-013`, `FR-014`, `FR-029`, `FR-030`.
- **Precondition:** Ustadz membuka halaman **Input Setoran Tahfidz** (`/(ustadz)/tahfidz`).
- **Alur Utama:**
  1. Ustadz memilih santri dari daftar santri halaqah (sistem menampilkan informasi batas hafalan terakhir santri tersebut).
  2. Ustadz memilih jenis setoran: **Ziyadah (Hafalan Baru)** atau **Murajaah (Ulang Hafalan)**.
  3. Ustadz mengisi nomor Juz (`1–30`), nama Surah, ayat awal, dan ayat akhir.
  4. Ustadz memilih predikat kelancaran dan tajwid: `Mumtaz (Istimewa)`, `Jayyid Jiddan (Sangat Baik)`, `Jayyid (Baik)`, atau `Maqbul (Cukup)` serta menulis catatan evaluasi.
  5. Ustadz menekan tombol **Simpan Setoran Tahfidz**.
  6. Sistem memvalidasi bahwa ayat akhir ≥ ayat awal, menyimpan data setoran, memperbarui progres hafalan santri, dan membuat notifikasi otomatis untuk Wali Santri.
- **Postcondition:** Setoran tahfidz baru tampil di halaman **Riwayat Tahfidz** (`/(ustadz)/tahfidz-history`) dan **Progres Tahfidz** (`/(wali)/tahfidz`).

---

### UC-04: Pencatatan Pelanggaran Kedisiplinan Santri
- **Aktor:** Musyrif / Pengasuh Asrama.
- **Terkait Requirement:** `FR-016`, `FR-017`, `FR-029`, `NFR-009`.
- **Precondition:** Musyrif membuka halaman **Pencatatan Pelanggaran** (`/(musyrif)/violations`).
- **Alur Utama:**
  1. Musyrif memilih santri asrama yang melakukan pelanggaran.
  2. Musyrif memilih tingkat kategori pelanggaran: `Ringan (5 Poin)`, `Sedang (15 Poin)`, atau `Berat (35 Poin)`.
  3. Musyrif memasukkan jenis pelanggaran (misal: *Terlambat Kembali ke Asrama* atau *Tidak Mengikuti Sholat Subuh Berjamaah*) serta tindakan pembinaan (*ta'zir* edukatif).
  4. Musyrif menekan tombol **Catat Pelanggaran**.
  5. Sistem menampilkan **Dialog Konfirmasi Keamanan** untuk memastikan kebenaran data sebelum disimpan.
  6. Setelah dikonfirmasi, sistem mengurangi skor disiplin santri, menyimpan catatan pelanggaran, dan mengirimkan notifikasi ke Wali Santri.
- **Postcondition:** Catatan pelanggaran tersimpan dan dapat dilihat pada halaman **Riwayat Kedisiplinan** (`/(wali)/discipline`).

---

### UC-05: Pengajuan, Persetujuan, dan Verifikasi Kembali Perizinan Asrama
- **Aktor:** Musyrif / Pengasuh Asrama, Wali Santri.
- **Terkait Requirement:** `FR-018`, `FR-019`, `FR-020`.
- **Precondition:** Musyrif membuka halaman **Pengajuan Perizinan** (`/(musyrif)/permission-request`) atau **Persetujuan Perizinan** (`/(musyrif)/permissions`).
- **Alur Utama:**
  1. Pada halaman `Pengajuan Perizinan`, pengguna memilih santri, jenis izin (`Pulang`, `Sakit/Berobat`, `Keperluan Keluarga`, `Kegiatan Luar`), alasan, waktu keluar, estimasi kembali, dan nama penjemput, lalu menekan **Ajukan Perizinan**.
  2. Permohonan masuk ke halaman `Persetujuan Perizinan` dengan status `Menunggu`.
  3. Musyrif memeriksa detail permohonan dan menekan **Setujui Izin** (atau **Tolak**).
  4. Status berubah menjadi `Disetujui (Di Luar Asrama)` beserta penanda validasi pos gerbang/geofencing.
  5. Ketika santri kembali ke pesantren, Musyrif menekan **Konfirmasi Santri Kembali (Check-In)**.
- **Postcondition:** Status izin berubah menjadi `Sudah Kembali` dan tercatat permanen di halaman **Riwayat Perizinan** (`/(musyrif)/permission-history`).

---

### UC-06: Wali Santri Memantau Perkembangan Anak
- **Aktor:** Wali Santri.
- **Terkait Requirement:** `FR-008`, `FR-012`, `FR-014`, `FR-017`, `FR-021`, `FR-023`, `FR-024`, `FR-029`.
- **Precondition:** Wali Santri login dan berada di **Dashboard Wali** (`/(wali)/dashboard`).
- **Alur Utama:**
  1. Sistem menampilkan kartu identitas anak, status kehadiran hari ini, capaian hafalan terakhir, status kesehatan UKS, dan ringkasan tagihan.
  2. Wali Santri memilih menu spesifik yang terpisah per fungsi:
     - **Profil Anak** (`/(wali)/child-profile`): melihat biodata asrama dan kontak Ustadz/Musyrif.
     - **Ringkasan Akademik** (`/(wali)/academic`): melihat nilai pelajaran Formal & Diniyah.
     - **Progres Tahfidz** (`/(wali)/tahfidz`): melihat grafik progres juz dan riwayat setoran *ziyadah/murajaah*.
     - **Riwayat Kedisiplinan** (`/(wali)/discipline`): melihat sisa poin disiplin dan catatan pembinaan.
     - **Informasi Kesehatan** (`/(wali)/health`): melihat rekam pemeriksaan UKS dan status istirahat.
     - **Notifikasi** (`/(wali)/notifications`): membaca pesan darurat dan pengumuman pesantren.
- **Postcondition:** Wali Santri mendapatkan informasi perkembangan anak secara utuh dan *real-time*.

---

### UC-07: Pembayaran Tagihan SPP & Donasi oleh Wali Santri
- **Aktor:** Wali Santri.
- **Terkait Requirement:** `FR-025`, `FR-026`, `FR-027`, `NFR-009`.
- **Precondition:** Wali Santri membuka halaman **Tagihan SPP** (`/(wali)/payments`).
- **Alur Utama:**
  1. Sistem menampilkan daftar tagihan santri dengan *Segmented Tab* (`Belum Lunas`, `Semua`, `Riwayat Lunas`).
  2. Wali memilih salah satu tagihan berstatus `Belum Lunas` dan menekan **Lihat Detail & Bayar** untuk membuka halaman **Detail Pembayaran** (`/(wali)/payment-detail`).
  3. Wali memeriksa rincian nominal tagihan dan memilih metode pembayaran (`QRIS Pesantren`, `Virtual Account BSI`, atau `Virtual Account BRI Syariah`).
  4. Wali menekan tombol **Bayar Tagihan Sekarang**.
  5. Sistem menampilkan dialog konfirmasi transaksi yang memuat nominal dan metode pembayaran.
  6. Wali mengonfirmasi pembayaran; sistem memperbarui status tagihan menjadi `Lunas`, menghasilkan nomor referensi pembayaran, dan memindahkannya ke **Riwayat Pembayaran** (`/(wali)/payment-history`).
- **Postcondition:** Tagihan tercatat `Lunas` dan total penerimaan pada **Ringkasan Keuangan** Pimpinan bertambah secara otomatis.

---

### UC-08: Pimpinan Melihat Ringkasan & Laporan Eksekutif Pesantren
- **Aktor:** Pimpinan Pesantren / Kyai & Pengelola.
- **Terkait Requirement:** `FR-032`, `FR-033`, `FR-034`.
- **Precondition:** Pimpinan telah login dan berada pada **Dashboard Pimpinan** (`/(pimpinan)/dashboard`).
- **Alur Utama:**
  1. Sistem menampilkan kartu KPI makro pesantren.
  2. Pimpinan memilih halaman laporan spesifik:
     - **Ringkasan Jumlah Santri** (`/(pimpinan)/student-summary`): distribusi santri per jenjang & status keberadaan.
     - **Ringkasan Presensi** (`/(pimpinan)/attendance-summary`): tingkat kehadiran per mata pelajaran/halaqah.
     - **Ringkasan Keuangan** (`/(pimpinan)/finance-summary`): realisasi SPP, piutang/tunggakan, dan donasi.
     - **Laporan Akademik** (`/(pimpinan)/academic-reports`): rata-rata nilai kurikulum ganda dan ketuntasan tahfidz.
     - **Laporan Administrasi** (`/(pimpinan)/admin-reports`): rekapitulasi perizinan keluar dan kedisiplinan asrama.
- **Postcondition:** Pimpinan mendapatkan informasi eksekutif yang akurat dan selalu terbarui dari aktivitas operasional harian.

---

### UC-09: Input Data Mode Offline, Sinkronisasi Otomatis, dan Resolusi Konflik
- **Aktor:** Ustadz, Musyrif, Semua Pengguna.
- **Terkait Requirement:** `FR-030`, `FR-031`, `NFR-010`, `NFR-014`, `NFR-015`.
- **Precondition:** Koneksi internet perangkat terputus (`Offline Mode` aktif).
- **Alur Utama:**
  1. Sistem menampilkan banner status jaringan **Internet Terputus (Mode Offline)**.
  2. Pengguna menginput data baru (presensi, setoran tahfidz, nilai, pelanggaran, atau perizinan).
  3. Sistem menyimpan data ke `AsyncStorage` dan menampilkan status **Data Berhasil Disimpan Lokal** serta jumlah item **Menunggu Sinkronisasi**.
  4. Ketika koneksi internet kembali aktif (atau pengguna menekan tombol **Sinkronkan Sekarang**), sistem memproses seluruh antrean sinkronisasi.
  5. Sistem memperbarui status menjadi **Sinkronisasi Berhasil**.
- **Alur Alternatif:**
  - **4a. Sinkronisasi Gagal:** Jika jaringan kembali terputus saat pengiriman, sistem menampilkan status **Sinkronisasi Gagal** beserta tombol **Coba Lagi**.
  - **4b. Konflik Data:** Jika rekor yang sama telah diubah di server oleh pengguna lain, sistem menampilkan status **Konflik Data** beserta tombol pilihan resolusi (`Gunakan Data Lokal` atau `Gunakan Data Server`).
- **Postcondition:** Seluruh data offline tersinkronisasi tanpa kehilangan data (*zero data loss*).

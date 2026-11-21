# ACTIVITY DIAGRAM — IHSANKU
**File:** `diagrams/activity.md`

## 1. Activity Diagram: Login & Interactive Onboarding (UC-01)
```mermaid
flowchart TD
    A([Mulai: Buka Aplikasi IHSANKU]) --> B[Splash Screen Memeriksa Sesi Lokal]
    B --> C{Sesi Role Tersedia?}
    C -- Tidak --> D[Tampilkan Halaman Login & Pilihan Akun Demo Role]
    D --> E[Pengguna Memilih Role / Input Kredensial & Tekan Masuk]
    E --> F[Simpan Role Aktif ke AsyncStorage]
    C -- Ya --> G[Arahkan ke Dashboard Sesuai Role]
    F --> G
    G --> H{Cek Status Onboarding Role di AsyncStorage}
    H -- Belum Pernah Selesai --> I[Tampilkan Overlay Interactive Onboarding 1/5]
    I --> J{Aksi Pengguna}
    J -- Tekan Berikutnya / Sebelumnya --> K[Pindahkan Pointer & Highlight ke Fitur Berikutnya]
    K --> J
    J -- Tekan Lewati / Selesai --> L[Simpan Status Onboarding = 'true' di AsyncStorage]
    H -- Sudah Selesai --> M([Pengguna Berinteraksi di Dashboard Role])
    L --> M
```

## 2. Activity Diagram: Presensi & Pencatatan Tahfidz dengan Mode Offline (UC-02, UC-03, UC-09)
```mermaid
flowchart TD
    S1([Ustadz Masuk ke Halaman Presensi / Input Tahfidz]) --> S2[Pilih Sesi Kelas atau Pilih Santri & Jenis Setoran]
    S2 --> S3[Input Status Kehadiran atau Detail Juz, Surah, Ayat & Predikat]
    S3 --> S4[Tekan Tombol Simpan]
    S4 --> S5{Validasi Form Lengkap?}
    S5 -- Tidak --> S6[Tampilkan Pesan Error Validasi di Bawah Input]
    S6 --> S3
    S5 -- Ya --> S7{Apakah Internet Tersedia?}
    S7 -- Online --> S8[Simpan ke Store & Server Utama]
    S8 --> S9[Tampilkan Badge 'Sinkronisasi Berhasil']
    S7 -- Offline --> S10[Simpan ke AsyncStorage Lokal]
    S10 --> S11[Tambahkan ke Antrean Sinkronisasi 'Menunggu Sinkronisasi']
    S11 --> S12[Tampilkan Banner 'Data Berhasil Disimpan Lokal']
    S12 --> S13{Internet Kembali Terhubung?}
    S13 -- Ya --> S14[Jalankan Auto-Sync Antrean Lokal]
    S14 --> S9
    S9 --> S15([Data Terlihat di Riwayat Ustadz & Portal Wali Santri])
```

## 3. Activity Diagram: Pencatatan Pelanggaran & Perizinan Asrama (UC-04, UC-05)
```mermaid
flowchart TD
    M1([Musyrif di Dashboard Musyrif]) --> M2{Pilih Modul Asrama}
    M2 -- Pencatatan Pelanggaran --> V1[Pilih Santri & Kategori Ringan/Sedang/Berat]
    V1 --> V2[Input Deskripsi & Tindakan Pembinaan]
    V2 --> V3[Tampilkan Dialog Konfirmasi Keamanan]
    V3 -- Konfirmasi --> V4[Kurangi Poin Disiplin & Kirim Notifikasi ke Wali]

    M2 -- Perizinan Asrama --> P1[Buka Pengajuan / Persetujuan Perizinan]
    P1 --> P2{Status Permohonan}
    P2 -- Menunggu Persetujuan --> P3[Musyrif Tekan 'Setujui' atau 'Tolak']
    P3 --> P4[Status Menjadi 'Disetujui - Di Luar Asrama' + Tag Pos Gerbang]
    P2 -- Santri Kembali ke Asrama --> P5[Musyrif Tekan 'Konfirmasi Kembali Check-In']
    P5 --> P6([Status Menjadi 'Sudah Kembali' di Riwayat Perizinan])
```

## 4. Activity Diagram: Monitoring Anak & Pembayaran SPP Wali Santri (UC-06, UC-07)
```mermaid
flowchart TD
    W1([Wali Santri di Dashboard Wali]) --> W2[Lihat Ringkasan Kehadiran, Tahfidz, Kesehatan & Tagihan Anak]
    W2 --> W3[Buka Halaman Tagihan SPP]
    W3 --> W4[Pilih Tagihan Berstatus 'Belum Lunas' -> Buka Detail Pembayaran]
    W4 --> W5[Pilih Metode Pembayaran: QRIS Pesantren / Virtual Account]
    W5 --> W6[Tekan 'Bayar Tagihan Sekarang']
    W6 --> W7[Tampilkan Dialog Konfirmasi Keamanan Transaksi]
    W7 -- Batal --> W4
    W7 -- Konfirmasi Bayar --> W8[Ubah Status Tagihan = 'Lunas' & Buat Nomor Referensi]
    W8 --> W9([Tercatat di Riwayat Pembayaran Wali & Ringkasan Keuangan Pimpinan])
```

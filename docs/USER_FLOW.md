# ARSITEKTUR INFORMASI, SITEMAP, DAN USER FLOW — IHSANKU
**Proyek:** IHSANKU — Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri  
**Dokumen:** Sitemap, Struktur Navigasi, dan User Journey/Flow (`docs/USER_FLOW.md`)

---

## 1. Prinsip Arsitektur Halaman & Pemisahan Fungsi

Sesuai ketentuan Bab 6 Master Prompt dan referensi arsitektur visual pada file ZIP:
1. **Satu Fungsi Utama = Satu Halaman Terpisah (*Single-Responsibility Screen*):** Tidak ada penumpukan berbagai form atau tabel berbeda dalam satu layar panjang. Dashboard hanya berfungsi sebagai pusat ringkasan dan pintu navigasi cepat menuju halaman fungsional masing-masing.
2. **Navigasi Berbasis Role (*Role-Based Navigation Isolation*):** Pengguna yang masuk sebagai **Ustadz**, **Musyrif**, **Wali Santri**, **Pimpinan**, atau **Santri** hanya melihat *Bottom Tab Navigation* dan daftar halaman yang sesuai dengan kewenangannya.
3. **Konsistensi Header & Hirarki Stack:** Setiap halaman anak (*sub-screen* / detail / form) memiliki *App Bar* dengan tombol kembali (`<`), judul halaman yang jelas, serta indikator status jaringan (*Online / Mode Offline / Menunggu Sinkronisasi*).

---

## 2. Sitemap Aplikasi IHSANKU (Berbasis Expo Router)

```mermaid
graph TD
    Root["app/index.tsx (Splash & Session Check)"] --> Auth["app/(auth)"]
    Auth --> Login["login.tsx (Login & Simulasi Role Demo)"]
    Auth --> Forgot["forgot-password.tsx (Lupa Password)"]

    Login -->|Role: Ustadz| U_Root["app/(ustadz)"]
    Login -->|Role: Musyrif| M_Root["app/(musyrif)"]
    Login -->|Role: Wali Santri| W_Root["app/(wali)"]
    Login -->|Role: Pimpinan| P_Root["app/(pimpinan)"]
    Login -->|Role: Santri| S_Root["app/(santri)"]

    subgraph Ustadz ["Modul Ustadz / Pengajar"]
        U_Dash["dashboard.tsx (Dashboard Ustadz)"]
        U_Stud["students.tsx (Daftar Santri)"]
        U_Det["student-detail.tsx (Detail Santri)"]
        U_Att["attendance.tsx (Presensi Santri)"]
        U_Grd["grades.tsx (Input Nilai)"]
        U_Tah["tahfidz.tsx (Input Setoran Tahfidz)"]
        U_HisAtt["attendance-history.tsx (Riwayat Presensi)"]
        U_HisTah["tahfidz-history.tsx (Riwayat Tahfidz)"]
        U_Dash --> U_Stud & U_Att & U_Grd & U_Tah & U_HisAtt & U_HisTah
        U_Stud --> U_Det
    end

    subgraph Musyrif ["Modul Musyrif / Pengasuh Asrama"]
        M_Dash["dashboard.tsx (Dashboard Musyrif)"]
        M_Stud["students.tsx (Daftar Santri Asrama)"]
        M_Det["student-detail.tsx (Detail Santri)"]
        M_Vio["violations.tsx (Pencatatan Pelanggaran)"]
        M_PermReq["permission-request.tsx (Pengajuan Perizinan)"]
        M_PermApp["permissions.tsx (Persetujuan Perizinan)"]
        M_PermHis["permission-history.tsx (Riwayat Perizinan)"]
        M_Dash --> M_Stud & M_Vio & M_PermReq & M_PermApp & M_PermHis
        M_Stud --> M_Det
    end

    subgraph Wali ["Modul Wali Santri"]
        W_Dash["dashboard.tsx (Dashboard Wali)"]
        W_Prof["child-profile.tsx (Profil Anak)"]
        W_Acad["academic.tsx (Ringkasan Akademik)"]
        W_Tah["tahfidz.tsx (Progres Tahfidz)"]
        W_Disc["discipline.tsx (Riwayat Kedisiplinan)"]
        W_Hlth["health.tsx (Informasi Kesehatan)"]
        W_Pay["payments.tsx (Tagihan SPP)"]
        W_PayDet["payment-detail.tsx (Detail Pembayaran)"]
        W_PayHis["payment-history.tsx (Riwayat Pembayaran)"]
        W_Notif["notifications.tsx (Notifikasi)"]
        W_Dash --> W_Prof & W_Acad & W_Tah & W_Disc & W_Hlth & W_Pay & W_Notif
        W_Pay --> W_PayDet & W_PayHis
    end

    subgraph Pimpinan ["Modul Pimpinan / Pengelola"]
        P_Dash["dashboard.tsx (Dashboard Pimpinan)"]
        P_SumStud["student-summary.tsx (Ringkasan Jumlah Santri)"]
        P_SumAtt["attendance-summary.tsx (Ringkasan Presensi)"]
        P_SumFin["finance-summary.tsx (Ringkasan Keuangan)"]
        P_RepAcad["academic-reports.tsx (Laporan Akademik)"]
        P_RepAdm["admin-reports.tsx (Laporan Administrasi)"]
        P_Dash --> P_SumStud & P_SumAtt & P_SumFin & P_RepAcad & P_RepAdm
    end

    subgraph Santri ["Modul Santri"]
        S_Dash["dashboard.tsx (Dashboard Santri)"]
        S_Card["identity-card.tsx (Kartu Identitas Digital)"]
        S_Lib["library.tsx (Perpustakaan)"]
        S_Cash["cashless.tsx (Informasi Pembayaran Cashless)"]
        S_Dash --> S_Card & S_Lib & S_Cash
    end
```

---

## 3. Struktur Navigasi per Role

Tabel berikut memetakan struktur *Bottom Tab Navigation* (untuk akses menu utama) dan *Stack Navigation* (untuk halaman spesifik, detail, dan formulir) pada setiap role:

| Role Pengguna | Menu Utama (Bottom Tabs) | Halaman Stack / Fungsional Terpisah |
| :--- | :--- | :--- |
| **Autentikasi** | *(Tanpa Bottom Tab)* | `Splash Screen` (`index.tsx`), `Login` (`login.tsx`), `Lupa Password` (`forgot-password.tsx`) |
| **Ustadz / Pengajar** | 1. `Beranda` (`dashboard.tsx`)<br>2. `Presensi` (`attendance.tsx`)<br>3. `Tahfidz` (`tahfidz.tsx`)<br>4. `Nilai` (`grades.tsx`)<br>5. `Santri` (`students.tsx`) | `Detail Santri` (`student-detail.tsx`), `Riwayat Presensi` (`attendance-history.tsx`), `Riwayat Tahfidz` (`tahfidz-history.tsx`) |
| **Musyrif / Asrama** | 1. `Beranda` (`dashboard.tsx`)<br>2. `Santri` (`students.tsx`)<br>3. `Pelanggaran` (`violations.tsx`)<br>4. `Persetujuan` (`permissions.tsx`)<br>5. `Riwayat Izin` (`permission-history.tsx`) | `Detail Santri` (`student-detail.tsx`), `Pengajuan Perizinan` (`permission-request.tsx`) |
| **Wali Santri** | 1. `Beranda` (`dashboard.tsx`)<br>2. `Akademik` (`academic.tsx`)<br>3. `Tahfidz` (`tahfidz.tsx`)<br>4. `SPP & Bayar` (`payments.tsx`)<br>5. `Notifikasi` (`notifications.tsx`) | `Profil Anak` (`child-profile.tsx`), `Riwayat Kedisiplinan` (`discipline.tsx`), `Informasi Kesehatan` (`health.tsx`), `Detail Pembayaran` (`payment-detail.tsx`), `Riwayat Pembayaran` (`payment-history.tsx`) |
| **Pimpinan / Kyai** | 1. `Beranda` (`dashboard.tsx`)<br>2. `Presensi` (`attendance-summary.tsx`)<br>3. `Keuangan` (`finance-summary.tsx`)<br>4. `Akademik` (`academic-reports.tsx`)<br>5. `Administrasi` (`admin-reports.tsx`) | `Ringkasan Jumlah Santri` (`student-summary.tsx`), `Laporan Gabungan` (`reports.tsx`) |
| **Santri** | 1. `Beranda` (`dashboard.tsx`)<br>2. `Kartu Digital` (`identity-card.tsx`)<br>3. `Perpustakaan` (`library.tsx`)<br>4. `Cashless` (`cashless.tsx`) | *(Seluruh 4 halaman utama memiliki screen terpisah)* |

---

## 4. User Journey & User Flow Utama

### 4.1 User Flow Ustadz: Mencatat Presensi & Setoran Tahfidz (Online & Offline)

```mermaid
flowchart TD
    A([Ustadz Membuka Aplikasi]) --> B{Pertama Kali Masuk?}
    B -- Ya --> C[Tampilkan Interactive Onboarding Ustadz 1/5 s.d. 5/5]
    B -- Tidak --> D[Dashboard Ustadz]
    C --> D

    D -->|Pilih Menu Setoran Tahfidz| E[Halaman Input Setoran Tahfidz]
    D -->|Pilih Menu Presensi| P1[Halaman Presensi Santri]
    D -->|Pilih Menu Input Nilai| N1[Halaman Input Nilai]

    E --> F[Pilih Santri, Jenis Setoran Ziyadah/Murajaah, Juz, Surah, Ayat, Predikat]
    F --> G[Tekan Tombol Simpan Setoran]
    G --> H{Cek Koneksi Internet}
    H -- Online --> I[Simpan ke State & Server + Tampilkan Status Tersinkronisasi]
    H -- Offline --> J[Simpan ke AsyncStorage Lokal + Masuk Antrean Sinkronisasi]
    J --> K[Tampilkan Banner 'Tersimpan Lokal - Menunggu Sinkronisasi']
    K -->|Internet Tersambung Kembali| L[Auto-Sync Berjalan Otomatis -> Status 'Sinkronisasi Berhasil']
    I --> M[Lihat di Halaman Riwayat Tahfidz & Terhubung ke Portal Wali]
    L --> M
```

### 4.2 User Flow Musyrif: Pencatatan Pelanggaran & Perizinan Keluar-Masuk Asrama

```mermaid
flowchart TD
    M1([Musyrif Masuk ke Dashboard Musyrif]) --> M2{Pilih Aksi Pembinaan}
    M2 -->|Catat Pelanggaran| V1[Halaman Pencatatan Pelanggaran]
    M2 -->|Ajukan Izin Baru| I1[Halaman Pengajuan Perizinan]
    M2 -->|Verifikasi Izin| A1[Halaman Persetujuan Perizinan]

    V1 --> V2[Pilih Santri Asrama & Kategori Pelanggaran: Ringan/Sedang/Berat]
    V2 --> V3[Input Tindakan Pembinaan & Konfirmasi Dialog Keamanan]
    V3 --> V4[Simpan Pelanggaran & Kirim Notifikasi ke Wali Santri]

    I1 --> I2[Input Santri, Jenis Izin, Tujuan, Estimasi Kembali & Penjemput]
    I2 --> A1
    A1 --> A2{Keputusan Musyrif}
    A2 -- Setujui --> A3[Status Berubah Menjadi 'Disetujui / Di Luar Asrama']
    A2 -- Tolak --> A4[Status Berubah Menjadi 'Ditolak' beserta Alasan]
    A3 --> A5[Saat Santri Kembali: Konfirmasi Check-In Kembali Asrama]
    A5 --> A6[Tercatat di Halaman Riwayat Perizinan]
```

### 4.3 User Flow Wali Santri: Pemantauan Anak & Pembayaran Tagihan SPP

```mermaid
flowchart TD
    W1([Wali Santri Masuk ke Dashboard Wali]) --> W2{Pilih Informasi Anak}
    W2 -->|Lihat Profil| WP[Halaman Profil Anak & Kontak Musyrif]
    W2 -->|Pantau Hafalan| WT[Halaman Progres Tahfidz]
    W2 -->|Pantau Nilai| WA[Halaman Ringkasan Akademik]
    W2 -->|Cek Kedisiplinan| WD[Halaman Riwayat Kedisiplinan]
    W2 -->|Cek Kesehatan UKS| WH[Halaman Informasi Kesehatan]
    W2 -->|Bayar SPP| WS[Halaman Tagihan SPP]

    WS --> WS1[Pilih Tagihan Belum Lunas -> Buka Halaman Detail Pembayaran]
    WS1 --> WS2[Pilih Metode Pembayaran: QRIS Pesantren / Virtual Account Bank Syariah]
    WS2 --> WS3[Dialog Konfirmasi Keamanan Transaksi]
    WS3 -->|Konfirmasi Bayar| WS4[Status Tagihan Berubah Menjadi 'Lunas']
    WS4 --> WS5[Tercatat di Halaman Riwayat Pembayaran & Ringkasan Keuangan Pimpinan]
```

### 4.4 User Flow Pimpinan & Santri

| Role | Tahapan Alur Penggunaan (*Step-by-Step User Journey*) |
| :--- | :--- |
| **Pimpinan Pesantren** | 1. Login menggunakan akun Pimpinan (`Kyai / Pengelola`).<br>2. Mengikuti atau melewati *Interactive Onboarding* Pimpinan.<br>3. Melihat ringkasan KPI pada **Dashboard Pimpinan**.<br>4. Menavigasi ke halaman spesifik: **Ringkasan Jumlah Santri** (distribusi per jenjang/asrama), **Ringkasan Presensi** (tren kehadiran), **Ringkasan Keuangan** (realisasi SPP & donasi), **Laporan Akademik** (rata-rata nilai & ketuntasan tahfidz), atau **Laporan Administrasi** (rekap perizinan & kedisiplinan). |
| **Santri** | 1. Login menggunakan akun Santri pada perangkat/anjungan digital pesantren.<br>2. Melihat jadwal harian dan ringkasan hafalan pada **Dashboard Santri**.<br>3. Membuka **Kartu Identitas Digital** untuk menampilkan QR/Barcode santri saat transaksi kantin atau presensi.<br>4. Membuka halaman **Perpustakaan** untuk mengecek daftar buku yang sedang dipinjam dan tenggat pengembalian.<br>5. Membuka halaman **Informasi Pembayaran Cashless** untuk memeriksa sisa saldo uang saku, limit harian, dan riwayat belanja kantin. |

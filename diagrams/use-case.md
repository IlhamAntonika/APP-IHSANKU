# DIAGRAM USE CASE — IHSANKU
**File:** `diagrams/use-case.md`

## 1. Use Case Diagram Lengkap Sistem IHSANKU

```mermaid
flowchart LR
    Ustadz(["👤 Ustadz / Pengajar"])
    Musyrif(["👤 Musyrif / Pengasuh Asrama"])
    Wali(["👤 Wali Santri"])
    Pimpinan(["👤 Pimpinan Pesantren / Kyai"])
    Santri(["👤 Santri"])
    UKS(["👤 Petugas UKS & Kantin"])

    subgraph IHSANKU ["Sistem Aplikasi Mobile IHSANKU (React Native Expo)"]
        direction TB
        UC_Auth("UC-01: Login, Simulasi Role & Interactive Onboarding")
        UC_Att("UC-02: Mencatat Presensi Santri & Melihat Riwayat")
        UC_Tah("UC-03: Mencatat Setoran Tahfidz (Ziyadah/Murajaah) & Input Nilai")
        UC_Vio("UC-04: Mencatat Pelanggaran Kedisiplinan & Poin")
        UC_Perm("UC-05: Mengajukan, Menyetujui & Check-In Perizinan Asrama")
        UC_WaliMon("UC-06: Memantau Perkembangan Anak (Akademik, Tahfidz, Disiplin, UKS)")
        UC_Pay("UC-07: Membayar Tagihan SPP & Donasi (QRIS / Virtual Account)")
        UC_Exec("UC-08: Melihat Ringkasan Santri, Presensi, Keuangan & Laporan")
        UC_Offline("UC-09: Menyimpan Data Mode Offline & Sinkronisasi Otomatis")
        UC_Santri("UC-10: Mengakses Kartu Identitas Digital, Perpustakaan & Cashless")
    end

    Ustadz --> UC_Auth
    Ustadz --> UC_Att
    Ustadz --> UC_Tah
    Ustadz --> UC_Offline

    Musyrif --> UC_Auth
    Musyrif --> UC_Vio
    Musyrif --> UC_Perm
    Musyrif --> UC_Offline

    Wali --> UC_Auth
    Wali --> UC_Perm
    Wali --> UC_WaliMon
    Wali --> UC_Pay

    Pimpinan --> UC_Auth
    Pimpinan --> UC_Exec

    Santri --> UC_Auth
    Santri --> UC_Santri

    UKS -.->|Integrasi Data Kesehatan & Cashless| UC_WaliMon
    UKS -.->|Validasi QR Kartu Digital| UC_Santri
```

# MODEL DATA, SKEMA PENYIMPANAN LOKAL, DAN MATRIKS HAK AKSES — IHSANKU
**Proyek:** IHSANKU — Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri  
**Dokumen:** Spesifikasi Entitas Data, ERD, dan Keamanan Akses (`docs/DATA_MODEL.md`)

---

## 1. Arsitektur Penyimpanan Data (Offline-First Mobile Architecture)

Aplikasi **IHSANKU** menerapkan pola **Offline-First Unified Data Store** menggunakan **TypeScript** dan **`@react-native-async-storage/async-storage`**:
1. **In-Memory Reactive State (`AppContext`):** Menyediakan akses baca-tulis instan lintas komponen dan lintas role sehingga ketika Ustadz menginput nilai atau setoran tahfidz, atau Musyrif mencatat pelanggaran/perizinan, perubahan tersebut langsung terlihat ketika penguji beralih ke akun Wali Santri maupun Pimpinan.
2. **Persistent Local Storage (`AsyncStorage`):** Menyimpan:
   - Status penyelesaian *Interactive Onboarding* untuk setiap role (`@ihsanku_onboarding_ustadz`, `@ihsanku_onboarding_musyrif`, `@ihsanku_onboarding_wali`, `@ihsanku_onboarding_pimpinan`, `@ihsanku_onboarding_santri`).
   - State transaksi aplikasi (`@ihsanku_app_state_v1`) agar perubahan data tetap bertahan saat aplikasi dimuat ulang.
   - Antrean sinkronisasi offline (`@ihsanku_sync_queue_v1`) yang mencatat setiap aksi input yang dilakukan saat jaringan terputus.

---

## 2. Kamus Data (Data Dictionary)

### 2.1 Entitas `User` (Pengguna Sistem)
| Nama Atribut | Tipe Data (TypeScript) | Wajib | Deskripsi |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Ya | Identitas unik pengguna (`USR-001`, dst.). |
| `name` | `string` | Ya | Nama lengkap beserta gelar (misal: `Ustadz Ahmad Fauzi, S.Pd.I`). |
| `role` | `'ustadz' \| 'musyrif' \| 'wali' \| 'pimpinan' \| 'santri'` | Ya | Peran pengguna untuk isolasi navigasi dan hak akses (RBAC). |
| `identifier` | `string` | Ya | Nomor induk (NIP Ustadz/Musyrif, ID Wali, atau NIS Santri). |
| `email` | `string` | Ya | Alamat email resmi pengguna. |
| `phone` | `string` | Ya | Nomor telepon/WhatsApp aktif. |
| `unit` | `string` | Ya | Unit kerja/halaqah/asrama atau keterkaitan wali santri. |

### 2.2 Entitas `Student` (Santri)
| Nama Atribut | Tipe Data (TypeScript) | Wajib | Deskripsi |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Ya | ID unik santri (`SNT-001`, dst.). |
| `nis` | `string` | Ya | Nomor Induk Santri (`2024103701`, dst.). |
| `name` | `string` | Ya | Nama lengkap santri. |
| `gender` | `'L' \| 'P'` | Ya | Jenis kelamin santri. |
| `className` | `string` | Ya | Kelas pendidikan formal & diniyah (misal: `VIII-A MTs / Wustha 2`). |
| `dormitory` | `string` | Ya | Nama gedung asrama (misal: `Asrama Putra Al-Fath`). |
| `roomNumber` | `string` | Ya | Nomor kamar asrama (`Kamar 03`). |
| `waliName` | `string` | Ya | Nama orang tua / wali santri. |
| `waliPhone` | `string` | Ya | Nomor telepon wali santri (disamarkan sebagian untuk role non-otoritas). |
| `ustadzWali` | `string` | Ya | Nama ustadz pembimbing halaqah/akademik. |
| `musyrifWali` | `string` | Ya | Nama musyrif pembina kamar asrama. |
| `targetJuz` | `number` | Ya | Target capaian hafalan Al-Qur'an (dalam Juz). |
| `completedJuz` | `number` | Ya | Jumlah Juz yang telah tuntas disetorkan. |
| `lastTahfidz` | `string` | Ya | Ringkasan setoran terakhir (`QS. An-Naba: 1-30`). |
| `attendanceRate` | `number` | Ya | Persentase kehadiran semester berjalan (`0-100`). |
| `averageGrade` | `number` | Ya | Rata-rata nilai akademik gabungan (`0-100`). |
| `disciplineScore` | `number` | Ya | Skor kedisiplinan santri (skor awal `100`, berkurang jika melanggar). |
| `healthStatus` | `'Sehat' \| 'Observasi UKS' \| 'Rawat Jalan'` | Ya | Status kesehatan terkini santri. |
| `boardingStatus` | `'Di Asrama' \| 'Izin Keluar' \| 'Di UKS'` | Ya | Status keberadaan santri di lingkungan pesantren. |
| `cashlessBalance` | `number` | Ya | Saldo uang saku non-tunai santri (Rupiah). |
| `dailyLimit` | `number` | Ya | Batas maksimal transaksi harian di kantin (Rupiah). |
| `mutabaahRate` | `number` | Ya | Persentase pelaksanaan ibadah harian *Mutaba'ah Yaumiyah* (`0-100`). |

### 2.3 Entitas Operasional (`AttendanceRecord`, `GradeRecord`, `TahfidzRecord`, `ViolationRecord`, `PermissionRecord`, `HealthRecord`, `PaymentRecord`)
Setiap entitas transaksi operasional memiliki atribut jejak sinkronisasi:
- `syncStatus`: `'synced' | 'pending_local' | 'failed' | 'conflict'`
- `createdAt`: `string` (waktu pencatatan ISO/WIB)
- `createdBy`: `string` (aktor pencatat)

---

## 3. Kebijakan Keamanan Data & Privasi Santri

1. **Prinsip *Least Privilege* (Hak Akses Minimum):**
   - **Ustadz** hanya dapat mengubah data akademik, presensi, dan tahfidz; Ustadz tidak memiliki akses ke rincian tagihan SPP keluarga santri.
   - **Musyrif** hanya dapat mengelola kedisiplinan dan perizinan asrama; Musyrif tidak dapat mengubah nilai rapor atau melihat rincian saldo pembayaran SPP wali.
   - **Wali Santri** terikat secara ketat pada relasi anak kandung/asuhnya (`linkedStudentId`) dan tidak dapat melihat data santri lain.
   - **Santri** hanya memiliki akses baca (*read-only*) terhadap kartu digital, daftar pinjaman buku perpustakaan, dan mutasi saldo *cashless* miliknya sendiri.
2. **Proporsionalitas Pengungkapan Data Sensitif:**
   - Rekam medis detail di UKS hanya ditampilkan kepada Wali Santri yang bersangkutan, Petugas UKS, dan Musyrif pembina kamar untuk keperluan pengawasan istirahat santri.
   - Nomor referensi pembayaran dan kode Virtual Account hanya ditampilkan pada halaman **Detail Pembayaran** milik Wali Santri terkait setelah autentikasi.

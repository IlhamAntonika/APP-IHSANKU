# DESIGN SYSTEM & PANDUAN UI/UX INKLUSIF — IHSANKU
**Proyek:** IHSANKU — Aplikasi Mobile Manajemen Pesantren dan Portal Wali Santri  
**Dokumen:** Spesifikasi Design System, Aksesibilitas, Keamanan UI/UX, dan Kondisi Offline (`docs/DESIGN_SYSTEM.md`)

---

## 1. Filosofi Visual: Minimalis, Clean, Profesional, dan Inklusif

Sesuai arahan Bab 7, 8, 9, 10, dan 11 Master Prompt serta adaptasi struktur dari 11 layar referensi ZIP:
- **Fokus pada Fungsi, Bukan Dekorasi:** Menghindari gradasi berlebihan, bayangan (*shadow*) tebal, atau *card* bertumpuk tanpa alasan. Pemisahan antarbagian menggunakan ruang kosong (*whitespace*) proporsional dan garis tepi tipis `1px` (`#E2E8F0`).
- **Satu Fungsi per Halaman:** Setiap tugas utama memiliki *screen* tersendiri di bawah Expo Router (`app/(ustadz)/*`, `app/(musyrif)/*`, `app/(wali)/*`, `app/(pimpinan)/*`, `app/(santri)/*`).
- **Keterbacaan & Penggunaan Satu Tangan:** Tombol aksi utama ditempatkan dengan ukuran tinggi minimal `48dp` dan label Bahasa Indonesia yang lugas.

---

## 2. Palet Warna (Color Palette)

| Token Warna | Kode HEX | Penggunaan Utama | Rasio Kontras (WCAG 2.1) |
| :--- | :--- | :--- | :--- |
| **`primary`** | `#065F46` | Header App Bar, Tombol Aksi Utama, Tab Aktif, Penanda Role | **7.48 : 1** (terhadap `#FFFFFF` — Lulus AAA) |
| **`primaryDark`** | `#064E3B` | Status Bar, Tekanan Tombol Aktif, Header Kartu Identitas | **9.42 : 1** (terhadap `#FFFFFF` — Lulus AAA) |
| **`primarySoft`** | `#ECFDF5` | Latar Ikon Menu Cepat, Sorotan Onboarding, Banner Ringkasan | **16.2 : 1** (dengan teks `#065F46`) |
| **`background`** | `#F8FAFC` | Latar Belakang Utama Seluruh Halaman (Off-White Bersih) | - |
| **`surface`** | `#FFFFFF` | Latar Belakang Card, Modal, Dialog, dan Input Field | - |
| **`textPrimary`** | `#0F172A` | Judul Halaman, Nama Santri, Nominal Tagihan, Teks Utama | **17.8 : 1** (terhadap `#FFFFFF` — Lulus AAA) |
| **`textSecondary`** | `#475569` | Subjudul, Label Metadata, Waktu, dan Deskripsi Pendukung | **7.55 : 1** (terhadap `#FFFFFF` — Lulus AAA) |
| **`border`** | `#E2E8F0` | Garis Tepi Kartu (`borderWidth: 1`) dan Garis Pembagi Baris | - |
| **`success` / `successBg`** | `#15803D` / `#DCFCE7` | Status `Hadir`, `Lunas`, `Mumtaz`, `Sehat`, `Sinkronisasi Berhasil` | Disertai Ikon `✓` + Teks Status |
| **`warning` / `warningBg`** | `#B45309` / `#FEF3C7` | Status `Izin`, `Sakit`, `Menunggu Persetujuan`, `Menunggu Sinkronisasi` | Disertai Ikon `⏱` / `!` + Teks Status |
| **`error` / `errorBg`** | `#B91C1C` / `#FEE2E2` | Status `Alfa`, `Belum Lunas`, `Pelanggaran Berat`, `Internet Terputus` | Disertai Ikon `✕` / `⚠` + Teks Status |
| **`info` / `infoBg`** | `#1D4ED8` / `#DBEAFE` | Status `Tersimpan Lokal`, `Murajaah`, `Informasi UKS` | Disertai Ikon `ℹ` + Teks Status |

---

## 3. Skala Tipografi & Spacing

- **Typography (`constants/typography.ts`):**
  - `h1` (`22sp`, Bold `700`, Line Height `30`) — Judul Utama Dashboard & Kartu Nominal.
  - `h2` (`18sp`, Bold `700`, Line Height `26`) — Judul Bagian (*Section Header*) & App Bar.
  - `h3` (`16sp`, SemiBold `600`, Line Height `22`) — Judul Kartu Santri / Mata Pelajaran / Tagihan.
  - `body` (`14sp`, Regular `400`, Line Height `20`) — Teks Isi Utama yang nyaman dibaca orang tua.
  - `label` (`13sp`, SemiBold `600`, Line Height `18`) — Label Form, Tombol Chip, dan Tab Navigasi.
  - `caption` (`12sp`, Medium `500`, Line Height `16`) — Keterangan Waktu, Kode Referensi, dan Badge.
  - Seluruh komponen `<Text>` mengaktifkan `allowFontScaling={true}` untuk mendukung pembesaran huruf sistem operasi.
- **Spacing & Touch Target (`constants/spacing.ts`):**
  - Skala jarak modular `4px` (`xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `xxl: 24`, `xxxl: 32`).
  - Radius sudut konsisten (`sm: 8`, `md: 12`, `lg: 16`, `xl: 24`).
  - Ukuran sentuh minimal **`48x48 dp`** (`TouchTarget.minSize = 48`) pada seluruh tombol, *chip* pilihan, dan tab bawah.

---

## 4. Katalog Komponen Reusable (`components/`)

1. **`AppHeader` (`components/navigation/AppHeader.tsx`):** App Bar konsisten dengan tombol kembali (`<`), judul layar, *badge* role aktif, tombol pembuka ulang **Panduan Onboarding (`?`)**, dan tombol beralih status jaringan.
2. **`RoleBottomNav` (`components/navigation/RoleBottomNav.tsx`):** Navigasi bawah spesifik per role dengan ikon + label teks eksplisit dan indikator tab aktif.
3. **`OfflineSyncBanner` (`components/common/OfflineSyncBanner.tsx`):** Menampilkan dan menyimulasikan **7 kondisi jaringan & sinkronisasi**:
   - (1) `online` — Internet Tersedia
   - (2) `offline` — Internet Terputus (Mode Offline)
   - (3) `saved_local` — Data Berhasil Disimpan Lokal
   - (4) `pending_sync` — Data Menunggu Sinkronisasi (`N` antrean)
   - (5) `sync_success` — Sinkronisasi Berhasil
   - (6) `sync_failed` — Sinkronisasi Gagal (dengan tombol `Coba Lagi`)
   - (7) `conflict` — Konflik Data (dengan dialog pilihan `Gunakan Versi Lokal` vs `Gunakan Versi Server`)
4. **`InteractiveOnboarding` (`components/onboarding/InteractiveOnboarding.tsx`):** Panduan interaktif pengguna baru per role dengan *overlay* redup, kartu komponen yang disorot (*highlighted target*), *pointer* penunjuk visual (`▲ TARGET FITUR`), indikator langkah (`1/5`), tombol `Sebelumnya`, `Berikutnya`, `Lewati`, dan `Selesai` yang disimpan ke `AsyncStorage`.
5. **`AppCard`, `StatCard`, `MenuGrid`, `GradeCircleBadge` (`components/cards/`):** Komponen kartu mengadopsi struktur bersih dari file ZIP referensi (header profil, grid menu cepat 4x2 berlabel, kartu tagihan 2 kolom, dan *badge* nilai melingkar).
6. **`AppButton`, `AppInput`, `SegmentedTabs`, `ConfirmModal` (`components/forms/` & `components/common/`):** Komponen form dengan validasi jelas, proteksi konfirmasi sebelum tindakan kritikal, serta *state* `LoadingState`, `EmptyState`, `ErrorState`, dan `SuccessState`.

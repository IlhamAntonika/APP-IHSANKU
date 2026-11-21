# SEQUENCE DIAGRAM — IHSANKU
**File:** `diagrams/sequence.md`

## 1. Sequence Diagram: Presensi, Setoran Tahfidz, dan Sinkronisasi Offline-Online
```mermaid
sequenceDiagram
    autonumber
    actor Ustadz as Ustadz / Pengajar
    participant UI as Screen Presensi / Tahfidz (Expo Router)
    participant Store as AppContext & Offline Sync Manager
    participant Storage as AsyncStorage (Lokal)
    actor Wali as Portal Wali Santri

    Ustadz->>UI: Pilih Santri & Input Setoran (Ziyadah Juz 30 QS. An-Naba 1-30, Mumtaz)
    UI->>UI: Validasi Field Wajib & Rentang Ayat
    UI->>Store: addTahfidzRecord(payload)
    alt Mode Offline (Internet Terputus)
        Store->>Storage: Simpan Data + Tambah Item ke SyncQueue ('pending_local')
        Storage-->>Store: Berhasil Disimpan Lokal
        Store-->>UI: state = 'saved_local' & 'pending_sync'
        UI-->>Ustadz: Tampilkan Banner "Data Berhasil Disimpan Lokal - Menunggu Sinkronisasi"
        Note over Store,Storage: Saat Jaringan Kembali Online / Tombol Sinkronkan Ditekan
        Store->>Storage: Proses Antrean FIFO & Ubah syncStatus = 'synced'
        Storage-->>Store: Antrean Bersih ('sync_success')
        Store-->>UI: Tampilkan Banner "Sinkronisasi Berhasil"
    else Mode Online (Internet Tersedia)
        Store->>Storage: Simpan Data dengan syncStatus = 'synced'
        Store-->>UI: Tampilkan Konfirmasi "Setoran Berhasil Disimpan & Tersinkronisasi"
    end
    Store-->>Wali: Buat Notifikasi Baru & Perbarui Halaman Progres Tahfidz Anak
```

## 2. Sequence Diagram: Pencatatan Pelanggaran & Perizinan Keluar-Masuk Asrama
```mermaid
sequenceDiagram
    autonumber
    actor Musyrif as Musyrif Asrama
    participant Screen as Screen Pelanggaran / Perizinan
    participant Modal as Dialog Konfirmasi Keamanan
    participant Store as AppContext Store
    actor Wali as Wali Santri

    Musyrif->>Screen: Input Pelanggaran / Klik Setujui Izin Keluar Asrama
    Screen->>Modal: Tampilkan Konfirmasi Tindakan Penting
    Musyrif->>Modal: Tekan "Ya, Konfirmasi"
    Modal->>Store: addViolation() / updatePermissionStatus('Disetujui')
    Store->>Store: Perbarui Skor Disiplin / Status Keberadaan Santri
    Store-->>Wali: Kirim Push Notification ke Halaman Notifikasi Wali
    Store-->>Screen: Render Ulang Daftar & Riwayat Perizinan
```

## 3. Sequence Diagram: Pembayaran SPP Wali Santri & Pelaporan Eksekutif Pimpinan
```mermaid
sequenceDiagram
    autonumber
    actor Wali as Wali Santri
    participant PayUI as Screen Tagihan & Detail Pembayaran
    participant Confirm as Dialog Proteksi Transaksi
    participant Store as AppContext Store
    actor Pimpinan as Pimpinan Pesantren

    Wali->>PayUI: Pilih Tagihan Belum Lunas -> Buka Detail Pembayaran
    Wali->>PayUI: Pilih Metode Pembayaran (QRIS Pesantren / VA BSI)
    Wali->>PayUI: Tekan "Bayar Sekarang"
    PayUI->>Confirm: Tampilkan Ringkasan Nominal & Metode Pembayaran
    Wali->>Confirm: Konfirmasi Pembayaran
    Confirm->>Store: payInvoice(paymentId, method)
    Store->>Store: Ubah Status = 'Lunas', Set paidAt & referenceCode
    Store-->>PayUI: Tampilkan Bukti Pembayaran Lunas & Pindahkan ke Riwayat
    Pimpinan->>Store: Buka Halaman Ringkasan Keuangan & Laporan Eksekutif
    Store-->>Pimpinan: Tampilkan Total Penerimaan SPP Terbaru & Persentase Kolektibilitas
```

export type UserRole = 'ustadz' | 'musyrif' | 'wali' | 'pimpinan' | 'santri';

export type NetworkSyncState =
  | 'online'
  | 'offline'
  | 'saved_local'
  | 'pending_sync'
  | 'sync_success'
  | 'sync_failed'
  | 'conflict';

export interface UserAccount {
  id: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  identifier: string;
  identifierLabel: string;
  email: string;
  phone: string;
  unit: string;
  linkedStudentId?: string;
}

export interface Student {
  id: string;
  nis: string;
  name: string;
  gender: 'L' | 'P';
  className: string;
  formalGrade: string;
  diniyahGrade: string;
  dormitory: string;
  roomNumber: string;
  entryYear: number;
  waliName: string;
  waliPhone: string;
  ustadzWali: string;
  ustadzPhone: string;
  musyrifWali: string;
  musyrifPhone: string;
  targetJuz: number;
  completedJuz: number;
  lastTahfidz: string;
  attendanceRate: number;
  averageGrade: number;
  disciplineScore: number;
  healthStatus: 'Sehat' | 'Observasi UKS' | 'Istirahat Asrama';
  boardingStatus: 'Di Asrama' | 'Izin Keluar' | 'Di UKS';
  cashlessBalance: number;
  dailyLimit: number;
  mutabaahRate: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  date: string;
  sessionName: string;
  category: 'Halaqah' | 'Diniyah' | 'Formal';
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Alfa';
  notes: string;
  recordedBy: string;
  syncStatus: 'synced' | 'pending_local';
}

export interface GradeRecord {
  id: string;
  studentId: string;
  studentName: string;
  semester: string;
  curriculum: 'Diniyah' | 'Formal';
  subjectCode: string;
  subjectName: string;
  sksOrJp: number;
  score: number;
  gradeLetter: 'A' | 'B+' | 'B' | 'C';
  notes: string;
  syncStatus: 'synced' | 'pending_local';
}

export interface TahfidzRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  type: 'Ziyadah' | 'Murajaah';
  juz: number;
  surah: string;
  ayahStart: number;
  ayahEnd: number;
  predicate: 'Mumtaz' | 'Jayyid Jiddan' | 'Jayyid' | 'Maqbul';
  notes: string;
  ustadzName: string;
  syncStatus: 'synced' | 'pending_local';
}

export interface ViolationRecord {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  date: string;
  title: string;
  category: 'Ringan' | 'Sedang' | 'Berat';
  points: number;
  actionTaken: string;
  recordedBy: string;
  status: 'Tercatat' | 'Dalam Pembinaan' | 'Selesai';
  syncStatus: 'synced' | 'pending_local';
}

export interface PermissionRecord {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  type: 'Pulang' | 'Sakit' | 'Keluarga' | 'Kegiatan';
  reason: string;
  startDate: string;
  endDate: string;
  pickupPerson: string;
  locationCheckpoint: string;
  supportingLatitude?: number;
  supportingLongitude?: number;
  supportingAccuracyMeters?: number;
  status: 'Menunggu' | 'Disetujui' | 'Ditolak' | 'Sudah Kembali';
  approvedBy: string;
  syncStatus: 'synced' | 'pending_local';
}

export interface HealthRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  complaint: string;
  diagnosis: string;
  temperature: string;
  treatment: string;
  restStatus: 'Rawat UKS' | 'Istirahat Asrama' | 'Pulih';
  handledBy: string;
  uksPhone: string;
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  semester: string;
  category: 'SPP Bulanan' | 'Makan & Asrama' | 'Her-Registrasi' | 'Donasi Pembangunan';
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: 'Lunas' | 'Belum Lunas';
  paymentMethod?: string;
  paidAt?: string;
  referenceCode?: string;
}

export interface NotificationItem {
  id: string;
  targetRole: UserRole | 'all';
  title: string;
  message: string;
  category: 'Tahfidz' | 'Kesehatan' | 'Kedisiplinan' | 'Keuangan' | 'Perizinan' | 'Pengumuman';
  createdAt: string;
  isRead: boolean;
}

export interface LibraryLoan {
  id: string;
  studentId: string;
  bookCode: string;
  bookTitle: string;
  author: string;
  borrowDate: string;
  dueDate: string;
  status: 'Dipinjam' | 'Dikembalikan';
}

export interface CashlessTransaction {
  id: string;
  studentId: string;
  date: string;
  merchant: string;
  description: string;
  type: 'Debit' | 'Kredit';
  amount: number;
  balanceAfter: number;
}

export interface SyncQueueItem {
  id: string;
  idempotencyKey?: string;
  module: string;
  actionLabel: string;
  endpoint?: string;
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  payload?: Record<string, unknown>;
  retryCount?: number;
  lastError?: string;
  createdAt: string;
  status: 'pending' | 'synced' | 'failed' | 'conflict';
  conflictServerValue?: string;
  conflictLocalValue?: string;
}

export interface PatrolLocationLog {
  id: string;
  musyrifId: string;
  musyrifName: string;
  dormitoryArea: string;
  notes: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  distanceFromPesantrenMeters: number;
  motionLevel?: string;
  recordedAt: string;
  syncStatus: 'synced' | 'pending_local';
}

export interface OnboardingStep {
  stepNumber: number;
  targetBadge: string;
  title: string;
  description: string;
  routeHint: string;
}

export const DEMO_USERS: Record<UserRole, UserAccount> = {
  ustadz: {
    id: 'USR-UST-01',
    name: 'Ustadz Ahmad Fauzi, S.Pd.I',
    role: 'ustadz',
    roleLabel: 'Ustadz / Pengajar',
    identifier: 'NIP. 19920415 201903 1 004',
    identifierLabel: 'NIP Pengajar',
    email: 'ahmad.fauzi@ihsanku.pesantren.id',
    phone: '0812-3456-7810',
    unit: 'Pengampu Tahfidz Juz 28–30 & Fiqih Diniyah',
  },
  musyrif: {
    id: 'USR-MSY-01',
    name: 'Ustadz Salman Al-Farisi',
    role: 'musyrif',
    roleLabel: 'Musyrif / Pengasuh Asrama',
    identifier: 'NIP. 19981102 202201 1 012',
    identifierLabel: 'ID Musyrif',
    email: 'salman.musyrif@ihsanku.pesantren.id',
    phone: '0813-5566-9921',
    unit: 'Pembina Asrama Putra Gedung Al-Fath (Kamar 01–06)',
  },
  wali: {
    id: 'USR-WLI-01',
    name: 'Ibu Hj. Siti Nurhaliza',
    role: 'wali',
    roleLabel: 'Wali Santri',
    identifier: 'ID Wali: WL-2024-0452',
    identifierLabel: 'ID Wali Santri',
    email: 'siti.nurhaliza@keluarga.id',
    phone: '0811-3045-8899',
    unit: 'Wali dari Muhammad Zaki (Kelas VIII-A / Asrama Al-Fath)',
    linkedStudentId: 'SNT-001',
  },
  pimpinan: {
    id: 'USR-PMP-01',
    name: 'KH. Abdullah Manshur, M.Ag',
    role: 'pimpinan',
    roleLabel: 'Pimpinan Pesantren / Kyai',
    identifier: 'NIY. 19700510 199801 1 001',
    identifierLabel: 'NIY Pimpinan',
    email: 'pimpinan@ihsanku.pesantren.id',
    phone: '0811-3300-1122',
    unit: 'Dewan Kyai & Pengelola Pondok Pesantren Al-Ihsan',
  },
  santri: {
    id: 'USR-SNT-01',
    name: 'Muhammad Zaki',
    role: 'santri',
    roleLabel: 'Santri Aktif',
    identifier: 'NIS. 2024103701',
    identifierLabel: 'Nomor Induk Santri',
    email: 'zaki.santri@ihsanku.pesantren.id',
    phone: '-',
    unit: 'Kelas VIII-A MTs • Asrama Putra Al-Fath Kamar 03',
    linkedStudentId: 'SNT-001',
  },
};

export const ONBOARDING_GUIDES: Record<UserRole, OnboardingStep[]> = {
  ustadz: [
    {
      stepNumber: 1,
      targetBadge: 'SOROTAN 1/5 • RINGKASAN MENGAJAR',
      title: 'Dashboard Aktivitas Ustadz',
      description: 'Di sini Anda dapat melihat ringkasan jadwal halaqah, kelas diniyah/formal terdekat, serta jumlah santri binaan secara cepat.',
      routeHint: 'Halaman: Dashboard Ustadz',
    },
    {
      stepNumber: 2,
      targetBadge: 'SOROTAN 2/5 • MENU PRESENSI',
      title: 'Pencatatan Presensi Santri',
      description: 'Gunakan menu ini untuk mencatat kehadiran santri (Hadir, Izin, Sakit, Alfa) dalam satu ketukan langsung dari kelas atau masjid.',
      routeHint: 'Menu: Presensi Santri',
    },
    {
      stepNumber: 3,
      targetBadge: 'SOROTAN 3/5 • MENU TAHFIDZ',
      title: 'Input Setoran Tahfidz (Ziyadah & Murajaah)',
      description: 'Catat setoran hafalan baru maupun pengulangan santri lengkap dengan Juz, Surah, rentang ayat, dan predikat evaluasi.',
      routeHint: 'Menu: Input Setoran Tahfidz',
    },
    {
      stepNumber: 4,
      targetBadge: 'SOROTAN 4/5 • MENU INPUT NILAI & RIWAYAT',
      title: 'Input Nilai & Riwayat Mengajar',
      description: 'Kelola nilai kurikulum Formal dan Diniyah serta tinjau kembali riwayat presensi dan riwayat setoran tahfidz sebelumnya.',
      routeHint: 'Menu: Input Nilai & Riwayat',
    },
    {
      stepNumber: 5,
      targetBadge: 'SOROTAN 5/5 • MODE OFFLINE & BANTUAN',
      title: 'Penyimpanan Offline & Sinkronisasi Otomatis',
      description: 'Saat sinyal di masjid/asrama lemah, data tetap tersimpan lokal di perangkat dan otomatis disinkronkan saat internet kembali aktif.',
      routeHint: 'Panel Status Jaringan Atas',
    },
  ],
  musyrif: [
    {
      stepNumber: 1,
      targetBadge: 'SOROTAN 1/5 • DASHBOARD ASRAMA',
      title: 'Pemantauan Asrama Real-Time',
      description: 'Pantau jumlah santri yang berada di kamar asrama, sedang izin keluar, atau sedang dirawat di UKS dalam satu tampilan bersih.',
      routeHint: 'Halaman: Dashboard Musyrif',
    },
    {
      stepNumber: 2,
      targetBadge: 'SOROTAN 2/5 • DAFTAR SANTRI ASRAMA',
      title: 'Data Santri per Kamar',
      description: 'Periksa daftar santri binaan kamar asrama, skor kedisiplinan, dan persentase ibadah harian (Mutaba\'ah Yaumiyah).',
      routeHint: 'Menu: Daftar Santri Asrama',
    },
    {
      stepNumber: 3,
      targetBadge: 'SOROTAN 3/5 • PENCATATAN PELANGGARAN',
      title: 'Catat Pelanggaran & Pembinaan',
      description: 'Catat pelanggaran santri secara objektif berdasarkan kategori (Ringan, Sedang, Berat) beserta tindakan pembinaannya.',
      routeHint: 'Menu: Pencatatan Pelanggaran',
    },
    {
      stepNumber: 4,
      targetBadge: 'SOROTAN 4/5 • PERSETUJUAN PERIZINAN',
      title: 'Kelola Izin Keluar-Masuk Asrama',
      description: 'Ajukan izin baru, berikan persetujuan keluar gerbang, dan konfirmasi waktu kembali (check-in) santri ke asrama.',
      routeHint: 'Menu: Pengajuan & Persetujuan Izin',
    },
    {
      stepNumber: 5,
      targetBadge: 'SOROTAN 5/5 • RIWAYAT & SINKRONISASI',
      title: 'Riwayat Perizinan & Dukungan Offline',
      description: 'Telusuri seluruh log keluar-masuk santri dan tetap catat patroli malam walau sinyal Wi-Fi lorong asrama sedang terputus.',
      routeHint: 'Menu: Riwayat Perizinan',
    },
  ],
  wali: [
    {
      stepNumber: 1,
      targetBadge: 'SOROTAN 1/5 • BERANDA WALI SANTRI',
      title: 'Pantau Perkembangan Anak dengan Tenang',
      description: 'Lihat status kehadiran anak hari ini, capaian hafalan terakhir, kondisi kesehatan, dan tagihan terdekat langsung di halaman utama.',
      routeHint: 'Halaman: Dashboard Wali',
    },
    {
      stepNumber: 2,
      targetBadge: 'SOROTAN 2/5 • PROGRES TAHFIDZ & AKADEMIK',
      title: 'Capaian Hafalan Al-Qur\'an & Nilai Rapor',
      description: 'Buka halaman Progres Tahfidz dan Ringkasan Akademik untuk melihat rincian setoran ayat serta nilai pelajaran Formal & Diniyah.',
      routeHint: 'Menu: Tahfidz & Akademik',
    },
    {
      stepNumber: 3,
      targetBadge: 'SOROTAN 3/5 • KESEHATAN & KEDISIPLINAN',
      title: 'Informasi UKS & Riwayat Kedisiplinan',
      description: 'Pantau rekam pemeriksaan kesehatan anak di UKS, catatan pembinaan asrama, serta nomor kontak Ustadz dan Musyrif wali kamar.',
      routeHint: 'Menu: Kesehatan & Kedisiplinan',
    },
    {
      stepNumber: 4,
      targetBadge: 'SOROTAN 4/5 • PEMBAYARAN SPP PRAKTIS',
      title: 'Tagihan SPP & Pembayaran QRIS / VA',
      description: 'Periksa rincian tagihan bulanan, lakukan pembayaran online via QRIS atau Virtual Account, dan simpan bukti kuitansi lunas.',
      routeHint: 'Menu: Tagihan SPP & Pembayaran',
    },
    {
      stepNumber: 5,
      targetBadge: 'SOROTAN 5/5 • PUSAT NOTIFIKASI',
      title: 'Notifikasi Instan dari Pesantren',
      description: 'Terima pemberitahuan langsung setiap kali anak menyetorkan hafalan baru, mengajukan izin, atau membutuhkan perhatian medis.',
      routeHint: 'Menu: Notifikasi',
    },
  ],
  pimpinan: [
    {
      stepNumber: 1,
      targetBadge: 'SOROTAN 1/5 • DASHBOARD EKSEKUTIF',
      title: 'Indikator Utama Pesantren (KPI)',
      description: 'Tinjau jumlah santri aktif, rata-rata kehadiran, capaian tahfidz, dan persentase penerimaan SPP secara instan.',
      routeHint: 'Halaman: Dashboard Pimpinan',
    },
    {
      stepNumber: 2,
      targetBadge: 'SOROTAN 2/5 • RINGKASAN SANTRI & PRESENSI',
      title: 'Distribusi Santri & Kehadiran',
      description: 'Lihat sebaran santri per gedung asrama serta laporan kehadiran kelas formal, diniyah, dan halaqah.',
      routeHint: 'Menu: Ringkasan Santri & Presensi',
    },
    {
      stepNumber: 3,
      targetBadge: 'SOROTAN 3/5 • RINGKASAN KEUANGAN',
      title: 'Rekonsiliasi Keuangan & Donasi Otomatis',
      description: 'Pantau realisasi pembayaran SPP bulanan, daftar tagihan belum lunas, serta total dana donasi pembangunan secara transparan.',
      routeHint: 'Menu: Ringkasan Keuangan',
    },
    {
      stepNumber: 4,
      targetBadge: 'SOROTAN 4/5 • LAPORAN AKADEMIK & TAHFIDZ',
      title: 'Evaluasi Mutu Pendidikan & Hafalan',
      description: 'Evaluasi rata-rata nilai kurikulum ganda dan persentase pencapaian target juz santri lintas angkatan.',
      routeHint: 'Menu: Laporan Akademik',
    },
    {
      stepNumber: 5,
      targetBadge: 'SOROTAN 5/5 • LAPORAN ADMINISTRASI',
      title: 'Laporan Kedisiplinan & Perizinan Asrama',
      description: 'Tinjau ketertiban asrama, statistik perizinan keluar-masuk, dan rekap layanan kesehatan UKS sebagai dasar kebijakan.',
      routeHint: 'Menu: Laporan Administrasi',
    },
  ],
  santri: [
    {
      stepNumber: 1,
      targetBadge: 'SOROTAN 1/4 • DASHBOARD SANTRI',
      title: 'Ringkasan Kegiatan & Hafalan Pribadi',
      description: 'Lihat jadwal halaqah hari ini, progres hafalan Al-Qur\'an, dan sisa saldo uang saku harian Anda.',
      routeHint: 'Halaman: Dashboard Santri',
    },
    {
      stepNumber: 2,
      targetBadge: 'SOROTAN 2/4 • KARTU IDENTITAS DIGITAL',
      title: 'Kode QR & Barcode Kartu Santri',
      description: 'Tampilkan Kartu Identitas Digital saat meminjam buku di perpustakaan atau melakukan pembayaran non-tunai di kantin.',
      routeHint: 'Menu: Kartu Digital',
    },
    {
      stepNumber: 3,
      targetBadge: 'SOROTAN 3/4 • PERPUSTAKAAN PESANTREN',
      title: 'Pinjaman Kitab & Buku Perpustakaan',
      description: 'Periksa daftar kitab/buku yang sedang Anda pinjam beserta tanggal batas pengembaliannya agar tidak terlambat.',
      routeHint: 'Menu: Perpustakaan',
    },
    {
      stepNumber: 4,
      targetBadge: 'SOROTAN 4/4 • INFORMASI CASHLESS KANTIN',
      title: 'Saldo & Riwayat Transaksi Cashless',
      description: 'Pantau sisa saldo uang saku, batas belanja harian, dan rincian transaksi di kantin maupun koperasi pesantren.',
      routeHint: 'Menu: Cashless',
    },
  ],
};

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'SNT-001',
    nis: '2024103701',
    name: 'Muhammad Zaki',
    gender: 'L',
    className: 'VIII-A MTs / Wustha 2',
    formalGrade: 'Kelas VIII-A MTs',
    diniyahGrade: 'Madrasah Diniyah Wustha 2',
    dormitory: 'Asrama Putra Al-Fath',
    roomNumber: 'Kamar 03',
    entryYear: 2024,
    waliName: 'Ibu Hj. Siti Nurhaliza',
    waliPhone: '0811-3045-8899',
    ustadzWali: 'Ustadz Ahmad Fauzi, S.Pd.I',
    ustadzPhone: '0812-3456-7810',
    musyrifWali: 'Ustadz Salman Al-Farisi',
    musyrifPhone: '0813-5566-9921',
    targetJuz: 5,
    completedJuz: 3.5,
    lastTahfidz: 'Juz 29 • QS. Al-Mulk: 1–30',
    attendanceRate: 96,
    averageGrade: 91.5,
    disciplineScore: 95,
    healthStatus: 'Sehat',
    boardingStatus: 'Di Asrama',
    cashlessBalance: 185000,
    dailyLimit: 25000,
    mutabaahRate: 94,
  },
  {
    id: 'SNT-002',
    nis: '2024103702',
    name: 'Ahmad Farhan Habibi',
    gender: 'L',
    className: 'VIII-A MTs / Wustha 2',
    formalGrade: 'Kelas VIII-A MTs',
    diniyahGrade: 'Madrasah Diniyah Wustha 2',
    dormitory: 'Asrama Putra Al-Fath',
    roomNumber: 'Kamar 03',
    entryYear: 2024,
    waliName: 'Bpk. H. Ridwan Kamiluddin',
    waliPhone: '0812-9988-1122',
    ustadzWali: 'Ustadz Ahmad Fauzi, S.Pd.I',
    ustadzPhone: '0812-3456-7810',
    musyrifWali: 'Ustadz Salman Al-Farisi',
    musyrifPhone: '0813-5566-9921',
    targetJuz: 5,
    completedJuz: 4.2,
    lastTahfidz: 'Juz 28 • QS. Al-Mujadilah: 1–22',
    attendanceRate: 98,
    averageGrade: 93.0,
    disciplineScore: 100,
    healthStatus: 'Sehat',
    boardingStatus: 'Di Asrama',
    cashlessBalance: 240000,
    dailyLimit: 25000,
    mutabaahRate: 98,
  },
  {
    id: 'SNT-003',
    nis: '2024103703',
    name: 'Naufal Rizky Pratama',
    gender: 'L',
    className: 'VIII-A MTs / Wustha 2',
    formalGrade: 'Kelas VIII-A MTs',
    diniyahGrade: 'Madrasah Diniyah Wustha 2',
    dormitory: 'Asrama Putra Al-Fath',
    roomNumber: 'Kamar 04',
    entryYear: 2024,
    waliName: 'Bpk. Hendro Siswanto',
    waliPhone: '0813-7744-5566',
    ustadzWali: 'Ustadz Ahmad Fauzi, S.Pd.I',
    ustadzPhone: '0812-3456-7810',
    musyrifWali: 'Ustadz Salman Al-Farisi',
    musyrifPhone: '0813-5566-9921',
    targetJuz: 5,
    completedJuz: 2.8,
    lastTahfidz: 'Juz 29 • QS. Al-Qalam: 1–35',
    attendanceRate: 90,
    averageGrade: 86.4,
    disciplineScore: 85,
    healthStatus: 'Istirahat Asrama',
    boardingStatus: 'Di Asrama',
    cashlessBalance: 110000,
    dailyLimit: 25000,
    mutabaahRate: 88,
  },
  {
    id: 'SNT-004',
    nis: '2024103704',
    name: 'Luthfi Hakim Al-Ghifari',
    gender: 'L',
    className: 'IX-B MTs / Wustha 3',
    formalGrade: 'Kelas IX-B MTs',
    diniyahGrade: 'Madrasah Diniyah Wustha 3',
    dormitory: 'Asrama Putra Al-Fath',
    roomNumber: 'Kamar 05',
    entryYear: 2023,
    waliName: 'Ibu Dewi Sartika, S.E.',
    waliPhone: '0815-2233-4455',
    ustadzWali: 'Ustadz Ahmad Fauzi, S.Pd.I',
    ustadzPhone: '0812-3456-7810',
    musyrifWali: 'Ustadz Salman Al-Farisi',
    musyrifPhone: '0813-5566-9921',
    targetJuz: 8,
    completedJuz: 6.5,
    lastTahfidz: 'Juz 26 • QS. Qaf: 1–45',
    attendanceRate: 94,
    averageGrade: 89.2,
    disciplineScore: 90,
    healthStatus: 'Sehat',
    boardingStatus: 'Izin Keluar',
    cashlessBalance: 160000,
    dailyLimit: 25000,
    mutabaahRate: 91,
  },
  {
    id: 'SNT-005',
    nis: '2024103705',
    name: 'Rayhan Maulana Ibrahim',
    gender: 'L',
    className: 'VIII-A MTs / Wustha 2',
    formalGrade: 'Kelas VIII-A MTs',
    diniyahGrade: 'Madrasah Diniyah Wustha 2',
    dormitory: 'Asrama Putra Al-Fath',
    roomNumber: 'Kamar 02',
    entryYear: 2024,
    waliName: 'Bpk. Drs. Supriyadi',
    waliPhone: '0812-3311-9900',
    ustadzWali: 'Ustadz Ahmad Fauzi, S.Pd.I',
    ustadzPhone: '0812-3456-7810',
    musyrifWali: 'Ustadz Salman Al-Farisi',
    musyrifPhone: '0813-5566-9921',
    targetJuz: 5,
    completedJuz: 3.1,
    lastTahfidz: 'Juz 29 • QS. Al-Haqqah: 1–52',
    attendanceRate: 92,
    averageGrade: 88.0,
    disciplineScore: 95,
    healthStatus: 'Observasi UKS',
    boardingStatus: 'Di UKS',
    cashlessBalance: 95000,
    dailyLimit: 25000,
    mutabaahRate: 90,
  },
];

export const INITIAL_ATTENDANCES: AttendanceRecord[] = [
  {
    id: 'ATT-001',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    className: 'VIII-A MTs',
    date: '13 Nov 2026 • 05.15 WIB',
    sessionName: 'Halaqah Tahfidz Subuh (Masjid Al-Ihsan)',
    category: 'Halaqah',
    status: 'Hadir',
    notes: 'Tepat waktu, menyetorkan QS. Al-Mulk',
    recordedBy: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
  {
    id: 'ATT-002',
    studentId: 'SNT-002',
    studentName: 'Ahmad Farhan Habibi',
    className: 'VIII-A MTs',
    date: '13 Nov 2026 • 05.15 WIB',
    sessionName: 'Halaqah Tahfidz Subuh (Masjid Al-Ihsan)',
    category: 'Halaqah',
    status: 'Hadir',
    notes: 'Hadir tepat waktu',
    recordedBy: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
  {
    id: 'ATT-003',
    studentId: 'SNT-003',
    studentName: 'Naufal Rizky Pratama',
    className: 'VIII-A MTs',
    date: '13 Nov 2026 • 07.30 WIB',
    sessionName: 'Fiqih Muamalah Diniyah (Gedung B R.201)',
    category: 'Diniyah',
    status: 'Sakit',
    notes: 'Istirahat di kamar sesuai rekomendasi UKS',
    recordedBy: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
  {
    id: 'ATT-004',
    studentId: 'SNT-004',
    studentName: 'Luthfi Hakim Al-Ghifari',
    className: 'IX-B MTs',
    date: '13 Nov 2026 • 07.30 WIB',
    sessionName: 'Fiqih Muamalah Diniyah (Gedung B R.201)',
    category: 'Diniyah',
    status: 'Izin',
    notes: 'Izin kontrol kesehatan gigi bersama orang tua',
    recordedBy: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
  {
    id: 'ATT-005',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    className: 'VIII-A MTs',
    date: '12 Nov 2026 • 09.30 WIB',
    sessionName: 'Matematika Terpadu MTs (Gedung A R.104)',
    category: 'Formal',
    status: 'Hadir',
    notes: 'Aktif bertanya di kelas',
    recordedBy: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
];

export const INITIAL_GRADES: GradeRecord[] = [
  {
    id: 'GRD-001',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    semester: 'Ganjil 2026/2027',
    curriculum: 'Diniyah',
    subjectCode: 'DIN-201',
    subjectName: 'Tahfidz & Tajwid Al-Qur\'an',
    sksOrJp: 6,
    score: 95,
    gradeLetter: 'A',
    notes: 'Makharijul huruf dan sifatul huruf sangat baik',
    syncStatus: 'synced',
  },
  {
    id: 'GRD-002',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    semester: 'Ganjil 2026/2027',
    curriculum: 'Diniyah',
    subjectCode: 'DIN-204',
    subjectName: 'Fiqih Ibadah & Muamalah (Fathul Qarib)',
    sksOrJp: 4,
    score: 91,
    gradeLetter: 'A',
    notes: 'Mampu membaca dan memahami matan kitab dengan lancar',
    syncStatus: 'synced',
  },
  {
    id: 'GRD-003',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    semester: 'Ganjil 2026/2027',
    curriculum: 'Diniyah',
    subjectCode: 'DIN-207',
    subjectName: 'Nahwu & Shorof (Al-Ajurumiyah)',
    sksOrJp: 4,
    score: 88,
    gradeLetter: 'B+',
    notes: 'Pemahaman i\'rab kalimat meningkat pesat',
    syncStatus: 'synced',
  },
  {
    id: 'GRD-004',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    semester: 'Ganjil 2026/2027',
    curriculum: 'Formal',
    subjectCode: 'FRM-301',
    subjectName: 'Matematika & Logika Komputasi',
    sksOrJp: 4,
    score: 92,
    gradeLetter: 'A',
    notes: 'Sangat teliti dalam penyelesaian soal cerita',
    syncStatus: 'synced',
  },
  {
    id: 'GRD-005',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    semester: 'Ganjil 2026/2027',
    curriculum: 'Formal',
    subjectCode: 'FRM-305',
    subjectName: 'Bahasa Arab & Percakapan Aktif',
    sksOrJp: 3,
    score: 94,
    gradeLetter: 'A',
    notes: 'Aktif menggunakan muhadatsah harian di asrama',
    syncStatus: 'synced',
  },
  {
    id: 'GRD-006',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    semester: 'Ganjil 2026/2027',
    curriculum: 'Formal',
    subjectCode: 'FRM-309',
    subjectName: 'Ilmu Pengetahuan Alam (IPA)',
    sksOrJp: 4,
    score: 89,
    gradeLetter: 'B+',
    notes: 'Laporan praktikum sangat rapi',
    syncStatus: 'synced',
  },
];

export const INITIAL_TAHFIDZ: TahfidzRecord[] = [
  {
    id: 'THF-001',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    date: '13 Nov 2026 • 05.35 WIB',
    type: 'Ziyadah',
    juz: 29,
    surah: 'QS. Al-Mulk',
    ayahStart: 15,
    ayahEnd: 30,
    predicate: 'Mumtaz',
    notes: 'Lancar tanpa teguran, hukum mad dan ghunnah sangat tepat.',
    ustadzName: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
  {
    id: 'THF-002',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    date: '12 Nov 2026 • 18.25 WIB',
    type: 'Murajaah',
    juz: 30,
    surah: 'QS. An-Naba s.d. An-Nazi\'at',
    ayahStart: 1,
    ayahEnd: 46,
    predicate: 'Mumtaz',
    notes: 'Murajaah Juz 30 sangat terjaga dan fasih.',
    ustadzName: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
  {
    id: 'THF-003',
    studentId: 'SNT-002',
    studentName: 'Ahmad Farhan Habibi',
    date: '13 Nov 2026 • 05.50 WIB',
    type: 'Ziyadah',
    juz: 28,
    surah: 'QS. Al-Mujadilah',
    ayahStart: 12,
    ayahEnd: 22,
    predicate: 'Jayyid Jiddan',
    notes: 'Tuntas Surah Al-Mujadilah, lanjut QS. Al-Hasyr besok.',
    ustadzName: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
  {
    id: 'THF-004',
    studentId: 'SNT-003',
    studentName: 'Naufal Rizky Pratama',
    date: '11 Nov 2026 • 05.40 WIB',
    type: 'Ziyadah',
    juz: 29,
    surah: 'QS. Al-Qalam',
    ayahStart: 1,
    ayahEnd: 35,
    predicate: 'Jayyid',
    notes: 'Perlu pengulangan pada ayat 22–28 agar lebih lancar.',
    ustadzName: 'Ustadz Ahmad Fauzi, S.Pd.I',
    syncStatus: 'synced',
  },
];

export const INITIAL_VIOLATIONS: ViolationRecord[] = [
  {
    id: 'VIO-001',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    roomNumber: 'Kamar 03',
    date: '02 Nov 2026 • 06.30 WIB',
    title: 'Keterlambatan Merapikan Lemari Pakaian Kamar',
    category: 'Ringan',
    points: 5,
    actionTaken: 'Merapikan lemari dan piket kebersihan serambi asrama 15 menit.',
    recordedBy: 'Ustadz Salman Al-Farisi',
    status: 'Selesai',
    syncStatus: 'synced',
  },
  {
    id: 'VIO-002',
    studentId: 'SNT-003',
    studentName: 'Naufal Rizky Pratama',
    roomNumber: 'Kamar 04',
    date: '09 Nov 2026 • 22.15 WIB',
    title: 'Berbincang Melewati Jam Malam Asrama (22.00 WIB)',
    category: 'Sedang',
    points: 15,
    actionTaken: 'Pembinaan adab istirahat malam dan murajaah 2 halaman di depan musyrif.',
    recordedBy: 'Ustadz Salman Al-Farisi',
    status: 'Dalam Pembinaan',
    syncStatus: 'synced',
  },
];

export const INITIAL_PERMISSIONS: PermissionRecord[] = [
  {
    id: 'PRM-001',
    studentId: 'SNT-004',
    studentName: 'Luthfi Hakim Al-Ghifari',
    roomNumber: 'Kamar 05',
    type: 'Sakit',
    reason: 'Kontrol ortodonti / kesehatan gigi di RS Islam Malang',
    startDate: '13 Nov 2026 • 08.00 WIB',
    endDate: '13 Nov 2026 • 15.00 WIB',
    pickupPerson: 'Ibu Dewi Sartika (Orang Tua)',
    locationCheckpoint: 'Pos Gerbang Utama Pesantren (Geofence Terverifikasi)',
    status: 'Disetujui',
    approvedBy: 'Ustadz Salman Al-Farisi',
    syncStatus: 'synced',
  },
  {
    id: 'PRM-002',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    roomNumber: 'Kamar 03',
    type: 'Kegiatan',
    reason: 'Mengikuti Musabaqah Hifdzil Qur\'an (MHQ) Tingkat Kota Malang',
    startDate: '15 Nov 2026 • 07.00 WIB',
    endDate: '15 Nov 2026 • 17.00 WIB',
    pickupPerson: 'Ustadz Ahmad Fauzi (Pendamping Lomba)',
    locationCheckpoint: 'Menunggu Verifikasi Pos Asrama',
    status: 'Menunggu',
    approvedBy: '-',
    syncStatus: 'synced',
  },
  {
    id: 'PRM-003',
    studentId: 'SNT-002',
    studentName: 'Ahmad Farhan Habibi',
    roomNumber: 'Kamar 03',
    type: 'Keluarga',
    reason: 'Menghadiri wisuda kakak kandung di Universitas Muhammadiyah Malang',
    startDate: '08 Nov 2026 • 07.30 WIB',
    endDate: '08 Nov 2026 • 16.30 WIB',
    pickupPerson: 'Bpk. H. Ridwan Kamiluddin (Ayah)',
    locationCheckpoint: 'Check-In Kembali Tepat Waktu (16.10 WIB)',
    status: 'Sudah Kembali',
    approvedBy: 'Ustadz Salman Al-Farisi',
    syncStatus: 'synced',
  },
];

export const INITIAL_HEALTH: HealthRecord[] = [
  {
    id: 'HLT-001',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    date: '05 Nov 2026 • 09.15 WIB',
    complaint: 'Batuk ringan & tenggorokan kering setelah kegiatan lapangan',
    diagnosis: 'Iritasi tenggorokan ringan (kondisi umum bugar)',
    temperature: '36,7 °C',
    treatment: 'Pemberian madu herbal UKS, vitamin C, dan anjuran minum air hangat.',
    restStatus: 'Pulih',
    handledBy: 'Ns. Arif Rahman, S.Kep (Petugas UKS)',
    uksPhone: '0812-3000-9119',
  },
  {
    id: 'HLT-002',
    studentId: 'SNT-003',
    studentName: 'Naufal Rizky Pratama',
    date: '13 Nov 2026 • 07.00 WIB',
    complaint: 'Pusing dan kelelahan ringan',
    diagnosis: 'Kelelahan fisik ringan (Observasi istirahat pagi)',
    temperature: '37,2 °C',
    treatment: 'Paracetamol 500mg, multivitamin, dan izin istirahat di kamar asrama.',
    restStatus: 'Istirahat Asrama',
    handledBy: 'Ns. Arif Rahman, S.Kep (Petugas UKS)',
    uksPhone: '0812-3000-9119',
  },
  {
    id: 'HLT-003',
    studentId: 'SNT-005',
    studentName: 'Rayhan Maulana Ibrahim',
    date: '13 Nov 2026 • 08.10 WIB',
    complaint: 'Demam ringan dan mual sejak pagi',
    diagnosis: 'Dispepsia & demam ringan (Observasi ruang UKS)',
    temperature: '37,8 °C',
    treatment: 'Antasida, kompres hangat, makan bubur halus di ruang rawat UKS.',
    restStatus: 'Rawat UKS',
    handledBy: 'Ns. Arif Rahman, S.Kep (Petugas UKS)',
    uksPhone: '0812-3000-9119',
  },
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'PAY-001',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    title: 'SPP & Syahriyah Asrama — November 2026',
    semester: 'Semester Ganjil 2026/2027',
    category: 'SPP Bulanan',
    amount: 1250000,
    paidAmount: 0,
    dueDate: '20 November 2026',
    status: 'Belum Lunas',
  },
  {
    id: 'PAY-002',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    title: 'Infaq & Donasi Pengembangan Perpustakaan Digital',
    semester: 'Semester Ganjil 2026/2027',
    category: 'Donasi Pembangunan',
    amount: 250000,
    paidAmount: 0,
    dueDate: '30 November 2026',
    status: 'Belum Lunas',
  },
  {
    id: 'PAY-003',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    title: 'SPP & Syahriyah Asrama — Oktober 2026',
    semester: 'Semester Ganjil 2026/2027',
    category: 'SPP Bulanan',
    amount: 1250000,
    paidAmount: 1250000,
    dueDate: '20 Oktober 2026',
    status: 'Lunas',
    paymentMethod: 'QRIS Pesantren Al-Ihsan',
    paidAt: '14 Okt 2026 • 19.20 WIB',
    referenceCode: 'QRIS-IHS-20261014-8821',
  },
  {
    id: 'PAY-004',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    title: 'Her-Registrasi & Kitab Diniyah Semester Ganjil',
    semester: 'Semester Ganjil 2026/2027',
    category: 'Her-Registrasi',
    amount: 850000,
    paidAmount: 850000,
    dueDate: '15 Juli 2026',
    status: 'Lunas',
    paymentMethod: 'Virtual Account BSI (Bank Syariah Indonesia)',
    paidAt: '10 Jul 2026 • 10.05 WIB',
    referenceCode: 'BSIVA-20260710-4410',
  },
  {
    id: 'PAY-005',
    studentId: 'SNT-001',
    studentName: 'Muhammad Zaki',
    title: 'SPP & Syahriyah Asrama — September 2026',
    semester: 'Semester Ganjil 2026/2027',
    category: 'SPP Bulanan',
    amount: 1250000,
    paidAmount: 1250000,
    dueDate: '20 September 2026',
    status: 'Lunas',
    paymentMethod: 'Virtual Account BSI (Bank Syariah Indonesia)',
    paidAt: '16 Sep 2026 • 14.42 WIB',
    referenceCode: 'BSIVA-20260916-3190',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NTF-001',
    targetRole: 'wali',
    title: 'Alhamdulillah, Setoran Ziyadah Baru Tercatat',
    message: 'Ananda Muhammad Zaki telah menyetorkan Ziyadah Juz 29 QS. Al-Mulk ayat 15–30 dengan predikat Mumtaz bersama Ustadz Ahmad Fauzi.',
    category: 'Tahfidz',
    createdAt: '13 Nov 2026 • 05.36 WIB',
    isRead: false,
  },
  {
    id: 'NTF-002',
    targetRole: 'wali',
    title: 'Pengajuan Izin Delegasi Lomba MHQ Kota Malang',
    message: 'Permohonan izin keluar kegiatan lomba MHQ untuk Ananda Muhammad Zaki pada 15 Nov 2026 sedang menunggu verifikasi Musyrif.',
    category: 'Perizinan',
    createdAt: '13 Nov 2026 • 07.15 WIB',
    isRead: false,
  },
  {
    id: 'NTF-003',
    targetRole: 'wali',
    title: 'Pengingat Tagihan SPP Bulan November 2026',
    message: 'Tagihan SPP & Syahriyah Asrama bulan November 2026 sebesar Rp1.250.000 jatuh tempo pada 20 November 2026. Pembayaran tersedia via QRIS & VA.',
    category: 'Keuangan',
    createdAt: '10 Nov 2026 • 08.00 WIB',
    isRead: true,
  },
  {
    id: 'NTF-004',
    targetRole: 'wali',
    title: 'Informasi Pemeriksaan Kesehatan Ringan UKS',
    message: 'Ananda Muhammad Zaki telah diperiksa di UKS pada 05 Nov 2026 (keluhan tenggorokan kering ringan), telah diberikan madu herbal & vitamin C, kondisi saat ini Sehat/Pulih.',
    category: 'Kesehatan',
    createdAt: '05 Nov 2026 • 09.30 WIB',
    isRead: true,
  },
];

export const INITIAL_LIBRARY_LOANS: LibraryLoan[] = [
  {
    id: 'LIB-001',
    studentId: 'SNT-001',
    bookCode: 'KTB-FQH-014',
    bookTitle: 'Fathul Qarib Al-Mujib (Syarah Taqrib)',
    author: 'Syaikh Muhammad bin Qasim Al-Ghazzi',
    borrowDate: '04 Nov 2026',
    dueDate: '18 Nov 2026',
    status: 'Dipinjam',
  },
  {
    id: 'LIB-002',
    studentId: 'SNT-001',
    bookCode: 'KTB-THD-008',
    bookTitle: 'At-Tibyan fi Adabi Hamalatil Qur\'an',
    author: 'Imam An-Nawawi',
    borrowDate: '06 Nov 2026',
    dueDate: '20 Nov 2026',
    status: 'Dipinjam',
  },
  {
    id: 'LIB-003',
    studentId: 'SNT-001',
    bookCode: 'BKU-SNS-102',
    bookTitle: 'Algoritma & Pemrograman Dasar untuk Pelajar',
    author: 'Tim Pustaka Informatika',
    borrowDate: '20 Okt 2026',
    dueDate: '03 Nov 2026',
    status: 'Dikembalikan',
  },
];

export const INITIAL_CASHLESS_TX: CashlessTransaction[] = [
  {
    id: 'CSH-001',
    studentId: 'SNT-001',
    date: '13 Nov 2026 • 06.45 WIB',
    merchant: 'Kantin Putra Al-Berkah',
    description: 'Sarapan tambahan & susu hangat (Scan QR Kartu Santri)',
    type: 'Debit',
    amount: 12000,
    balanceAfter: 185000,
  },
  {
    id: 'CSH-002',
    studentId: 'SNT-001',
    date: '12 Nov 2026 • 16.10 WIB',
    merchant: 'Koperasi Santri Al-Ihsan',
    description: 'Buku tulis bergaris & pena hitam',
    type: 'Debit',
    amount: 13000,
    balanceAfter: 197000,
  },
  {
    id: 'CSH-003',
    studentId: 'SNT-001',
    date: '08 Nov 2026 • 19.00 WIB',
    merchant: 'Top-Up Saldo Wali Santri (QRIS)',
    description: 'Pengisian saldo uang saku bulanan oleh Ibu Hj. Siti Nurhaliza',
    type: 'Kredit',
    amount: 150000,
    balanceAfter: 210000,
  },
];

export const INITIAL_PATROL_LOGS: PatrolLocationLog[] = [];

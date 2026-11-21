import { UserRole } from '../../data/mockData';

/**
 * Data Transfer Objects (DTO) — Kontrak Payload JSON REST API IHSANKU
 */

export interface UserDTO {
  id: string;
  name: string;
  role: UserRole;
  role_label: string;
  identifier: string;
  identifier_label: string;
  email: string;
  phone: string;
  unit: string;
  linked_student_id?: string;
}

export interface AuthTokenDTO {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
  issued_at: string;
  auth_provider: 'jwt_credentials' | 'oauth2_pkce';
  is_mock_token?: boolean;
}

export interface LoginRequestDTO {
  identifier: string;
  password: string;
  role_hint?: UserRole;
}

export interface LoginResponseDTO {
  user: UserDTO;
  tokens: AuthTokenDTO;
}

export interface RefreshTokenRequestDTO {
  refresh_token: string;
}

export interface RefreshTokenResponseDTO {
  tokens: AuthTokenDTO;
}

export interface StudentDTO {
  id: string;
  nis: string;
  name: string;
  gender: 'L' | 'P';
  class_name: string;
  formal_grade: string;
  diniyah_grade: string;
  dormitory: string;
  room_number: string;
  entry_year: number;
  wali_name: string;
  wali_phone: string;
  ustadz_wali: string;
  ustadz_phone: string;
  musyrif_wali: string;
  musyrif_phone: string;
  target_juz: number;
  completed_juz: number;
  last_tahfidz: string;
  attendance_rate: number;
  average_grade: number;
  discipline_score: number;
  health_status: 'Sehat' | 'Observasi UKS' | 'Istirahat Asrama';
  boarding_status: 'Di Asrama' | 'Izin Keluar' | 'Di UKS';
  cashless_balance: number;
  daily_limit: number;
  mutabaah_rate: number;
}

export interface AttendanceDTO {
  id: string;
  student_id: string;
  student_name: string;
  class_name: string;
  date: string;
  session_name: string;
  category: 'Halaqah' | 'Diniyah' | 'Formal';
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Alfa';
  notes: string;
  recorded_by: string;
  sync_status: 'synced' | 'pending_local';
}

export interface CreateBatchAttendanceRequestDTO {
  session_name: string;
  category: 'Halaqah' | 'Diniyah' | 'Formal';
  recorded_by: string;
  notes: string;
  entries: {
    student_id: string;
    status: 'Hadir' | 'Izin' | 'Sakit' | 'Alfa';
  }[];
}

export interface GradeDTO {
  id: string;
  student_id: string;
  student_name: string;
  semester: string;
  curriculum: 'Diniyah' | 'Formal';
  subject_code: string;
  subject_name: string;
  sks_or_jp: number;
  score: number;
  grade_letter: 'A' | 'B+' | 'B' | 'C';
  notes: string;
  sync_status: 'synced' | 'pending_local';
}

export interface CreateGradeRequestDTO {
  student_id: string;
  curriculum: 'Diniyah' | 'Formal';
  subject_code: string;
  subject_name: string;
  sks_or_jp: number;
  score: number;
  notes: string;
}

export interface TahfidzDTO {
  id: string;
  student_id: string;
  student_name: string;
  date: string;
  type: 'Ziyadah' | 'Murajaah';
  juz: number;
  surah: string;
  ayah_start: number;
  ayah_end: number;
  predicate: 'Mumtaz' | 'Jayyid Jiddan' | 'Jayyid' | 'Maqbul';
  notes: string;
  ustadz_name: string;
  sync_status: 'synced' | 'pending_local';
}

export interface CreateTahfidzRequestDTO {
  student_id: string;
  type: 'Ziyadah' | 'Murajaah';
  juz: number;
  surah: string;
  ayah_start: number;
  ayah_end: number;
  predicate: 'Mumtaz' | 'Jayyid Jiddan' | 'Jayyid' | 'Maqbul';
  notes: string;
  ustadz_name: string;
}

export interface ViolationDTO {
  id: string;
  student_id: string;
  student_name: string;
  room_number: string;
  date: string;
  title: string;
  category: 'Ringan' | 'Sedang' | 'Berat';
  points: number;
  action_taken: string;
  recorded_by: string;
  status: 'Tercatat' | 'Dalam Pembinaan' | 'Selesai';
  sync_status: 'synced' | 'pending_local';
}

export interface CreateViolationRequestDTO {
  student_id: string;
  title: string;
  category: 'Ringan' | 'Sedang' | 'Berat';
  action_taken: string;
  recorded_by: string;
}

export interface PermissionDTO {
  id: string;
  student_id: string;
  student_name: string;
  room_number: string;
  type: 'Pulang' | 'Sakit' | 'Keluarga' | 'Kegiatan';
  reason: string;
  start_date: string;
  end_date: string;
  pickup_person: string;
  location_checkpoint: string;
  supporting_latitude?: number;
  supporting_longitude?: number;
  supporting_accuracy_m?: number;
  status: 'Menunggu' | 'Disetujui' | 'Ditolak' | 'Sudah Kembali';
  approved_by: string;
  sync_status: 'synced' | 'pending_local';
}

export interface CreatePermissionRequestDTO {
  student_id: string;
  type: 'Pulang' | 'Sakit' | 'Keluarga' | 'Kegiatan';
  reason: string;
  start_date: string;
  end_date: string;
  pickup_person: string;
  supporting_latitude?: number;
  supporting_longitude?: number;
  supporting_accuracy_m?: number;
}

export interface UpdatePermissionStatusRequestDTO {
  new_status: 'Disetujui' | 'Ditolak' | 'Sudah Kembali';
  approved_by: string;
  supporting_latitude?: number;
  supporting_longitude?: number;
}

export interface HealthRecordDTO {
  id: string;
  student_id: string;
  student_name: string;
  date: string;
  complaint: string;
  diagnosis: string;
  temperature: string;
  treatment: string;
  rest_status: 'Rawat UKS' | 'Istirahat Asrama' | 'Pulih';
  handled_by: string;
  uks_phone: string;
}

export interface PaymentDTO {
  id: string;
  student_id: string;
  student_name: string;
  title: string;
  semester: string;
  category: 'SPP Bulanan' | 'Makan & Asrama' | 'Her-Registrasi' | 'Donasi Pembangunan';
  amount: number;
  paid_amount: number;
  due_date: string;
  status: 'Lunas' | 'Belum Lunas';
  payment_method?: string;
  paid_at?: string;
  reference_code?: string;
}

export interface PayInvoiceRequestDTO {
  payment_method: string;
}

export interface NotificationDTO {
  id: string;
  target_role: UserRole | 'all';
  title: string;
  message: string;
  category: 'Tahfidz' | 'Kesehatan' | 'Kedisiplinan' | 'Keuangan' | 'Perizinan' | 'Pengumuman';
  created_at: string;
  is_read: boolean;
}

export interface LibraryLoanDTO {
  id: string;
  student_id: string;
  book_code: string;
  book_title: string;
  author: string;
  borrow_date: string;
  due_date: string;
  status: 'Dipinjam' | 'Dikembalikan';
}

export interface CashlessTransactionDTO {
  id: string;
  student_id: string;
  date: string;
  merchant: string;
  description: string;
  type: 'Debit' | 'Kredit';
  amount: number;
  balance_after: number;
}

export interface PatrolLocationLogDTO {
  id: string;
  musyrif_id: string;
  musyrif_name: string;
  dormitory_area: string;
  notes: string;
  latitude: number;
  longitude: number;
  accuracy_meters: number | null;
  distance_from_pesantren_m: number;
  motion_level?: string;
  recorded_at: string;
  sync_status: 'synced' | 'pending_local';
}

export interface CreatePatrolLocationLogRequestDTO {
  musyrif_id: string;
  musyrif_name: string;
  dormitory_area: string;
  notes: string;
  latitude: number;
  longitude: number;
  accuracy_meters: number | null;
  distance_from_pesantren_m: number;
  motion_level?: string;
}

export interface ExecutiveReportDTO {
  generated_at: string;
  total_students: number;
  average_attendance_rate: number;
  average_grade: number;
  total_spp_collected: number;
  total_spp_outstanding: number;
  active_permissions: number;
  violations_count: number;
}

export interface BootstrapResponseDTO {
  students: StudentDTO[];
  attendances: AttendanceDTO[];
  grades: GradeDTO[];
  tahfidz_records: TahfidzDTO[];
  violations: ViolationDTO[];
  permissions: PermissionDTO[];
  health_records: HealthRecordDTO[];
  payments: PaymentDTO[];
  notifications: NotificationDTO[];
  library_loans: LibraryLoanDTO[];
  cashless_transactions: CashlessTransactionDTO[];
  patrol_logs: PatrolLocationLogDTO[];
}

import {
  AttendanceRecord,
  CashlessTransaction,
  GradeRecord,
  HealthRecord,
  LibraryLoan,
  NotificationItem,
  PatrolLocationLog,
  PaymentRecord,
  PermissionRecord,
  Student,
  TahfidzRecord,
  UserAccount,
  UserRole,
  ViolationRecord,
} from '../../data/mockData';
import { ApiError } from './common';
import {
  AttendanceDTO,
  AuthTokenDTO,
  CashlessTransactionDTO,
  GradeDTO,
  HealthRecordDTO,
  LibraryLoanDTO,
  NotificationDTO,
  PatrolLocationLogDTO,
  PaymentDTO,
  PermissionDTO,
  StudentDTO,
  TahfidzDTO,
  UserDTO,
  ViolationDTO,
} from './dto';

/**
 * Runtime JSON Validators & DTO <-> Domain Model Parsers — IHSANKU Tahap 3
 */

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const requireString = (obj: Record<string, unknown>, field: string): string => {
  const val = obj[field];
  if (typeof val !== 'string') {
    throw new ApiError({
      message: `Validasi JSON gagal: field "${field}" harus bertipe string.`,
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      retryable: false,
    });
  }
  return val;
};

const requireNumber = (obj: Record<string, unknown>, field: string): number => {
  const val = obj[field];
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    throw new ApiError({
      message: `Validasi JSON gagal: field "${field}" harus bertipe number.`,
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      retryable: false,
    });
  }
  return val;
};

const VALID_ROLES: readonly UserRole[] = ['ustadz', 'musyrif', 'wali', 'pimpinan', 'santri'];

export const parseUserDTO = (raw: unknown): UserAccount => {
  if (!isRecord(raw)) {
    throw new ApiError({
      message: 'Validasi JSON gagal: payload User tidak valid.',
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      retryable: false,
    });
  }
  const roleStr = requireString(raw, 'role') as UserRole;
  if (!VALID_ROLES.includes(roleStr)) {
    throw new ApiError({
      message: `Role pengguna tidak dikenali: ${roleStr}`,
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      retryable: false,
    });
  }
  return {
    id: requireString(raw, 'id'),
    name: requireString(raw, 'name'),
    role: roleStr,
    roleLabel: requireString(raw, 'role_label'),
    identifier: requireString(raw, 'identifier'),
    identifierLabel: requireString(raw, 'identifier_label'),
    email: requireString(raw, 'email'),
    phone: requireString(raw, 'phone'),
    unit: requireString(raw, 'unit'),
    linkedStudentId:
      typeof raw.linked_student_id === 'string' ? raw.linked_student_id : undefined,
  };
};

export const parseAuthTokenDTO = (raw: unknown): AuthTokenDTO => {
  if (!isRecord(raw)) {
    throw new ApiError({
      message: 'Validasi JSON gagal: payload token autentikasi tidak valid.',
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      retryable: false,
    });
  }
  return {
    access_token: requireString(raw, 'access_token'),
    refresh_token: requireString(raw, 'refresh_token'),
    token_type: 'Bearer',
    expires_in: requireNumber(raw, 'expires_in'),
    issued_at: requireString(raw, 'issued_at'),
    auth_provider:
      raw.auth_provider === 'oauth2_pkce' ? 'oauth2_pkce' : 'jwt_credentials',
    is_mock_token: Boolean(raw.is_mock_token),
  };
};

export const mapUserToDTO = (u: UserAccount): UserDTO => ({
  id: u.id,
  name: u.name,
  role: u.role,
  role_label: u.roleLabel,
  identifier: u.identifier,
  identifier_label: u.identifierLabel,
  email: u.email,
  phone: u.phone,
  unit: u.unit,
  linked_student_id: u.linkedStudentId,
});

export const mapStudentFromDTO = (dto: StudentDTO): Student => ({
  id: dto.id,
  nis: dto.nis,
  name: dto.name,
  gender: dto.gender,
  className: dto.class_name,
  formalGrade: dto.formal_grade,
  diniyahGrade: dto.diniyah_grade,
  dormitory: dto.dormitory,
  roomNumber: dto.room_number,
  entryYear: dto.entry_year,
  waliName: dto.wali_name,
  waliPhone: dto.wali_phone,
  ustadzWali: dto.ustadz_wali,
  ustadzPhone: dto.ustadz_phone,
  musyrifWali: dto.musyrif_wali,
  musyrifPhone: dto.musyrif_phone,
  targetJuz: dto.target_juz,
  completedJuz: dto.completed_juz,
  lastTahfidz: dto.last_tahfidz,
  attendanceRate: dto.attendance_rate,
  averageGrade: dto.average_grade,
  disciplineScore: dto.discipline_score,
  healthStatus: dto.health_status,
  boardingStatus: dto.boarding_status,
  cashlessBalance: dto.cashless_balance,
  dailyLimit: dto.daily_limit,
  mutabaahRate: dto.mutabaah_rate,
});

export const mapStudentToDTO = (s: Student): StudentDTO => ({
  id: s.id,
  nis: s.nis,
  name: s.name,
  gender: s.gender,
  class_name: s.className,
  formal_grade: s.formalGrade,
  diniyah_grade: s.diniyahGrade,
  dormitory: s.dormitory,
  room_number: s.roomNumber,
  entry_year: s.entryYear,
  wali_name: s.waliName,
  wali_phone: s.waliPhone,
  ustadz_wali: s.ustadzWali,
  ustadz_phone: s.ustadzPhone,
  musyrif_wali: s.musyrifWali,
  musyrif_phone: s.musyrifPhone,
  target_juz: s.targetJuz,
  completed_juz: s.completedJuz,
  last_tahfidz: s.lastTahfidz,
  attendance_rate: s.attendanceRate,
  average_grade: s.averageGrade,
  discipline_score: s.disciplineScore,
  health_status: s.healthStatus,
  boarding_status: s.boardingStatus,
  cashless_balance: s.cashlessBalance,
  daily_limit: s.dailyLimit,
  mutabaah_rate: s.mutabaahRate,
});

export const mapAttendanceFromDTO = (dto: AttendanceDTO): AttendanceRecord => ({
  id: dto.id,
  studentId: dto.student_id,
  studentName: dto.student_name,
  className: dto.class_name,
  date: dto.date,
  sessionName: dto.session_name,
  category: dto.category,
  status: dto.status,
  notes: dto.notes,
  recordedBy: dto.recorded_by,
  syncStatus: dto.sync_status,
});

export const mapAttendanceToDTO = (a: AttendanceRecord): AttendanceDTO => ({
  id: a.id,
  student_id: a.studentId,
  student_name: a.studentName,
  class_name: a.className,
  date: a.date,
  session_name: a.sessionName,
  category: a.category,
  status: a.status,
  notes: a.notes,
  recorded_by: a.recordedBy,
  sync_status: a.syncStatus,
});

export const mapGradeFromDTO = (dto: GradeDTO): GradeRecord => ({
  id: dto.id,
  studentId: dto.student_id,
  studentName: dto.student_name,
  semester: dto.semester,
  curriculum: dto.curriculum,
  subjectCode: dto.subject_code,
  subjectName: dto.subject_name,
  sksOrJp: dto.sks_or_jp,
  score: dto.score,
  gradeLetter: dto.grade_letter,
  notes: dto.notes,
  syncStatus: dto.sync_status,
});

export const mapGradeToDTO = (g: GradeRecord): GradeDTO => ({
  id: g.id,
  student_id: g.studentId,
  student_name: g.studentName,
  semester: g.semester,
  curriculum: g.curriculum,
  subject_code: g.subjectCode,
  subject_name: g.subjectName,
  sks_or_jp: g.sksOrJp,
  score: g.score,
  grade_letter: g.gradeLetter,
  notes: g.notes,
  sync_status: g.syncStatus,
});

export const mapTahfidzFromDTO = (dto: TahfidzDTO): TahfidzRecord => ({
  id: dto.id,
  studentId: dto.student_id,
  studentName: dto.student_name,
  date: dto.date,
  type: dto.type,
  juz: dto.juz,
  surah: dto.surah,
  ayahStart: dto.ayah_start,
  ayahEnd: dto.ayah_end,
  predicate: dto.predicate,
  notes: dto.notes,
  ustadzName: dto.ustadz_name,
  syncStatus: dto.sync_status,
});

export const mapTahfidzToDTO = (t: TahfidzRecord): TahfidzDTO => ({
  id: t.id,
  student_id: t.studentId,
  student_name: t.studentName,
  date: t.date,
  type: t.type,
  juz: t.juz,
  surah: t.surah,
  ayah_start: t.ayahStart,
  ayah_end: t.ayahEnd,
  predicate: t.predicate,
  notes: t.notes,
  ustadz_name: t.ustadzName,
  sync_status: t.syncStatus,
});

export const mapViolationFromDTO = (dto: ViolationDTO): ViolationRecord => ({
  id: dto.id,
  studentId: dto.student_id,
  studentName: dto.student_name,
  roomNumber: dto.room_number,
  date: dto.date,
  title: dto.title,
  category: dto.category,
  points: dto.points,
  actionTaken: dto.action_taken,
  recordedBy: dto.recorded_by,
  status: dto.status,
  syncStatus: dto.sync_status,
});

export const mapViolationToDTO = (v: ViolationRecord): ViolationDTO => ({
  id: v.id,
  student_id: v.studentId,
  student_name: v.studentName,
  room_number: v.roomNumber,
  date: v.date,
  title: v.title,
  category: v.category,
  points: v.points,
  action_taken: v.actionTaken,
  recorded_by: v.recordedBy,
  status: v.status,
  sync_status: v.syncStatus,
});

export const mapPermissionFromDTO = (dto: PermissionDTO): PermissionRecord => ({
  id: dto.id,
  studentId: dto.student_id,
  studentName: dto.student_name,
  roomNumber: dto.room_number,
  type: dto.type,
  reason: dto.reason,
  startDate: dto.start_date,
  endDate: dto.end_date,
  pickupPerson: dto.pickup_person,
  locationCheckpoint: dto.location_checkpoint,
  supportingLatitude: dto.supporting_latitude,
  supportingLongitude: dto.supporting_longitude,
  supportingAccuracyMeters: dto.supporting_accuracy_m,
  status: dto.status,
  approvedBy: dto.approved_by,
  syncStatus: dto.sync_status,
});

export const mapPermissionToDTO = (p: PermissionRecord): PermissionDTO => ({
  id: p.id,
  student_id: p.studentId,
  student_name: p.studentName,
  room_number: p.roomNumber,
  type: p.type,
  reason: p.reason,
  start_date: p.startDate,
  end_date: p.endDate,
  pickup_person: p.pickupPerson,
  location_checkpoint: p.locationCheckpoint,
  supporting_latitude: p.supportingLatitude,
  supporting_longitude: p.supportingLongitude,
  supporting_accuracy_m: p.supportingAccuracyMeters,
  status: p.status,
  approved_by: p.approvedBy,
  sync_status: p.syncStatus,
});

export const mapHealthFromDTO = (dto: HealthRecordDTO): HealthRecord => ({
  id: dto.id,
  studentId: dto.student_id,
  studentName: dto.student_name,
  date: dto.date,
  complaint: dto.complaint,
  diagnosis: dto.diagnosis,
  temperature: dto.temperature,
  treatment: dto.treatment,
  restStatus: dto.rest_status,
  handledBy: dto.handled_by,
  uksPhone: dto.uks_phone,
});

export const mapHealthToDTO = (h: HealthRecord): HealthRecordDTO => ({
  id: h.id,
  student_id: h.studentId,
  student_name: h.studentName,
  date: h.date,
  complaint: h.complaint,
  diagnosis: h.diagnosis,
  temperature: h.temperature,
  treatment: h.treatment,
  rest_status: h.restStatus,
  handled_by: h.handledBy,
  uks_phone: h.uksPhone,
});

export const mapPaymentFromDTO = (dto: PaymentDTO): PaymentRecord => ({
  id: dto.id,
  studentId: dto.student_id,
  studentName: dto.student_name,
  title: dto.title,
  semester: dto.semester,
  category: dto.category,
  amount: dto.amount,
  paidAmount: dto.paid_amount,
  dueDate: dto.due_date,
  status: dto.status,
  paymentMethod: dto.payment_method,
  paidAt: dto.paid_at,
  referenceCode: dto.reference_code,
});

export const mapPaymentToDTO = (p: PaymentRecord): PaymentDTO => ({
  id: p.id,
  student_id: p.studentId,
  student_name: p.studentName,
  title: p.title,
  semester: p.semester,
  category: p.category,
  amount: p.amount,
  paid_amount: p.paidAmount,
  due_date: p.dueDate,
  status: p.status,
  payment_method: p.paymentMethod,
  paid_at: p.paidAt,
  reference_code: p.referenceCode,
});

export const mapNotificationFromDTO = (dto: NotificationDTO): NotificationItem => ({
  id: dto.id,
  targetRole: dto.target_role,
  title: dto.title,
  message: dto.message,
  category: dto.category,
  createdAt: dto.created_at,
  isRead: dto.is_read,
});

export const mapNotificationToDTO = (n: NotificationItem): NotificationDTO => ({
  id: n.id,
  target_role: n.targetRole,
  title: n.title,
  message: n.message,
  category: n.category,
  created_at: n.createdAt,
  is_read: n.isRead,
});

export const mapLibraryLoanFromDTO = (dto: LibraryLoanDTO): LibraryLoan => ({
  id: dto.id,
  studentId: dto.student_id,
  bookCode: dto.book_code,
  bookTitle: dto.book_title,
  author: dto.author,
  borrowDate: dto.borrow_date,
  dueDate: dto.due_date,
  status: dto.status,
});

export const mapLibraryLoanToDTO = (l: LibraryLoan): LibraryLoanDTO => ({
  id: l.id,
  student_id: l.studentId,
  book_code: l.bookCode,
  book_title: l.bookTitle,
  author: l.author,
  borrow_date: l.borrowDate,
  due_date: l.dueDate,
  status: l.status,
});

export const mapCashlessFromDTO = (dto: CashlessTransactionDTO): CashlessTransaction => ({
  id: dto.id,
  studentId: dto.student_id,
  date: dto.date,
  merchant: dto.merchant,
  description: dto.description,
  type: dto.type,
  amount: dto.amount,
  balanceAfter: dto.balance_after,
});

export const mapCashlessToDTO = (c: CashlessTransaction): CashlessTransactionDTO => ({
  id: c.id,
  student_id: c.studentId,
  date: c.date,
  merchant: c.merchant,
  description: c.description,
  type: c.type,
  amount: c.amount,
  balance_after: c.balanceAfter,
});

export const mapPatrolLogFromDTO = (dto: PatrolLocationLogDTO): PatrolLocationLog => ({
  id: dto.id,
  musyrifId: dto.musyrif_id,
  musyrifName: dto.musyrif_name,
  dormitoryArea: dto.dormitory_area,
  notes: dto.notes,
  latitude: dto.latitude,
  longitude: dto.longitude,
  accuracyMeters: dto.accuracy_meters,
  distanceFromPesantrenMeters: dto.distance_from_pesantren_m,
  motionLevel: dto.motion_level,
  recordedAt: dto.recorded_at,
  syncStatus: dto.sync_status,
});

export const mapPatrolLogToDTO = (p: PatrolLocationLog): PatrolLocationLogDTO => ({
  id: p.id,
  musyrif_id: p.musyrifId,
  musyrif_name: p.musyrifName,
  dormitory_area: p.dormitoryArea,
  notes: p.notes,
  latitude: p.latitude,
  longitude: p.longitude,
  accuracy_meters: p.accuracyMeters,
  distance_from_pesantren_m: p.distanceFromPesantrenMeters,
  motion_level: p.motionLevel,
  recorded_at: p.recordedAt,
  sync_status: p.syncStatus,
});

export const safeJsonParse = <T>(rawText: string): T => {
  try {
    return JSON.parse(rawText) as T;
  } catch {
    throw new ApiError({
      message: 'Response dari server bukan format JSON yang valid.',
      statusCode: 500,
      code: 'VALIDATION_ERROR',
      retryable: false,
    });
  }
};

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
  ViolationRecord,
} from '../../data/mockData';
import {
  AttendanceDTO,
  BootstrapResponseDTO,
  CashlessTransactionDTO,
  CreateBatchAttendanceRequestDTO,
  CreateGradeRequestDTO,
  CreatePatrolLocationLogRequestDTO,
  CreatePermissionRequestDTO,
  CreateTahfidzRequestDTO,
  CreateViolationRequestDTO,
  ExecutiveReportDTO,
  GradeDTO,
  HealthRecordDTO,
  LibraryLoanDTO,
  PatrolLocationLogDTO,
  PayInvoiceRequestDTO,
  PaymentDTO,
  PermissionDTO,
  StudentDTO,
  TahfidzDTO,
  UpdatePermissionStatusRequestDTO,
  ViolationDTO,
} from '../../types/api/dto';
import {
  mapAttendanceFromDTO,
  mapCashlessFromDTO,
  mapGradeFromDTO,
  mapHealthFromDTO,
  mapLibraryLoanFromDTO,
  mapNotificationFromDTO,
  mapPatrolLogFromDTO,
  mapPaymentFromDTO,
  mapPermissionFromDTO,
  mapStudentFromDTO,
  mapTahfidzFromDTO,
  mapViolationFromDTO,
} from '../../types/api/parsers';
import { API_ENDPOINTS } from '../api/endpoints';
import { httpClient } from '../api/httpClient';

/**
 * Repository Data Terpusat Lintas 5 Role — IHSANKU Tahap 3
 * Menyediakan abstraksi yang identik baik menggunakan Mock API Adapter maupun Remote REST API.
 */
export interface BootstrapDataModel {
  students: Student[];
  attendances: AttendanceRecord[];
  grades: GradeRecord[];
  tahfidzRecords: TahfidzRecord[];
  violations: ViolationRecord[];
  permissions: PermissionRecord[];
  healthRecords: HealthRecord[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  libraryLoans: LibraryLoan[];
  cashlessTransactions: CashlessTransaction[];
  patrolLogs: PatrolLocationLog[];
}

export const IhsankuRepository = {
  async fetchBootstrap(): Promise<BootstrapDataModel> {
    const res = await httpClient.get<BootstrapResponseDTO>(API_ENDPOINTS.BOOTSTRAP);
    const d = res.data;
    return {
      students: d.students.map(mapStudentFromDTO),
      attendances: d.attendances.map(mapAttendanceFromDTO),
      grades: d.grades.map(mapGradeFromDTO),
      tahfidzRecords: d.tahfidz_records.map(mapTahfidzFromDTO),
      violations: d.violations.map(mapViolationFromDTO),
      permissions: d.permissions.map(mapPermissionFromDTO),
      healthRecords: d.health_records.map(mapHealthFromDTO),
      payments: d.payments.map(mapPaymentFromDTO),
      notifications: d.notifications.map(mapNotificationFromDTO),
      libraryLoans: d.library_loans.map(mapLibraryLoanFromDTO),
      cashlessTransactions: d.cashless_transactions.map(mapCashlessFromDTO),
      patrolLogs: d.patrol_logs.map(mapPatrolLogFromDTO),
    };
  },

  async fetchStudents(): Promise<Student[]> {
    const res = await httpClient.get<StudentDTO[]>(API_ENDPOINTS.STUDENTS.LIST);
    return res.data.map(mapStudentFromDTO);
  },

  async submitBatchAttendance(
    payload: CreateBatchAttendanceRequestDTO,
    idempotencyKey: string
  ): Promise<AttendanceRecord[]> {
    const res = await httpClient.post<AttendanceDTO[]>(
      API_ENDPOINTS.ATTENDANCES.BATCH_CREATE,
      payload,
      { idempotencyKey }
    );
    return res.data.map(mapAttendanceFromDTO);
  },

  async submitGrade(payload: CreateGradeRequestDTO, idempotencyKey: string): Promise<GradeRecord> {
    const res = await httpClient.post<GradeDTO>(API_ENDPOINTS.GRADES.CREATE, payload, {
      idempotencyKey,
    });
    return mapGradeFromDTO(res.data);
  },

  async submitTahfidz(
    payload: CreateTahfidzRequestDTO,
    idempotencyKey: string
  ): Promise<TahfidzRecord> {
    const res = await httpClient.post<TahfidzDTO>(API_ENDPOINTS.TAHFIDZ.CREATE, payload, {
      idempotencyKey,
    });
    return mapTahfidzFromDTO(res.data);
  },

  async submitViolation(
    payload: CreateViolationRequestDTO,
    idempotencyKey: string
  ): Promise<ViolationRecord> {
    const res = await httpClient.post<ViolationDTO>(API_ENDPOINTS.VIOLATIONS.CREATE, payload, {
      idempotencyKey,
    });
    return mapViolationFromDTO(res.data);
  },

  async submitPermission(
    payload: CreatePermissionRequestDTO,
    idempotencyKey: string
  ): Promise<PermissionRecord> {
    const res = await httpClient.post<PermissionDTO>(API_ENDPOINTS.PERMISSIONS.CREATE, payload, {
      idempotencyKey,
    });
    return mapPermissionFromDTO(res.data);
  },

  async updatePermissionStatus(
    permissionId: string,
    payload: UpdatePermissionStatusRequestDTO,
    idempotencyKey: string
  ): Promise<PermissionRecord> {
    const res = await httpClient.patch<PermissionDTO>(
      API_ENDPOINTS.PERMISSIONS.UPDATE_STATUS(permissionId),
      payload,
      { idempotencyKey }
    );
    return mapPermissionFromDTO(res.data);
  },

  async submitPatrolLog(
    payload: CreatePatrolLocationLogRequestDTO,
    idempotencyKey: string
  ): Promise<PatrolLocationLog> {
    const res = await httpClient.post<PatrolLocationLogDTO>(API_ENDPOINTS.PATROL.CREATE, payload, {
      idempotencyKey,
    });
    return mapPatrolLogFromDTO(res.data);
  },

  async payInvoice(
    paymentId: string,
    payload: PayInvoiceRequestDTO,
    idempotencyKey: string
  ): Promise<PaymentRecord> {
    const res = await httpClient.post<PaymentDTO>(
      API_ENDPOINTS.PAYMENTS.PAY(paymentId),
      payload,
      { idempotencyKey }
    );
    return mapPaymentFromDTO(res.data);
  },

  async fetchHealthRecords(): Promise<HealthRecord[]> {
    const res = await httpClient.get<HealthRecordDTO[]>(API_ENDPOINTS.HEALTH.LIST);
    return res.data.map(mapHealthFromDTO);
  },

  async fetchPayments(): Promise<PaymentRecord[]> {
    const res = await httpClient.get<PaymentDTO[]>(API_ENDPOINTS.PAYMENTS.LIST);
    return res.data.map(mapPaymentFromDTO);
  },

  async fetchExecutiveReport(): Promise<ExecutiveReportDTO> {
    const res = await httpClient.get<ExecutiveReportDTO>(API_ENDPOINTS.REPORTS.EXECUTIVE);
    return res.data;
  },

  async fetchSantriLibrary(studentId: string): Promise<LibraryLoan[]> {
    const res = await httpClient.get<LibraryLoanDTO[]>(API_ENDPOINTS.SANTRI.LIBRARY(studentId));
    return res.data.map(mapLibraryLoanFromDTO);
  },

  async fetchSantriCashless(studentId: string): Promise<CashlessTransaction[]> {
    const res = await httpClient.get<CashlessTransactionDTO[]>(
      API_ENDPOINTS.SANTRI.CASHLESS(studentId)
    );
    return res.data.map(mapCashlessFromDTO);
  },

  async registerPushToken(token: string, platform: string): Promise<void> {
    await httpClient.post(
      API_ENDPOINTS.NOTIFICATIONS.REGISTER_PUSH_TOKEN,
      { expo_push_token: token, platform },
      { retryable: true }
    );
  },
};

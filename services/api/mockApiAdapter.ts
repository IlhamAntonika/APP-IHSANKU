import {
  DEMO_USERS,
  INITIAL_ATTENDANCES,
  INITIAL_CASHLESS_TX,
  INITIAL_GRADES,
  INITIAL_HEALTH,
  INITIAL_LIBRARY_LOANS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PATROL_LOGS,
  INITIAL_PAYMENTS,
  INITIAL_PERMISSIONS,
  INITIAL_STUDENTS,
  INITIAL_TAHFIDZ,
  INITIAL_VIOLATIONS,
  UserRole,
} from '../../data/mockData';
import {
  ApiError,
  ApiResponse,
  HttpMethod,
  MockFailureMode,
  isRetryableHttpStatus,
  mapHttpStatusToErrorCode,
} from '../../types/api/common';
import {
  AttendanceDTO,
  AuthTokenDTO,
  BootstrapResponseDTO,
  CreateBatchAttendanceRequestDTO,
  CreateGradeRequestDTO,
  CreatePatrolLocationLogRequestDTO,
  CreatePermissionRequestDTO,
  CreateTahfidzRequestDTO,
  CreateViolationRequestDTO,
  ExecutiveReportDTO,
  GradeDTO,
  LoginRequestDTO,
  LoginResponseDTO,
  PatrolLocationLogDTO,
  PayInvoiceRequestDTO,
  PaymentDTO,
  PermissionDTO,
  RefreshTokenRequestDTO,
  RefreshTokenResponseDTO,
  StudentDTO,
  TahfidzDTO,
  UpdatePermissionStatusRequestDTO,
  ViolationDTO,
} from '../../types/api/dto';
import {
  mapAttendanceToDTO,
  mapCashlessToDTO,
  mapGradeToDTO,
  mapHealthToDTO,
  mapLibraryLoanToDTO,
  mapNotificationToDTO,
  mapPatrolLogToDTO,
  mapPaymentToDTO,
  mapPermissionToDTO,
  mapStudentToDTO,
  mapTahfidzToDTO,
  mapUserToDTO,
  mapViolationToDTO,
} from '../../types/api/parsers';
import { base64UrlEncode } from '../auth/tokenStorage';

/**
 * Mock API Adapter Terstruktur — IHSANKU Tahap 3
 * CATATAN PENTING: Ini adalah Mock API Adapter lokal untuk pengembangan dan pengujian ketika server backend produksi belum tersedia.
 * Menggunakan kontrak JSON dan interface yang identik dengan Remote REST API.
 */

interface MockDbState {
  students: StudentDTO[];
  attendances: AttendanceDTO[];
  grades: GradeDTO[];
  tahfidz: TahfidzDTO[];
  violations: ViolationDTO[];
  permissions: PermissionDTO[];
  payments: PaymentDTO[];
  patrolLogs: PatrolLocationLogDTO[];
  processedIdempotencyKeys: Set<string>;
}

const createInitialMockDb = (): MockDbState => ({
  students: INITIAL_STUDENTS.map(mapStudentToDTO),
  attendances: INITIAL_ATTENDANCES.map(mapAttendanceToDTO),
  grades: INITIAL_GRADES.map(mapGradeToDTO),
  tahfidz: INITIAL_TAHFIDZ.map(mapTahfidzToDTO),
  violations: INITIAL_VIOLATIONS.map(mapViolationToDTO),
  permissions: INITIAL_PERMISSIONS.map(mapPermissionToDTO),
  payments: INITIAL_PAYMENTS.map(mapPaymentToDTO),
  patrolLogs: INITIAL_PATROL_LOGS.map(mapPatrolLogToDTO),
  processedIdempotencyKeys: new Set<string>(),
});

let mockDb: MockDbState = createInitialMockDb();
let activeFailureMode: MockFailureMode = 'none';
let oneShotFailureConsumed = false;
let simulatedLatencyMs = 260;

export const setMockFailureMode = (mode: MockFailureMode): void => {
  activeFailureMode = mode;
  oneShotFailureConsumed = false;
};

export const getMockFailureMode = (): MockFailureMode => activeFailureMode;

export const resetMockDatabase = (): void => {
  mockDb = createInitialMockDb();
};

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const buildMockJwt = (userId: string, role: UserRole, email: string, expiresInSec: number): string => {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT', env: 'mock-adapter' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: userId,
      role,
      email,
      iss: 'ihsanku-mock-api-adapter',
      iat: nowSec,
      exp: nowSec + expiresInSec,
      mock: true,
    })
  );
  const sig = base64UrlEncode(`mock-signature-${userId}-${nowSec}`);
  return `${header}.${payload}.${sig}`;
};

const buildMockTokenPair = (userId: string, role: UserRole, email: string): AuthTokenDTO => {
  const expiresIn = 3600; // 1 jam
  return {
    access_token: buildMockJwt(userId, role, email, expiresIn),
    refresh_token: buildMockJwt(userId, role, email, 86400 * 7),
    token_type: 'Bearer',
    expires_in: expiresIn,
    issued_at: new Date().toISOString(),
    auth_provider: 'jwt_credentials',
    is_mock_token: true,
  };
};

const wrapResponse = <T>(
  data: T,
  message: string,
  statusCode: number,
  startedAt: number,
  total?: number
): ApiResponse<T> => ({
  success: statusCode >= 200 && statusCode < 300,
  statusCode,
  message,
  data,
  meta: {
    requestId: `MOCK-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    timestamp: new Date().toISOString(),
    source: 'mock',
    latencyMs: Math.max(1, Date.now() - startedAt),
    total,
  },
});

const maybeThrowSimulatedFailure = async (endpoint: string): Promise<void> => {
  if (activeFailureMode === 'none') return;
  // Jangan blokir endpoint refresh saat mensimulasikan 401 agar alur auto-refresh 401 dapat diuji secara nyata!
  if (activeFailureMode === 'http_401' && endpoint.includes('/auth/refresh')) {
    return;
  }
  if (activeFailureMode === 'http_401' && oneShotFailureConsumed) {
    return;
  }

  switch (activeFailureMode) {
    case 'network_offline':
      throw new ApiError({
        message: 'Tidak dapat terhubung ke server IHSANKU (simulasi jaringan offline).',
        statusCode: 0,
        code: 'NETWORK_ERROR',
        retryable: true,
      });
    case 'timeout':
      await delay(200);
      throw new ApiError({
        message: 'Permintaan melebihi batas waktu tunggu (Request Timeout).',
        statusCode: 408,
        code: 'TIMEOUT',
        retryable: true,
      });
    case 'http_400':
      throw new ApiError({
        message: 'HTTP 400 Bad Request: Format payload JSON tidak sesuai spesifikasi API.',
        statusCode: 400,
        code: mapHttpStatusToErrorCode(400),
        retryable: isRetryableHttpStatus(400),
      });
    case 'http_401':
      oneShotFailureConsumed = true;
      throw new ApiError({
        message: 'HTTP 401 Unauthorized: Access token kedaluwarsa, memicu token refresh.',
        statusCode: 401,
        code: mapHttpStatusToErrorCode(401),
        retryable: false,
      });
    case 'http_403':
      throw new ApiError({
        message: 'HTTP 403 Forbidden: Role Anda tidak memiliki otorisasi untuk resource ini.',
        statusCode: 403,
        code: mapHttpStatusToErrorCode(403),
        retryable: false,
      });
    case 'http_404':
      throw new ApiError({
        message: 'HTTP 404 Not Found: Resource atau data santri tidak ditemukan.',
        statusCode: 404,
        code: mapHttpStatusToErrorCode(404),
        retryable: false,
      });
    case 'http_408':
      throw new ApiError({
        message: 'HTTP 408 Request Timeout: Server memutus koneksi karena melebihi batas waktu.',
        statusCode: 408,
        code: mapHttpStatusToErrorCode(408),
        retryable: true,
      });
    case 'http_409':
      throw new ApiError({
        message: 'HTTP 409 Conflict: Terdeteksi perbedaan versi data antara perangkat lokal dan server.',
        statusCode: 409,
        code: mapHttpStatusToErrorCode(409),
        retryable: false,
        details: {
          conflictLocalValue: 'Versi Perangkat Lokal: QS. Al-Mulk Ayat 1–30 (Mumtaz)',
          conflictServerValue: 'Versi Server: QS. Al-Mulk Ayat 1–25 (Jayyid Jiddan)',
        },
      });
    case 'http_429':
      throw new ApiError({
        message: 'HTTP 429 Too Many Requests: Batas rate-limit API terlampaui, mencoba ulang dengan backoff.',
        statusCode: 429,
        code: mapHttpStatusToErrorCode(429),
        retryable: true,
      });
    case 'http_500':
      throw new ApiError({
        message: 'HTTP 500 Internal Server Error: Gangguan sementara pada server pesantren.',
        statusCode: 500,
        code: mapHttpStatusToErrorCode(500),
        retryable: true,
      });
  }
};

export const executeMockApiRequest = async <T>(params: {
  method: HttpMethod;
  endpoint: string;
  body?: unknown;
  headers: Record<string, string>;
  requiresAuth: boolean;
}): Promise<ApiResponse<T>> => {
  const startedAt = Date.now();
  await delay(simulatedLatencyMs);

  // Cek simulasi error
  await maybeThrowSimulatedFailure(params.endpoint);

  // Validasi Authorization Header untuk endpoint terproteksi
  if (params.requiresAuth) {
    const authHeader = params.headers.Authorization || params.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError({
        message: 'HTTP 401 Unauthorized: Header Authorization Bearer Token tidak ditemukan.',
        statusCode: 401,
        code: 'UNAUTHORIZED',
        retryable: false,
      });
    }
  }

  // Idempotency guard untuk mencegah duplikasi mutasi POST
  const idempKey = params.headers['X-Idempotency-Key'];
  const isDuplicateMutation = Boolean(
    idempKey && params.method === 'POST' && mockDb.processedIdempotencyKeys.has(idempKey)
  );
  if (idempKey && params.method === 'POST') {
    mockDb.processedIdempotencyKeys.add(idempKey);
  }

  const { method, endpoint, body } = params;

  // 1. AUTH ENDPOINTS
  if (method === 'POST' && endpoint === '/api/v1/auth/login') {
    const payload = (body || {}) as LoginRequestDTO;
    if (!payload.identifier || !payload.password || payload.password.length < 6) {
      throw new ApiError({
        message: 'Kredensial tidak valid. Email/ID dan kata sandi minimal 6 karakter wajib diisi.',
        statusCode: 400,
        code: 'BAD_REQUEST',
        retryable: false,
      });
    }

    const matchedUser =
      (payload.role_hint && DEMO_USERS[payload.role_hint]) ||
      Object.values(DEMO_USERS).find(
        (u) =>
          u.email.toLowerCase() === payload.identifier.toLowerCase() ||
          u.identifier.toLowerCase() === payload.identifier.toLowerCase()
      ) ||
      DEMO_USERS.ustadz;

    const response: LoginResponseDTO = {
      user: mapUserToDTO(matchedUser),
      tokens: buildMockTokenPair(matchedUser.id, matchedUser.role, matchedUser.email),
    };
    return wrapResponse(response as unknown as T, 'Login berhasil (Mock API Adapter).', 200, startedAt);
  }

  if (method === 'POST' && endpoint === '/api/v1/auth/refresh') {
    const payload = (body || {}) as RefreshTokenRequestDTO;
    if (!payload.refresh_token) {
      throw new ApiError({
        message: 'Refresh token tidak valid atau kosong.',
        statusCode: 401,
        code: 'UNAUTHORIZED',
        retryable: false,
      });
    }
    const refreshed: RefreshTokenResponseDTO = {
      tokens: buildMockTokenPair('USR-REFRESHED', 'ustadz', 'session@ihsanku.pesantren.id'),
    };
    return wrapResponse(refreshed as unknown as T, 'Access token berhasil diperbarui.', 200, startedAt);
  }

  if (method === 'POST' && endpoint === '/api/v1/auth/logout') {
    return wrapResponse({ revoked: true } as unknown as T, 'Sesi berhasil diakhiri.', 200, startedAt);
  }

  // 2. BOOTSTRAP DATA
  if (method === 'GET' && endpoint === '/api/v1/bootstrap') {
    const boot: BootstrapResponseDTO = {
      students: mockDb.students,
      attendances: mockDb.attendances,
      grades: mockDb.grades,
      tahfidz_records: mockDb.tahfidz,
      violations: mockDb.violations,
      permissions: mockDb.permissions,
      health_records: INITIAL_HEALTH.map(mapHealthToDTO),
      payments: mockDb.payments,
      notifications: INITIAL_NOTIFICATIONS.map(mapNotificationToDTO),
      library_loans: INITIAL_LIBRARY_LOANS.map(mapLibraryLoanToDTO),
      cashless_transactions: INITIAL_CASHLESS_TX.map(mapCashlessToDTO),
      patrol_logs: mockDb.patrolLogs,
    };
    return wrapResponse(boot as unknown as T, 'Sinkronisasi data awal berhasil.', 200, startedAt);
  }

  // 3. STUDENTS
  if (method === 'GET' && endpoint === '/api/v1/students') {
    return wrapResponse(
      mockDb.students as unknown as T,
      'Daftar santri berhasil diambil.',
      200,
      startedAt,
      mockDb.students.length
    );
  }

  // 4. ATTENDANCES
  if (method === 'GET' && endpoint === '/api/v1/attendances') {
    return wrapResponse(mockDb.attendances as unknown as T, 'Data presensi berhasil diambil.', 200, startedAt, mockDb.attendances.length);
  }

  if (method === 'POST' && endpoint === '/api/v1/attendances/batch') {
    const payload = body as CreateBatchAttendanceRequestDTO;
    const created: AttendanceDTO[] = payload.entries.map((entry, idx) => {
      const st = mockDb.students.find((s) => s.id === entry.student_id);
      return {
        id: `ATT-API-${Date.now()}-${idx}`,
        student_id: entry.student_id,
        student_name: st?.name || 'Santri',
        class_name: st?.class_name || 'VIII-A MTs',
        date: new Date().toLocaleString('id-ID'),
        session_name: payload.session_name,
        category: payload.category,
        status: entry.status,
        notes: payload.notes || `Dicatat via API (${entry.status})`,
        recorded_by: payload.recorded_by,
        sync_status: 'synced',
      };
    });
    if (!isDuplicateMutation) {
      mockDb.attendances = [...created, ...mockDb.attendances];
    }
    return wrapResponse(created as unknown as T, 'Batch presensi berhasil disimpan.', 201, startedAt, created.length);
  }

  // 5. GRADES
  if (method === 'GET' && endpoint === '/api/v1/grades') {
    return wrapResponse(mockDb.grades as unknown as T, 'Data nilai berhasil diambil.', 200, startedAt, mockDb.grades.length);
  }

  if (method === 'POST' && endpoint === '/api/v1/grades') {
    const payload = body as CreateGradeRequestDTO;
    const st = mockDb.students.find((s) => s.id === payload.student_id);
    const letter: 'A' | 'B+' | 'B' | 'C' =
      payload.score >= 90 ? 'A' : payload.score >= 85 ? 'B+' : payload.score >= 75 ? 'B' : 'C';
    const created: GradeDTO = {
      id: `GRD-API-${Date.now()}`,
      student_id: payload.student_id,
      student_name: st?.name || 'Muhammad Zaki',
      semester: 'Ganjil 2026/2027',
      curriculum: payload.curriculum,
      subject_code: payload.subject_code,
      subject_name: payload.subject_name,
      sks_or_jp: payload.sks_or_jp,
      score: payload.score,
      grade_letter: letter,
      notes: payload.notes,
      sync_status: 'synced',
    };
    if (!isDuplicateMutation) {
      mockDb.grades = [created, ...mockDb.grades];
    }
    return wrapResponse(created as unknown as T, 'Nilai akademik berhasil disimpan.', 201, startedAt);
  }

  // 6. TAHFIDZ
  if (method === 'GET' && endpoint === '/api/v1/tahfidz') {
    return wrapResponse(mockDb.tahfidz as unknown as T, 'Data tahfidz berhasil diambil.', 200, startedAt, mockDb.tahfidz.length);
  }

  if (method === 'POST' && endpoint === '/api/v1/tahfidz') {
    const payload = body as CreateTahfidzRequestDTO;
    const st = mockDb.students.find((s) => s.id === payload.student_id);
    const created: TahfidzDTO = {
      id: `THF-API-${Date.now()}`,
      student_id: payload.student_id,
      student_name: st?.name || 'Muhammad Zaki',
      date: new Date().toLocaleString('id-ID'),
      type: payload.type,
      juz: payload.juz,
      surah: payload.surah,
      ayah_start: payload.ayah_start,
      ayah_end: payload.ayah_end,
      predicate: payload.predicate,
      notes: payload.notes,
      ustadz_name: payload.ustadz_name,
      sync_status: 'synced',
    };
    if (!isDuplicateMutation) {
      mockDb.tahfidz = [created, ...mockDb.tahfidz];
    }
    return wrapResponse(created as unknown as T, 'Setoran tahfidz berhasil dikirim.', 201, startedAt);
  }

  // 7. VIOLATIONS
  if (method === 'POST' && endpoint === '/api/v1/violations') {
    const payload = body as CreateViolationRequestDTO;
    const st = mockDb.students.find((s) => s.id === payload.student_id);
    const pointsMap = { Ringan: 5, Sedang: 15, Berat: 35 };
    const created: ViolationDTO = {
      id: `VIO-API-${Date.now()}`,
      student_id: payload.student_id,
      student_name: st?.name || 'Muhammad Zaki',
      room_number: st?.room_number || 'Kamar 03',
      date: new Date().toLocaleString('id-ID'),
      title: payload.title,
      category: payload.category,
      points: pointsMap[payload.category],
      action_taken: payload.action_taken,
      recorded_by: payload.recorded_by,
      status: 'Dalam Pembinaan',
      sync_status: 'synced',
    };
    if (!isDuplicateMutation) {
      mockDb.violations = [created, ...mockDb.violations];
    }
    return wrapResponse(created as unknown as T, 'Pelanggaran berhasil dicatat.', 201, startedAt);
  }

  // 8. PERMISSIONS
  if (method === 'POST' && endpoint === '/api/v1/permissions') {
    const payload = body as CreatePermissionRequestDTO;
    const st = mockDb.students.find((s) => s.id === payload.student_id);
    const locLabel =
      typeof payload.supporting_latitude === 'number' && typeof payload.supporting_longitude === 'number'
        ? `Info Lokasi Pendukung: ${payload.supporting_latitude.toFixed(5)}, ${payload.supporting_longitude.toFixed(5)} (Bukan bukti otomatis keluar/kembali)`
        : 'Menunggu Verifikasi Pos Asrama';
    const created: PermissionDTO = {
      id: `PRM-API-${Date.now()}`,
      student_id: payload.student_id,
      student_name: st?.name || 'Muhammad Zaki',
      room_number: st?.room_number || 'Kamar 03',
      type: payload.type,
      reason: payload.reason,
      start_date: payload.start_date,
      end_date: payload.end_date,
      pickup_person: payload.pickup_person,
      location_checkpoint: locLabel,
      supporting_latitude: payload.supporting_latitude,
      supporting_longitude: payload.supporting_longitude,
      supporting_accuracy_m: payload.supporting_accuracy_m,
      status: 'Menunggu',
      approved_by: '-',
      sync_status: 'synced',
    };
    if (!isDuplicateMutation) {
      mockDb.permissions = [created, ...mockDb.permissions];
    }
    return wrapResponse(created as unknown as T, 'Pengajuan izin berhasil dikirim.', 201, startedAt);
  }

  if (method === 'PATCH' && endpoint.startsWith('/api/v1/permissions/') && endpoint.endsWith('/status')) {
    const parts = endpoint.split('/');
    const permId = parts[4];
    const payload = body as UpdatePermissionStatusRequestDTO;
    const existing = mockDb.permissions.find((p) => p.id === permId);
    const updated: PermissionDTO = existing
      ? {
          ...existing,
          status: payload.new_status,
          approved_by: payload.approved_by,
          sync_status: 'synced',
        }
      : {
          id: permId,
          student_id: 'SNT-001',
          student_name: 'Muhammad Zaki',
          room_number: 'Kamar 03',
          type: 'Pulang',
          reason: 'Pembaruan status izin',
          start_date: '-',
          end_date: '-',
          pickup_person: '-',
          location_checkpoint: 'Diverifikasi Musyrif',
          status: payload.new_status,
          approved_by: payload.approved_by,
          sync_status: 'synced',
        };
    mockDb.permissions = mockDb.permissions.map((p) => (p.id === permId ? updated : p));
    return wrapResponse(updated as unknown as T, 'Status izin berhasil diperbarui.', 200, startedAt);
  }

  // 9. PATROL LOCATION LOGS (LBS + SENSOR)
  if (method === 'GET' && endpoint === '/api/v1/musyrif/patrol-logs') {
    return wrapResponse(mockDb.patrolLogs as unknown as T, 'Riwayat patroli asrama berhasil diambil.', 200, startedAt, mockDb.patrolLogs.length);
  }

  if (method === 'POST' && endpoint === '/api/v1/musyrif/patrol-logs') {
    const payload = body as CreatePatrolLocationLogRequestDTO;
    const created: PatrolLocationLogDTO = {
      id: `PTL-API-${Date.now()}`,
      musyrif_id: payload.musyrif_id,
      musyrif_name: payload.musyrif_name,
      dormitory_area: payload.dormitory_area,
      notes: payload.notes,
      latitude: payload.latitude,
      longitude: payload.longitude,
      accuracy_meters: payload.accuracy_meters,
      distance_from_pesantren_m: payload.distance_from_pesantren_m,
      motion_level: payload.motion_level,
      recorded_at: new Date().toLocaleString('id-ID'),
      sync_status: 'synced',
    };
    if (!isDuplicateMutation) {
      mockDb.patrolLogs = [created, ...mockDb.patrolLogs];
    }
    return wrapResponse(created as unknown as T, 'Log lokasi patroli asrama tersimpan.', 201, startedAt);
  }

  // 10. PAYMENTS
  if (method === 'POST' && endpoint.startsWith('/api/v1/payments/') && endpoint.endsWith('/pay')) {
    const parts = endpoint.split('/');
    const payId = parts[4];
    const payload = body as PayInvoiceRequestDTO;
    const target = mockDb.payments.find((p) => p.id === payId);
    if (!target) {
      throw new ApiError({
        message: 'Tagihan tidak ditemukan.',
        statusCode: 404,
        code: 'NOT_FOUND',
        retryable: false,
      });
    }
    const updated: PaymentDTO = {
      ...target,
      paid_amount: target.amount,
      status: 'Lunas',
      payment_method: payload.payment_method,
      paid_at: new Date().toLocaleString('id-ID'),
      reference_code: `IHS-PAY-${Math.floor(100000 + Math.random() * 900000)}`,
    };
    mockDb.payments = mockDb.payments.map((p) => (p.id === payId ? updated : p));
    return wrapResponse(updated as unknown as T, 'Pembayaran tagihan terverifikasi.', 200, startedAt);
  }

  // 11. EXECUTIVE REPORT (PIMPINAN)
  if (method === 'GET' && endpoint === '/api/v1/reports/executive') {
    const totalStudents = mockDb.students.length;
    const avgAtt = Math.round(
      mockDb.students.reduce((acc, s) => acc + s.attendance_rate, 0) / Math.max(1, totalStudents)
    );
    const avgGrade = Number(
      (
        mockDb.students.reduce((acc, s) => acc + s.average_grade, 0) / Math.max(1, totalStudents)
      ).toFixed(1)
    );
    const collected = mockDb.payments
      .filter((p) => p.status === 'Lunas')
      .reduce((acc, p) => acc + p.paid_amount, 0);
    const outstanding = mockDb.payments
      .filter((p) => p.status !== 'Lunas')
      .reduce((acc, p) => acc + (p.amount - p.paid_amount), 0);

    const report: ExecutiveReportDTO = {
      generated_at: new Date().toISOString(),
      total_students: totalStudents,
      average_attendance_rate: avgAtt,
      average_grade: avgGrade,
      total_spp_collected: collected,
      total_spp_outstanding: outstanding,
      active_permissions: mockDb.permissions.filter((p) => p.status === 'Disetujui').length,
      violations_count: mockDb.violations.length,
    };
    return wrapResponse(report as unknown as T, 'Laporan eksekutif berhasil diambil.', 200, startedAt);
  }

  // 12. PUSH TOKEN REGISTRATION & NOTIFICATIONS
  if (method === 'POST' && endpoint === '/api/v1/notifications/push-token') {
    return wrapResponse({ registered: true } as unknown as T, 'Push token perangkat dicatat (mock).', 200, startedAt);
  }

  if (method === 'GET' && endpoint === '/api/v1/health-records') {
    return wrapResponse(
      INITIAL_HEALTH.map(mapHealthToDTO) as unknown as T,
      'Data kesehatan UKS berhasil diambil.',
      200,
      startedAt,
      INITIAL_HEALTH.length
    );
  }

  if (method === 'GET' && endpoint === '/api/v1/payments') {
    return wrapResponse(mockDb.payments as unknown as T, 'Data pembayaran berhasil diambil.', 200, startedAt, mockDb.payments.length);
  }

  if (method === 'GET' && endpoint.startsWith('/api/v1/santri/')) {
    if (endpoint.endsWith('/library')) {
      return wrapResponse(
        INITIAL_LIBRARY_LOANS.map(mapLibraryLoanToDTO) as unknown as T,
        'Data pinjaman perpustakaan berhasil diambil.',
        200,
        startedAt
      );
    }
    if (endpoint.endsWith('/cashless')) {
      return wrapResponse(
        INITIAL_CASHLESS_TX.map(mapCashlessToDTO) as unknown as T,
        'Data mutasi cashless berhasil diambil.',
        200,
        startedAt
      );
    }
    return wrapResponse(mockDb.students[0] as unknown as T, 'Kartu identitas santri berhasil diambil.', 200, startedAt);
  }

  throw new ApiError({
    message: `Endpoint mock tidak ditemukan: ${method} ${endpoint}`,
    statusCode: 404,
    code: 'NOT_FOUND',
    retryable: false,
  });
};

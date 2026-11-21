/**
 * Registry Endpoint REST API Terpusat — IHSANKU Tahap 3
 * Seluruh halaman & repository merujuk ke definisi endpoint ini (tanpa URL tersebar di UI).
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    REFRESH: '/api/v1/auth/refresh',
    LOGOUT: '/api/v1/auth/logout',
    ME: '/api/v1/auth/me',
    OAUTH_EXCHANGE: '/api/v1/auth/oauth/exchange',
  },
  BOOTSTRAP: '/api/v1/bootstrap',
  STUDENTS: {
    LIST: '/api/v1/students',
    DETAIL: (studentId: string) => `/api/v1/students/${studentId}`,
    ACADEMIC: (studentId: string) => `/api/v1/students/${studentId}/academic`,
  },
  ATTENDANCES: {
    LIST: '/api/v1/attendances',
    BATCH_CREATE: '/api/v1/attendances/batch',
  },
  GRADES: {
    LIST: '/api/v1/grades',
    CREATE: '/api/v1/grades',
  },
  TAHFIDZ: {
    LIST: '/api/v1/tahfidz',
    CREATE: '/api/v1/tahfidz',
  },
  VIOLATIONS: {
    LIST: '/api/v1/violations',
    CREATE: '/api/v1/violations',
  },
  PERMISSIONS: {
    LIST: '/api/v1/permissions',
    CREATE: '/api/v1/permissions',
    UPDATE_STATUS: (permissionId: string) => `/api/v1/permissions/${permissionId}/status`,
  },
  HEALTH: {
    LIST: '/api/v1/health-records',
  },
  PAYMENTS: {
    LIST: '/api/v1/payments',
    PAY: (paymentId: string) => `/api/v1/payments/${paymentId}/pay`,
  },
  NOTIFICATIONS: {
    LIST: '/api/v1/notifications',
    MARK_READ: (notificationId: string) => `/api/v1/notifications/${notificationId}/read`,
    MARK_ALL_READ: '/api/v1/notifications/read-all',
    REGISTER_PUSH_TOKEN: '/api/v1/notifications/push-token',
  },
  PATROL: {
    LIST: '/api/v1/musyrif/patrol-logs',
    CREATE: '/api/v1/musyrif/patrol-logs',
  },
  REPORTS: {
    EXECUTIVE: '/api/v1/reports/executive',
  },
  SANTRI: {
    IDENTITY: (studentId: string) => `/api/v1/santri/${studentId}/identity`,
    LIBRARY: (studentId: string) => `/api/v1/santri/${studentId}/library`,
    CASHLESS: (studentId: string) => `/api/v1/santri/${studentId}/cashless`,
  },
} as const;

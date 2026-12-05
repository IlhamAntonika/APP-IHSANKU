jest.mock('../../services/api/httpClient', () => ({
  httpClient: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

import { httpClient } from '../../services/api/httpClient';
import { IhsankuRepository } from '../../services/repositories/ihsankuRepository';

const mockedGet = httpClient.get as jest.Mock;
const mockedPost = httpClient.post as jest.Mock;

const studentDTO = {
  id: 'STD-1',
  nis: '2024001',
  name: 'Muhammad Zaki',
  gender: 'Putra',
  class_name: '10A',
  formal_grade: 'X',
  diniyah_grade: 'Ula',
  dormitory: 'Al-Fath',
  room_number: '01',
  entry_year: 2024,
  wali_name: 'Bapak Zaki',
  wali_phone: '081234567890',
  ustadz_wali: 'Ustadz Ahmad',
  ustadz_phone: '081234567891',
  musyrif_wali: 'Ustadz Salman',
  musyrif_phone: '081234567892',
  target_juz: 30,
  completed_juz: 12,
  last_tahfidz: 'QS. Al-Mulk',
  attendance_rate: 98,
  average_grade: 88,
  discipline_score: 95,
};

const tahfidzDTO = {
  id: 'THF-1',
  student_id: 'STD-1',
  student_name: 'Muhammad Zaki',
  date: '2026-12-03',
  type: 'Ziyadah',
  juz: 30,
  surah: 'Al-Mulk',
  ayah_start: 1,
  ayah_end: 10,
  predicate: 'Mumtaz',
  notes: '-',
  ustadz_name: 'Ustadz Ahmad',
  sync_status: 'synced',
};

describe('services/repositories/ihsankuRepository', () => {
  beforeEach(() => {
    mockedGet.mockReset();
    mockedPost.mockReset();
  });

  test('fetchStudents memetakan DTO snake_case ke model domain', async () => {
    mockedGet.mockResolvedValueOnce({ data: [studentDTO] });

    const students = await IhsankuRepository.fetchStudents();
    expect(mockedGet).toHaveBeenCalledWith('/api/v1/students');
    expect(students[0]).toMatchObject({
      id: 'STD-1',
      className: '10A',
      waliPhone: '081234567890',
      completedJuz: 12,
    });
  });

  test('fetchExecutiveReport mengembalikan data laporan eksekutif', async () => {
    mockedGet.mockResolvedValueOnce({
      data: { total_students: 120, average_attendance_rate: 96, total_spp_collected: 5000000 },
    });

    const report = await IhsankuRepository.fetchExecutiveReport();
    expect(report.total_students).toBe(120);
  });

  test('fetchBootstrap memetakan seluruh koleksi data', async () => {
    mockedGet.mockResolvedValueOnce({
      data: {
        students: [studentDTO],
        attendances: [],
        grades: [],
        tahfidz_records: [tahfidzDTO],
        violations: [],
        permissions: [],
        health_records: [],
        payments: [],
        notifications: [],
        library_loans: [],
        cashless_transactions: [],
        patrol_logs: [],
      },
    });

    const bootstrap = await IhsankuRepository.fetchBootstrap();
    expect(bootstrap.students).toHaveLength(1);
    expect(bootstrap.tahfidzRecords).toHaveLength(1);
    expect(bootstrap.payments).toHaveLength(0);
  });

  test('submitTahfidz mengirim POST dengan idempotency key dan memetakan hasil', async () => {
    mockedPost.mockResolvedValueOnce({ data: tahfidzDTO });

    const record = await IhsankuRepository.submitTahfidz(
      {
        student_id: 'STD-1',
        type: 'Ziyadah',
        juz: 30,
        surah: 'Al-Mulk',
        ayah_start: 1,
        ayah_end: 10,
        predicate: 'Mumtaz',
        notes: '-',
        ustadz_name: 'Ustadz Ahmad',
      },
      'idem-tahfidz-1'
    );

    expect(mockedPost).toHaveBeenCalledWith(
      '/api/v1/tahfidz',
      expect.objectContaining({ student_id: 'STD-1' }),
      { idempotencyKey: 'idem-tahfidz-1' }
    );
    expect(record.studentName).toBe('Muhammad Zaki');
    expect(record.predicate).toBe('Mumtaz');
  });

  test('registerPushToken mengirim token dengan opsi retryable', async () => {
    mockedPost.mockResolvedValueOnce({ data: {} });

    await IhsankuRepository.registerPushToken('ExponentPushToken[abc]', 'android');

    expect(mockedPost).toHaveBeenCalledWith(
      '/api/v1/notifications/push-token',
      { expo_push_token: 'ExponentPushToken[abc]', platform: 'android' },
      { retryable: true }
    );
  });
});

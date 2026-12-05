import * as Notifications from 'expo-notifications';
import {
  getDefaultRouteForCategory,
  NotificationService,
} from '../../services/communication/notificationService';

describe('services/communication/notificationService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('getDefaultRouteForCategory memetakan kategori ke rute deep-link', () => {
    expect(getDefaultRouteForCategory('Tahfidz')).toBe('/(wali)/tahfidz');
    expect(getDefaultRouteForCategory('Kesehatan')).toBe('/(wali)/health');
    expect(getDefaultRouteForCategory('Kedisiplinan')).toBe('/(wali)/discipline');
    expect(getDefaultRouteForCategory('Keuangan')).toBe('/(wali)/payments');
    expect(getDefaultRouteForCategory('Perizinan')).toBe('/(musyrif)/permissions');
    expect(getDefaultRouteForCategory('Presensi')).toBe('/(ustadz)/attendance-history');
    expect(getDefaultRouteForCategory('Pengumuman')).toBe('/(wali)/notifications');
  });

  test('sendLocalNotification mengirim notifikasi saat izin diberikan', async () => {
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({
      granted: true,
      status: 'granted',
    } as never);

    const result = await NotificationService.sendLocalNotification({
      title: 'Pengumuman',
      body: 'Uji notifikasi',
      category: 'Tahfidz',
      targetRoute: '/(wali)/tahfidz',
    });

    expect(result.ok).toBe(true);
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: 'Pengumuman',
          data: expect.objectContaining({ targetRoute: '/(wali)/tahfidz' }),
        }),
        trigger: null,
      })
    );
  });

  test('sendLocalNotification menolak saat izin tidak diberikan', async () => {
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({
      granted: false,
      status: 'undetermined',
    } as never);
    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValueOnce({
      granted: false,
      status: 'denied',
    } as never);

    const result = await NotificationService.sendLocalNotification({
      title: 'Uji',
      body: 'Uji',
      category: 'Pengumuman',
      targetRoute: '/(wali)/notifications',
    });

    expect(result.ok).toBe(false);
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  test('getPermissionStatus memetakan status izin platform', async () => {
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({
      granted: false,
      status: 'denied',
    } as never);
    expect(await NotificationService.getPermissionStatus()).toBe('denied');

    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({
      granted: false,
      status: 'undetermined',
    } as never);
    expect(await NotificationService.getPermissionStatus()).toBe('undetermined');
  });
});

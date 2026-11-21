import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { ENV, isRemotePushConfigured } from '../../config/env';

/**
 * NotificationService — Local Notification & Arsitektur Expo Push Notification (SDK 58)
 * - Mengelola izin notifikasi, channel Android, foreground handler, dan navigasi deep-link.
 * - Local Notification langsung dapat diuji pada perangkat/Expo Go.
 * - Remote Push Notification (Expo Push Token) memerlukan EXPO_PUBLIC_EAS_PROJECT_ID,
 *   kredensial FCM/APNs, server pengirim, serta EAS Development Build pada Android SDK terbaru.
 */

export type NotificationPermissionState = 'granted' | 'denied' | 'undetermined';

export interface PushTokenRegistrationResult {
  permissionStatus: NotificationPermissionState;
  expoPushToken: string | null;
  remotePushReady: boolean;
  statusMessage: string;
}

export interface LocalNotificationPayload {
  title: string;
  body: string;
  category: 'Presensi' | 'Tahfidz' | 'Kedisiplinan' | 'Perizinan' | 'Kesehatan' | 'Keuangan' | 'Pengumuman';
  targetRoute: string;
}

let handlerConfigured = false;

export const getDefaultRouteForCategory = (category: string): string => {
  switch (category) {
    case 'Tahfidz':
      return '/(wali)/tahfidz';
    case 'Kesehatan':
      return '/(wali)/health';
    case 'Kedisiplinan':
      return '/(wali)/discipline';
    case 'Keuangan':
      return '/(wali)/payments';
    case 'Perizinan':
      return '/(musyrif)/permissions';
    case 'Presensi':
      return '/(ustadz)/attendance-history';
    default:
      return '/(wali)/notifications';
  }
};

export const NotificationService = {
  configureForegroundHandler(): void {
    if (handlerConfigured) return;
    handlerConfigured = true;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  },

  async ensureAndroidChannel(): Promise<void> {
    if (Platform.OS !== 'android') return;
    try {
      await Notifications.setNotificationChannelAsync('ihsanku-pesantren-default', {
        name: 'Informasi Pesantren IHSANKU',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#065F46',
      });
    } catch {
      // Abaikan pada platform yang tidak mendukung channel
    }
  },

  async getPermissionStatus(): Promise<NotificationPermissionState> {
    try {
      const settings = await Notifications.getPermissionsAsync();
      if (settings.granted) return 'granted';
      if (settings.status === 'denied') return 'denied';
      return 'undetermined';
    } catch {
      return 'undetermined';
    }
  },

  async requestPermission(): Promise<NotificationPermissionState> {
    try {
      await this.ensureAndroidChannel();
      const res = await Notifications.requestPermissionsAsync();
      if (res.granted) return 'granted';
      return 'denied';
    } catch {
      return 'denied';
    }
  },

  async registerExpoPushTokenIfConfigured(): Promise<PushTokenRegistrationResult> {
    const permissionStatus = await this.requestPermission();
    if (permissionStatus !== 'granted') {
      return {
        permissionStatus,
        expoPushToken: null,
        remotePushReady: false,
        statusMessage: 'Izin notifikasi belum diberikan oleh pengguna.',
      };
    }

    if (!isRemotePushConfigured()) {
      return {
        permissionStatus: 'granted',
        expoPushToken: null,
        remotePushReady: false,
        statusMessage:
          'Local Notification aktif dan siap diuji. Remote Push Token belum didaftarkan karena EXPO_PUBLIC_EAS_PROJECT_ID dan server pengirim belum dikonfigurasi.',
      };
    }

    try {
      const tokenObj = await Notifications.getExpoPushTokenAsync({
        projectId: ENV.EAS_PROJECT_ID,
      });
      return {
        permissionStatus: 'granted',
        expoPushToken: tokenObj.data,
        remotePushReady: true,
        statusMessage: 'Expo Push Token berhasil diperoleh dan siap dikirim ke backend.',
      };
    } catch {
      return {
        permissionStatus: 'granted',
        expoPushToken: null,
        remotePushReady: false,
        statusMessage:
          'Gagal mengambil Expo Push Token (memerlukan perangkat fisik, EAS Project ID valid, dan Development Build untuk Android Remote Push). Local Notification tetap berfungsi.',
      };
    }
  },

  async sendLocalNotification(payload: LocalNotificationPayload): Promise<{ ok: boolean; message: string }> {
    try {
      this.configureForegroundHandler();
      await this.ensureAndroidChannel();
      const status = await this.getPermissionStatus();
      if (status !== 'granted') {
        const req = await this.requestPermission();
        if (req !== 'granted') {
          return { ok: false, message: 'Izin notifikasi ditolak; notifikasi lokal tidak dapat ditampilkan.' };
        }
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: {
            category: payload.category,
            targetRoute: payload.targetRoute,
          },
          sound: true,
        },
        trigger: null,
      });

      return { ok: true, message: `Notifikasi lokal "${payload.title}" berhasil dikirim.` };
    } catch {
      return { ok: false, message: 'Perangkat/platform tidak mendukung penjadwalan notifikasi lokal.' };
    }
  },

  subscribeNotificationEvents(params: {
    onForegroundReceive?: (notification: Notifications.Notification) => void;
    onNotificationTap?: (targetRoute: string, title?: string) => void;
  }): () => void {
    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      if (params.onForegroundReceive) {
        params.onForegroundReceive(notification);
      }
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as Record<string, unknown> | undefined;
      const route =
        typeof data?.targetRoute === 'string'
          ? data.targetRoute
          : getDefaultRouteForCategory(String(data?.category || 'Pengumuman'));
      if (params.onNotificationTap) {
        params.onNotificationTap(route, response.notification.request.content.title || undefined);
      }
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  },

  async checkInitialNotificationTap(): Promise<string | null> {
    try {
      const last = await Notifications.getLastNotificationResponseAsync();
      if (!last) return null;
      const data = last.notification.request.content.data as Record<string, unknown> | undefined;
      return typeof data?.targetRoute === 'string' ? data.targetRoute : null;
    } catch {
      return null;
    }
  },
};

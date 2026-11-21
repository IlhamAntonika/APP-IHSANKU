import * as Location from 'expo-location';
import { ENV } from '../../config/env';

/**
 * LocationService — Location-Based Services (LBS) Nyata menggunakan expo-location
 * CATATAN KEJUJURAN:
 * - Tidak pernah mengembalikan koordinat GPS palsu seolah-olah dari perangkat.
 * - Menangani izin ditolak, GPS mati, dan lokasi tidak tersedia secara eksplisit.
 */

export type LocationPermissionStatus = 'granted' | 'denied' | 'undetermined';

export interface DeviceLocationResult {
  ok: boolean;
  permissionStatus: LocationPermissionStatus;
  servicesEnabled: boolean;
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number | null;
  distanceFromPesantrenMeters?: number;
  capturedAt?: string;
  errorCode?: 'PERMISSION_DENIED' | 'GPS_DISABLED' | 'UNAVAILABLE';
  errorMessage?: string;
}

const toRadians = (deg: number): number => (deg * Math.PI) / 180;

/**
 * Menghitung jarak antara dua koordinat (meter) menggunakan rumus Haversine.
 */
export const calculateDistanceMeters = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const earthRadiusM = 6371000;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusM * c);
};

export const LocationService = {
  async checkPermissionStatus(): Promise<LocationPermissionStatus> {
    try {
      const res = await Location.getForegroundPermissionsAsync();
      if (res.status === Location.PermissionStatus.GRANTED) return 'granted';
      if (res.status === Location.PermissionStatus.DENIED) return 'denied';
      return 'undetermined';
    } catch {
      return 'undetermined';
    }
  },

  async requestForegroundPermission(): Promise<LocationPermissionStatus> {
    try {
      const res = await Location.requestForegroundPermissionsAsync();
      if (res.status === Location.PermissionStatus.GRANTED) return 'granted';
      if (res.status === Location.PermissionStatus.DENIED) return 'denied';
      return 'undetermined';
    } catch {
      return 'denied';
    }
  },

  async getCurrentDeviceLocation(): Promise<DeviceLocationResult> {
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        const perm = await this.checkPermissionStatus();
        return {
          ok: false,
          permissionStatus: perm,
          servicesEnabled: false,
          errorCode: 'GPS_DISABLED',
          errorMessage:
            'Layanan GPS / Lokasi perangkat sedang nonaktif. Aktifkan GPS perangkat lalu coba kembali.',
        };
      }

      let permissionStatus = await this.checkPermissionStatus();
      if (permissionStatus !== 'granted') {
        permissionStatus = await this.requestForegroundPermission();
      }

      if (permissionStatus !== 'granted') {
        return {
          ok: false,
          permissionStatus,
          servicesEnabled: true,
          errorCode: 'PERMISSION_DENIED',
          errorMessage:
            'Izin lokasi ditolak. Berikan izin lokasi saat aplikasi digunakan melalui pengaturan perangkat.',
        };
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      const accuracyMeters =
        typeof position.coords.accuracy === 'number'
          ? Math.round(position.coords.accuracy)
          : null;

      const distanceFromPesantrenMeters = calculateDistanceMeters(
        latitude,
        longitude,
        ENV.PESANTREN_REFERENCE.latitude,
        ENV.PESANTREN_REFERENCE.longitude
      );

      return {
        ok: true,
        permissionStatus: 'granted',
        servicesEnabled: true,
        latitude,
        longitude,
        accuracyMeters,
        distanceFromPesantrenMeters,
        capturedAt: new Date().toLocaleTimeString('id-ID'),
      };
    } catch {
      return {
        ok: false,
        permissionStatus: await this.checkPermissionStatus(),
        servicesEnabled: true,
        errorCode: 'UNAVAILABLE',
        errorMessage:
          'Koordinat lokasi GPS belum tersedia saat ini. Pastikan perangkat menerima sinyal lokasi atau coba di area terbuka.',
      };
    }
  },
};

import * as Location from 'expo-location';
import {
  calculateDistanceMeters,
  LocationService,
} from '../../services/device/locationService';

describe('services/device/locationService', () => {
  test('calculateDistanceMeters menghitung jarak Haversine dengan benar', () => {
    expect(calculateDistanceMeters(0, 0, 0, 0)).toBe(0);
    const oneDegreeLongitude = calculateDistanceMeters(0, 0, 0, 1);
    expect(oneDegreeLongitude).toBeGreaterThan(111000);
    expect(oneDegreeLongitude).toBeLessThan(111500);
  });

  test('getCurrentDeviceLocation mengembalikan koordinat dan jarak ke pesantren', async () => {
    const result = await LocationService.getCurrentDeviceLocation();

    expect(result.ok).toBe(true);
    expect(result.permissionStatus).toBe('granted');
    expect(result.latitude).toBeCloseTo(-7.9215, 3);
    expect(result.longitude).toBeCloseTo(112.599, 3);
    expect(typeof result.distanceFromPesantrenMeters).toBe('number');
    expect(result.capturedAt).toBeTruthy();
  });

  test('getCurrentDeviceLocation melaporkan GPS nonaktif', async () => {
    jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValueOnce(false);

    const result = await LocationService.getCurrentDeviceLocation();
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe('GPS_DISABLED');
  });

  test('getCurrentDeviceLocation melaporkan izin ditolak', async () => {
    jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValueOnce({
      status: 'denied',
    } as never);
    jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValueOnce({
      status: 'denied',
    } as never);

    const result = await LocationService.getCurrentDeviceLocation();
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe('PERMISSION_DENIED');
    expect(result.permissionStatus).toBe('denied');
  });

  test('getCurrentDeviceLocation menangani kegagalan pembacaan posisi tanpa crash', async () => {
    jest.mocked(Location.getCurrentPositionAsync).mockRejectedValueOnce(new Error('no signal'));

    const result = await LocationService.getCurrentDeviceLocation();
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe('UNAVAILABLE');
  });
});

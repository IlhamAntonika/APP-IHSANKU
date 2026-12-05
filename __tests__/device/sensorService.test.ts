import { Accelerometer, Gyroscope } from 'expo-sensors';
import { classifyMotionLevel, SensorService } from '../../services/device/sensorService';

describe('services/device/sensorService', () => {
  beforeEach(() => {
    SensorService.stopAllActiveSensors();
  });

  test('classifyMotionLevel mengklasifikasi magnitudo akselerometer', () => {
    expect(classifyMotionLevel(1.0)).toBe('Diam / Stabil');
    expect(classifyMotionLevel(0.95)).toBe('Diam / Stabil');
    expect(classifyMotionLevel(1.2)).toBe('Berjalan Santai (Patroli)');
    expect(classifyMotionLevel(1.6)).toBe('Gerakan Aktif / Cepat');
  });

  test('checkAvailability melaporkan ketersediaan sensor', async () => {
    const availability = await SensorService.checkAvailability();
    expect(availability).toEqual({ accelerometer: true, gyroscope: true });
  });

  test('subscribeAccelerometer mengatur interval dan melepas listener saat unsubscribe', () => {
    const remove = jest.fn();
    jest.mocked(Accelerometer.addListener).mockReturnValueOnce({ remove } as never);
    const onReading = jest.fn();

    const unsubscribe = SensorService.subscribeAccelerometer(onReading, 250);

    expect(Accelerometer.setUpdateInterval).toHaveBeenCalledWith(250);
    expect(Accelerometer.addListener).toHaveBeenCalledTimes(1);

    unsubscribe();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  test('subscribeGyroscope mengatur interval dan melepas listener saat unsubscribe', () => {
    const remove = jest.fn();
    jest.mocked(Gyroscope.addListener).mockReturnValueOnce({ remove } as never);

    const unsubscribe = SensorService.subscribeGyroscope(jest.fn(), 500);

    expect(Gyroscope.setUpdateInterval).toHaveBeenCalledWith(500);
    unsubscribe();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  test('stopAllActiveSensors menghentikan seluruh subscription aktif', () => {
    const removeA = jest.fn();
    const removeG = jest.fn();
    jest.mocked(Accelerometer.addListener).mockReturnValueOnce({ remove: removeA } as never);
    jest.mocked(Gyroscope.addListener).mockReturnValueOnce({ remove: removeG } as never);

    SensorService.subscribeAccelerometer(jest.fn());
    SensorService.subscribeGyroscope(jest.fn());
    SensorService.stopAllActiveSensors();

    expect(removeA).toHaveBeenCalledTimes(1);
    expect(removeG).toHaveBeenCalledTimes(1);
  });
});

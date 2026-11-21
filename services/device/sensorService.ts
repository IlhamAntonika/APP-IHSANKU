import { Accelerometer, Gyroscope } from 'expo-sensors';

/**
 * SensorService — Integrasi Sensor Perangkat Real-Time (Accelerometer & Gyroscope)
 * Memeriksa ketersediaan perangkat keras, membatasi interval update agar tidak memblokir JS thread,
 * dan menyediakan mekanisme stop/cleanup untuk mencegah memory leak dan penggunaan background.
 */

export interface Vector3Reading {
  x: number;
  y: number;
  z: number;
  magnitude: number;
  timestamp: string;
}

export interface SensorAvailability {
  accelerometer: boolean;
  gyroscope: boolean;
}

type SensorSubscription = { remove: () => void };

const activeSubscriptions = new Set<SensorSubscription>();

const computeMagnitude = (x: number, y: number, z: number): number => {
  return Number(Math.sqrt(x * x + y * y + z * z).toFixed(3));
};

export const classifyMotionLevel = (accelMagnitudeG: number): string => {
  const deltaFromGravity = Math.abs(accelMagnitudeG - 1.0);
  if (deltaFromGravity < 0.08) return 'Diam / Stabil';
  if (deltaFromGravity < 0.35) return 'Berjalan Santai (Patroli)';
  return 'Gerakan Aktif / Cepat';
};

export const SensorService = {
  async checkAvailability(): Promise<SensorAvailability> {
    const [accelerometer, gyroscope] = await Promise.all([
      Accelerometer.isAvailableAsync().catch(() => false),
      Gyroscope.isAvailableAsync().catch(() => false),
    ]);
    return { accelerometer, gyroscope };
  },

  subscribeAccelerometer(
    onReading: (reading: Vector3Reading) => void,
    intervalMs = 300
  ): () => void {
    Accelerometer.setUpdateInterval(intervalMs);
    const sub = Accelerometer.addListener((data) => {
      const x = Number(data.x.toFixed(3));
      const y = Number(data.y.toFixed(3));
      const z = Number(data.z.toFixed(3));
      onReading({
        x,
        y,
        z,
        magnitude: computeMagnitude(x, y, z),
        timestamp: new Date().toLocaleTimeString('id-ID'),
      });
    });

    activeSubscriptions.add(sub);
    return () => {
      sub.remove();
      activeSubscriptions.delete(sub);
    };
  },

  subscribeGyroscope(
    onReading: (reading: Vector3Reading) => void,
    intervalMs = 300
  ): () => void {
    Gyroscope.setUpdateInterval(intervalMs);
    const sub = Gyroscope.addListener((data) => {
      const x = Number(data.x.toFixed(3));
      const y = Number(data.y.toFixed(3));
      const z = Number(data.z.toFixed(3));
      onReading({
        x,
        y,
        z,
        magnitude: computeMagnitude(x, y, z),
        timestamp: new Date().toLocaleTimeString('id-ID'),
      });
    });

    activeSubscriptions.add(sub);
    return () => {
      sub.remove();
      activeSubscriptions.delete(sub);
    };
  },

  stopAllActiveSensors(): void {
    activeSubscriptions.forEach((sub) => {
      try {
        sub.remove();
      } catch {
        // abaikan jika sudah dilepas
      }
    });
    activeSubscriptions.clear();
  },
};

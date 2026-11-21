import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { AppInput, AppButton, SegmentedTabs } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { SuccessBanner } from '../../components/common/StateViews';
import { DeviceLocationResult, LocationService } from '../../services/device/locationService';
import {
  classifyMotionLevel,
  SensorAvailability,
  SensorService,
  Vector3Reading,
} from '../../services/device/sensorService';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 8. Pengawasan & Patroli Asrama (LBS + Sensor) — Musyrif (app/(musyrif)/patrol-lbs.tsx)
 * Mengintegrasikan expo-location (GPS nyata) dan expo-sensors (Accelerometer & Gyroscope real-time)
 * untuk mencatat titik pengawasan asrama Musyrif secara online maupun offline.
 */
export default function MusyrifPatrolLbsScreen() {
  const { patrolLogs, addPatrolLocationLog } = useApp();

  const [dormArea, setDormArea] = useState('Lorong Al-Fath Lt. 1');
  const [notes, setNotes] = useState('Kondisi kamar tertib, lampu belajar dan kebersihan terpantau baik.');
  const [isLocating, setIsLocating] = useState(false);
  const [locationData, setLocationData] = useState<DeviceLocationResult | null>(null);
  const [savedNotice, setSavedNotice] = useState('');
  const [formError, setFormError] = useState('');

  const [sensorAvail, setSensorAvail] = useState<SensorAvailability>({
    accelerometer: false,
    gyroscope: false,
  });
  const [sensorsActive, setSensorsActive] = useState(false);
  const [accelReading, setAccelReading] = useState<Vector3Reading | null>(null);
  const [gyroReading, setGyroReading] = useState<Vector3Reading | null>(null);

  useEffect(() => {
    let mounted = true;
    SensorService.checkAvailability().then((avail) => {
      if (mounted) setSensorAvail(avail);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Manajemen subscription sensor yang bersih — otomatis berhenti saat unmount
  useEffect(() => {
    if (!sensorsActive) return;

    const unsubAccel = sensorAvail.accelerometer
      ? SensorService.subscribeAccelerometer((r) => setAccelReading(r), 300)
      : () => {};
    const unsubGyro = sensorAvail.gyroscope
      ? SensorService.subscribeGyroscope((r) => setGyroReading(r), 300)
      : () => {};

    return () => {
      unsubAccel();
      unsubGyro();
    };
  }, [sensorsActive, sensorAvail]);

  const handleFetchGps = async () => {
    setFormError('');
    setIsLocating(true);
    try {
      const result = await LocationService.getCurrentDeviceLocation();
      setLocationData(result);
    } finally {
      setIsLocating(false);
    }
  };

  const handleSavePatrolLog = () => {
    if (!locationData || !locationData.ok || locationData.latitude === undefined || locationData.longitude === undefined) {
      setFormError(
        'Ambil koordinat GPS nyata terlebih dahulu sebelum menyimpan catatan patroli asrama.'
      );
      return;
    }
    if (!notes.trim()) {
      setFormError('Catatan pengawasan asrama wajib diisi.');
      return;
    }

    setFormError('');
    const motionLabel = accelReading ? classifyMotionLevel(accelReading.magnitude) : 'Sensor Tidak Aktif';
    addPatrolLocationLog({
      dormitoryArea: dormArea,
      notes: notes.trim(),
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      accuracyMeters: locationData.accuracyMeters ?? null,
      distanceFromPesantrenMeters: locationData.distanceFromPesantrenMeters ?? 0,
      motionLevel: motionLabel,
    });
    setSavedNotice(`Log patroli lokasi "${dormArea}" berhasil disimpan.`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Patroli Asrama (LBS & Sensor)"
        subtitle="Pencatatan Lokasi GPS & Sensor Gerak Musyrif"
        showBack={true}
        fallbackRoute="/(musyrif)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        {savedNotice ? (
          <SuccessBanner message={savedNotice} onDismiss={() => setSavedNotice('')} />
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Koordinat GPS Pengawasan (expo-location)</Text>
          <SegmentedTabs
            options={['Lorong Al-Fath Lt. 1', 'Lorong Al-Fath Lt. 2', 'Pos Gerbang Utama']}
            selected={dormArea}
            onSelect={setDormArea}
          />

          <AppButton
            title={isLocating ? 'Mengambil Koordinat GPS...' : '📍 Ambil Koordinat GPS Perangkat'}
            onPress={handleFetchGps}
            disabled={isLocating}
          />

          {isLocating ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.loadingText}>Meminta izin & membaca sinyal GPS...</Text>
            </View>
          ) : null}

          {locationData ? (
            locationData.ok ? (
              <View style={styles.gpsBox}>
                <Text style={styles.gpsTitle}>✓ Koordinat GPS Perangkat Terbaca</Text>
                <Text style={styles.gpsLine}>Latitude: {locationData.latitude?.toFixed(6)}</Text>
                <Text style={styles.gpsLine}>Longitude: {locationData.longitude?.toFixed(6)}</Text>
                <Text style={styles.gpsLine}>
                  Akurasi: ±{locationData.accuracyMeters ?? '-'} meter • Waktu: {locationData.capturedAt}
                </Text>
                <Text style={styles.gpsLine}>
                  Jarak ke Titik Referensi Pesantren: {locationData.distanceFromPesantrenMeters} meter
                </Text>
              </View>
            ) : (
              <View style={styles.errBox}>
                <Text style={styles.errText}>⚠ {locationData.errorMessage}</Text>
              </View>
            )
          ) : (
            <Text style={styles.helperText}>
              Belum ada koordinat GPS diambil. Aplikasi hanya menggunakan koordinat GPS asli dari perangkat.
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.sectionTitle}>2. Sensor Aktivitas Patroli (expo-sensors)</Text>
            <StatusBadge
              label={sensorsActive ? 'AKTIF' : 'NONAKTIF'}
              tone={sensorsActive ? 'success' : 'info'}
            />
          </View>
          <Text style={styles.helperText}>
            Ketersediaan Perangkat — Accelerometer:{' '}
            {sensorAvail.accelerometer ? 'Tersedia' : 'Tidak Tersedia'} | Gyroscope:{' '}
            {sensorAvail.gyroscope ? 'Tersedia' : 'Tidak Tersedia'}
          </Text>

          <AppButton
            title={sensorsActive ? '⏹ Hentikan Pembacaan Sensor' : '▶ Mulai Sensor Real-Time'}
            variant={sensorsActive ? 'danger' : 'secondary'}
            onPress={() => setSensorsActive((prev) => !prev)}
            disabled={!sensorAvail.accelerometer && !sensorAvail.gyroscope}
          />

          {accelReading ? (
            <View style={styles.sensorBox}>
              <Text style={styles.sensorHeading}>
                Accelerometer (g) — {classifyMotionLevel(accelReading.magnitude)}
              </Text>
              <Text style={styles.sensorValues}>
                X: {accelReading.x} | Y: {accelReading.y} | Z: {accelReading.z} | |a|:{' '}
                {accelReading.magnitude} g ({accelReading.timestamp})
              </Text>
            </View>
          ) : null}

          {gyroReading ? (
            <View style={styles.sensorBox}>
              <Text style={styles.sensorHeading}>Gyroscope (rad/s)</Text>
              <Text style={styles.sensorValues}>
                X: {gyroReading.x} | Y: {gyroReading.y} | Z: {gyroReading.z} | |ω|:{' '}
                {gyroReading.magnitude} ({gyroReading.timestamp})
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Simpan Catatan Pengawasan</Text>
          <AppInput
            label="Catatan Kondisi Asrama"
            value={notes}
            onChangeText={setNotes}
            multiline
            errorText={formError}
          />
          <AppButton title="Simpan Log Patroli Asrama" onPress={handleSavePatrolLog} />
        </View>

        <Text style={styles.listHeading}>Riwayat Log Patroli Berbasis GPS ({patrolLogs.length})</Text>
        {patrolLogs.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.helperText}>
              Belum ada log patroli tercatat. Ambil koordinat GPS perangkat lalu simpan log pengawasan di atas.
            </Text>
          </View>
        ) : (
          patrolLogs.map((log) => (
            <View key={log.id} style={styles.logCard}>
              <View style={styles.headerRow}>
                <Text style={styles.logTitle}>{log.dormitoryArea}</Text>
                <StatusBadge
                  label={log.syncStatus === 'synced' ? 'Tersinkronisasi' : 'Antrean Lokal'}
                  tone={log.syncStatus === 'synced' ? 'success' : 'warning'}
                />
              </View>
              <Text style={styles.logText}>{log.notes}</Text>
              <Text style={styles.logMeta}>
                📍 {log.latitude.toFixed(5)}, {log.longitude.toFixed(5)} (±{log.accuracyMeters ?? '-'} m)
              </Text>
              <Text style={styles.logMeta}>
                Jarak ke Pesantren: {log.distanceFromPesantrenMeters} m • Aktivitas: {log.motionLevel || '-'}
              </Text>
              <Text style={styles.logMeta}>
                {log.recordedAt} • {log.musyrifName}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      <RoleBottomNav role="musyrif" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  helperText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  loadingText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  gpsBox: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: Colors.successBorder,
  },
  gpsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 4,
  },
  gpsLine: {
    fontSize: 12,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  errBox: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  errText: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '600',
  },
  sensorBox: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sensorHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  sensorValues: {
    fontSize: 12,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  listHeading: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  logCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  logTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  logText: {
    fontSize: 13,
    color: Colors.textPrimary,
    marginVertical: 4,
  },
  logMeta: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

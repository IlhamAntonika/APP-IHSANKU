import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { AppInput, AppButton, SegmentedTabs } from '../../components/forms/AppForms';
import { SuccessBanner } from '../../components/common/StateViews';
import { DeviceLocationResult, LocationService } from '../../services/device/locationService';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 5. Pengajuan Perizinan — Musyrif (app/(musyrif)/permission-request.tsx)
 * Membuat permohonan izin keluar-masuk asrama santri (FR-018) + lampiran opsional lokasi GPS
 * sebagai informasi pendukung pengawasan (bukan bukti otomatis santri sudah keluar/kembali).
 */
export default function MusyrifPermissionRequestScreen() {
  const router = useRouter();
  const { students, addPermissionRequest } = useApp();

  const [selectedStudentId, setSelectedStudentId] = useState(students[0].id);
  const [type, setType] = useState<'Pulang' | 'Sakit' | 'Keluarga' | 'Kegiatan'>('Pulang');
  const [reason, setReason] = useState('Kepulangan rutin akhir pekan bersama orang tua');
  const [startDate, setStartDate] = useState('14 Nov 2026 • 14.00 WIB');
  const [endDate, setEndDate] = useState('15 Nov 2026 • 17.00 WIB');
  const [pickupPerson, setPickupPerson] = useState('Ibu Hj. Siti Nurhaliza (Wali Santri)');
  const [errorText, setErrorText] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const [isLocating, setIsLocating] = useState(false);
  const [locationResult, setLocationResult] = useState<DeviceLocationResult | null>(null);

  const handleCaptureLocation = async () => {
    setIsLocating(true);
    try {
      const result = await LocationService.getCurrentDeviceLocation();
      setLocationResult(result);
    } finally {
      setIsLocating(false);
    }
  };

  const handleSubmit = () => {
    if (!reason.trim() || !pickupPerson.trim()) {
      setErrorText('Alasan izin dan nama penjemput wajib diisi.');
      return;
    }
    setErrorText('');
    addPermissionRequest({
      studentId: selectedStudentId,
      type,
      reason: reason.trim(),
      startDate,
      endDate,
      pickupPerson: pickupPerson.trim(),
      supportingLatitude: locationResult?.ok ? locationResult.latitude : undefined,
      supportingLongitude: locationResult?.ok ? locationResult.longitude : undefined,
      supportingAccuracyMeters: locationResult?.ok
        ? locationResult.accuracyMeters ?? undefined
        : undefined,
    });
    setSavedMsg(
      'Permohonan izin berhasil diajukan melalui API/Offline Queue dan siap diverifikasi pada halaman Persetujuan Perizinan.'
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Pengajuan Perizinan"
        subtitle="Formulir Izin Keluar-Masuk Asrama"
        showBack={true}
        fallbackRoute="/(musyrif)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        {savedMsg ? (
          <SuccessBanner message={savedMsg} onDismiss={() => setSavedMsg('')} />
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Pilih Santri Asrama</Text>
          <View style={styles.chipWrap}>
            {students.map((s) => {
              const active = s.id === selectedStudentId;
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.studentChip, active && styles.studentChipActive]}
                  onPress={() => setSelectedStudentId(s.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={`Pilih santri ${s.name}`}
                >
                  <Text style={[styles.studentChipText, active && styles.studentChipTextActive]}>
                    {s.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>2. Kategori & Detail Perizinan</Text>
          <SegmentedTabs
            options={['Pulang', 'Sakit', 'Keluarga', 'Kegiatan']}
            selected={type}
            onSelect={(opt) => setType(opt as 'Pulang' | 'Sakit' | 'Keluarga' | 'Kegiatan')}
          />

          <AppInput
            label="Alasan & Tujuan Perizinan"
            value={reason}
            onChangeText={setReason}
            errorText={errorText}
          />
          <AppInput
            label="Waktu Rencana Keluar Gerbang"
            value={startDate}
            onChangeText={setStartDate}
          />
          <AppInput
            label="Estimasi Waktu Kembali ke Asrama"
            value={endDate}
            onChangeText={setEndDate}
          />
          <AppInput
            label="Nama Penjemput / Pendamping Resmi"
            value={pickupPerson}
            onChangeText={setPickupPerson}
          />

          {/* Lampiran Lokasi Pendukung GPS (Tahap 3 LBS) */}
          <View style={styles.lbsBox}>
            <Text style={styles.lbsTitle}>3. Informasi Lokasi Pendukung GPS (Opsional)</Text>
            <Text style={styles.lbsHint}>
              Koordinat GPS digunakan semata-mata sebagai informasi pendukung lokasi pencatatan pengawasan Musyrif, bukan bukti otomatis bahwa santri telah keluar atau kembali.
            </Text>

            <AppButton
              title={isLocating ? 'Mengambil Koordinat GPS...' : '📍 Ambil Lokasi GPS Saat Ini'}
              variant="secondary"
              onPress={handleCaptureLocation}
              disabled={isLocating}
            />

            {isLocating ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.loadingText}>Memeriksa izin & membaca GPS perangkat...</Text>
              </View>
            ) : null}

            {locationResult ? (
              locationResult.ok ? (
                <View style={styles.locSuccessBox}>
                  <Text style={styles.locSuccessText}>
                    ✓ Lat: {locationResult.latitude?.toFixed(6)} • Lng:{' '}
                    {locationResult.longitude?.toFixed(6)}
                  </Text>
                  <Text style={styles.locMetaText}>
                    Akurasi: ±{locationResult.accuracyMeters ?? '-'} m • Jarak ke Pesantren:{' '}
                    {locationResult.distanceFromPesantrenMeters} m ({locationResult.capturedAt})
                  </Text>
                </View>
              ) : (
                <View style={styles.locErrBox}>
                  <Text style={styles.locErrText}>⚠ {locationResult.errorMessage}</Text>
                </View>
              )
            ) : null}
          </View>

          <AppButton title="Ajukan Perizinan Sekarang" onPress={handleSubmit} />
          <AppButton
            title="Buka Halaman Persetujuan Perizinan →"
            variant="secondary"
            onPress={() => router.push('/(musyrif)/permissions' as any)}
          />
        </View>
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
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  studentChip: {
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  studentChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  studentChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  studentChipTextActive: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
  lbsBox: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  lbsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 4,
  },
  lbsHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginBottom: Spacing.sm,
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
  locSuccessBox: {
    marginTop: Spacing.xs,
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.successBorder,
  },
  locSuccessText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.success,
  },
  locMetaText: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  locErrBox: {
    marginTop: Spacing.xs,
    backgroundColor: Colors.errorBg,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  locErrText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.error,
  },
});

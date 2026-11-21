import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { StatusBadge } from '../../components/cards/AppCards';
import { AppButton } from '../../components/forms/AppForms';
import { ENV } from '../../config/env';
import { DeviceLocationResult, LocationService } from '../../services/device/locationService';
import { TelephonyService } from '../../services/communication/telephonyService';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 2. Kartu Identitas Digital — Santri (app/(santri)/identity-card.tsx)
 * Menampilkan kartu santri digital QR/Barcode (FR-035) + informasi lokasi pesantren & tombol hubungi pesantren (Tahap 3).
 */
export default function SantriIdentityCardScreen() {
  const { students } = useApp();
  const me = students[0];

  const [checkingLoc, setCheckingLoc] = useState(false);
  const [locResult, setLocResult] = useState<DeviceLocationResult | null>(null);
  const [callNotice, setCallNotice] = useState('');

  const handleCheckDistance = async () => {
    setCheckingLoc(true);
    try {
      const res = await LocationService.getCurrentDeviceLocation();
      setLocResult(res);
    } finally {
      setCheckingLoc(false);
    }
  };

  const handleCallPesantren = async () => {
    const res = await TelephonyService.openPhoneDialer(
      ENV.PESANTREN_REFERENCE.callCenterPhone,
      ENV.PESANTREN_REFERENCE.name
    );
    setCallNotice(res.message);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Kartu Identitas Digital"
        subtitle="Akses Kantin Cashless, Perpustakaan & Lokasi Pesantren"
        showBack={true}
        fallbackRoute="/(santri)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.idCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.pesantrenTitle}>PONDOK PESANTREN AL-IHSAN MALANG</Text>
            <StatusBadge label="KARTU AKTIF" tone="success" />
          </View>

          <Text style={styles.studentName}>{me.name}</Text>
          <Text style={styles.studentNis}>Nomor Induk Santri: {me.nis}</Text>

          <View style={styles.metaBox}>
            <Text style={styles.metaLine}>Kelas: {me.className}</Text>
            <Text style={styles.metaLine}>
              Asrama: {me.dormitory} ({me.roomNumber})
            </Text>
            <Text style={styles.metaLine}>Wali Kamar: {me.musyrifWali}</Text>
          </View>

          <View style={styles.barcodeBox}>
            <Text style={styles.barcodeVisual}>||| |||| | |||| ||| |||| || ||| ||||</Text>
            <Text style={styles.barcodeCode}>IHS-QR-{me.nis}-2026</Text>
            <Text style={styles.barcodeHint}>
              Tunjukkan kode ini pada pemindai Kasir Kantin atau Perpustakaan Pesantren
            </Text>
          </View>
        </View>

        <View style={styles.locationCard}>
          <Text style={styles.sectionTitle}>Informasi Lokasi & Kontak Pesantren</Text>
          <Text style={styles.locLine}>{ENV.PESANTREN_REFERENCE.name}</Text>
          <Text style={styles.locSub}>{ENV.PESANTREN_REFERENCE.address}</Text>
          <Text style={styles.locCoord}>
            Titik Referensi Pesantren: {ENV.PESANTREN_REFERENCE.latitude},{' '}
            {ENV.PESANTREN_REFERENCE.longitude}
          </Text>

          <AppButton
            title={checkingLoc ? 'Membaca GPS Perangkat...' : '📍 Cek Jarak dari Lokasi GPS Saya'}
            variant="secondary"
            onPress={handleCheckDistance}
            disabled={checkingLoc}
          />

          {checkingLoc ? <ActivityIndicator size="small" color={Colors.primary} /> : null}

          {locResult ? (
            locResult.ok ? (
              <View style={styles.resultOk}>
                <Text style={styles.resultOkText}>
                  GPS Perangkat: {locResult.latitude?.toFixed(5)}, {locResult.longitude?.toFixed(5)}{' '}
                  (Akurasi ±{locResult.accuracyMeters ?? '-'} m)
                </Text>
                <Text style={styles.resultSub}>
                  Estimasi jarak ke Pondok Pesantren: {locResult.distanceFromPesantrenMeters} meter
                </Text>
              </View>
            ) : (
              <Text style={styles.resultErr}>⚠ {locResult.errorMessage}</Text>
            )
          ) : null}

          <AppButton
            title={`☎ Hubungi Sekretariat Pesantren (${ENV.PESANTREN_REFERENCE.callCenterPhone})`}
            onPress={handleCallPesantren}
          />
          {callNotice ? <Text style={styles.callNoticeText}>ℹ {callNotice}</Text> : null}
        </View>
      </ScrollView>

      <RoleBottomNav role="santri" />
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
  idCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: Colors.primary,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  pesantrenTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  studentName: {
    ...Typography.h1,
  },
  studentNis: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  metaBox: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  metaLine: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  barcodeBox: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  barcodeVisual: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 3,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  barcodeCode: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  barcodeHint: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  locationCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
  },
  locLine: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  locSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  locCoord: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: Spacing.sm,
  },
  resultOk: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginVertical: Spacing.xs,
  },
  resultOkText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  resultSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  resultErr: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '600',
    marginVertical: Spacing.xs,
  },
  callNoticeText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
});

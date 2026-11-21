import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { StatusBadge } from '../../components/cards/AppCards';
import { TelephonyService } from '../../services/communication/telephonyService';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 6. Informasi Kesehatan (UKS) — Wali Santri (app/(wali)/health.tsx)
 * Dilengkapi tombol Telepon & SMS langsung ke Call Center UKS 24 Jam via Linking (Tahap 3).
 */
export default function WaliHealthScreen() {
  const { students, healthRecords } = useApp();
  const child = students[0];
  const [telephonyNotice, setTelephonyNotice] = useState('');

  const handleCallUks = async (phone: string) => {
    const res = await TelephonyService.openPhoneDialer(phone, 'Call Center UKS Al-Ihsan');
    setTelephonyNotice(res.message);
  };

  const handleSmsUks = async (phone: string, studentName: string) => {
    const res = await TelephonyService.openSmsComposer(
      phone,
      `Assalamu'alaikum petugas UKS Al-Ihsan, saya wali dari ${studentName} ingin menanyakan kondisi kesehatan ananda.`,
      'Petugas UKS Al-Ihsan'
    );
    setTelephonyNotice(res.message);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Informasi Kesehatan UKS"
        subtitle={`Rekam Medis & Observasi • ${child.name}`}
        showBack={true}
        fallbackRoute="/(wali)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoBanner}>
          <Text style={styles.infoBannerTitle}>
            ✚ Unit Kesehatan Santri (UKS) Pondok Pesantren Al-Ihsan
          </Text>
          <Text style={styles.infoBannerDesc}>
            Kondisi kesehatan Ananda {child.name} saat ini tercatat{' '}
            <Text style={{ fontWeight: '800' }}>{child.healthStatus}</Text>. Setiap pemeriksaan
            di UKS langsung dikirimkan melalui notifikasi kepada Wali Santri.
          </Text>
        </View>

        {telephonyNotice ? (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>ℹ {telephonyNotice}</Text>
          </View>
        ) : null}

        {healthRecords.map((rec) => (
          <View key={rec.id} style={styles.card}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.studentName}>{rec.studentName}</Text>
                <Text style={styles.dateText}>🗓 {rec.date} • Suhu: {rec.temperature}</Text>
              </View>
              <StatusBadge
                label={rec.restStatus}
                tone={rec.restStatus === 'Pulih' ? 'success' : 'warning'}
              />
            </View>
            <View style={styles.divider} />
            <Text style={styles.detailRow}>
              <Text style={styles.bold}>Keluhan: </Text>
              {rec.complaint}
            </Text>
            <Text style={styles.detailRow}>
              <Text style={styles.bold}>Diagnosis Awal: </Text>
              {rec.diagnosis}
            </Text>
            <Text style={styles.detailRow}>
              <Text style={styles.bold}>Tindakan & Obat UKS: </Text>
              {rec.treatment}
            </Text>
            <View style={styles.callCenterBox}>
              <Text style={styles.callCenterTitle}>Petugas Pemeriksa: {rec.handledBy}</Text>
              <Text style={styles.callCenterPhone}>
                ☎ Call Center UKS 24 Jam: {rec.uksPhone}
              </Text>
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => handleCallUks(rec.uksPhone)}
                  accessibilityRole="button"
                  accessibilityLabel={`Telepon Call Center UKS ${rec.uksPhone}`}
                >
                  <Text style={styles.callBtnText}>☎ Telepon UKS</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.smsBtn}
                  onPress={() => handleSmsUks(rec.uksPhone, rec.studentName)}
                  accessibilityRole="button"
                  accessibilityLabel={`Kirim SMS ke UKS ${rec.uksPhone}`}
                >
                  <Text style={styles.smsBtnText}>✉ Kirim SMS UKS</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <RoleBottomNav role="wali" />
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
  infoBanner: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  infoBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 4,
  },
  infoBannerDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  noticeBox: {
    backgroundColor: Colors.infoBg,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.infoBorder,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  noticeText: {
    fontSize: 12,
    color: Colors.info,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  studentName: {
    ...Typography.h3,
  },
  dateText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  detailRow: {
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 4,
    lineHeight: 19,
  },
  bold: {
    fontWeight: '700',
  },
  callCenterBox: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  callCenterTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  callCenterPhone: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  callBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textOnPrimary,
  },
  smsBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
});

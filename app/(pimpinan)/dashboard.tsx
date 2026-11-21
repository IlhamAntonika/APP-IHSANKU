import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { InteractiveOnboarding } from '../../components/onboarding/InteractiveOnboarding';
import {
  RoleProfileCard,
  QuickMenuGrid,
  MetricSummaryRow,
} from '../../components/cards/AppCards';
import { formatRupiah } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 1. Dashboard Pimpinan (app/(pimpinan)/dashboard.tsx)
 * Menampilkan KPI Eksekutif Pesantren dan navigasi terpisah ke 5 halaman ringkasan & laporan Pimpinan (FR-032 s.d. FR-034).
 */
export default function PimpinanDashboardScreen() {
  const router = useRouter();
  const { currentUser, students, payments } = useApp();

  const totalCollected = payments
    .filter((p) => p.status === 'Lunas')
    .reduce((acc, p) => acc + p.paidAmount, 0);
  const avgAttendance = Math.round(
    students.reduce((acc, s) => acc + s.attendanceRate, 0) / students.length
  );

  const menuItems = [
    { label: 'Jumlah Santri', icon: '👥', route: '/(pimpinan)/student-summary' },
    { label: 'Ringkasan Presensi', icon: '✓', route: '/(pimpinan)/attendance-summary' },
    { label: 'Keuangan', icon: '💳', route: '/(pimpinan)/finance-summary' },
    { label: 'Laporan Akademik', icon: '★', route: '/(pimpinan)/academic-reports' },
    { label: 'Laporan Admin', icon: '📋', route: '/(pimpinan)/admin-reports' },
    { label: 'Semua Laporan', icon: '≡', route: '/(pimpinan)/reports' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Dashboard Pimpinan"
        subtitle="Monitoring Eksekutif Pondok Pesantren"
      />
      <InteractiveOnboarding role="pimpinan" />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        <RoleProfileCard
          name={currentUser?.name || 'KH. Abdullah Manshur, M.Ag'}
          identifier={currentUser?.identifier || 'NIY. 19700510 199801 1 001'}
          roleLabel="Pimpinan Pesantren / Kyai"
          unit={currentUser?.unit || 'Dewan Kyai & Pengelola Pondok Pesantren Al-Ihsan'}
          metaLeftLabel="Tahun Ajaran :"
          metaLeftValue="2026 / 2027 Ganjil"
          metaRightLabel="Status Laporan :"
          metaRightValue="Terintegrasi Real-Time"
        />

        <QuickMenuGrid
          title="Menu Ringkasan & Laporan Eksekutif"
          items={menuItems}
          onSelectRoute={(route) => router.push(route as any)}
        />

        <MetricSummaryRow
          items={[
            { label: 'Santri Aktif', value: students.length, tone: 'primary', icon: '👥' },
            { label: 'Rata Presensi', value: `${avgAttendance}%`, tone: 'success', icon: '✓' },
            { label: 'Lunas SPP', value: formatRupiah(totalCollected), tone: 'info' as any, icon: '💳' },
          ]}
        />

        <TouchableOpacity
          style={styles.execCard}
          onPress={() => router.push('/(pimpinan)/finance-summary' as any)}
          accessibilityRole="button"
          accessibilityLabel="Buka halaman Ringkasan Keuangan"
        >
          <View style={styles.execHeader}>
            <Text style={styles.sectionTitle}>Rekonsiliasi Keuangan & SPP Otomatis</Text>
            <Text style={styles.chevron}>›</Text>
          </View>
          <Text style={styles.execSub}>
            Total Penerimaan Terverifikasi: {formatRupiah(totalCollected)} • Klik untuk melihat rincian SPP, tunggakan, dan donasi pembangunan.
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <RoleBottomNav role="pimpinan" />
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
  execCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  execHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  chevron: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  execSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
});

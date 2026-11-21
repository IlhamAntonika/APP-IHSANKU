import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { MetricSummaryRow } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 3. Ringkasan Presensi — Pimpinan (app/(pimpinan)/attendance-summary.tsx)
 * Menampilkan statistik kehadiran santri lintas kategori (Halaqah, Diniyah, Formal) (FR-033).
 */
export default function PimpinanAttendanceSummaryScreen() {
  const { students, attendances } = useApp();

  const hadir = attendances.filter((a) => a.status === 'Hadir').length;
  const izin = attendances.filter((a) => a.status === 'Izin').length;
  const sakit = attendances.filter((a) => a.status === 'Sakit').length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Ringkasan Presensi"
        subtitle="Statistik Kehadiran Kelas & Halaqah"
        showBack={true}
        fallbackRoute="/(pimpinan)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <MetricSummaryRow
          items={[
            { label: 'Total Hadir', value: hadir, tone: 'success', icon: '✓' },
            { label: 'Izin Resmi', value: izin, tone: 'warning', icon: '📝' },
            { label: 'Sakit (UKS)', value: sakit, tone: 'error', icon: '✚' },
          ]}
        />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Persentase Kehadiran per Santri</Text>
          {students.map((s) => (
            <View key={s.id} style={styles.barItem}>
              <View style={styles.labelRow}>
                <Text style={styles.studentName}>{s.name}</Text>
                <Text style={styles.rateText}>{s.attendanceRate}%</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${s.attendanceRate}%` }]} />
              </View>
            </View>
          ))}
        </View>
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.md,
  },
  barItem: {
    marginBottom: Spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  studentName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  rateText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  track: {
    height: 10,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: 10,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
});

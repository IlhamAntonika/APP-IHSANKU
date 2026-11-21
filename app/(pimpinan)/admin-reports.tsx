import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { MetricSummaryRow, StatusBadge } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 6. Laporan Administrasi — Pimpinan (app/(pimpinan)/admin-reports.tsx)
 * Menampilkan rekapitulasi perizinan asrama, kedisiplinan, dan layanan UKS (FR-034).
 */
export default function PimpinanAdminReportsScreen() {
  const { permissions, violations, healthRecords } = useApp();

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Laporan Administrasi"
        subtitle="Rekap Perizinan, Kedisiplinan & Layanan UKS"
        showBack={true}
        fallbackRoute="/(pimpinan)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <MetricSummaryRow
          items={[
            { label: 'Total Izin', value: permissions.length, tone: 'primary', icon: '🚪' },
            { label: 'Log Disiplin', value: violations.length, tone: 'warning', icon: '!' },
            { label: 'Layanan UKS', value: healthRecords.length, tone: 'success', icon: '✚' },
          ]}
        />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Log Perizinan Asrama Terbaru</Text>
          {permissions.map((p) => (
            <View key={p.id} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>
                  {p.studentName} • {p.type}
                </Text>
                <Text style={styles.itemSub}>{p.reason}</Text>
              </View>
              <StatusBadge label={p.status} tone="info" />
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
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  itemSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

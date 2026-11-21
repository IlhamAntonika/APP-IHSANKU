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
 * 2. Ringkasan Jumlah Santri — Pimpinan (app/(pimpinan)/student-summary.tsx)
 * Menampilkan sebaran santri berdasarkan keberadaan di asrama, izin keluar, dan perawatan UKS (FR-032).
 */
export default function PimpinanStudentSummaryScreen() {
  const { students } = useApp();

  const inDorm = students.filter((s) => s.boardingStatus === 'Di Asrama').length;
  const onLeave = students.filter((s) => s.boardingStatus === 'Izin Keluar').length;
  const inUks = students.filter((s) => s.boardingStatus === 'Di UKS').length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Ringkasan Jumlah Santri"
        subtitle="Distribusi Asrama & Status Keberadaan"
        showBack={true}
        fallbackRoute="/(pimpinan)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <MetricSummaryRow
          items={[
            { label: 'Di Asrama', value: inDorm, tone: 'success', icon: '🏠' },
            { label: 'Izin Keluar', value: onLeave, tone: 'warning', icon: '🚪' },
            { label: 'Rawat UKS', value: inUks, tone: 'error', icon: '✚' },
          ]}
        />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Daftar Keberadaan Seluruh Santri</Text>
          {students.map((s) => (
            <View key={s.id} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{s.name}</Text>
                <Text style={styles.meta}>
                  NIS: {s.nis} • {s.className} • {s.roomNumber}
                </Text>
              </View>
              <StatusBadge
                label={s.boardingStatus}
                tone={
                  s.boardingStatus === 'Di Asrama'
                    ? 'success'
                    : s.boardingStatus === 'Izin Keluar'
                    ? 'warning'
                    : 'info'
                }
              />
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
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { GradeCircleBadge } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 5. Laporan Akademik & Tahfidz — Pimpinan (app/(pimpinan)/academic-reports.tsx)
 * Menampilkan capaian rata-rata nilai kurikulum ganda dan progres tahfidz per santri (FR-034).
 */
export default function PimpinanAcademicReportsScreen() {
  const { students } = useApp();

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Laporan Akademik & Tahfidz"
        subtitle="Evaluasi Kurikulum Formal, Diniyah & Halaqah"
        showBack={true}
        fallbackRoute="/(pimpinan)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Capaian Akademik & Tahfidz per Santri</Text>
        {students.map((s) => (
          <View key={s.id} style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{s.name}</Text>
              <Text style={styles.meta}>Kelas: {s.className}</Text>
              <Text style={styles.meta}>
                Capaian Tahfidz: {s.completedJuz} / {s.targetJuz} Juz ({s.lastTahfidz})
              </Text>
              <Text style={styles.meta}>Rata-rata Nilai Gabungan: {s.averageGrade}</Text>
            </View>
            <GradeCircleBadge
              value={s.averageGrade >= 90 ? 'A' : 'B+'}
              caption="Predikat"
            />
          </View>
        ))}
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
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

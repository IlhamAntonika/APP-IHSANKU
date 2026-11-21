import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { SegmentedTabs } from '../../components/forms/AppForms';
import { GradeCircleBadge } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

/**
 * 3. Ringkasan Akademik — Wali Santri (app/(wali)/academic.tsx)
 * Mengadopsi desain halaman KHS & Transkrip pada referensi ZIP (12.47.38 (2).jpeg & 12.47.38 (3).jpeg).
 */
export default function WaliAcademicScreen() {
  const { students, grades } = useApp();
  const child = students[0];
  const [curriculumFilter, setCurriculumFilter] = useState('Semua');

  const childGrades = grades.filter(
    (g) =>
      g.studentId === child.id &&
      (curriculumFilter === 'Semua' || g.curriculum === curriculumFilter)
  );

  const totalJp = childGrades.reduce((acc, g) => acc + g.sksOrJp, 0);
  const avgScore =
    childGrades.length > 0
      ? (childGrades.reduce((acc, g) => acc + g.score, 0) / childGrades.length).toFixed(1)
      : '0.0';

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Ringkasan Akademik"
        subtitle={`Rapor Formal & Diniyah • ${child.name}`}
        showBack={true}
        fallbackRoute="/(wali)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Banner Ringkasan Semester (Mengadopsi Banner KHS Referensi ZIP) */}
        <View style={styles.summaryBanner}>
          <Text style={styles.semesterLabel}>Semester</Text>
          <Text style={styles.semesterValue}>Ganjil 2026/2027</Text>
          <View style={styles.bannerDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryMetricLabel}>Total Beban Jam Pelajaran (JP)</Text>
            <Text style={styles.summaryMetricValue}>{totalJp} JP</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryMetricLabel}>Rata-Rata Nilai Gabungan</Text>
            <Text style={styles.summaryMetricValue}>{avgScore} / 100</Text>
          </View>
        </View>

        <SegmentedTabs
          options={['Semua', 'Diniyah', 'Formal']}
          selected={curriculumFilter}
          onSelect={setCurriculumFilter}
        />

        {childGrades.map((item) => (
          <View key={item.id} style={styles.gradeCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.subjectName}>{item.subjectName}</Text>
              <Text style={styles.metaText}>
                Kode Mata Pelajaran: <Text style={styles.bold}>{item.subjectCode}</Text>
              </Text>
              <Text style={styles.metaText}>
                Kurikulum: <Text style={styles.bold}>{item.curriculum}</Text> • Jumlah JP:{' '}
                <Text style={styles.bold}>{item.sksOrJp}</Text>
              </Text>
              <Text style={styles.metaText}>
                Nilai Angka: <Text style={styles.bold}>{item.score}</Text> ({item.semester})
              </Text>
              <Text style={styles.noteText}>Catatan Ustadz: {item.notes}</Text>
            </View>
            <GradeCircleBadge value={item.gradeLetter} caption="Nilai" />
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
  summaryBanner: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  semesterLabel: {
    fontSize: 12,
    color: Colors.primaryLight,
  },
  semesterValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textOnPrimary,
    marginTop: 2,
  },
  bannerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  summaryMetricLabel: {
    fontSize: 13,
    color: Colors.primaryLight,
  },
  summaryMetricValue: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textOnPrimary,
  },
  gradeCard: {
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
  subjectName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  bold: {
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  noteText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.primary,
    marginTop: 4,
  },
});

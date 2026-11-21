import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { StatusBadge } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 5. Riwayat Kedisiplinan — Wali Santri (app/(wali)/discipline.tsx)
 * Menampilkan skor kedisiplinan anak, kepatuhan mutaba'ah yaumiyah, dan riwayat pembinaan asrama (FR-017).
 */
export default function WaliDisciplineHistoryScreen() {
  const { students, violations } = useApp();
  const child = students[0];
  const childViolations = violations.filter((v) => v.studentId === child.id);

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Riwayat Kedisiplinan"
        subtitle={`Pembinaan Akhlak & Asrama • ${child.name}`}
        showBack={true}
        fallbackRoute="/(wali)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Skor Kedisiplinan Kesantrian</Text>
          <Text style={styles.scoreBig}>{child.disciplineScore} / 100</Text>
          <Text style={styles.summaryDesc}>
            Predikat Akhlak & Ketaatan Aturan: Sangat Baik (Mutaba&apos;ah Yaumiyah {child.mutabaahRate}%)
          </Text>
        </View>

        <Text style={styles.sectionHeader}>Catatan Pembinaan Asrama</Text>
        {childViolations.map((v) => (
          <View key={v.id} style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.vTitle}>{v.title}</Text>
              <StatusBadge
                label={`${v.category} (-${v.points} Poin)`}
                tone={v.category === 'Ringan' ? 'info' : 'warning'}
              />
            </View>
            <Text style={styles.metaText}>Tanggal: {v.date}</Text>
            <Text style={styles.metaText}>Tindakan Pembinaan: {v.actionTaken}</Text>
            <Text style={styles.metaText}>Musyrif Pembina: {v.recordedBy}</Text>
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
  summaryCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  summaryTitle: {
    fontSize: 13,
    color: Colors.primaryLight,
    fontWeight: '600',
  },
  scoreBig: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textOnPrimary,
    marginVertical: 4,
  },
  summaryDesc: {
    fontSize: 12,
    color: Colors.primaryLight,
  },
  sectionHeader: {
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
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  vTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

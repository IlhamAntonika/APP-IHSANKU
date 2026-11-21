import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { SegmentedTabs } from '../../components/forms/AppForms';
import { GradeCircleBadge, StatusBadge } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 4. Progres Tahfidz — Wali Santri (app/(wali)/tahfidz.tsx)
 * Menampilkan grafik batang progres juz (mengadopsi 12.47.40 (1).jpeg) dan riwayat setoran Ziyadah/Murajaah anak.
 */
export default function WaliTahfidzProgressScreen() {
  const { students, tahfidzRecords } = useApp();
  const child = students[0];
  const [filterType, setFilterType] = useState('Semua');

  const records = tahfidzRecords.filter(
    (r) =>
      r.studentId === child.id && (filterType === 'Semua' || r.type === filterType)
  );

  const juzProgress = [
    { label: 'Juz 30 (Juz Amma)', percent: 100, status: 'Tuntas (Mumtaz)' },
    { label: 'Juz 29 (Tabarak)', percent: 85, status: 'Sedang Berjalan (QS. Al-Mulk)' },
    { label: 'Juz 28 (Qad Sami\'allah)', percent: 45, status: 'Sedang Berjalan' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Progres Tahfidz Al-Qur'an"
        subtitle={`Capaian Hafalan • ${child.name}`}
        showBack={true}
        fallbackRoute="/(wali)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Kartu Grafik Batang Progres Juz (Mengadopsi pola Indeks Prestasi pada 12.47.40 (1).jpeg) */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.sectionTitle}>Capaian Target Hafalan</Text>
            <Text style={styles.targetHighlight}>
              {child.completedJuz} / {child.targetJuz} Juz
            </Text>
          </View>
          {juzProgress.map((jp) => (
            <View key={jp.label} style={styles.barGroup}>
              <View style={styles.barLabelRow}>
                <Text style={styles.barLabel}>{jp.label}</Text>
                <Text style={styles.barPercent}>{jp.percent}%</Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${jp.percent}%` }]} />
              </View>
              <Text style={styles.barCaption}>{jp.status}</Text>
            </View>
          ))}
        </View>

        <SegmentedTabs
          options={['Semua', 'Ziyadah', 'Murajaah']}
          selected={filterType}
          onSelect={setFilterType}
        />

        {records.map((rec) => (
          <View key={rec.id} style={styles.recordCard}>
            <View style={{ flex: 1 }}>
              <View style={styles.topBadgeRow}>
                <StatusBadge
                  label={rec.type}
                  tone={rec.type === 'Ziyadah' ? 'success' : 'info'}
                />
                <Text style={styles.dateText}>{rec.date}</Text>
              </View>
              <Text style={styles.surahTitle}>
                Juz {rec.juz} • {rec.surah} (Ayat {rec.ayahStart}–{rec.ayahEnd})
              </Text>
              <Text style={styles.notesText}>Evaluasi: {rec.notes}</Text>
              <Text style={styles.ustadzText}>Disimak oleh: {rec.ustadzName}</Text>
            </View>
            <GradeCircleBadge
              value={rec.predicate === 'Mumtaz' ? 'A+' : 'A'}
              caption={rec.predicate}
            />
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
  progressCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  targetHighlight: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
  },
  barGroup: {
    marginBottom: Spacing.md,
  },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  barPercent: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  barTrack: {
    height: 10,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: 10,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  barCaption: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  recordCard: {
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
  topBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  surahTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  notesText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  ustadzText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 4,
  },
});

import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { SegmentedTabs } from '../../components/forms/AppForms';
import { GradeCircleBadge, StatusBadge } from '../../components/cards/AppCards';
import { LIST_PERF_PROPS } from '../../components/common/listConfig';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

/**
 * 8. Riwayat Tahfidz — Ustadz (app/(ustadz)/tahfidz-history.tsx)
 * Menampilkan seluruh riwayat setoran Ziyadah & Murajaah yang telah dicatat (FR-014).
 */
export default function UstadzTahfidzHistoryScreen() {
  const { tahfidzRecords } = useApp();
  const [filterType, setFilterType] = useState('Semua');

  const filtered = useMemo(
    () => tahfidzRecords.filter((rec) => filterType === 'Semua' || rec.type === filterType),
    [tahfidzRecords, filterType]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Riwayat Setoran Tahfidz"
        subtitle="Log Ziyadah & Murajaah Santri"
        showBack={true}
        fallbackRoute="/(ustadz)/dashboard"
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={filtered}
        keyExtractor={(item) => item.id}
        {...LIST_PERF_PROPS}
        ListHeaderComponent={
          <SegmentedTabs
            options={['Semua', 'Ziyadah', 'Murajaah']}
            selected={filterType}
            onSelect={setFilterType}
          />
        }
        renderItem={({ item: rec }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeLine}>
                <StatusBadge
                  label={rec.type}
                  tone={rec.type === 'Ziyadah' ? 'success' : 'info'}
                />
                <Text style={styles.dateText}>{rec.date}</Text>
              </View>
              <Text style={styles.studentName}>{rec.studentName}</Text>
              <Text style={styles.surahText}>
                Juz {rec.juz} • {rec.surah} (Ayat {rec.ayahStart}–{rec.ayahEnd})
              </Text>
              <Text style={styles.notesText}>{rec.notes}</Text>
              <Text style={styles.syncStatus}>
                {rec.syncStatus === 'synced'
                  ? '✓ Tersinkronisasi'
                  : '⏱ Tersimpan Lokal (Menunggu Sinkronisasi)'}
              </Text>
            </View>
            <GradeCircleBadge
              value={rec.predicate === 'Mumtaz' ? 'A+' : rec.predicate === 'Jayyid Jiddan' ? 'A' : 'B+'}
              caption={rec.predicate}
            />
          </View>
        )}
      />

      <RoleBottomNav role="ustadz" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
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
  badgeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 6,
  },
  dateText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  surahText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginTop: 2,
  },
  notesText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  syncStatus: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 4,
  },
});

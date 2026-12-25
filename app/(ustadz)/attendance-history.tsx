import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { SegmentedTabs } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { LIST_PERF_PROPS } from '../../components/common/listConfig';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

/**
 * 7. Riwayat Presensi — Ustadz (app/(ustadz)/attendance-history.tsx)
 * Menampilkan riwayat presensi yang telah dicatat oleh Ustadz beserta status sinkronisasi (FR-010).
 */
export default function UstadzAttendanceHistoryScreen() {
  const { attendances } = useApp();
  const [filterCat, setFilterCat] = useState('Semua');

  const filtered = useMemo(
    () => attendances.filter((a) => filterCat === 'Semua' || a.category === filterCat),
    [attendances, filterCat]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Riwayat Presensi"
        subtitle="Log Kehadiran Halaqah, Diniyah & Formal"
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
            options={['Semua', 'Halaqah', 'Diniyah', 'Formal']}
            selected={filterCat}
            onSelect={setFilterCat}
          />
        }
        renderItem={({ item }) => {
          const tone =
            item.status === 'Hadir'
              ? 'success'
              : item.status === 'Alfa'
              ? 'error'
              : 'warning';
          return (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName}>{item.studentName}</Text>
                  <Text style={styles.sessionText}>{item.sessionName}</Text>
                </View>
                <StatusBadge label={item.status} tone={tone} />
              </View>
              <View style={styles.divider} />
              <Text style={styles.metaText}>🗓 {item.date}</Text>
              <Text style={styles.metaText}>📝 Catatan: {item.notes}</Text>
              <Text style={styles.syncText}>
                Status Data:{' '}
                {item.syncStatus === 'synced'
                  ? '✓ Tersinkronisasi ke Server'
                  : '⏱ Tersimpan Lokal (Menunggu Sinkronisasi)'}
              </Text>
            </View>
          );
        }}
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
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  studentName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sessionText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  syncText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 4,
  },
});

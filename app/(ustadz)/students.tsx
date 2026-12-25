import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { AppInput, SegmentedTabs } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { EmptyState } from '../../components/common/StateViews';
import { LIST_PERF_PROPS } from '../../components/common/listConfig';
import { Student } from '../../data/mockData';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

const StudentRow = React.memo(function StudentRow({
  student,
  onOpen,
}: {
  student: Student;
  onOpen: (studentId: string) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.studentCard}
      onPress={() => onOpen(student.id)}
      accessibilityRole="button"
      accessibilityLabel={`Lihat detail santri ${student.name}`}
    >
      <View style={styles.cardTopRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.studentName}>{student.name}</Text>
          <Text style={styles.studentMeta}>
            NIS: {student.nis} • {student.className}
          </Text>
        </View>
        <StatusBadge label={`${student.completedJuz}/${student.targetJuz} Juz`} tone="success" />
      </View>
      <View style={styles.divider} />
      <View style={styles.bottomMetaRow}>
        <Text style={styles.metaItem}>📖 {student.lastTahfidz}</Text>
        <Text style={styles.detailLink}>Detail Santri ›</Text>
      </View>
    </TouchableOpacity>
  );
});

/**
 * 2. Daftar Santri — Ustadz (app/(ustadz)/students.tsx)
 * Memfasilitasi pencarian santri binaan dan navigasi ke Detail Santri (FR-007).
 */
export default function UstadzStudentsScreen() {
  const router = useRouter();
  const { students } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('Semua');

  const filteredStudents = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return students.filter((s) => {
      const matchesSearch = s.name.toLowerCase().includes(query) || s.nis.includes(searchQuery);
      const matchesClass =
        classFilter === 'Semua' || s.className.toLowerCase().includes(classFilter.toLowerCase());
      return matchesSearch && matchesClass;
    });
  }, [students, searchQuery, classFilter]);

  const handleOpenStudent = useCallback(
    (studentId: string) => {
      router.push({
        pathname: '/(ustadz)/student-detail',
        params: { studentId },
      } as any);
    },
    [router]
  );

  const header = (
    <>
      <AppInput
        label="Cari Nama atau NIS Santri"
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Ketik nama santri atau NIS..."
      />

      <SegmentedTabs
        options={['Semua', 'VIII-A', 'IX-B']}
        selected={classFilter}
        onSelect={setClassFilter}
      />
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Daftar Santri Binaan"
        subtitle="Kelas Formal, Diniyah & Halaqah"
        showBack={true}
        fallbackRoute="/(ustadz)/dashboard"
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={filteredStudents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <StudentRow student={item} onOpen={handleOpenStudent} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            title="Santri Tidak Ditemukan"
            description="Tidak ada data santri yang cocok dengan kata kunci pencarian Anda."
            actionLabel="Reset Pencarian"
            onActionPress={() => {
              setSearchQuery('');
              setClassFilter('Semua');
            }}
          />
        }
        {...LIST_PERF_PROPS}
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
  studentCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  studentName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  studentMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  bottomMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaItem: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
    flex: 1,
  },
  detailLink: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
});

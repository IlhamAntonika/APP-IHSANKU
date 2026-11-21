import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { AppInput, AppButton, SegmentedTabs } from '../../components/forms/AppForms';
import { SuccessBanner } from '../../components/common/StateViews';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

type AttendanceStatus = 'Hadir' | 'Izin' | 'Sakit' | 'Alfa';

/**
 * 4. Presensi Santri — Ustadz (app/(ustadz)/attendance.tsx)
 * Mencatat kehadiran santri per sesi kelas/halaqah dengan dukungan Mode Offline (FR-009).
 */
export default function UstadzAttendanceScreen() {
  const router = useRouter();
  const { students, saveBatchAttendance } = useApp();

  const [category, setCategory] = useState<'Halaqah' | 'Diniyah' | 'Formal'>('Halaqah');
  const [sessionName, setSessionName] = useState('Halaqah Tahfidz Subuh (Masjid Al-Ihsan)');
  const [notes, setNotes] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>(() => {
    const initial: Record<string, AttendanceStatus> = {};
    students.forEach((s) => {
      initial[s.id] = 'Hadir';
    });
    return initial;
  });

  const handleMarkAllPresent = () => {
    const updated: Record<string, AttendanceStatus> = {};
    students.forEach((s) => {
      updated[s.id] = 'Hadir';
    });
    setStatusMap(updated);
  };

  const handleSetStatus = (studentId: string, status: AttendanceStatus) => {
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAttendance = () => {
    saveBatchAttendance(sessionName, category, statusMap, notes);
    setSavedNotice(
      `Presensi untuk sesi "${sessionName}" (${students.length} santri) berhasil disimpan.`
    );
  };

  const statusOptions: AttendanceStatus[] = ['Hadir', 'Izin', 'Sakit', 'Alfa'];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Presensi Santri"
        subtitle="Input Kehadiran Halaqah & Kelas"
        showBack={true}
        fallbackRoute="/(ustadz)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        {savedNotice ? (
          <SuccessBanner message={savedNotice} onDismiss={() => setSavedNotice('')} />
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Pilih Kategori & Sesi Pertemuan</Text>
          <SegmentedTabs
            options={['Halaqah', 'Diniyah', 'Formal']}
            selected={category}
            onSelect={(opt) => {
              const cat = opt as 'Halaqah' | 'Diniyah' | 'Formal';
              setCategory(cat);
              if (cat === 'Halaqah') setSessionName('Halaqah Tahfidz Subuh (Masjid Al-Ihsan)');
              if (cat === 'Diniyah') setSessionName('Fiqih Muamalah Wustha 2 (Gedung B R.201)');
              if (cat === 'Formal') setSessionName('Matematika Terpadu VIII-A (Gedung A R.104)');
            }}
          />

          <AppInput
            label="Nama Sesi / Mata Pelajaran"
            value={sessionName}
            onChangeText={setSessionName}
          />
          <AppInput
            label="Catatan Pertemuan (Opsional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Contoh: Tasmi' Juz 29 berjalan tertib"
          />
        </View>

        <View style={styles.card}>
          <View style={styles.listHeaderRow}>
            <Text style={styles.sectionTitle}>2. Status Kehadiran Santri</Text>
            <TouchableOpacity
              style={styles.markAllBtn}
              onPress={handleMarkAllPresent}
              accessibilityRole="button"
              accessibilityLabel="Tandakan semua santri hadir"
            >
              <Text style={styles.markAllBtnText}>✓ Semua Hadir</Text>
            </TouchableOpacity>
          </View>

          {students.map((student) => {
            const currentStatus = statusMap[student.id] || 'Hadir';
            return (
              <View key={student.id} style={styles.studentRow}>
                <Text style={styles.studentName}>{student.name}</Text>
                <Text style={styles.studentSub}>
                  NIS: {student.nis} • {student.roomNumber}
                </Text>
                <View style={styles.chipRow}>
                  {statusOptions.map((st) => {
                    const active = currentStatus === st;
                    return (
                      <TouchableOpacity
                        key={st}
                        style={[styles.statusChip, active && styles.statusChipActive]}
                        onPress={() => handleSetStatus(student.id, st)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: active }}
                        accessibilityLabel={`${student.name} status ${st}`}
                      >
                        <Text
                          style={[styles.statusChipText, active && styles.statusChipTextActive]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            );
          })}

          <AppButton title="Simpan Presensi Sesi Ini" onPress={handleSaveAttendance} />
          <AppButton
            title="Lihat Riwayat Presensi →"
            variant="secondary"
            onPress={() => router.push('/(ustadz)/attendance-history' as any)}
          />
        </View>
      </ScrollView>

      <RoleBottomNav role="ustadz" />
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
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  markAllBtn: {
    minHeight: 38,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    justifyContent: 'center',
  },
  markAllBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  studentRow: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    marginBottom: Spacing.xs,
  },
  studentName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  studentSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  statusChip: {
    flex: 1,
    minHeight: TouchTarget.minSize,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statusChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  statusChipTextActive: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
});

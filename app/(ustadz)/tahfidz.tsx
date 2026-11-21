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

type PredicateType = 'Mumtaz' | 'Jayyid Jiddan' | 'Jayyid' | 'Maqbul';

/**
 * 6. Input Setoran Tahfidz — Ustadz (app/(ustadz)/tahfidz.tsx)
 * Mencatat setoran hafalan Ziyadah dan Murajaah beserta Juz, Surah, Ayat, dan Predikat (FR-013).
 */
export default function UstadzTahfidzInputScreen() {
  const router = useRouter();
  const { students, addTahfidzRecord } = useApp();

  const [selectedStudentId, setSelectedStudentId] = useState(students[0].id);
  const [type, setType] = useState<'Ziyadah' | 'Murajaah'>('Ziyadah');
  const [juz, setJuz] = useState('29');
  const [surah, setSurah] = useState('QS. Al-Qalam');
  const [ayahStart, setAyahStart] = useState('1');
  const [ayahEnd, setAyahEnd] = useState('25');
  const [predicate, setPredicate] = useState<PredicateType>('Mumtaz');
  const [notes, setNotes] = useState('Bacaan tartil, makhraj dan hukum tajwid terjaga.');
  const [errorText, setErrorText] = useState('');
  const [savedBanner, setSavedBanner] = useState('');

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0];
  const predicates: PredicateType[] = ['Mumtaz', 'Jayyid Jiddan', 'Jayyid', 'Maqbul'];

  const handleSaveTahfidz = () => {
    const j = Number(juz);
    const start = Number(ayahStart);
    const end = Number(ayahEnd);

    if (!surah.trim() || isNaN(j) || j < 1 || j > 30) {
      setErrorText('Juz harus bernilai 1–30 dan nama Surah wajib diisi.');
      return;
    }
    if (isNaN(start) || isNaN(end) || start < 1 || end < start) {
      setErrorText('Ayat akhir harus lebih besar atau sama dengan ayat awal.');
      return;
    }

    setErrorText('');
    addTahfidzRecord({
      studentId: selectedStudentId,
      type,
      juz: j,
      surah: surah.trim(),
      ayahStart: start,
      ayahEnd: end,
      predicate,
      notes,
    });
    setSavedBanner(
      `Setoran ${type} ${selectedStudent.name} (${surah} ayat ${start}–${end}) berhasil dicatat.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Input Setoran Tahfidz"
        subtitle="Pencatatan Ziyadah & Murajaah"
        showBack={true}
        fallbackRoute="/(ustadz)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        {savedBanner ? (
          <SuccessBanner message={savedBanner} onDismiss={() => setSavedBanner('')} />
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Pilih Santri Halaqah</Text>
          <View style={styles.studentChipList}>
            {students.map((s) => {
              const active = s.id === selectedStudentId;
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.studentChip, active && styles.studentChipActive]}
                  onPress={() => setSelectedStudentId(s.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={`Pilih santri ${s.name}`}
                >
                  <Text style={[styles.studentChipText, active && styles.studentChipTextActive]}>
                    {s.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.lastRecordBanner}>
            <Text style={styles.lastRecordLabel}>Batas Setoran Terakhir {selectedStudent.name}:</Text>
            <Text style={styles.lastRecordValue}>{selectedStudent.lastTahfidz}</Text>
          </View>

          <Text style={styles.sectionTitle}>2. Detail Setoran Hafalan</Text>
          <SegmentedTabs
            options={['Ziyadah', 'Murajaah']}
            selected={type}
            onSelect={(opt) => setType(opt as 'Ziyadah' | 'Murajaah')}
          />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <AppInput
                label="Juz (1–30)"
                value={juz}
                onChangeText={setJuz}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 2 }}>
              <AppInput
                label="Nama Surah"
                value={surah}
                onChangeText={setSurah}
                placeholder="Contoh: QS. Al-Mulk"
                errorText={errorText}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <AppInput
                label="Ayat Awal"
                value={ayahStart}
                onChangeText={setAyahStart}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppInput
                label="Ayat Akhir"
                value={ayahEnd}
                onChangeText={setAyahEnd}
                keyboardType="numeric"
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Predikat Kelancaran & Tajwid</Text>
          <View style={styles.predicateRow}>
            {predicates.map((pred) => {
              const active = predicate === pred;
              return (
                <TouchableOpacity
                  key={pred}
                  style={[styles.predChip, active && styles.predChipActive]}
                  onPress={() => setPredicate(pred)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={`Predikat ${pred}`}
                >
                  <Text style={[styles.predChipText, active && styles.predChipTextActive]}>
                    {pred}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <AppInput
            label="Catatan Tajwid & Makharijul Huruf"
            value={notes}
            onChangeText={setNotes}
            multiline
          />

          <AppButton title="Simpan Setoran Tahfidz" onPress={handleSaveTahfidz} />
          <AppButton
            title="Lihat Riwayat Tahfidz →"
            variant="secondary"
            onPress={() => router.push('/(ustadz)/tahfidz-history' as any)}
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
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  studentChipList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  studentChip: {
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  studentChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  studentChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  studentChipTextActive: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
  lastRecordBanner: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.successBorder,
  },
  lastRecordLabel: {
    fontSize: 12,
    color: Colors.primaryDark,
    fontWeight: '600',
  },
  lastRecordValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  fieldLabel: {
    ...Typography.label,
    marginBottom: 6,
  },
  predicateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  predChip: {
    minHeight: TouchTarget.minSize,
    paddingHorizontal: 14,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  predChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  predChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  predChipTextActive: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
});

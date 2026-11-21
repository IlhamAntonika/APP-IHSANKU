import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { AppInput, AppButton, SegmentedTabs } from '../../components/forms/AppForms';
import { GradeCircleBadge } from '../../components/cards/AppCards';
import { SuccessBanner } from '../../components/common/StateViews';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 5. Input Nilai — Ustadz (app/(ustadz)/grades.tsx)
 * Menginput nilai kurikulum ganda (Diniyah & Formal) serta menampilkan kartu nilai ber-badge melingkar sesuai referensi ZIP (12.47.38 (2).jpeg).
 */
export default function UstadzGradesScreen() {
  const { students, grades, addGradeRecord } = useApp();

  const [selectedStudentId, setSelectedStudentId] = useState(students[0].id);
  const [curriculum, setCurriculum] = useState<'Diniyah' | 'Formal'>('Diniyah');
  const [subjectCode, setSubjectCode] = useState('DIN-210');
  const [subjectName, setSubjectName] = useState('Hadits Arba\'in Nawawiyah');
  const [sksOrJp, setSksOrJp] = useState('4');
  const [score, setScore] = useState('93');
  const [notes, setNotes] = useState('Hafal matan hadits dan memahami syarah dengan baik.');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSaveGrade = () => {
    const numericScore = Number(score);
    if (!subjectName.trim() || isNaN(numericScore) || numericScore < 0 || numericScore > 100) {
      setErrorMsg('Nama mata pelajaran wajib diisi dan nilai harus berada di antara 0–100.');
      return;
    }
    setErrorMsg('');
    addGradeRecord({
      studentId: selectedStudentId,
      curriculum,
      subjectCode: subjectCode.trim() || 'MAPEL-01',
      subjectName: subjectName.trim(),
      sksOrJp: Number(sksOrJp) || 2,
      score: numericScore,
      notes,
    });
    setSuccessMsg(`Nilai ${subjectName} (${numericScore}) berhasil disimpan dan terhubung ke Portal Wali.`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Input Nilai Akademik"
        subtitle="Kurikulum Formal & Madrasah Diniyah"
        showBack={true}
        fallbackRoute="/(ustadz)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        {successMsg ? (
          <SuccessBanner message={successMsg} onDismiss={() => setSuccessMsg('')} />
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Pilih Santri & Jenis Kurikulum</Text>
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

          <SegmentedTabs
            options={['Diniyah', 'Formal']}
            selected={curriculum}
            onSelect={(opt) => setCurriculum(opt as 'Diniyah' | 'Formal')}
          />

          <AppInput
            label="Kode Mata Pelajaran / Kitab"
            value={subjectCode}
            onChangeText={setSubjectCode}
          />
          <AppInput
            label="Nama Mata Pelajaran / Kitab"
            value={subjectName}
            onChangeText={setSubjectName}
            errorText={errorMsg}
          />
          <View style={styles.twoColRow}>
            <View style={{ flex: 1 }}>
              <AppInput
                label="Jumlah JP / SKS"
                value={sksOrJp}
                onChangeText={setSksOrJp}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppInput
                label="Nilai Angka (0–100)"
                value={score}
                onChangeText={setScore}
                keyboardType="numeric"
              />
            </View>
          </View>
          <AppInput
            label="Catatan Evaluasi Pengajar"
            value={notes}
            onChangeText={setNotes}
            multiline
          />

          <AppButton title="Simpan Nilai Santri" onPress={handleSaveGrade} />
        </View>

        <Text style={styles.listHeader}>Daftar Nilai Tercatat (Format KHS Referensi)</Text>
        {grades.map((g) => (
          <View key={g.id} style={styles.gradeCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.gradeSubject}>{g.subjectName}</Text>
              <Text style={styles.gradeMeta}>
                Santri: <Text style={styles.bold}>{g.studentName}</Text>
              </Text>
              <Text style={styles.gradeMeta}>
                Kode: <Text style={styles.bold}>{g.subjectCode}</Text> • Kurikulum:{' '}
                <Text style={styles.bold}>{g.curriculum}</Text>
              </Text>
              <Text style={styles.gradeMeta}>
                Beban: <Text style={styles.bold}>{g.sksOrJp} JP</Text> • Skor:{' '}
                <Text style={styles.bold}>{g.score}</Text>
              </Text>
              <Text style={styles.gradeNotes}>{g.notes}</Text>
            </View>
            <GradeCircleBadge value={g.gradeLetter} caption="Nilai" />
          </View>
        ))}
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
  twoColRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  listHeader: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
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
  gradeSubject: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  gradeMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  bold: {
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  gradeNotes: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 4,
    fontWeight: '500',
  },
});

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import {
  AppInput,
  AppButton,
  SegmentedTabs,
  ConfirmModal,
} from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { SuccessBanner } from '../../components/common/StateViews';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 4. Pencatatan Pelanggaran — Musyrif (app/(musyrif)/violations.tsx)
 * Mencatat pelanggaran kedisiplinan santri dengan Dialog Konfirmasi Keamanan UI/UX (FR-016, NFR-009).
 */
export default function MusyrifViolationsScreen() {
  const { students, violations, addViolationRecord } = useApp();

  const [selectedStudentId, setSelectedStudentId] = useState(students[0].id);
  const [category, setCategory] = useState<'Ringan' | 'Sedang' | 'Berat'>('Ringan');
  const [title, setTitle] = useState('Terlambat Mengikuti Apel Kebersihan Kamar Pagi');
  const [actionTaken, setActionTaken] = useState(
    'Pembinaan lisan dan tugas merapikan rak sepatu asrama.'
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0];

  const handleOpenConfirm = () => {
    if (!title.trim() || !actionTaken.trim()) {
      setErrorMsg('Deskripsi pelanggaran dan tindakan pembinaan wajib diisi.');
      return;
    }
    setErrorMsg('');
    setShowConfirm(true);
  };

  const handleConfirmSave = () => {
    setShowConfirm(false);
    addViolationRecord({
      studentId: selectedStudentId,
      title: title.trim(),
      category,
      actionTaken: actionTaken.trim(),
    });
    setSavedBanner(
      `Catatan pembinaan (${category}) untuk ${selectedStudent.name} berhasil disimpan dan dikirim ke Portal Wali.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Pencatatan Pelanggaran"
        subtitle="Kedisiplinan & Ta'zir Edukatif Asrama"
        showBack={true}
        fallbackRoute="/(musyrif)/dashboard"
      />

      <ConfirmModal
        visible={showConfirm}
        title="Konfirmasi Pencatatan Kedisiplinan"
        message={`Apakah Anda yakin ingin mencatat pelanggaran kategori ${category} untuk ${selectedStudent.name}? Catatan ini akan mengurangi poin disiplin dan mengirimkan notifikasi ke Wali Santri.`}
        confirmLabel="Ya, Catat & Kirim"
        onConfirm={handleConfirmSave}
        onCancel={() => setShowConfirm(false)}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        {savedBanner ? (
          <SuccessBanner message={savedBanner} onDismiss={() => setSavedBanner('')} />
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Pilih Santri & Kategori Pelanggaran</Text>
          <View style={styles.chipWrap}>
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
            options={['Ringan', 'Sedang', 'Berat']}
            selected={category}
            onSelect={(opt) => setCategory(opt as 'Ringan' | 'Sedang' | 'Berat')}
          />

          <AppInput
            label="Nama / Jenis Pelanggaran Kedisiplinan"
            value={title}
            onChangeText={setTitle}
            errorText={errorMsg}
          />
          <AppInput
            label="Tindakan Pembinaan / Ta'zir Edukatif"
            value={actionTaken}
            onChangeText={setActionTaken}
            multiline
          />

          <AppButton title="Simpan Catatan Pelanggaran" onPress={handleOpenConfirm} />
        </View>

        <Text style={styles.listHeader}>Log Kedisiplinan Asrama Terbaru</Text>
        {violations.map((v) => (
          <View key={v.id} style={styles.violationCard}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.vStudent}>
                  {v.studentName} ({v.roomNumber})
                </Text>
                <Text style={styles.vTitle}>{v.title}</Text>
              </View>
              <StatusBadge
                label={`${v.category} (-${v.points})`}
                tone={
                  v.category === 'Ringan'
                    ? 'info'
                    : v.category === 'Sedang'
                    ? 'warning'
                    : 'error'
                }
              />
            </View>
            <Text style={styles.vAction}>Pembinaan: {v.actionTaken}</Text>
            <Text style={styles.vDate}>
              {v.date} • Oleh: {v.recordedBy}
            </Text>
          </View>
        ))}
      </ScrollView>

      <RoleBottomNav role="musyrif" />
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
  chipWrap: {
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
  listHeader: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  violationCard: {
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
    marginBottom: 4,
  },
  vStudent: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  vTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.error,
    marginTop: 2,
  },
  vAction: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  vDate: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
  },
});

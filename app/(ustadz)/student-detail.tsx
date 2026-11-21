import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { AppButton } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 3. Detail Santri — Ustadz (app/(ustadz)/student-detail.tsx)
 * Mengadopsi pola halaman profil referensi ZIP (12.47.39.jpeg) dengan informasi akademik & tahfidz lengkap.
 */
export default function UstadzStudentDetailScreen() {
  const router = useRouter();
  const { studentId } = useLocalSearchParams<{ studentId?: string }>();
  const { students } = useApp();

  const student = students.find((s) => s.id === studentId) || students[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Detail Santri"
        subtitle={student.name}
        showBack={true}
        fallbackRoute="/(ustadz)/students"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCenterCard}>
          <View style={styles.avatarBig}>
            <Text style={styles.avatarBigText}>
              {student.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')}
            </Text>
          </View>
          <Text style={styles.studentName}>{student.name}</Text>
          <Text style={styles.studentNis}>
            NIS: {student.nis} • {student.className}
          </Text>
          <View style={styles.badgeRow}>
            <StatusBadge label={`Kehadiran ${student.attendanceRate}%`} tone="success" />
            <StatusBadge label={`Rata-rata Nilai ${student.averageGrade}`} tone="info" />
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Informasi Akademik & Halaqah</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Pendidikan Formal</Text>
            <Text style={styles.infoValue}>{student.formalGrade}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Madrasah Diniyah</Text>
            <Text style={styles.infoValue}>{student.diniyahGrade}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Asrama & Kamar</Text>
            <Text style={styles.infoValue}>
              {student.dormitory} ({student.roomNumber})
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Capaian Tahfidz</Text>
            <Text style={styles.infoValue}>
              {student.completedJuz} dari Target {student.targetJuz} Juz
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Setoran Terakhir</Text>
            <Text style={styles.infoValue}>{student.lastTahfidz}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Mutaba&apos;ah Yaumiyah</Text>
            <Text style={styles.infoValue}>{student.mutabaahRate}% Terlaksana</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nama Wali Santri</Text>
            <Text style={styles.infoValue}>{student.waliName}</Text>
          </View>
        </View>

        <View style={styles.actionGroup}>
          <AppButton
            title="Input Setoran Tahfidz Santri Ini"
            onPress={() => router.push('/(ustadz)/tahfidz' as any)}
          />
          <AppButton
            title="Input Nilai Akademik Santri Ini"
            variant="secondary"
            onPress={() => router.push('/(ustadz)/grades' as any)}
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
  profileCenterCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarBig: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primarySoft,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  avatarBigText: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
  },
  studentName: {
    ...Typography.h2,
    textAlign: 'center',
  },
  studentNis: {
    ...Typography.bodySecondary,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  infoCard: {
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
  infoRow: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  actionGroup: {
    gap: Spacing.xs,
  },
});

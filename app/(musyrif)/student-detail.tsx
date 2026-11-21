import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { AppButton } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { TelephonyService } from '../../services/communication/telephonyService';
import { maskSensitivePhone } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 3. Detail Santri — Musyrif (app/(musyrif)/student-detail.tsx)
 * Menampilkan rincian pembinaan asrama, mutaba'ah yaumiyah, kesehatan, dan komunikasi Telephony ke Wali Santri.
 */
export default function MusyrifStudentDetailScreen() {
  const router = useRouter();
  const { studentId } = useLocalSearchParams<{ studentId?: string }>();
  const { students } = useApp();
  const [commFeedback, setCommFeedback] = useState('');

  const student = students.find((s) => s.id === studentId) || students[0];

  const handleCallWali = async () => {
    const res = await TelephonyService.openPhoneDialer(student.waliPhone, student.waliName);
    setCommFeedback(res.message);
  };

  const handleSmsWali = async () => {
    const res = await TelephonyService.openSmsComposer(
      student.waliPhone,
      `Assalamu'alaikum ${student.waliName}, saya Musyrif ${student.musyrifWali} menyampaikan informasi pembinaan Ananda ${student.name}.`,
      student.waliName
    );
    setCommFeedback(res.message);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Detail Santri Asrama"
        subtitle={`${student.name} • ${student.roomNumber}`}
        showBack={true}
        fallbackRoute="/(musyrif)/students"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nameTitle}>{student.name}</Text>
              <Text style={styles.subTitle}>
                NIS: {student.nis} • {student.dormitory} ({student.roomNumber})
              </Text>
            </View>
            <StatusBadge label={student.boardingStatus} tone="success" />
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Skor Kedisiplinan Kesantrian</Text>
            <Text style={styles.infoValue}>{student.disciplineScore} / 100 Poin</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Kepatuhan Mutaba&apos;ah Yaumiyah</Text>
            <Text style={styles.infoValue}>
              {student.mutabaahRate}% (Sholat Berjamaah 5 Waktu, Qiyamul Lail, Dzikir)
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status Kesehatan (UKS)</Text>
            <Text style={styles.infoValue}>{student.healthStatus}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Wali Santri & Kontak Darurat</Text>
            <Text style={styles.infoValue}>
              {student.waliName} ({maskSensitivePhone(student.waliPhone)})
            </Text>
          </View>

          <View style={styles.commBtnRow}>
            <View style={{ flex: 1 }}>
              <AppButton title="☎ Telepon Wali" onPress={handleCallWali} />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton title="✉ Kirim SMS Wali" variant="secondary" onPress={handleSmsWali} />
            </View>
          </View>
          {commFeedback ? <Text style={styles.commNotice}>{commFeedback}</Text> : null}
        </View>

        <AppButton
          title="Catat Pelanggaran / Pembinaan"
          onPress={() => router.push('/(musyrif)/violations' as any)}
        />
        <AppButton
          title="Ajukan Perizinan Keluar Asrama"
          variant="secondary"
          onPress={() => router.push('/(musyrif)/permission-request' as any)}
        />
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  nameTitle: {
    ...Typography.h2,
  },
  subTitle: {
    ...Typography.bodySecondary,
    marginTop: 2,
  },
  infoRow: {
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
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
  commBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  commNotice: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
});

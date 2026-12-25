import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { AppButton } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { SuccessBanner } from '../../components/common/StateViews';
import { LIST_PERF_PROPS } from '../../components/common/listConfig';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';

/**
 * 6. Persetujuan Perizinan — Musyrif (app/(musyrif)/permissions.tsx)
 * Menyetujui/menolak permohonan izin keluar serta memverifikasi waktu kembali/check-in santri ke asrama (FR-019).
 */
export default function MusyrifPermissionApprovalScreen() {
  const router = useRouter();
  const { permissions, updatePermissionStatus } = useApp();
  const [feedback, setFeedback] = useState('');

  const handleAction = (
    id: string,
    studentName: string,
    status: 'Disetujui' | 'Ditolak' | 'Sudah Kembali'
  ) => {
    updatePermissionStatus(id, status);
    setFeedback(`Status perizinan ${studentName} telah diperbarui menjadi "${status}".`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Persetujuan Perizinan"
        subtitle="Verifikasi Izin & Check-In Gerbang"
        showBack={true}
        fallbackRoute="/(musyrif)/dashboard"
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={permissions}
        keyExtractor={(item) => item.id}
        {...LIST_PERF_PROPS}
        ListHeaderComponent={
          <>
            <OfflineSyncBanner />

            {feedback ? (
              <SuccessBanner message={feedback} onDismiss={() => setFeedback('')} />
            ) : null}

            <AppButton
              title="+ Buat Pengajuan Perizinan Baru"
              variant="secondary"
              onPress={() => router.push('/(musyrif)/permission-request' as any)}
            />
          </>
        }
        renderItem={({ item: perm }) => (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.studentName}>
                  {perm.studentName} ({perm.roomNumber})
                </Text>
                <Text style={styles.typeReason}>
                  [{perm.type}] {perm.reason}
                </Text>
              </View>
              <StatusBadge
                label={perm.status}
                tone={
                  perm.status === 'Menunggu'
                    ? 'warning'
                    : perm.status === 'Disetujui'
                    ? 'info'
                    : perm.status === 'Sudah Kembali'
                    ? 'success'
                    : 'error'
                }
              />
            </View>

            <View style={styles.divider} />
            <Text style={styles.metaLine}>🗓 Keluar: {perm.startDate}</Text>
            <Text style={styles.metaLine}>⏱ Estimasi Kembali: {perm.endDate}</Text>
            <Text style={styles.metaLine}>👤 Penjemput: {perm.pickupPerson}</Text>
            <Text style={styles.checkpointLine}>📍 {perm.locationCheckpoint}</Text>

            {perm.status === 'Menunggu' && (
              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.approveBtn]}
                  onPress={() => handleAction(perm.id, perm.studentName, 'Disetujui')}
                  accessibilityRole="button"
                  accessibilityLabel={`Setujui izin ${perm.studentName}`}
                >
                  <Text style={styles.approveBtnText}>✓ Setujui Izin</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.rejectBtn]}
                  onPress={() => handleAction(perm.id, perm.studentName, 'Ditolak')}
                  accessibilityRole="button"
                  accessibilityLabel={`Tolak izin ${perm.studentName}`}
                >
                  <Text style={styles.rejectBtnText}>✕ Tolak</Text>
                </TouchableOpacity>
              </View>
            )}

            {perm.status === 'Disetujui' && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.checkInBtn]}
                onPress={() => handleAction(perm.id, perm.studentName, 'Sudah Kembali')}
                accessibilityRole="button"
                accessibilityLabel={`Konfirmasi ${perm.studentName} telah kembali ke asrama`}
              >
                <Text style={styles.approveBtnText}>
                  🏠 Konfirmasi Santri Kembali ke Asrama (Check-In)
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      <RoleBottomNav role="musyrif" />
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
    marginTop: Spacing.sm,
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
  typeReason: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  metaLine: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  checkpointLine: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 2,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  actionBtn: {
    flex: 1,
    minHeight: TouchTarget.minSize,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  approveBtn: {
    backgroundColor: Colors.primary,
  },
  rejectBtn: {
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  checkInBtn: {
    backgroundColor: Colors.success,
    marginTop: Spacing.md,
  },
  approveBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  rejectBtnText: {
    color: Colors.error,
    fontSize: 13,
    fontWeight: '700',
  },
});

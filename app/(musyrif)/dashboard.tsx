import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { InteractiveOnboarding } from '../../components/onboarding/InteractiveOnboarding';
import {
  RoleProfileCard,
  QuickMenuGrid,
  MetricSummaryRow,
  StatusBadge,
} from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 1. Dashboard Musyrif (app/(musyrif)/dashboard.tsx)
 * Menampilkan ringkasan pengawasan asrama, perizinan keluar-masuk aktif, dan menu cepat ke 6 sub-halaman Musyrif.
 */
export default function MusyrifDashboardScreen() {
  const router = useRouter();
  const { currentUser, students, permissions, violations } = useApp();

  const inDormCount = students.filter((s) => s.boardingStatus === 'Di Asrama').length;
  const outPermCount = students.filter((s) => s.boardingStatus === 'Izin Keluar').length;
  const pendingPermCount = permissions.filter((p) => p.status === 'Menunggu').length;

  const menuItems = [
    { label: 'Santri Asrama', icon: '👥', route: '/(musyrif)/students' },
    { label: 'Detail Santri', icon: '👤', route: '/(musyrif)/student-detail' },
    { label: 'Catat Disiplin', icon: '!', route: '/(musyrif)/violations' },
    { label: 'Ajukan Izin', icon: '📝', route: '/(musyrif)/permission-request' },
    {
      label: 'Persetujuan Izin',
      icon: '✓',
      route: '/(musyrif)/permissions',
      badgeText: pendingPermCount > 0 ? `${pendingPermCount}` : undefined,
    },
    { label: 'Riwayat Izin', icon: '≡', route: '/(musyrif)/permission-history' },
    { label: 'Patroli LBS', icon: '📍', route: '/(musyrif)/patrol-lbs' },
    { label: 'Lab Tahap 5', icon: '🚀', route: '/(shared)/tahap5-lab' },
    { label: 'Lab Tahap 4', icon: '🧪', route: '/(shared)/tahap4-lab' },
    { label: 'Lab Tahap 3', icon: '⚙', route: '/(shared)/tahap3-lab' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Dashboard Musyrif"
        subtitle="Kedisiplinan, Ibadah & Perizinan Asrama"
      />
      <InteractiveOnboarding role="musyrif" />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        <RoleProfileCard
          name={currentUser?.name || 'Ustadz Salman Al-Farisi'}
          identifier={currentUser?.identifier || 'NIP. 19981102 202201 1 012'}
          roleLabel="Musyrif / Pengasuh Asrama"
          unit={currentUser?.unit || 'Pembina Asrama Putra Gedung Al-Fath (Kamar 01–06)'}
          metaLeftLabel="Gedung Asrama :"
          metaLeftValue="Al-Fath (Putra)"
          metaRightLabel="Santri di Kamar :"
          metaRightValue={`${inDormCount}/${students.length} Santri`}
        />

        <QuickMenuGrid
          title="Menu Utama Pembinaan Asrama"
          items={menuItems}
          onSelectRoute={(route) => router.push(route as any)}
        />

        <MetricSummaryRow
          items={[
            { label: 'Di Asrama', value: inDormCount, tone: 'success', icon: '🏠' },
            { label: 'Izin Keluar', value: outPermCount, tone: 'warning', icon: '🚪' },
            { label: 'Log Disiplin', value: violations.length, tone: 'error', icon: '!' },
          ]}
        />

        {/* Kartu Permohonan Perizinan Menunggu Verifikasi */}
        <View style={styles.sectionCard}>
          <View style={styles.headerRow}>
            <Text style={styles.sectionTitle}>Permohonan Perizinan Asrama Terbaru</Text>
            <TouchableOpacity onPress={() => router.push('/(musyrif)/permissions' as any)}>
              <Text style={styles.linkText}>Kelola Izin ›</Text>
            </TouchableOpacity>
          </View>
          {permissions.slice(0, 2).map((perm) => (
            <View key={perm.id} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>
                  {perm.studentName} ({perm.roomNumber})
                </Text>
                <Text style={styles.itemSub}>
                  {perm.type}: {perm.reason}
                </Text>
                <Text style={styles.itemCaption}>📍 {perm.locationCheckpoint}</Text>
              </View>
              <StatusBadge
                label={perm.status}
                tone={
                  perm.status === 'Menunggu'
                    ? 'warning'
                    : perm.status === 'Disetujui'
                    ? 'info'
                    : 'success'
                }
              />
            </View>
          ))}
        </View>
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
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  itemSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  itemCaption: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
});

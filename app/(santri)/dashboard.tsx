import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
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
} from '../../components/cards/AppCards';
import { formatRupiah } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 1. Dashboard Santri (app/(santri)/dashboard.tsx)
 * Menampilkan ringkasan pribadi santri dan menu cepat ke Kartu Identitas Digital, Perpustakaan, dan Informasi Cashless (FR-035).
 */
export default function SantriDashboardScreen() {
  const router = useRouter();
  const { students, libraryLoans } = useApp();
  const me = students[0];
  const activeLoans = libraryLoans.filter((b) => b.status === 'Dipinjam').length;

  const menuItems = [
    { label: 'Kartu Digital', icon: '▣', route: '/(santri)/identity-card' },
    { label: 'Perpustakaan', icon: '📚', route: '/(santri)/library', badgeText: `${activeLoans}` },
    { label: 'Info Cashless', icon: '💳', route: '/(santri)/cashless' },
    { label: 'Beranda Santri', icon: '⌂', route: '/(santri)/dashboard' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Dashboard Santri"
        subtitle="Fasilitas Digital & Progres Belajar"
      />
      <InteractiveOnboarding role="santri" />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        <RoleProfileCard
          name={me.name}
          identifier={`NIS: ${me.nis}`}
          roleLabel="Santri Aktif"
          unit={`${me.dormitory} • ${me.roomNumber}`}
          metaLeftLabel="Kelas :"
          metaLeftValue={me.className}
          metaRightLabel="Saldo Cashless :"
          metaRightValue={formatRupiah(me.cashlessBalance)}
        />

        <QuickMenuGrid
          title="Menu Fasilitas Digital Santri"
          items={menuItems}
          onSelectRoute={(route) => router.push(route as any)}
        />

        <MetricSummaryRow
          items={[
            { label: 'Hafalan Juz', value: `${me.completedJuz}/${me.targetJuz}`, tone: 'primary', icon: '📖' },
            { label: 'Buku Dipinjam', value: activeLoans, tone: 'warning', icon: '📚' },
            { label: 'Kehadiran', value: `${me.attendanceRate}%`, tone: 'success', icon: '✓' },
          ]}
        />

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Setoran Tahfidz Terakhir Anda</Text>
          <Text style={styles.highlightText}>{me.lastTahfidz}</Text>
          <Text style={styles.subText}>
            Pembimbing Halaqah: {me.ustadzWali} • Wali Kamar: {me.musyrifWali}
          </Text>
        </View>
      </ScrollView>

      <RoleBottomNav role="santri" />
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
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: 4,
  },
  highlightText: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  subText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});

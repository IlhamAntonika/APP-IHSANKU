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
import { formatRupiah } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 1. Dashboard Wali Santri (app/(wali)/dashboard.tsx)
 * Mengadopsi struktur bersih dari referensi ZIP (12.47.37.jpeg & 12.47.40.jpeg):
 * - Kartu Identitas Anak & Status Aktif
 * - Grid Menu Cepat ke 9 Halaman Fungsional Wali
 * - Kartu Tagihan Terdekat & Pengumuman/Notifikasi berdampingan
 * - Preview Progres Tahfidz & Akademik
 */
export default function WaliDashboardScreen() {
  const router = useRouter();
  const { students, payments, notifications, tahfidzRecords } = useApp();

  const child = students[0];
  const unpaidBills = payments.filter((p) => p.status === 'Belum Lunas');
  const unreadNotifs = notifications.filter((n) => !n.isRead);
  const childTahfidz = tahfidzRecords.filter((t) => t.studentId === child.id);

  const menuItems = [
    { label: 'Profil Anak', icon: '👤', route: '/(wali)/child-profile' },
    { label: 'Akademik', icon: '★', route: '/(wali)/academic' },
    { label: 'Progres Tahfidz', icon: '📖', route: '/(wali)/tahfidz' },
    { label: 'Kedisiplinan', icon: '🛡', route: '/(wali)/discipline' },
    { label: 'Kesehatan UKS', icon: '✚', route: '/(wali)/health' },
    {
      label: 'Tagihan SPP',
      icon: '💳',
      route: '/(wali)/payments',
      badgeText: unpaidBills.length > 0 ? `${unpaidBills.length}` : undefined,
    },
    { label: 'Riwayat Bayar', icon: '🧾', route: '/(wali)/payment-history' },
    {
      label: 'Notifikasi',
      icon: '🔔',
      route: '/(wali)/notifications',
      badgeText: unreadNotifs.length > 0 ? `${unreadNotifs.length}` : undefined,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Portal Wali Santri"
        subtitle={`Pantauan Ananda ${child.name}`}
      />
      <InteractiveOnboarding role="wali" />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        <RoleProfileCard
          name={child.name}
          identifier={`NIS: ${child.nis} • Wali: ${child.waliName}`}
          roleLabel="Santri Aktif"
          unit={`${child.dormitory} (${child.roomNumber})`}
          statusLabel={child.boardingStatus}
          metaLeftLabel="Angkatan :"
          metaLeftValue={`${child.entryYear}`}
          metaRightLabel="Kelas & Kamar :"
          metaRightValue={`${child.className}`}
        />

        <QuickMenuGrid
          title="Menu Pemantauan & Layanan Wali Santri"
          items={menuItems}
          onSelectRoute={(route) => router.push(route as any)}
        />

        {/* Dua Kartu Berdampingan: Tagihan Terdekat & Notifikasi Terbaru (Mengadopsi 12.47.37.jpeg) */}
        <View style={styles.dualCardRow}>
          <TouchableOpacity
            style={[styles.halfCard, styles.billHighlightCard]}
            onPress={() => router.push('/(wali)/payments' as any)}
            accessibilityRole="button"
            accessibilityLabel="Buka halaman Tagihan SPP terdekat"
          >
            <View style={styles.halfCardHeader}>
              <Text style={styles.halfCardTitle}>Tagihan Terdekat</Text>
              <Text style={styles.halfChevron}>›</Text>
            </View>
            <Text style={styles.billNameText} numberOfLines={2}>
              {unpaidBills[0]?.title || 'Seluruh Tagihan Lunas'}
            </Text>
            <Text style={styles.billAmountText}>
              {unpaidBills[0] ? formatRupiah(unpaidBills[0].amount) : 'Rp0 (Lunas)'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.halfCard}
            onPress={() => router.push('/(wali)/notifications' as any)}
            accessibilityRole="button"
            accessibilityLabel="Buka halaman Notifikasi terbaru"
          >
            <View style={styles.halfCardHeader}>
              <Text style={styles.halfCardTitleDark}>Notifikasi</Text>
              <Text style={styles.halfChevronDark}>›</Text>
            </View>
            <Text style={styles.notifPreviewText} numberOfLines={3}>
              {notifications[0]?.title || 'Belum ada pengumuman baru'}
            </Text>
            <Text style={styles.notifCountCaption}>
              {unreadNotifs.length} pesan belum dibaca
            </Text>
          </TouchableOpacity>
        </View>

        <MetricSummaryRow
          items={[
            { label: 'Kehadiran', value: `${child.attendanceRate}%`, tone: 'success', icon: '✓' },
            {
              label: 'Hafalan Juz',
              value: `${child.completedJuz}/${child.targetJuz}`,
              tone: 'primary',
              icon: '📖',
            },
            {
              label: 'Poin Disiplin',
              value: `${child.disciplineScore}`,
              tone: 'info' as any,
              icon: '🛡',
            },
          ]}
        />

        {/* Preview Setoran Tahfidz Terbaru Ananda */}
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <Text style={styles.sectionTitle}>Setoran Tahfidz Terakhir Ananda</Text>
            <TouchableOpacity onPress={() => router.push('/(wali)/tahfidz' as any)}>
              <Text style={styles.linkText}>Detail ›</Text>
            </TouchableOpacity>
          </View>
          {childTahfidz.slice(0, 2).map((item) => (
            <View key={item.id} style={styles.tahfidzRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.tahfidzTitle}>
                  {item.type} • Juz {item.juz} ({item.surah}: {item.ayahStart}–{item.ayahEnd})
                </Text>
                <Text style={styles.tahfidzSub}>{item.notes}</Text>
              </View>
              <StatusBadge label={item.predicate} tone="success" />
            </View>
          ))}
        </View>
      </ScrollView>

      <RoleBottomNav role="wali" />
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
  dualCardRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  halfCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    justifyContent: 'space-between',
  },
  billHighlightCard: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryDark,
  },
  halfCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  halfCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryLight,
  },
  halfChevron: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textOnPrimary,
  },
  halfCardTitleDark: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  halfChevronDark: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
  },
  billNameText: {
    fontSize: 12,
    color: Colors.textOnPrimary,
    marginBottom: 4,
  },
  billAmountText: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textOnPrimary,
  },
  notifPreviewText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 17,
  },
  notifCountCaption: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 6,
  },
  previewCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  tahfidzRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  tahfidzTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  tahfidzSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

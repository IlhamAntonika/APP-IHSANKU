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
 * 1. Dashboard Ustadz (app/(ustadz)/dashboard.tsx)
 * Menampilkan profil Ustadz, menu cepat ke 7 sub-halaman Ustadz, jadwal mengajar terdekat, dan ringkasan setoran terbaru.
 */
export default function UstadzDashboardScreen() {
  const router = useRouter();
  const { currentUser, students, attendances, tahfidzRecords } = useApp();

  const menuItems = [
    { label: 'Daftar Santri', icon: '👥', route: '/(ustadz)/students' },
    { label: 'Presensi Santri', icon: '✓', route: '/(ustadz)/attendance' },
    { label: 'Input Nilai', icon: '★', route: '/(ustadz)/grades' },
    { label: 'Input Tahfidz', icon: '📖', route: '/(ustadz)/tahfidz' },
    { label: 'Riwayat Presensi', icon: '🗓', route: '/(ustadz)/attendance-history' },
    { label: 'Riwayat Tahfidz', icon: '📜', route: '/(ustadz)/tahfidz-history' },
    { label: 'Detail Santri', icon: '👤', route: '/(ustadz)/student-detail' },
    { label: 'Semua Riwayat', icon: '≡', route: '/(ustadz)/history' },
  ];

  const hadirCount = attendances.filter((a) => a.status === 'Hadir').length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Dashboard Ustadz"
        subtitle="Manajemen Akademik, Presensi & Tahfidz"
      />
      <InteractiveOnboarding role="ustadz" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <OfflineSyncBanner />

        <RoleProfileCard
          name={currentUser?.name || 'Ustadz Ahmad Fauzi, S.Pd.I'}
          identifier={currentUser?.identifier || 'NIP. 19920415 201903 1 004'}
          roleLabel="Ustadz / Pengajar"
          unit={currentUser?.unit || 'Pengampu Tahfidz Juz 28–30 & Fiqih Diniyah'}
          metaLeftLabel="Halaqah Binaan :"
          metaLeftValue="Juz 28–30 (Putra)"
          metaRightLabel="Kurikulum :"
          metaRightValue="Diniyah & Formal MTs"
        />

        <QuickMenuGrid
          title="Menu Utama Pengajar (Setiap Fungsi Terpisah)"
          items={menuItems}
          onSelectRoute={(route) => router.push(route as any)}
        />

        <MetricSummaryRow
          items={[
            { label: 'Santri Binaan', value: students.length, tone: 'primary', icon: '👥' },
            { label: 'Setoran Tercatat', value: tahfidzRecords.length, tone: 'success', icon: '📖' },
            { label: 'Log Hadir', value: hadirCount, tone: 'info' as any, icon: '✓' },
          ]}
        />

        {/* Kartu Jadwal Mengajar Terdekat (Mengadopsi pola Jadwal Kuliah Terdekat pada referensi ZIP) */}
        <TouchableOpacity
          style={styles.scheduleCard}
          onPress={() => router.push('/(ustadz)/attendance' as any)}
          accessibilityRole="button"
          accessibilityLabel="Buka halaman presensi untuk jadwal mengajar terdekat"
        >
          <View style={styles.scheduleHeader}>
            <Text style={styles.sectionTitle}>Jadwal Mengajar & Halaqah Terdekat</Text>
            <Text style={styles.chevron}>›</Text>
          </View>
          <View style={styles.scheduleRow}>
            <View style={styles.scheduleIconCircle}>
              <Text style={styles.scheduleIconText}>🗓</Text>
            </View>
            <View style={styles.scheduleInfo}>
              <Text style={styles.scheduleSubject}>Halaqah Tahfidz & Tasmi&apos; Juz 29</Text>
              <Text style={styles.scheduleMeta}>
                Jum&apos;at, 13 November • 15.30 WIB | Serambi Utama Masjid Al-Ihsan
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Preview Setoran Tahfidz Terbaru */}
        <View style={styles.sectionCard}>
          <View style={styles.scheduleHeader}>
            <Text style={styles.sectionTitle}>Setoran Tahfidz Terbaru</Text>
            <TouchableOpacity onPress={() => router.push('/(ustadz)/tahfidz-history' as any)}>
              <Text style={styles.linkText}>Lihat Semua ›</Text>
            </TouchableOpacity>
          </View>
          {tahfidzRecords.slice(0, 2).map((rec) => (
            <View key={rec.id} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>
                  {rec.studentName} • {rec.type}
                </Text>
                <Text style={styles.itemSub}>
                  Juz {rec.juz} ({rec.surah}: {rec.ayahStart}–{rec.ayahEnd})
                </Text>
                <Text style={styles.itemCaption}>{rec.date}</Text>
              </View>
              <StatusBadge
                label={rec.predicate}
                tone={rec.predicate === 'Mumtaz' ? 'success' : 'info'}
              />
            </View>
          ))}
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
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  scheduleCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  scheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  chevron: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scheduleIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  scheduleIconText: {
    fontSize: 20,
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleSubject: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  scheduleMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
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
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  itemCaption: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
});

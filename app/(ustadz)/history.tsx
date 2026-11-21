import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * Halaman Pusat Riwayat Mengajar Ustadz (app/(ustadz)/history.tsx)
 * Menyediakan navigasi terpisah ke Riwayat Presensi dan Riwayat Tahfidz sesuai struktur direktori yang direkomendasikan.
 */
export default function UstadzHistoryHubScreen() {
  const router = useRouter();
  const { attendances, tahfidzRecords } = useApp();

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Riwayat Aktivitas Ustadz"
        subtitle="Pilih Kategori Riwayat"
        showBack={true}
        fallbackRoute="/(ustadz)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.menuCard}
          onPress={() => router.push('/(ustadz)/attendance-history' as any)}
          accessibilityRole="button"
          accessibilityLabel="Buka halaman Riwayat Presensi"
        >
          <View>
            <Text style={styles.cardTitle}>Riwayat Presensi Santri</Text>
            <Text style={styles.cardSub}>
              {attendances.length} rekor kehadiran kelas & halaqah tercatat
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          onPress={() => router.push('/(ustadz)/tahfidz-history' as any)}
          accessibilityRole="button"
          accessibilityLabel="Buka halaman Riwayat Tahfidz"
        >
          <View>
            <Text style={styles.cardTitle}>Riwayat Setoran Tahfidz</Text>
            <Text style={styles.cardSub}>
              {tahfidzRecords.length} setoran ziyadah & murajaah tercatat
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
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
  },
  menuCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    ...Typography.h3,
  },
  cardSub: {
    ...Typography.bodySecondary,
    marginTop: 4,
  },
  chevron: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
  },
});

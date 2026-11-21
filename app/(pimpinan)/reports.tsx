import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * Indeks Laporan Pimpinan (app/(pimpinan)/reports.tsx)
 * Mengadopsi pola halaman "Lainnya / Detail Menu" pada referensi ZIP (12.47.39 (3).jpeg).
 */
export default function PimpinanReportsDirectoryScreen() {
  const router = useRouter();

  const items = [
    {
      title: 'Ringkasan Jumlah Santri',
      desc: 'Sebaran santri per kelas, asrama, dan status keberadaan terkini',
      route: '/(pimpinan)/student-summary',
    },
    {
      title: 'Ringkasan Presensi',
      desc: 'Persentase kehadiran santri pada Halaqah, Diniyah, dan Formal',
      route: '/(pimpinan)/attendance-summary',
    },
    {
      title: 'Ringkasan Keuangan',
      desc: 'Realisasi penerimaan SPP, daftar piutang, dan donasi pembangunan',
      route: '/(pimpinan)/finance-summary',
    },
    {
      title: 'Laporan Akademik & Tahfidz',
      desc: 'Evaluasi nilai rata-rata kurikulum ganda dan capaian target juz',
      route: '/(pimpinan)/academic-reports',
    },
    {
      title: 'Laporan Administrasi Asrama',
      desc: 'Rekapitulasi perizinan keluar-masuk, kedisiplinan, dan UKS',
      route: '/(pimpinan)/admin-reports',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Direktori Laporan Pimpinan"
        subtitle="Pilih Modul Laporan Eksekutif"
        showBack={true}
        fallbackRoute="/(pimpinan)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.route}
            style={styles.menuRow}
            onPress={() => router.push(item.route as any)}
            accessibilityRole="button"
            accessibilityLabel={`Buka ${item.title}`}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowDesc}>{item.desc}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <RoleBottomNav role="pimpinan" />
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
  menuRow: {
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
  rowTitle: {
    ...Typography.h3,
  },
  rowDesc: {
    ...Typography.bodySecondary,
    marginTop: 2,
  },
  chevron: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
    marginLeft: Spacing.sm,
  },
});

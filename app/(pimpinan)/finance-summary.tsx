import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { StatusBadge } from '../../components/cards/AppCards';
import { formatRupiah } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 4. Ringkasan Keuangan — Pimpinan (app/(pimpinan)/finance-summary.tsx)
 * Menampilkan rekonsiliasi keuangan SPP, piutang belum lunas, dan donasi pembangunan (FR-033).
 */
export default function PimpinanFinanceSummaryScreen() {
  const { payments } = useApp();

  const totalTarget = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalPaid = payments
    .filter((p) => p.status === 'Lunas')
    .reduce((acc, p) => acc + p.paidAmount, 0);
  const totalUnpaid = totalTarget - totalPaid;

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Ringkasan Keuangan"
        subtitle="Realisasi SPP, Syahriyah & Donasi"
        showBack={true}
        fallbackRoute="/(pimpinan)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.banner}>
          <Text style={styles.bannerLabel}>Total Penerimaan Terverifikasi</Text>
          <Text style={styles.bannerAmount}>{formatRupiah(totalPaid)}</Text>
          <View style={styles.bannerDivider} />
          <View style={styles.bannerRow}>
            <Text style={styles.bannerSub}>Target Tagihan: {formatRupiah(totalTarget)}</Text>
            <Text style={styles.bannerSub}>Piutang: {formatRupiah(totalUnpaid)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Daftar Transaksi & Status Tagihan</Text>
          {payments.map((p) => (
            <View key={p.id} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{p.title}</Text>
                <Text style={styles.itemSub}>
                  {p.studentName} • {formatRupiah(p.amount)}
                </Text>
                {p.referenceCode ? (
                  <Text style={styles.refText}>Ref: {p.referenceCode}</Text>
                ) : null}
              </View>
              <StatusBadge
                label={p.status}
                tone={p.status === 'Lunas' ? 'success' : 'warning'}
              />
            </View>
          ))}
        </View>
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
    paddingBottom: Spacing.xxl,
  },
  banner: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  bannerLabel: {
    fontSize: 13,
    color: Colors.primaryLight,
  },
  bannerAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textOnPrimary,
    marginTop: 4,
  },
  bannerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: Spacing.sm,
  },
  bannerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bannerSub: {
    fontSize: 12,
    color: Colors.primaryLight,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  refText: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
});

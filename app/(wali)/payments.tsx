import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { SegmentedTabs, AppButton } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { LIST_PERF_PROPS } from '../../components/common/listConfig';
import { formatRupiah } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 7. Tagihan SPP — Wali Santri (app/(wali)/payments.tsx)
 * Mengadopsi secara presisi tata letak halaman Keuangan pada referensi ZIP (12.47.38.jpeg):
 * - Segmented Tab Switcher ("Semester Ini", "Semua", "Riwayat")
 * - Kartu Tagihan dengan Judul di kiri atas, Badge Status ("Lunas" / "Belum Lunas") di kanan atas,
 *   garis pemisah horizontal, serta 2 kolom di bawah ("Total Tagihan" & "Total Dibayarkan").
 */
export default function WaliPaymentsScreen() {
  const router = useRouter();
  const { payments } = useApp();
  const [tab, setTab] = useState('Semester Ini');

  const filteredPayments = useMemo(
    () =>
      payments.filter((p) => {
        if (tab === 'Semester Ini') return p.status === 'Belum Lunas';
        if (tab === 'Riwayat') return p.status === 'Lunas';
        return true;
      }),
    [payments, tab]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Keuangan & Tagihan SPP"
        subtitle="Pembayaran Syahriyah, Asrama & Donasi"
        showBack={true}
        fallbackRoute="/(wali)/dashboard"
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={filteredPayments}
        keyExtractor={(item) => item.id}
        {...LIST_PERF_PROPS}
        ListHeaderComponent={
          <>
            <SegmentedTabs
              options={['Semester Ini', 'Semua', 'Riwayat']}
              selected={tab}
              onSelect={(opt) => {
                if (opt === 'Riwayat') {
                  router.push('/(wali)/payment-history' as any);
                } else {
                  setTab(opt);
                }
              }}
            />

            <Text style={styles.semesterHeading}>Semester Ganjil 2026/2027</Text>
          </>
        }
        ListFooterComponent={
          <AppButton
            title="Buka Halaman Riwayat Pembayaran Lunas →"
            variant="secondary"
            onPress={() => router.push('/(wali)/payment-history' as any)}
          />
        }
        renderItem={({ item: bill }) => {
          const isPaid = bill.status === 'Lunas';
          return (
            <TouchableOpacity
              style={styles.billCard}
              onPress={() =>
                router.push({
                  pathname: '/(wali)/payment-detail',
                  params: { paymentId: bill.id },
                } as any)
              }
              accessibilityRole="button"
              accessibilityLabel={`Tagihan ${bill.title}, status ${bill.status}`}
            >
              <View style={styles.cardHeaderRow}>
                <Text style={styles.billTitle}>{bill.title}</Text>
                <StatusBadge label={bill.status} tone={isPaid ? 'success' : 'warning'} />
              </View>

              <View style={styles.divider} />

              <View style={styles.twoColAmountRow}>
                <View>
                  <Text style={styles.amountLabel}>Total Tagihan:</Text>
                  <Text style={styles.amountValue}>{formatRupiah(bill.amount)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.amountLabel}>Total Dibayarkan:</Text>
                  <Text style={styles.amountValue}>{formatRupiah(bill.paidAmount)}</Text>
                </View>
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.dueText}>Jatuh Tempo: {bill.dueDate}</Text>
                <Text style={styles.detailActionText}>
                  {isPaid ? 'Lihat Kuitansi ›' : 'Bayar Sekarang ›'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <RoleBottomNav role="wali" />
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
  semesterHeading: {
    ...Typography.h2,
    marginBottom: Spacing.md,
  },
  billCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.md,
  },
  twoColAmountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  dueText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  detailActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
});

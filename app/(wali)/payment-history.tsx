import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { StatusBadge } from '../../components/cards/AppCards';
import { LIST_PERF_PROPS } from '../../components/common/listConfig';
import { formatRupiah } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

/**
 * 9. Riwayat Pembayaran — Wali Santri (app/(wali)/payment-history.tsx)
 * Menampilkan seluruh kuitansi pembayaran yang telah lunas beserta nomor referensi (FR-027).
 */
export default function WaliPaymentHistoryScreen() {
  const { payments } = useApp();
  const paidList = useMemo(() => payments.filter((p) => p.status === 'Lunas'), [payments]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Riwayat Pembayaran"
        subtitle="Bukti Kuitansi Lunas SPP & Donasi"
        showBack={true}
        fallbackRoute="/(wali)/payments"
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={paidList}
        keyExtractor={(item) => item.id}
        {...LIST_PERF_PROPS}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.titleText}>{item.title}</Text>
              <StatusBadge label="Lunas" tone="success" />
            </View>
            <View style={styles.divider} />
            <View style={styles.amountRow}>
              <Text style={styles.label}>Nominal Dibayarkan:</Text>
              <Text style={styles.amountText}>{formatRupiah(item.paidAmount)}</Text>
            </View>
            <Text style={styles.metaText}>Metode: {item.paymentMethod}</Text>
            <Text style={styles.metaText}>Waktu Bayar: {item.paidAt}</Text>
            <Text style={styles.refText}>Kode Referensi: {item.referenceCode}</Text>
          </View>
        )}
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  amountText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.success,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  refText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 4,
  },
});

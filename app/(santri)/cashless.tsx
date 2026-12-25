import React from 'react';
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
import { Typography } from '../../constants/typography';

/**
 * 4. Informasi Pembayaran Cashless — Santri (app/(santri)/cashless.tsx)
 * Menampilkan saldo uang saku non-tunai, batas belanja harian, dan riwayat transaksi kantin (FR-028).
 */
export default function SantriCashlessScreen() {
  const { students, cashlessTransactions } = useApp();
  const me = students[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Informasi Pembayaran Cashless"
        subtitle="Saldo Uang Saku & Transaksi Kantin"
        showBack={true}
        fallbackRoute="/(santri)/dashboard"
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={cashlessTransactions}
        keyExtractor={(item) => item.id}
        {...LIST_PERF_PROPS}
        ListHeaderComponent={
          <>
            <View style={styles.balanceBanner}>
              <Text style={styles.balanceLabel}>Saldo Kartu Digital Aktif</Text>
              <Text style={styles.balanceValue}>{formatRupiah(me.cashlessBalance)}</Text>
              <Text style={styles.limitText}>
                Batas Belanja Harian Kantin: {formatRupiah(me.dailyLimit)} / hari
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Riwayat Transaksi Kantin & Koperasi</Text>
          </>
        }
        renderItem={({ item: tx }) => (
          <View style={styles.txCard}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.merchant}>{tx.merchant}</Text>
                <Text style={styles.desc}>{tx.description}</Text>
                <Text style={styles.date}>{tx.date}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <StatusBadge
                  label={`${tx.type === 'Kredit' ? '+' : '-'}${formatRupiah(tx.amount)}`}
                  tone={tx.type === 'Kredit' ? 'success' : 'info'}
                />
                <Text style={styles.afterBalance}>Sisa: {formatRupiah(tx.balanceAfter)}</Text>
              </View>
            </View>
          </View>
        )}
      />

      <RoleBottomNav role="santri" />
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
  balanceBanner: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  balanceLabel: {
    fontSize: 13,
    color: Colors.primaryLight,
  },
  balanceValue: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textOnPrimary,
    marginVertical: 4,
  },
  limitText: {
    fontSize: 12,
    color: Colors.primaryLight,
    fontWeight: '600',
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  txCard: {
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
  merchant: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  desc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  date: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  afterBalance: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});

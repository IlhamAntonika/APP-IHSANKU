import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { AppButton, ConfirmModal } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { SuccessBanner } from '../../components/common/StateViews';
import { formatRupiah, maskVirtualAccount } from '../../utils/formatters';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 8. Detail Pembayaran — Wali Santri (app/(wali)/payment-detail.tsx)
 * Menampilkan rincian tagihan, pilihan metode pembayaran (QRIS / Virtual Account), proteksi nomor VA,
 * serta Dialog Konfirmasi Transaksi Keamanan UI/UX (FR-026, NFR-009).
 */
export default function WaliPaymentDetailScreen() {
  const router = useRouter();
  const { paymentId } = useLocalSearchParams<{ paymentId?: string }>();
  const { payments, payInvoice } = useApp();

  const bill = payments.find((p) => p.id === paymentId) || payments[0];
  const [selectedMethod, setSelectedMethod] = useState('QRIS Pesantren Al-Ihsan');
  const [showConfirm, setShowConfirm] = useState(false);
  const [paidMessage, setPaidMessage] = useState('');

  const paymentMethods = [
    {
      label: 'QRIS Pesantren Al-Ihsan (Bebas Biaya Admin)',
      detail: 'NMID: ID2026045299101 • Mendukung seluruh Mobile Banking & E-Wallet',
    },
    {
      label: 'Virtual Account BSI (Bank Syariah Indonesia)',
      detail: `No. VA Terproteksi: ${maskVirtualAccount('9004522024103701')}`,
    },
    {
      label: 'Virtual Account BRI Syariah / BRImo',
      detail: `No. VA Terproteksi: ${maskVirtualAccount('8801222024103701')}`,
    },
  ];

  const handleConfirmPay = () => {
    setShowConfirm(false);
    payInvoice(bill.id, selectedMethod);
    setPaidMessage(
      `Alhamdulillah, pembayaran "${bill.title}" sebesar ${formatRupiah(
        bill.amount
      )} berhasil dikonfirmasi dan tercatat LUNAS.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Detail Pembayaran"
        subtitle={bill.category}
        showBack={true}
        fallbackRoute="/(wali)/payments"
      />

      <ConfirmModal
        visible={showConfirm}
        title="Konfirmasi Keamanan Transaksi"
        message={`Anda akan melakukan pembayaran "${bill.title}" sebesar ${formatRupiah(
          bill.amount
        )} menggunakan metode ${selectedMethod}. Lanjutkan transaksi?`}
        confirmLabel="Bayar Sekarang"
        onConfirm={handleConfirmPay}
        onCancel={() => setShowConfirm(false)}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {paidMessage ? (
          <SuccessBanner message={paidMessage} onDismiss={() => setPaidMessage('')} />
        ) : null}

        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.billTitle}>{bill.title}</Text>
            <StatusBadge
              label={bill.status}
              tone={bill.status === 'Lunas' ? 'success' : 'warning'}
            />
          </View>
          <Text style={styles.studentMeta}>
            Santri: {bill.studentName} • {bill.semester}
          </Text>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.label}>Total Nominal Tagihan</Text>
            <Text style={styles.amountBig}>{formatRupiah(bill.amount)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Batas Waktu Pembayaran</Text>
            <Text style={styles.value}>{bill.dueDate}</Text>
          </View>
          {bill.referenceCode ? (
            <View style={styles.row}>
              <Text style={styles.label}>Nomor Referensi Kuitansi</Text>
              <Text style={styles.value}>{bill.referenceCode}</Text>
            </View>
          ) : null}
        </View>

        {bill.status === 'Belum Lunas' ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Pilih Metode Pembayaran</Text>
            {paymentMethods.map((pm) => {
              const active = selectedMethod === pm.label;
              return (
                <TouchableOpacity
                  key={pm.label}
                  style={[styles.methodBox, active && styles.methodBoxActive]}
                  onPress={() => setSelectedMethod(pm.label)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={pm.label}
                >
                  <Text style={[styles.methodTitle, active && styles.methodTitleActive]}>
                    {active ? '◉ ' : '○ '}
                    {pm.label}
                  </Text>
                  <Text style={styles.methodSub}>{pm.detail}</Text>
                </TouchableOpacity>
              );
            })}

            <AppButton
              title={`Konfirmasi & Bayar ${formatRupiah(bill.amount)}`}
              onPress={() => setShowConfirm(true)}
            />
          </View>
        ) : (
          <AppButton
            title="Lihat Daftar Riwayat Pembayaran Lunas →"
            onPress={() => router.push('/(wali)/payment-history' as any)}
          />
        )}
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  billTitle: {
    ...Typography.h3,
    flex: 1,
    marginRight: Spacing.sm,
  },
  studentMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  amountBig: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  methodBox: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  methodBoxActive: {
    borderColor: Colors.primary,
    borderWidth: 2,
    backgroundColor: Colors.primarySoft,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  methodTitleActive: {
    color: Colors.primary,
  },
  methodSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { SegmentedTabs } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

/**
 * 7. Riwayat Perizinan — Musyrif (app/(musyrif)/permission-history.tsx)
 * Menampilkan seluruh riwayat keluar-masuk santri beserta filter status (FR-020).
 */
export default function MusyrifPermissionHistoryScreen() {
  const { permissions } = useApp();
  const [filterStatus, setFilterStatus] = useState('Semua');

  const filtered = permissions.filter(
    (p) => filterStatus === 'Semua' || p.status === filterStatus
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Riwayat Perizinan Asrama"
        subtitle="Log Keluar-Masuk & Validasi Pos Gerbang"
        showBack={true}
        fallbackRoute="/(musyrif)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <SegmentedTabs
          options={['Semua', 'Disetujui', 'Sudah Kembali', 'Menunggu']}
          selected={filterStatus}
          onSelect={setFilterStatus}
        />

        {filtered.map((perm) => (
          <View key={perm.id} style={styles.card}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.studentName}>
                  {perm.studentName} ({perm.roomNumber})
                </Text>
                <Text style={styles.reasonText}>
                  {perm.type} • {perm.reason}
                </Text>
              </View>
              <StatusBadge
                label={perm.status}
                tone={
                  perm.status === 'Sudah Kembali'
                    ? 'success'
                    : perm.status === 'Disetujui'
                    ? 'info'
                    : 'warning'
                }
              />
            </View>
            <View style={styles.divider} />
            <Text style={styles.metaText}>Keluar: {perm.startDate}</Text>
            <Text style={styles.metaText}>Kembali: {perm.endDate}</Text>
            <Text style={styles.metaText}>Penjemput: {perm.pickupPerson}</Text>
            <Text style={styles.metaText}>Diverifikasi oleh: {perm.approvedBy}</Text>
          </View>
        ))}
      </ScrollView>

      <RoleBottomNav role="musyrif" />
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
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  studentName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  reasonText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
});

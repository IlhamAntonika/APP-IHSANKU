import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useApp } from '../../context/AppContext';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { NetworkSyncState } from '../../data/mockData';

/**
 * OfflineSyncBanner — Menampilkan 7 Kondisi Offline & Sinkronisasi yang terhubung
 * langsung dengan expo-network, SyncQueueManager (AsyncStorage), dan REST API Client.
 */
export const OfflineSyncBanner: React.FC = () => {
  const {
    networkState,
    setNetworkState,
    deviceNetwork,
    isSyncing,
    lastSyncError,
    syncQueue,
    triggerManualSync,
    resolveConflict,
    apiTransportMode,
  } = useApp();
  const [showSimulator, setShowSimulator] = useState(false);

  const pendingCount = syncQueue.filter(
    (item) => item.status === 'pending' || item.status === 'failed'
  ).length;
  const conflictItem = syncQueue.find((item) => item.status === 'conflict');

  const getStateConfig = (state: NetworkSyncState) => {
    switch (state) {
      case 'online':
        return {
          icon: '●',
          badge: `ONLINE • ${deviceNetwork.networkType} • API ${apiTransportMode.toUpperCase()}`,
          title: 'Internet Tersedia • Terhubung ke Layanan API IHSANKU',
          subtitle: 'Input data langsung dikirim melalui REST API client dan di-cache secara lokal.',
          bg: Colors.primarySoft,
          border: Colors.successBorder,
          textColor: Colors.primaryDark,
        };
      case 'offline':
        return {
          icon: '⚠',
          badge: 'MODE OFFLINE',
          title: 'Internet Terputus • Penyimpanan Lokal Aktif',
          subtitle: 'Anda tetap dapat mencatat presensi, tahfidz, pelanggaran, izin, atau patroli. Data masuk antrean lokal.',
          bg: Colors.warningBg,
          border: Colors.warningBorder,
          textColor: Colors.warning,
        };
      case 'saved_local':
        return {
          icon: '💾',
          badge: 'TERSIMPAN LOKAL',
          title: 'Data Berhasil Disimpan Lokal di Perangkat',
          subtitle: 'Data telah diamankan ke AsyncStorage dengan Idempotency Key dan masuk antrean sinkronisasi.',
          bg: Colors.infoBg,
          border: Colors.infoBorder,
          textColor: Colors.info,
        };
      case 'pending_sync':
        return {
          icon: '⏱',
          badge: `MENUNGGU SINKRONISASI (${Math.max(1, pendingCount)})`,
          title: 'Data Menunggu Sinkronisasi ke Server',
          subtitle: `${Math.max(1, pendingCount)} transaksi lokal akan dikirim otomatis saat koneksi kembali stabil.`,
          bg: Colors.warningBg,
          border: Colors.warningBorder,
          textColor: Colors.warning,
        };
      case 'sync_success':
        return {
          icon: '✓',
          badge: 'SINKRONISASI BERHASIL',
          title: 'Sinkronisasi Antrean API Berhasil',
          subtitle: 'Seluruh data lokal telah tersinkronisasi melalui REST API client.',
          bg: Colors.successBg,
          border: Colors.successBorder,
          textColor: Colors.success,
        };
      case 'sync_failed':
        return {
          icon: '✕',
          badge: 'SINKRONISASI GAGAL',
          title: 'Gagal Menyinkronkan Data ke Server',
          subtitle:
            lastSyncError ||
            'Koneksi terputus atau server sedang sibuk. Data lokal tetap aman, silakan coba lagi.',
          bg: Colors.errorBg,
          border: Colors.errorBorder,
          textColor: Colors.error,
        };
      case 'conflict':
        return {
          icon: '⇄',
          badge: 'KONFLIK DATA (HTTP 409)',
          title: 'Ditemukan Perbedaan Versi Data (Konflik Sinkronisasi)',
          subtitle:
            conflictItem?.actionLabel ||
            'Catatan yang sama telah diperbarui di perangkat lain. Pilih versi yang ingin dipertahankan.',
          bg: Colors.errorBg,
          border: Colors.errorBorder,
          textColor: Colors.error,
        };
    }
  };

  const cfg = getStateConfig(networkState);

  const allStates: { key: NetworkSyncState; label: string }[] = [
    { key: 'online', label: '1. Online' },
    { key: 'offline', label: '2. Offline' },
    { key: 'saved_local', label: '3. Simpan Lokal' },
    { key: 'pending_sync', label: '4. Antrean Sync' },
    { key: 'sync_success', label: '5. Sync Sukses' },
    { key: 'sync_failed', label: '6. Sync Gagal' },
    { key: 'conflict', label: '7. Konflik Data' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
      <View style={styles.topRow}>
        <View style={styles.badgeWrap}>
          <Text style={[styles.badgeText, { color: cfg.textColor }]}>
            {cfg.icon} {cfg.badge}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.simToggleBtn}
          onPress={() => setShowSimulator((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel="Buka panel uji 7 kondisi jaringan dan sinkronisasi"
        >
          <Text style={styles.simToggleText}>
            {showSimulator ? 'Tutup Uji Offline ▲' : 'Uji 7 Kondisi Offline ▼'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.title, { color: cfg.textColor }]}>{cfg.title}</Text>
      <Text style={styles.subtitle}>{cfg.subtitle}</Text>

      {(networkState === 'pending_sync' || networkState === 'sync_failed' || pendingCount > 0) &&
        networkState !== 'conflict' && (
          <TouchableOpacity
            style={styles.syncNowBtn}
            onPress={() => triggerManualSync()}
            disabled={isSyncing}
            accessibilityRole="button"
            accessibilityLabel="Sinkronkan antrean data sekarang"
          >
            {isSyncing ? (
              <View style={styles.syncingRow}>
                <ActivityIndicator size="small" color={Colors.textOnPrimary} />
                <Text style={styles.syncNowBtnText}>Menyinkronkan antrean...</Text>
              </View>
            ) : (
              <Text style={styles.syncNowBtnText}>
                {networkState === 'sync_failed'
                  ? `Coba Sinkronkan Lagi (${Math.max(1, pendingCount)} Antrean)`
                  : `Sinkronkan Sekarang (${Math.max(1, pendingCount)} Antrean)`}
              </Text>
            )}
          </TouchableOpacity>
        )}

      {networkState === 'conflict' && (
        <View style={styles.conflictBox}>
          <Text style={styles.conflictDetail}>
            • {conflictItem?.conflictLocalValue || 'Versi Lokal: QS. Al-Mulk Ayat 1–30 (Mumtaz)'}
          </Text>
          <Text style={styles.conflictDetail}>
            • {conflictItem?.conflictServerValue || 'Versi Server: QS. Al-Mulk Ayat 1–25 (Jayyid Jiddan)'}
          </Text>
          <View style={styles.conflictBtnRow}>
            <TouchableOpacity
              style={[styles.conflictBtn, { backgroundColor: Colors.primary }]}
              onPress={() => resolveConflict('local')}
              accessibilityRole="button"
              accessibilityLabel="Pertahankan data perangkat lokal"
            >
              <Text style={styles.conflictBtnText}>Gunakan Data Lokal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.conflictBtn, { backgroundColor: Colors.textSecondary }]}
              onPress={() => resolveConflict('server')}
              accessibilityRole="button"
              accessibilityLabel="Gunakan data dari server"
            >
              <Text style={styles.conflictBtnText}>Gunakan Data Server</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {showSimulator && (
        <View style={styles.simulatorPanel}>
          <Text style={styles.simTitle}>
            Panel Simulasi 7 Kondisi Offline & Sinkronisasi (Sensor Jaringan: {deviceNetwork.networkType}):
          </Text>
          <View style={styles.chipGrid}>
            {allStates.map((item) => {
              const active = networkState === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.stateChip, active && styles.stateChipActive]}
                  onPress={() => setNetworkState(item.key)}
                  accessibilityRole="button"
                  accessibilityLabel={`Simulasikan kondisi ${item.label}`}
                >
                  <Text style={[styles.stateChipText, active && styles.stateChipTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: Spacing.xs,
  },
  badgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  simToggleBtn: {
    minHeight: 32,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  simToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  syncNowBtn: {
    marginTop: Spacing.sm,
    minHeight: 42,
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  syncingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  syncNowBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  conflictBox: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.errorBorder,
  },
  conflictDetail: {
    fontSize: 12,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  conflictBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  conflictBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  conflictBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  simulatorPanel: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  simTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  stateChip: {
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  stateChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stateChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  stateChipTextActive: {
    color: Colors.textOnPrimary,
  },
});

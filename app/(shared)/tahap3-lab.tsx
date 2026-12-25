import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { useDiagnostics } from '../../context/DiagnosticsContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { AppButton, SegmentedTabs } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { ENV } from '../../config/env';
import { MockFailureMode } from '../../types/api/common';
import { clearApiRequestLogs } from '../../services/api/httpClient';
import {
  decodeJwtPayload,
  maskTokenForDisplay,
  TokenStorage,
} from '../../services/auth/tokenStorage';
import { OAuthService } from '../../services/auth/oauthService';
import { IhsankuRepository } from '../../services/repositories/ihsankuRepository';
import { DeviceLocationResult, LocationService } from '../../services/device/locationService';
import {
  classifyMotionLevel,
  SensorAvailability,
  SensorService,
  Vector3Reading,
} from '../../services/device/sensorService';
import { TelephonyService } from '../../services/communication/telephonyService';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * Halaman Pusat Integrasi & Pengujian Fitur Tahap 3 (app/(shared)/tahap3-lab.tsx)
 * Mencakup 8 modul wajib Tahap 3:
 * 1. REST API & status request / injeksi HTTP error & retry
 * 2. Autentikasi JWT, SecureStore, Refresh Token & OAuth 2.0 PKCE
 * 3. Offline Queue & Sinkronisasi 7 Kondisi
 * 4. GPS & Location-Based Services (expo-location)
 * 5. Sensor Perangkat Real-Time (Accelerometer & Gyroscope)
 * 6. Telephony (Linking tel: & sms:)
 * 7. Local & Expo Push Notification (expo-notifications)
 * 8. App Lifecycle (AppState)
 */
export default function Tahap3LabScreen() {
  const {
    currentUser,
    authSession,
    refreshAuthSession,
    apiTransportMode,
    switchApiTransportMode,
    mockFailureMode,
    setMockFailure,
    refreshDataFromApi,
    isLoadingApiData,
    apiDataError,
    deviceNetwork,
    syncQueue,
    triggerManualSync,
    simulateSyncFailure,
    simulateDataConflict,
    notificationPermission,
    expoPushToken,
    registerPushNotifications,
    sendTestLocalNotification,
    lifecycleState,
    lifecycleHistory,
  } = useApp();
  const { apiLogs } = useDiagnostics();

  const [storageBackend, setStorageBackend] = useState('Memeriksa...');
  const [apiFeedback, setApiFeedback] = useState('');
  const [authFeedback, setAuthFeedback] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const [locData, setLocData] = useState<DeviceLocationResult | null>(null);
  const [sensorAvail, setSensorAvail] = useState<SensorAvailability>({
    accelerometer: false,
    gyroscope: false,
  });
  const [sensorOn, setSensorOn] = useState(false);
  const [accel, setAccel] = useState<Vector3Reading | null>(null);
  const [gyro, setGyro] = useState<Vector3Reading | null>(null);
  const [telFeedback, setTelFeedback] = useState('');
  const [notifFeedback, setNotifFeedback] = useState('');

  useEffect(() => {
    let mounted = true;
    TokenStorage.getStorageBackendLabel().then((lbl) => {
      if (mounted) setStorageBackend(lbl);
    });
    SensorService.checkAvailability().then((avail) => {
      if (mounted) setSensorAvail(avail);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!sensorOn) return;
    const unsubA = sensorAvail.accelerometer
      ? SensorService.subscribeAccelerometer(setAccel, 300)
      : () => {};
    const unsubG = sensorAvail.gyroscope
      ? SensorService.subscribeGyroscope(setGyro, 300)
      : () => {};
    return () => {
      unsubA();
      unsubG();
    };
  }, [sensorOn, sensorAvail]);

  const jwtClaims = authSession?.accessToken ? decodeJwtPayload(authSession.accessToken) : null;
  const oauthInfo = OAuthService.getConfigStatus();

  const failureModes: { key: MockFailureMode; label: string }[] = [
    { key: 'none', label: 'Normal' },
    { key: 'timeout', label: 'Timeout' },
    { key: 'http_400', label: '400' },
    { key: 'http_401', label: '401 (Auto-Refresh)' },
    { key: 'http_403', label: '403' },
    { key: 'http_404', label: '404' },
    { key: 'http_409', label: '409 Konflik' },
    { key: 'http_429', label: '429 Retry' },
    { key: 'http_500', label: '500 Retry' },
  ];

  const handleTestExecutiveApi = async () => {
    setApiFeedback('Mengirim GET /api/v1/reports/executive...');
    try {
      const report = await IhsankuRepository.fetchExecutiveReport();
      setApiFeedback(
        `✓ HTTP 200 OK — Santri: ${report.total_students}, Rata Presensi: ${report.average_attendance_rate}%, SPP Lunas: Rp${report.total_spp_collected.toLocaleString('id-ID')}`
      );
    } catch (err) {
      setApiFeedback(`✕ ${err instanceof Error ? err.message : 'Request gagal.'}`);
    }
  };

  const handleRefreshTokenTest = async () => {
    const ok = await refreshAuthSession();
    setAuthFeedback(
      ok
        ? '✓ Access token berhasil diperbarui melalui POST /api/v1/auth/refresh dan disimpan ke SecureStore.'
        : '✕ Gagal memperbarui token. Pastikan Anda sudah login.'
    );
  };

  const handleReadLocation = async () => {
    setLocLoading(true);
    try {
      const res = await LocationService.getCurrentDeviceLocation();
      setLocData(res);
    } finally {
      setLocLoading(false);
    }
  };

  const handleTestCall = async () => {
    const res = await TelephonyService.openPhoneDialer(
      ENV.PESANTREN_REFERENCE.callCenterPhone,
      ENV.PESANTREN_REFERENCE.name
    );
    setTelFeedback(res.message);
  };

  const handleTestSms = async () => {
    const res = await TelephonyService.openSmsComposer(
      ENV.PESANTREN_REFERENCE.uksEmergencyPhone,
      'Assalamu\'alaikum UKS Pondok Pesantren Al-Ihsan, uji komunikasi SMS dari IHSANKU Tahap 3.',
      'UKS Al-Ihsan'
    );
    setTelFeedback(res.message);
  };

  const handleTestNotif = async () => {
    const res = await sendTestLocalNotification(
      'Pengumuman',
      'Uji Local Notification IHSANKU Tahap 3',
      'Notifikasi lokal berhasil diterima. Ketuk untuk membuka halaman Notifikasi Wali.'
    );
    setNotifFeedback(res.message);
  };

  const handleRegisterPush = async () => {
    const res = await registerPushNotifications();
    setNotifFeedback(res.statusMessage);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Lab Integrasi Tahap 3"
        subtitle="API • JWT • Offline • LBS • Sensor • Komunikasi • Lifecycle"
        showBack={true}
        showLabButton={false}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        {/* 1. REST API & ERROR/RETRY DIAGNOSTICS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. REST API Client, DTO & Status Request</Text>
          <Text style={styles.metaText}>Base URL: {ENV.API_BASE_URL}</Text>
          <Text style={styles.metaText}>
            Timeout: {ENV.API_TIMEOUT_MS} ms • Max Retries: {ENV.API_MAX_RETRIES} (Exponential Backoff)
          </Text>

          <SegmentedTabs
            options={['mock', 'remote']}
            selected={apiTransportMode}
            onSelect={(opt) => switchApiTransportMode(opt as 'mock' | 'remote')}
          />

          <Text style={styles.subLabel}>Simulasi Error HTTP / Retry (Mode Mock):</Text>
          <View style={styles.chipGrid}>
            {failureModes.map((fm) => {
              const active = mockFailureMode === fm.key;
              return (
                <TouchableOpacity
                  key={fm.key}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setMockFailure(fm.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Simulasi error HTTP ${fm.label}`}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{fm.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <AppButton
                title={isLoadingApiData ? 'Memuat...' : 'GET Bootstrap API'}
                onPress={() => refreshDataFromApi()}
                disabled={isLoadingApiData}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton
                title="GET Laporan KPI"
                variant="secondary"
                onPress={handleTestExecutiveApi}
              />
            </View>
          </View>

          {apiDataError ? <Text style={styles.errText}>⚠ {apiDataError}</Text> : null}
          {apiFeedback ? <Text style={styles.infoText}>{apiFeedback}</Text> : null}

          <View style={styles.logHeaderRow}>
            <Text style={styles.subLabel}>Log Request Aman (Token Redacted) — {apiLogs.length}</Text>
            <TouchableOpacity
              onPress={clearApiRequestLogs}
              accessibilityRole="button"
              accessibilityLabel="Bersihkan log request API"
              style={styles.clearLinkButton}
            >
              <Text style={styles.clearLink}>Bersihkan</Text>
            </TouchableOpacity>
          </View>
          {apiLogs.slice(0, 5).map((lg) => (
            <View key={lg.id} style={styles.logRow}>
              <Text style={styles.logLine}>
                [{lg.timestamp}] {lg.method} {lg.endpoint} → HTTP {lg.statusCode ?? 'NET_ERR'} ({lg.durationMs}ms, retry:{lg.retryAttempt})
              </Text>
              <Text style={styles.logSub}>
                Header Auth: {lg.sanitizedHeaders.Authorization || '(Publik)'} • Source: {lg.source}
              </Text>
            </View>
          ))}
        </View>

        {/* 2. AUTHENTICATION JWT / SECURESTORE / OAUTH PKCE */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Autentikasi JWT, SecureStore & OAuth PKCE</Text>
          <Text style={styles.metaText}>Penyimpanan Token: {storageBackend}</Text>
          <Text style={styles.metaText}>
            Pengguna Aktif: {currentUser ? `${currentUser.name} (${currentUser.roleLabel})` : 'Belum Login'}
          </Text>
          <Text style={styles.metaText}>
            Access Token: {maskTokenForDisplay(authSession?.accessToken || null)}
          </Text>
          <Text style={styles.metaText}>
            Jenis Token: {authSession?.metadata.isMockToken ? 'Mock JWT (Pengembangan)' : authSession ? 'Remote JWT' : '-'}
          </Text>
          {jwtClaims ? (
            <Text style={styles.metaText}>
              Claims — sub: {jwtClaims.sub} • role: {jwtClaims.role} • iss: {jwtClaims.iss}
            </Text>
          ) : null}
          <Text style={styles.metaText}>
            OAuth 2.0 PKCE: {oauthInfo.configured ? 'Terkonfigurasi' : 'Belum Dikonfigurasi'} ({oauthInfo.redirectUri})
          </Text>

          <AppButton title="🔄 Uji Refresh Access Token" variant="secondary" onPress={handleRefreshTokenTest} />
          {authFeedback ? <Text style={styles.infoText}>{authFeedback}</Text> : null}
        </View>

        {/* 3. OFFLINE QUEUE & SYNC */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Offline Queue & Sinkronisasi</Text>
          <Text style={styles.metaText}>
            Sensor Jaringan (expo-network): {deviceNetwork.isConnected ? 'Terhubung' : 'Terputus'} •{' '}
            {deviceNetwork.networkType} (Dicek: {deviceNetwork.checkedAt})
          </Text>
          <Text style={styles.metaText}>Total Antrean Tercatat: {syncQueue.length}</Text>

          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <AppButton title="Sinkronkan Antrean" onPress={() => triggerManualSync()} />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton title="Uji Gagal Sync" variant="secondary" onPress={simulateSyncFailure} />
            </View>
          </View>
          <AppButton title="Uji Konflik Data (HTTP 409)" variant="secondary" onPress={simulateDataConflict} />
        </View>

        {/* 4. GPS & LBS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>4. GPS & Location-Based Services (expo-location)</Text>
          <AppButton
            title={locLoading ? 'Membaca GPS...' : '📍 Ambil Lokasi GPS Nyata'}
            onPress={handleReadLocation}
            disabled={locLoading}
          />
          {locLoading ? <ActivityIndicator size="small" color={Colors.primary} /> : null}
          {locData ? (
            locData.ok ? (
              <Text style={styles.infoText}>
                ✓ Lat: {locData.latitude?.toFixed(6)}, Lng: {locData.longitude?.toFixed(6)} | Akurasi ±
                {locData.accuracyMeters ?? '-'} m | Jarak ke Pesantren: {locData.distanceFromPesantrenMeters} m
              </Text>
            ) : (
              <Text style={styles.errText}>⚠ {locData.errorMessage}</Text>
            )
          ) : null}
        </View>

        {/* 5. REAL-TIME SENSORS */}
        <View style={styles.card}>
          <View style={styles.logHeaderRow}>
            <Text style={styles.sectionTitle}>5. Sensor Perangkat Real-Time (expo-sensors)</Text>
            <StatusBadge label={sensorOn ? 'AKTIF' : 'BERHENTI'} tone={sensorOn ? 'success' : 'info'} />
          </View>
          <Text style={styles.metaText}>
            Accelerometer: {sensorAvail.accelerometer ? 'Tersedia' : 'Tidak Tersedia'} • Gyroscope:{' '}
            {sensorAvail.gyroscope ? 'Tersedia' : 'Tidak Tersedia'}
          </Text>
          <AppButton
            title={sensorOn ? '⏹ Hentikan Sensor' : '▶ Mulai Sensor Real-Time'}
            variant={sensorOn ? 'danger' : 'primary'}
            onPress={() => setSensorOn((prev) => !prev)}
            disabled={!sensorAvail.accelerometer && !sensorAvail.gyroscope}
          />
          {accel ? (
            <Text style={styles.infoText}>
              Accelerometer: X={accel.x} Y={accel.y} Z={accel.z} (|a|={accel.magnitude}g — {classifyMotionLevel(accel.magnitude)})
            </Text>
          ) : null}
          {gyro ? (
            <Text style={styles.infoText}>
              Gyroscope: X={gyro.x} Y={gyro.y} Z={gyro.z} (|ω|={gyro.magnitude} rad/s)
            </Text>
          ) : null}
        </View>

        {/* 6. TELEPHONY */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>6. Telephony & Komunikasi (Linking)</Text>
          <Text style={styles.metaText}>
            Kontak Pesantren: {ENV.PESANTREN_REFERENCE.callCenterPhone} • UKS:{' '}
            {ENV.PESANTREN_REFERENCE.uksEmergencyPhone}
          </Text>
          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <AppButton title="☎ Uji Telepon" onPress={handleTestCall} />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton title="✉ Uji SMS" variant="secondary" onPress={handleTestSms} />
            </View>
          </View>
          {telFeedback ? <Text style={styles.infoText}>ℹ {telFeedback}</Text> : null}
        </View>

        {/* 7. NOTIFICATIONS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>7. Push & Local Notification (expo-notifications)</Text>
          <Text style={styles.metaText}>Status Izin: {notificationPermission}</Text>
          <Text style={styles.metaText}>
            Expo Push Token: {expoPushToken || 'Belum dikonfigurasi (memerlukan EAS Project ID & server)'}
          </Text>
          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <AppButton title="🔔 Kirim Local Notif" onPress={handleTestNotif} />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton title="Daftar Push Token" variant="secondary" onPress={handleRegisterPush} />
            </View>
          </View>
          {notifFeedback ? <Text style={styles.infoText}>ℹ {notifFeedback}</Text> : null}
        </View>

        {/* 8. APP LIFECYCLE */}
        <View style={styles.card}>
          <View style={styles.logHeaderRow}>
            <Text style={styles.sectionTitle}>8. App Lifecycle (AppState)</Text>
            <StatusBadge label={lifecycleState.toUpperCase()} tone="success" />
          </View>
          <Text style={styles.metaText}>
            Minimize lalu buka kembali aplikasi untuk melihat log transisi active ↔ background secara langsung.
          </Text>
          {lifecycleHistory.length === 0 ? (
            <Text style={styles.metaText}>Belum ada transisi background/resume pada sesi ini.</Text>
          ) : (
            lifecycleHistory.slice(0, 5).map((ev) => (
              <View key={ev.id} style={styles.logRow}>
                <Text style={styles.logLine}>
                  [{ev.timestamp}] {ev.fromState} → {ev.toState}
                </Text>
                <Text style={styles.logSub}>{ev.actionSummary}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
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
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
    lineHeight: 17,
  },
  infoText: {
    fontSize: 12,
    color: Colors.primaryDark,
    fontWeight: '600',
    backgroundColor: Colors.primarySoft,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginTop: Spacing.xs,
  },
  errText: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '600',
    backgroundColor: Colors.errorBg,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginTop: Spacing.xs,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: Spacing.sm,
  },
  chip: {
    minHeight: TouchTarget.minSize,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  chipTextActive: {
    color: Colors.textOnPrimary,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  logHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  clearLinkButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  logRow: {
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  logLine: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  logSub: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

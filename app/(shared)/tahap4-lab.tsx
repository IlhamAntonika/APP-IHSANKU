import React, { Profiler, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Battery from 'expo-battery';
import { useApp } from '../../context/AppContext';
import { useDiagnostics } from '../../context/DiagnosticsContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { AppButton } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { ENV } from '../../config/env';
import {
  FrameRateSummary,
  MemorySnapshot,
  CpuTaskSample,
  RenderProfileSummary,
  performanceMonitor,
} from '../../services/performance/performanceMonitor';
import {
  describeAuditSeverity,
  describeAuditStatus,
  runSecurityAudit,
  SecurityAuditReport,
} from '../../services/security/securityAudit';
import {
  AccessibilityAuditReport,
  runAccessibilityAudit,
} from '../../services/accessibility/accessibilityAudit';
import {
  PROFILING_THRESHOLDS,
  TAHAP4_BUG_FIXES,
  TAHAP4_DEVICE_PROFILING_GUIDE,
  TAHAP4_MANUAL_CHECKLIST,
  TAHAP4_TEST_SUMMARY,
} from '../../constants/tahap4Data';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

interface BatterySnapshot {
  levelPercent: number | null;
  stateLabel: string;
  lowPowerMode: boolean;
}

const batteryStateLabel = (state: Battery.BatteryState): string => {
  switch (state) {
    case Battery.BatteryState.CHARGING:
      return 'Mengisi Daya';
    case Battery.BatteryState.FULL:
      return 'Penuh';
    case Battery.BatteryState.UNPLUGGED:
      return 'Tidak Mengisi Daya';
    default:
      return 'Tidak Diketahui';
  }
};

export default function Tahap4LabScreen() {
  const router = useRouter();
  const { currentUser, students, apiTransportMode } = useApp();
  const { apiLogs } = useDiagnostics();

  const [frameSummary, setFrameSummary] = useState<FrameRateSummary | null>(null);
  const [sampling, setSampling] = useState(false);
  const [sampleDurationMs, setSampleDurationMs] = useState<5000 | 10000>(5000);
  const [progressLabel, setProgressLabel] = useState('');
  const [frameError, setFrameError] = useState('');

  const [stressRows, setStressRows] = useState(0);
  const [renderSummary, setRenderSummary] = useState<RenderProfileSummary>(
    performanceMonitor.getRenderSummary()
  );

  const [memory, setMemory] = useState<MemorySnapshot | null>(null);
  const [cpuSamples, setCpuSamples] = useState<CpuTaskSample[]>([]);

  const [battery, setBattery] = useState<BatterySnapshot | null>(null);
  const [batteryLoading, setBatteryLoading] = useState(false);

  const [securityReport, setSecurityReport] = useState<SecurityAuditReport | null>(null);
  const [securityLoading, setSecurityLoading] = useState(false);

  const [a11yReport, setA11yReport] = useState<AccessibilityAuditReport | null>(null);
  const [a11yLoading, setA11yLoading] = useState(false);

  const lastProgressUpdateRef = useRef(0);
  const summaryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      performanceMonitor.stopFrameSampling();
      if (summaryTimerRef.current) {
        clearTimeout(summaryTimerRef.current);
      }
    };
  }, []);

  const handleSampleFrames = async () => {
    setSampling(true);
    setFrameError('');
    setFrameSummary(null);
    setProgressLabel('Mengukur frame...');
    lastProgressUpdateRef.current = 0;

    try {
      const summary = await performanceMonitor.sampleFrameRate({
        durationMs: sampleDurationMs,
        onProgress: (elapsedMs) => {
          const now = Date.now();
          if (now - lastProgressUpdateRef.current >= 500) {
            lastProgressUpdateRef.current = now;
            setProgressLabel(`Mengukur frame... ${(elapsedMs / 1000).toFixed(1)} detik`);
          }
        },
      });
      setFrameSummary(summary);
      setProgressLabel('');
    } catch {
      setFrameError('Pengukuran frame rate gagal dijalankan pada runtime ini.');
    } finally {
      setSampling(false);
    }
  };

  const handleStopSampling = () => {
    performanceMonitor.stopFrameSampling();
    setSampling(false);
    setProgressLabel('');
  };

  const handleProfilerRender = useCallback(
    (
      _id: string,
      phase: 'mount' | 'update' | 'nested-update',
      actualDurationMs: number,
      baseDurationMs: number
    ) => {
      performanceMonitor.recordRender({
        componentName: 'LabT4StressList',
        phase,
        actualDurationMs,
        baseDurationMs,
      });
    },
    []
  );

  const handleStressRender = (rows: number) => {
    setStressRows(rows);
    if (summaryTimerRef.current) {
      clearTimeout(summaryTimerRef.current);
    }
    summaryTimerRef.current = setTimeout(() => {
      setRenderSummary(performanceMonitor.getRenderSummary());
    }, 400);
  };

  const handleCpuBenchmark = async () => {
    const source = students.length > 0 ? students : [{}];
    const { sample } = await performanceMonitor.measureTask(
      'Serialisasi + parsing JSON 500 entitas',
      () => {
        const batch = Array.from({ length: 500 }, (_, index) => source[index % source.length]);
        const serialized = JSON.stringify(batch);
        return JSON.parse(serialized) as unknown[];
      }
    );
    setCpuSamples([sample, ...performanceMonitor.getCpuSamples().filter((item) => item !== sample)]);
  };

  const handleReadMemory = () => {
    setMemory(performanceMonitor.readMemorySnapshot());
  };

  const handleReadBattery = async () => {
    setBatteryLoading(true);
    try {
      const [level, state, lowPower] = await Promise.all([
        Battery.getBatteryLevelAsync(),
        Battery.getBatteryStateAsync(),
        Battery.isLowPowerModeEnabledAsync(),
      ]);
      setBattery({
        levelPercent: typeof level === 'number' && level >= 0 ? Math.round(level * 100) : null,
        stateLabel: batteryStateLabel(state),
        lowPowerMode: Boolean(lowPower),
      });
    } catch {
      setBattery(null);
    } finally {
      setBatteryLoading(false);
    }
  };

  const handleRunSecurityAudit = async () => {
    setSecurityLoading(true);
    try {
      const keys = await AsyncStorage.getAllKeys();
      setSecurityReport(
        runSecurityAudit({
          apiMode: apiTransportMode,
          apiBaseUrl: ENV.API_BASE_URL,
          asyncStorageKeys: [...keys],
        })
      );
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleRunA11yAudit = () => {
    setA11yLoading(true);
    setTimeout(() => {
      setA11yReport(runAccessibilityAudit());
      setA11yLoading(false);
    }, 0);
  };

  const frameTone =
    frameSummary && frameSummary.averageFps >= 55
      ? 'success'
      : frameSummary && frameSummary.averageFps >= 45
      ? 'warning'
      : 'error';

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Lab Pengujian & Profiling Tahap 4"
        subtitle="Testing • Profiling • Keamanan • Aksesibilitas"
        showBack={true}
        showLabButton={false}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Status Pengujian Otomatis</Text>
          <Text style={styles.metaText}>
            Terakhir dijalankan: {TAHAP4_TEST_SUMMARY.lastRunAt} • {TAHAP4_TEST_SUMMARY.environment}
          </Text>
          <View style={styles.metricGrid}>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>{TAHAP4_TEST_SUMMARY.totalTests}</Text>
              <Text style={styles.metricLabel}>Total Test</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={[styles.metricValue, { color: Colors.success }]}>
                {TAHAP4_TEST_SUMMARY.passedTests}
              </Text>
              <Text style={styles.metricLabel}>Lulus</Text>
            </View>
            <View style={styles.metricBox}>
              <Text
                style={[
                  styles.metricValue,
                  { color: TAHAP4_TEST_SUMMARY.failedTests > 0 ? Colors.error : Colors.textSecondary },
                ]}
              >
                {TAHAP4_TEST_SUMMARY.failedTests}
              </Text>
              <Text style={styles.metricLabel}>Gagal</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>{TAHAP4_TEST_SUMMARY.coverageLines}%</Text>
              <Text style={styles.metricLabel}>Coverage Baris</Text>
            </View>
          </View>
          <Text style={styles.metaText}>
            Jalankan ulang dengan `npm test` atau `npm run test:coverage`; hasil lengkap tersimpan di
            docs/evidence.
          </Text>
          <AppButton
            title="Buka Lab Tahap 3 (API, LBS, Sensor, Komunikasi)"
            variant="secondary"
            onPress={() => router.push('/(shared)/tahap3-lab' as any)}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Profiling Frame Rate (JS Thread)</Text>
          <Text style={styles.metaText}>
            Target {PROFILING_THRESHOLDS.targetFps} FPS • Anggaran render{' '}
            {PROFILING_THRESHOLDS.renderBudgetMs} ms • Jank &gt; {PROFILING_THRESHOLDS.jankFrameMs} ms
          </Text>
          <View style={styles.chipGrid}>
            {([5000, 10000] as const).map((duration) => {
              const active = sampleDurationMs === duration;
              return (
                <TouchableOpacity
                  key={duration}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSampleDurationMs(duration)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Pilih durasi sampling ${duration / 1000} detik`}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {duration / 1000} detik
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <AppButton
                title={sampling ? 'Mengukur...' : 'Mulai Sampling Frame'}
                onPress={handleSampleFrames}
                disabled={sampling}
              />
            </View>
            {sampling ? (
              <View style={{ flex: 1 }}>
                <AppButton title="Hentikan" variant="danger" onPress={handleStopSampling} />
              </View>
            ) : null}
          </View>
          {sampling ? (
            <View style={styles.inlineRow}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.metaText}> {progressLabel}</Text>
            </View>
          ) : null}
          {frameError ? <Text style={styles.errText}>⚠ {frameError}</Text> : null}
          {frameSummary ? (
            <View style={styles.resultBox}>
              <View style={styles.inlineRow}>
                <StatusBadge
                  label={`${frameSummary.averageFps} FPS`}
                  tone={frameTone as 'success' | 'warning' | 'error'}
                />
                <Text style={styles.metaText}>
                  {' '}
                  Skor kelancaran {frameSummary.smoothnessScore}/100
                </Text>
              </View>
              <Text style={styles.metaText}>
                Frame terukur: {frameSummary.totalFrames} • FPS minimum: {frameSummary.minFps} • Jank:{' '}
                {frameSummary.jankFrames} • Frozen: {frameSummary.frozenFrames} • Estimasi frame
                terlewat: {frameSummary.droppedFrameEstimate}
              </Text>
              <Text style={styles.metaText}>
                Interpretasi: {frameSummary.averageFps >= 55
                  ? 'UI konsisten mulus pada skenario ini.'
                  : frameSummary.averageFps >= 45
                  ? 'Terdapat jank ringan; periksa render list besar dan pembaruan state per frame.'
                  : 'Terdapat jank signifikan; optimasi render/wajib diuji pada perangkat fisik.'}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Profiling Render React (Profiler API)</Text>
          <Text style={styles.metaText}>
            Render baris uji untuk mengukur actualDuration komponen. Anggaran per render:{' '}
            {PROFILING_THRESHOLDS.renderBudgetMs} ms.
          </Text>
          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <AppButton
                title="Render 50 Baris"
                variant="secondary"
                onPress={() => handleStressRender(50)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton title="Render 300 Baris" onPress={() => handleStressRender(300)} />
            </View>
          </View>
          <View style={styles.btnRow}>
            <View style={{ flex: 1 }}>
              <AppButton
                title="Bersihkan Hasil Render"
                variant="secondary"
                onPress={() => {
                  performanceMonitor.reset();
                  setRenderSummary(performanceMonitor.getRenderSummary());
                  setStressRows(0);
                }}
              />
            </View>
          </View>
          <Text style={styles.metaText}>
            Total render terekam: {renderSummary.totalRenders} • Rata-rata:{' '}
            {renderSummary.averageDurationMs} ms • Maks: {renderSummary.maxDurationMs} ms • Render
            lambat (&gt;16.7 ms): {renderSummary.slowRenders}
          </Text>
          {stressRows > 0 ? (
            <Profiler id="LabT4StressList" onRender={handleProfilerRender}>
              <View style={styles.stressList}>
                {Array.from({ length: stressRows }).map((_, index) => (
                  <View key={index} style={styles.stressRow}>
                    <Text style={styles.stressRowText}>
                      Baris uji #{index + 1} — data santri contoh
                    </Text>
                  </View>
                ))}
              </View>
            </Profiler>
          ) : (
            <Text style={styles.metaText}>
              Belum ada beban render. Tekan salah satu tombol di atas untuk memulai pengukuran.
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>4. Profiling CPU (Task Budget)</Text>
          <Text style={styles.metaText}>
            Mengukur durasi task JS berat (serialisasi + parsing cache) terhadap anggaran satu frame.
          </Text>
          <AppButton
            title="Ukur Parsing 500 Entitas"
            variant="secondary"
            onPress={handleCpuBenchmark}
          />
          {cpuSamples.length === 0 ? (
            <Text style={styles.metaText}>Belum ada sampel CPU pada sesi ini.</Text>
          ) : (
            cpuSamples.slice(0, 4).map((sample) => (
              <View key={`${sample.measuredAt}-${sample.label}`} style={styles.resultRow}>
                <Text style={styles.resultLine}>
                  {sample.label}: {sample.durationMs} ms ({sample.withinBudget ? 'dalam' : 'melebihi'}{' '}
                  anggaran {sample.budgetMs} ms)
                </Text>
                <Text style={styles.resultSub}>Diukur: {sample.measuredAt}</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>5. Profiling Memori (Heap JS)</Text>
          <AppButton title="Baca Snapshot Heap" variant="secondary" onPress={handleReadMemory} />
          {memory ? (
            <View style={styles.resultBox}>
              <Text style={styles.metaText}>{memory.note}</Text>
              {memory.available ? (
                <Text style={styles.infoText}>
                  Heap terpakai: {memory.usedJsHeapMb} MB • Total: {memory.totalJsHeapMb ?? '-'} MB
                </Text>
              ) : (
                <Text style={styles.metaText}>
                  Gunakan Android Studio → Profiler → Memory, rekam siklus buka/tutup layar, lalu
                  pastikan heap kembali stabil setelah Garbage Collection.
                </Text>
              )}
            </View>
          ) : null}
          <Text style={styles.metaText}>
            Ambang peringatan idle: {PROFILING_THRESHOLDS.memoryIdleWarnMb} MB (JS heap perangkat
            menengah).
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>6. Profiling Baterai (expo-battery)</Text>
          <AppButton
            title={batteryLoading ? 'Membaca Baterai...' : 'Baca Status Baterai'}
            variant="secondary"
            onPress={handleReadBattery}
            disabled={batteryLoading}
          />
          {battery ? (
            <View style={styles.resultBox}>
              <View style={styles.inlineRow}>
                <StatusBadge
                  label={`${battery.levelPercent ?? '-'}%`}
                  tone={
                    battery.levelPercent !== null && battery.levelPercent <= 20 ? 'warning' : 'success'
                  }
                />
                <Text style={styles.metaText}> {battery.stateLabel}</Text>
              </View>
              <Text style={styles.metaText}>
                Mode hemat daya: {battery.lowPowerMode ? 'Aktif' : 'Nonaktif'}
              </Text>
              <Text style={styles.metaText}>
                Interpretasi: pantau penurunan level &lt;
                {PROFILING_THRESHOLDS.batteryDrainWarnPercentPerHour}% per jam pada skenario idle,
                dan bandingkan dengan skenario GPS + sensor aktif menggunakan `adb shell dumpsys
                batterystats`.
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionTitle}>7. Validasi Keamanan</Text>
            {securityReport ? (
              <StatusBadge
                label={`Skor ${securityReport.score}/100`}
                tone={securityReport.failCount > 0 ? 'error' : 'success'}
              />
            ) : null}
          </View>
          <Text style={styles.metaText}>
            Memeriksa {securityReport ? securityReport.findings.length : 8} kontrol: HTTPS, penyimpanan
            token, redaksi log, sanitasi tautan, validasi input, deep link, dan logout.
          </Text>
          <AppButton
            title={securityLoading ? 'Menjalankan Audit...' : 'Jalankan Audit Keamanan'}
            onPress={handleRunSecurityAudit}
            disabled={securityLoading}
          />
          {securityReport ? (
            <View style={styles.resultBox}>
              <Text style={styles.metaText}>
                Lulus: {securityReport.passCount} • Peringatan: {securityReport.warnCount} • Gagal:{' '}
                {securityReport.failCount} • Diaudit: {securityReport.auditedAt}
              </Text>
              {securityReport.findings.map((finding) => (
                <View key={finding.id} style={styles.resultRow}>
                  <View style={styles.inlineRow}>
                    <StatusBadge
                      label={describeAuditStatus(finding.status)}
                      tone={
                        finding.status === 'pass'
                          ? 'success'
                          : finding.status === 'warn'
                          ? 'warning'
                          : 'error'
                      }
                    />
                    <Text style={styles.resultLine}> {finding.title}</Text>
                  </View>
                  <Text style={styles.resultSub}>
                    {finding.id} • {finding.category} • Severity {describeAuditSeverity(finding.severity)}
                  </Text>
                  <Text style={styles.resultSub}>{finding.detail}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionTitle}>8. Validasi Aksesibilitas (WCAG 2.1)</Text>
            {a11yReport ? (
              <StatusBadge
                label={`Skor ${a11yReport.score}/100`}
                tone={a11yReport.failCount > 0 ? 'error' : 'success'}
              />
            ) : null}
          </View>
          <AppButton
            title={a11yLoading ? 'Menjalankan Audit...' : 'Jalankan Audit Aksesibilitas'}
            onPress={handleRunA11yAudit}
            disabled={a11yLoading}
          />
          {a11yReport ? (
            <View style={styles.resultBox}>
              <Text style={styles.metaText}>
                Lulus otomatis: {a11yReport.passCount} • Gagal: {a11yReport.failCount} • Pemeriksaan
                manual: {a11yReport.manualCount}
              </Text>
              <Text style={styles.subLabel}>Rasio Kontras Teks:</Text>
              {a11yReport.contrastChecks.map((check) => (
                <View key={check.id} style={styles.resultRow}>
                  <View style={styles.inlineRow}>
                    <StatusBadge label={check.passes ? 'LULUS' : 'GAGAL'} tone={check.passes ? 'success' : 'error'} />
                    <Text style={styles.resultLine}> {check.label}</Text>
                  </View>
                  <Text style={styles.resultSub}>
                    {check.foreground} pada {check.background} • Rasio {check.ratio}:1 (minimal{' '}
                    {check.required}:1)
                  </Text>
                </View>
              ))}
              <Text style={styles.subLabel}>Target Sentuh:</Text>
              {a11yReport.touchTargetChecks.map((check) => (
                <Text key={check.id} style={styles.resultSub}>
                  {check.passes ? '✓' : '✕'} {check.component} — {check.declaredMinSize} dp (wajib ≥{' '}
                  {check.required} dp)
                </Text>
              ))}
              <Text style={styles.subLabel}>Checklist Manual (perangkat fisik):</Text>
              {a11yReport.checklist
                .filter((item) => item.status === 'manual')
                .map((item) => (
                  <Text key={item.id} style={styles.resultSub}>
                    • {item.label}
                  </Text>
                ))}
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>9. Bug & Perbaikan Tahap 4</Text>
          {TAHAP4_BUG_FIXES.map((bug) => (
            <View key={bug.id} style={styles.resultRow}>
              <View style={styles.inlineRow}>
                <StatusBadge label={bug.status} tone="success" />
                <Text style={styles.resultLine}>
                  {' '}
                  {bug.id} — {bug.title}
                </Text>
              </View>
              <Text style={styles.resultSub}>
                Severity {bug.severity} • {bug.area}
              </Text>
              <Text style={styles.resultSub}>Akar masalah: {bug.rootCause}</Text>
              <Text style={styles.resultSub}>Perbaikan: {bug.fix}</Text>
              <Text style={styles.resultSub}>Verifikasi: {bug.verification}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>10. Panduan Profiling Perangkat Fisik</Text>
          {TAHAP4_DEVICE_PROFILING_GUIDE.map((guide) => (
            <Text key={guide} style={styles.resultSub}>
              • {guide}
            </Text>
          ))}
          <Text style={styles.subLabel}>Checklist Manual QA:</Text>
          {TAHAP4_MANUAL_CHECKLIST.map((item) => (
            <Text key={item} style={styles.resultSub}>
              ☐ {item}
            </Text>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Konteks Sesi</Text>
          <Text style={styles.metaText}>
            Pengguna: {currentUser ? `${currentUser.name} (${currentUser.roleLabel})` : 'Belum login'}
          </Text>
          <Text style={styles.metaText}>
            Transport API: {apiTransportMode.toUpperCase()} • Log request tersimpan: {apiLogs.length}
          </Text>
          <Text style={styles.metaText}>
            Tanggal sesi: {new Date().toLocaleString('id-ID')}
          </Text>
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
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
    flexShrink: 1,
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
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
    paddingHorizontal: 14,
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
    marginTop: Spacing.xs,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: Spacing.xs,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginVertical: Spacing.sm,
  },
  metricBox: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  resultBox: {
    marginTop: Spacing.sm,
  },
  resultRow: {
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  resultLine: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    flexShrink: 1,
  },
  resultSub: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  stressList: {
    marginTop: Spacing.sm,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  stressRow: {
    minHeight: 36,
    paddingHorizontal: Spacing.sm,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    backgroundColor: Colors.surfaceSecondary,
  },
  stressRowText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
});

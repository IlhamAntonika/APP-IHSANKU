import React, { useCallback } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { useDiagnostics } from '../../context/DiagnosticsContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { OfflineSyncBanner } from '../../components/common/OfflineSyncBanner';
import { AppButton } from '../../components/forms/AppForms';
import { MetricSummaryRow, StatusBadge } from '../../components/cards/AppCards';
import {
  TAHAP5_DEMO_SCENES,
  TAHAP5_OPTIMIZATIONS,
  TAHAP5_PUBLICATION,
  TAHAP5_RELEASE_CHECKLIST,
  TAHAP5_RELEASE_METRICS,
  TAHAP5_TEAM,
} from '../../constants/tahap5Data';
import { isSecureUrl } from '../../utils/urlSafety';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * Lab Tahap 5 — Final Product, Optimasi, Rilis & Publikasi (app/(shared)/tahap5-lab.tsx)
 * Menampilkan ringkasan produk akhir v5.0.0: checklist rilis, optimasi performa,
 * tautan publikasi, storyboard demo video, dan pembagian tugas tim.
 */
export default function Tahap5LabScreen() {
  const router = useRouter();
  const { currentUser } = useApp();
  const { apiLogs } = useDiagnostics();

  const handleOpenUrl = useCallback(async (url: string) => {
    if (!url || !isSecureUrl(url)) return;
    await Linking.openURL(url).catch(() => {});
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Lab Tahap 5"
        subtitle="Final Product, Optimasi, Rilis & Publikasi"
        showBack={true}
        fallbackRoute="/(musyrif)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <OfflineSyncBanner />

        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroBadge}>FINAL PRODUCT • v5.0.0</Text>
              <Text style={styles.heroTitle}>IHSANKU Siap Rilis</Text>
              <Text style={styles.heroSubtitle}>
                Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri
              </Text>
            </View>
            <StatusBadge label="Release Candidate" tone="success" />
          </View>
          <View style={styles.heroDivider} />
          <Text style={styles.heroMeta}>
            Pengguna aktif: {currentUser?.name || 'Demo'} ({currentUser?.roleLabel || 'Tamu'}) •
            Log API terpantau: {apiLogs.length}
          </Text>
          <Text style={styles.heroMeta}>
            Build web final: dist/ • Arsip rilis: {TAHAP5_PUBLICATION.webBuildArtifact}
          </Text>
        </View>

        <MetricSummaryRow items={TAHAP5_RELEASE_METRICS} />

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Checklist Rilis Tahap 5</Text>
          <Text style={styles.sectionDesc}>
            Lima butir checklist Kognova Tahap 5 beserta bukti pendukungnya.
          </Text>
          {TAHAP5_RELEASE_CHECKLIST.map((item) => (
            <View key={item.id} style={styles.checkRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.checkTitleRow}>
                  <Text style={styles.checkTitle}>{item.title}</Text>
                  <StatusBadge label={item.done ? 'Selesai' : 'Belum'} tone={item.done ? 'success' : 'warning'} />
                </View>
                <Text style={styles.checkDetail}>{item.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Optimasi Performa Tahap 5</Text>
          <Text style={styles.sectionDesc}>
            Lima optimasi nyata yang diterapkan pada kode produk akhir.
          </Text>
          {TAHAP5_OPTIMIZATIONS.map((opt) => (
            <View key={opt.id} style={styles.optCard}>
              <View style={styles.optHeader}>
                <Text style={styles.optId}>{opt.id}</Text>
                <Text style={styles.optArea}>{opt.area}</Text>
              </View>
              <Text style={styles.optTitle}>{opt.title}</Text>
              <Text style={styles.optLabel}>Sebelum:</Text>
              <Text style={styles.optText}>{opt.before}</Text>
              <Text style={styles.optLabel}>Sesudah:</Text>
              <Text style={styles.optText}>{opt.after}</Text>
              <Text style={styles.optImpact}>Dampak: {opt.impact}</Text>
              <Text style={styles.optEvidence}>Bukti: {opt.evidence}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Publikasi & Tautan</Text>
          <Text style={styles.pubTitle}>{TAHAP5_PUBLICATION.title}</Text>
          <Text style={styles.pubSummary}>{TAHAP5_PUBLICATION.summary}</Text>
          <Text style={styles.pubMeta}>
            Kata kunci: {TAHAP5_PUBLICATION.keywords.join(', ')}
          </Text>

          <View style={styles.linkRow}>
            <Text style={styles.linkLabel}>Repository GitHub</Text>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => handleOpenUrl(TAHAP5_PUBLICATION.githubUrl)}
              accessibilityRole="link"
              accessibilityLabel="Buka repository GitHub IHSANKU"
            >
              <Text style={styles.linkButtonText}>Buka GitHub ›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.linkRow}>
            <Text style={styles.linkLabel}>Web Demo Publik</Text>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => handleOpenUrl(TAHAP5_PUBLICATION.webUrl)}
              accessibilityRole="link"
              accessibilityLabel="Buka web demo IHSANKU"
            >
              <Text style={styles.linkButtonText}>Buka Web ›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.linkRow}>
            <Text style={styles.linkLabel}>Video Demo YouTube</Text>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => handleOpenUrl(TAHAP5_PUBLICATION.youtubeUrl)}
              accessibilityRole="link"
              accessibilityLabel="Buka video demo IHSANKU di YouTube"
            >
              <Text style={styles.linkButtonText}>Tonton Video ›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.linkRow}>
            <Text style={styles.linkLabel}>Rilis APK & AAB</Text>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => handleOpenUrl(TAHAP5_PUBLICATION.releaseUrl)}
              accessibilityRole="link"
              accessibilityLabel="Buka halaman rilis IHSANKU di GitHub"
            >
              <Text style={styles.linkButtonText}>Unduh Rilis ›</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.artifactText}>Poster: {TAHAP5_PUBLICATION.posterPath}</Text>
          <Text style={styles.artifactText}>Evidence PDF: {TAHAP5_PUBLICATION.evidencePath}</Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Storyboard Demo Video</Text>
          {TAHAP5_DEMO_SCENES.map((scene) => (
            <View key={scene.time} style={styles.sceneRow}>
              <Text style={styles.sceneTime}>{scene.time}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.sceneTitle}>{scene.title}</Text>
                <Text style={styles.sceneDetail}>{scene.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Tim Abu — Kontribusi Tahap 5</Text>
          {TAHAP5_TEAM.map((member) => (
            <View key={member.nim} style={styles.teamRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.teamName}>
                  {member.name} • {member.role}
                </Text>
                <Text style={styles.teamMeta}>NIM {member.nim} • Skor {member.score}</Text>
                <Text style={styles.teamJob}>{member.jobDesk}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.navRow}>
          <View style={{ flex: 1 }}>
            <AppButton
              title="Buka Lab Tahap 4"
              variant="secondary"
              onPress={() => router.push('/(shared)/tahap4-lab' as any)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <AppButton
              title="Buka Lab Tahap 3"
              variant="secondary"
              onPress={() => router.push('/(shared)/tahap3-lab' as any)}
            />
          </View>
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
  heroCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  heroBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primaryLight,
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textOnPrimary,
    marginTop: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: Colors.primaryLight,
    marginTop: 2,
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: Spacing.sm,
  },
  heroMeta: {
    fontSize: 12,
    color: Colors.textOnPrimary,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  checkRow: {
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  checkTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  checkTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  checkDetail: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  optCard: {
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingVertical: Spacing.sm,
  },
  optHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 4,
  },
  optId: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primary,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  optArea: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  optTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  optLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  optText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  optImpact: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginTop: 6,
    lineHeight: 18,
  },
  optEvidence: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },
  pubTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  pubSummary: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginTop: 4,
  },
  pubMeta: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    marginTop: Spacing.sm,
  },
  linkLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  linkButton: {
    minHeight: 44,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textOnPrimary,
  },
  artifactText: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 6,
  },
  sceneRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  sceneTime: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primary,
    width: 74,
  },
  sceneTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sceneDetail: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  teamRow: {
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  teamName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  teamMeta: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  teamJob: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  navRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
});

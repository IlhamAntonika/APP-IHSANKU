import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useApp } from '../../context/AppContext';
import { ONBOARDING_GUIDES, UserRole } from '../../data/mockData';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * InteractiveOnboarding — FITUR KHUSUS WAJIB (Bab 8 Master Prompt)
 * Menampilkan panduan interaktif pengguna baru sesuai role aktif dengan:
 * - Overlay transparan/redup di belakang elemen
 * - Kotak Highlight komponen yang sedang dijelaskan
 * - Pointer visual (▲ PENUNJUK FITUR AKTIF)
 * - Tooltip informasi dengan indikator progres (1/5)
 * - Tombol Sebelumnya, Berikutnya, Lewati, dan Selesai
 * - Tersimpan otomatis di AsyncStorage agar tidak muncul terus-menerus
 */
export const InteractiveOnboarding: React.FC<{ role?: UserRole }> = ({ role }) => {
  const { currentUser, isOnboardingVisible, completeOrSkipOnboarding } = useApp();
  const activeRole: UserRole = role || currentUser?.role || 'ustadz';
  const steps = ONBOARDING_GUIDES[activeRole] || ONBOARDING_GUIDES.ustadz;

  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (isOnboardingVisible) {
      setStepIndex(0);
    }
  }, [isOnboardingVisible, activeRole]);

  if (!isOnboardingVisible || steps.length === 0) {
    return null;
  }

  const currentStep = steps[stepIndex] || steps[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  const handleNext = () => {
    if (isLast) {
      completeOrSkipOnboarding();
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      setStepIndex((prev) => prev - 1);
    }
  };

  return (
    <Modal
      visible={isOnboardingVisible}
      transparent
      animationType="fade"
      onRequestClose={completeOrSkipOnboarding}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Kotak Komponen yang Disorot (Highlighted Target Element) */}
          <View style={styles.highlightTargetBox}>
            <View style={styles.highlightBadgeRow}>
              <Text style={styles.highlightBadgeText}>{currentStep.targetBadge}</Text>
              <Text style={styles.progressCounter}>
                Langkah {stepIndex + 1}/{steps.length}
              </Text>
            </View>
            <Text style={styles.highlightTargetTitle}>{currentStep.routeHint}</Text>
          </View>

          {/* Pointer Visual Penunjuk ke Tooltip */}
          <View style={styles.pointerContainer}>
            <View style={styles.pointerTriangle} />
            <View style={styles.pointerLabelPill}>
              <Text style={styles.pointerLabelText}>▲ PENUNJUK FITUR UTAMA</Text>
            </View>
          </View>

          {/* Kartu Tooltip Informasi */}
          <View style={styles.tooltipCard} accessible={true} accessibilityRole="alert">
            <View style={styles.tooltipHeaderRow}>
              <Text style={styles.roleTag}>
                Panduan Peran: {currentUser?.roleLabel || activeRole.toUpperCase()}
              </Text>
              <TouchableOpacity
                style={styles.skipButton}
                onPress={completeOrSkipOnboarding}
                accessibilityRole="button"
                accessibilityLabel="Lewati panduan interaktif"
              >
                <Text style={styles.skipButtonText}>Lewati ✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.stepTitle}>{currentStep.title}</Text>
            <Text style={styles.stepDescription}>{currentStep.description}</Text>

            {/* Indikator Titik Progres */}
            <View style={styles.dotsRow}>
              {steps.map((st, idx) => (
                <View
                  key={st.stepNumber}
                  style={[styles.dot, idx === stepIndex && styles.dotActive]}
                />
              ))}
            </View>

            {/* Tombol Navigasi Sebelumnya / Berikutnya / Selesai */}
            <View style={styles.navButtonsRow}>
              <TouchableOpacity
                style={[styles.navBtn, styles.prevBtn, isFirst && styles.disabledBtn]}
                onPress={handlePrev}
                disabled={isFirst}
                accessibilityRole="button"
                accessibilityLabel="Langkah sebelumnya"
              >
                <Text style={[styles.prevBtnText, isFirst && styles.disabledBtnText]}>
                  ← Sebelumnya
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.navBtn, styles.nextBtn]}
                onPress={handleNext}
                accessibilityRole="button"
                accessibilityLabel={isLast ? 'Selesai panduan' : 'Langkah berikutnya'}
              >
                <Text style={styles.nextBtnText}>
                  {isLast ? 'Selesai ✓' : 'Berikutnya →'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: 420,
  },
  highlightTargetBox: {
    backgroundColor: Colors.surface,
    borderWidth: 3,
    borderColor: Colors.primaryLight,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  highlightBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  highlightBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primary,
  },
  progressCounter: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  highlightTargetTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  pointerContainer: {
    alignItems: 'center',
    marginVertical: 4,
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: Colors.primary,
  },
  pointerLabelPill: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginBottom: 4,
  },
  pointerLabelText: {
    color: Colors.textOnPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tooltipCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tooltipHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  roleTag: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  skipButton: {
    minHeight: 36,
    paddingHorizontal: Spacing.sm,
    justifyContent: 'center',
  },
  skipButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  stepTitle: {
    ...Typography.h2,
    marginBottom: Spacing.xs,
  },
  stepDescription: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 21,
    marginBottom: Spacing.md,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: Spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  navButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  navBtn: {
    flex: 1,
    minHeight: TouchTarget.minSize,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prevBtn: {
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  nextBtn: {
    backgroundColor: Colors.primary,
  },
  disabledBtn: {
    opacity: 0.45,
  },
  prevBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  disabledBtnText: {
    color: Colors.textMuted,
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textOnPrimary,
  },
});

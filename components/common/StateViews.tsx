import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

interface StateBoxProps {
  title: string;
  description: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Memuat data aplikasi IHSANKU...',
}) => (
  <View
    style={styles.centerBox}
    accessible={true}
    accessibilityRole="progressbar"
    accessibilityLabel={message}
  >
    <ActivityIndicator size="large" color={Colors.primary} />
    <Text style={styles.stateTitle}>{message}</Text>
  </View>
);

export const EmptyState: React.FC<StateBoxProps> = ({
  title,
  description,
  actionLabel,
  onActionPress,
}) => (
  <View style={styles.centerBox} accessible={true} accessibilityLabel={`${title}. ${description}`}>
    <View style={[styles.iconCircle, { borderColor: Colors.border, backgroundColor: Colors.surfaceSecondary }]}>
      <Text style={[styles.iconGlyph, { color: Colors.textSecondary }]}>!</Text>
    </View>
    <Text style={styles.stateTitle}>{title}</Text>
    <Text style={styles.stateDesc}>{description}</Text>
    {actionLabel && onActionPress ? (
      <TouchableOpacity
        style={styles.actionBtn}
        onPress={onActionPress}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
      >
        <Text style={styles.actionBtnText}>{actionLabel}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

export const ErrorState: React.FC<StateBoxProps> = ({
  title = 'Gagal Memuat Data',
  description,
  actionLabel = 'Coba Lagi',
  onActionPress,
}) => (
  <View style={styles.centerBox} accessible={true} accessibilityLabel={`${title}. ${description}`}>
    <View style={[styles.iconCircle, { borderColor: Colors.error, backgroundColor: Colors.errorBg }]}>
      <Text style={[styles.iconGlyph, { color: Colors.error }]}>!</Text>
    </View>
    <Text style={styles.stateTitle}>{title}</Text>
    <Text style={styles.stateDesc}>{description}</Text>
    {onActionPress ? (
      <TouchableOpacity
        style={[styles.actionBtn, { backgroundColor: Colors.error }]}
        onPress={onActionPress}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
      >
        <Text style={styles.actionBtnText}>{actionLabel}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

export const SuccessBanner: React.FC<{ message: string; onDismiss?: () => void }> = ({
  message,
  onDismiss,
}) => (
  <View
    style={styles.successBanner}
    accessible={true}
    accessibilityRole="alert"
    accessibilityLabel={`Berhasil: ${message}`}
  >
    <View style={styles.successRow}>
      <Text style={styles.successIcon}>✓</Text>
      <Text style={styles.successText}>{message}</Text>
    </View>
    {onDismiss ? (
      <TouchableOpacity
        onPress={onDismiss}
        style={styles.dismissTouch}
        accessibilityRole="button"
        accessibilityLabel="Tutup pesan berhasil"
      >
        <Text style={styles.dismissText}>Tutup</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  centerBox: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.md,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  iconGlyph: {
    fontSize: 26,
    fontWeight: '700',
  },
  stateTitle: {
    ...Typography.h2,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  stateDesc: {
    ...Typography.bodySecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  actionBtn: {
    minHeight: TouchTarget.minSize,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  successBanner: {
    backgroundColor: Colors.successBg,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  successRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  successIcon: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.success,
    marginRight: Spacing.sm,
  },
  successText: {
    ...Typography.body,
    color: Colors.success,
    fontWeight: '600',
    flex: 1,
  },
  dismissTouch: {
    minHeight: 36,
    paddingHorizontal: Spacing.sm,
    justifyContent: 'center',
  },
  dismissText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.success,
  },
});

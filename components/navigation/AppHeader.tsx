import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  fallbackRoute?: string;
  showGuideButton?: boolean;
  showRoleSwitch?: boolean;
  showLabButton?: boolean;
}

/**
 * AppHeader — Header / App Bar Konsisten IHSANKU
 * Mempertahankan tombol Kembali (<), ? Panduan, dan Ganti Role,
 * serta akses cepat ke Lab Tahap 5 (final product, optimasi, rilis & publikasi).
 * Lab Tahap 4 dan Tahap 3 tetap dapat dibuka melalui tautan di dalam Lab Tahap 5.
 */
export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  fallbackRoute,
  showGuideButton = true,
  showRoleSwitch = true,
  showLabButton = true,
}) => {
  const router = useRouter();
  const { openOnboarding, logout } = useApp();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (fallbackRoute) {
      router.replace(fallbackRoute as any);
    } else {
      router.replace('/(auth)/login' as any);
    }
  };

  const handleSwitchRole = async () => {
    await logout();
    router.replace('/(auth)/login' as any);
  };

  return (
    <View style={styles.headerContainer}>
      <View style={styles.leftRow}>
        {showBack && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke halaman sebelumnya"
          >
            <Text style={styles.backArrow}>{'<'}</Text>
            <Text style={styles.backLabel}>Kembali</Text>
          </TouchableOpacity>
        )}
        <View style={styles.titleBlock}>
          <Text style={styles.titleText} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitleText} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.rightActions}>
        {showLabButton && (
          <TouchableOpacity
            style={styles.actionPill}
            onPress={() => router.push('/(shared)/tahap5-lab' as any)}
            accessibilityRole="button"
            accessibilityLabel="Buka halaman final product, optimasi, rilis, dan publikasi Tahap 5"
          >
            <Text style={styles.actionPillText}>Lab T5</Text>
          </TouchableOpacity>
        )}
        {showGuideButton && (
          <TouchableOpacity
            style={styles.actionPill}
            onPress={openOnboarding}
            accessibilityRole="button"
            accessibilityLabel="Buka panduan interaktif aplikasi"
          >
            <Text style={styles.actionPillText}>? Panduan</Text>
          </TouchableOpacity>
        )}
        {showRoleSwitch && (
          <TouchableOpacity
            style={[styles.actionPill, styles.roleSwitchPill]}
            onPress={handleSwitchRole}
            accessibilityRole="button"
            accessibilityLabel="Keluar atau ganti peran pengguna"
          >
            <Text style={styles.actionPillText}>Ganti Role</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.xs,
  },
  backButton: {
    minHeight: TouchTarget.minSize,
    paddingHorizontal: Spacing.sm,
    marginRight: Spacing.sm,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    color: Colors.textOnPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginRight: 4,
  },
  backLabel: {
    color: Colors.textOnPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  titleBlock: {
    flex: 1,
  },
  titleText: {
    color: Colors.textOnPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  subtitleText: {
    color: Colors.primaryLight,
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionPill: {
    minHeight: TouchTarget.minSize,
    paddingHorizontal: 8,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  roleSwitchPill: {
    backgroundColor: 'rgba(6, 78, 59, 0.9)',
  },
  actionPillText: {
    color: Colors.textOnPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
});

import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { ROLE_HOME_ROUTE } from '../services/auth/authService';
import { Colors } from '../constants/colors';
import { Spacing, Radius, TouchTarget } from '../constants/spacing';

/**
 * Splash Screen (FR-001) — Memeriksa sesi token di expo-secure-store sebelum mengarahkan ke Dashboard Role atau Login.
 */
export default function SplashScreen() {
  const router = useRouter();
  const { currentUser, isHydratingSession } = useApp();

  useEffect(() => {
    if (isHydratingSession) return;
    const timer = setTimeout(() => {
      if (currentUser) {
        router.replace(ROLE_HOME_ROUTE[currentUser.role] as any);
      } else {
        router.replace('/(auth)/login' as any);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [router, currentUser, isHydratingSession]);

  const handleManualEnter = () => {
    if (currentUser) {
      router.replace(ROLE_HOME_ROUTE[currentUser.role] as any);
    } else {
      router.replace('/(auth)/login' as any);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.centerContent}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>IHS</Text>
        </View>
        <Text style={styles.appName}>IHSANKU</Text>
        <Text style={styles.tagline}>
          Aplikasi Mobile Manajemen Pesantren & Portal Wali Santri
        </Text>
        <Text style={styles.subInfo}>
          Tahap 3: REST API • JWT • Offline-First • LBS • Sensor • Komunikasi
        </Text>

        {isHydratingSession ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={Colors.textOnPrimary} />
            <Text style={styles.loadingText}>Memeriksa sesi aman SecureStore...</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.enterBtn}
            onPress={handleManualEnter}
            accessibilityRole="button"
            accessibilityLabel="Masuk ke aplikasi IHSANKU"
          >
            <Text style={styles.enterBtnText}>
              {currentUser
                ? `Lanjutkan sebagai ${currentUser.roleLabel} →`
                : 'Mulai Masuk Aplikasi →'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  centerContent: {
    alignItems: 'center',
    maxWidth: 380,
  },
  logoBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primary,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textOnPrimary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primaryLight,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  subInfo: {
    fontSize: 12,
    color: Colors.textOnPrimary,
    opacity: 0.88,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
  },
  loadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  loadingText: {
    fontSize: 13,
    color: Colors.primaryLight,
    fontWeight: '600',
  },
  enterBtn: {
    minHeight: TouchTarget.minSize,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enterBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
});

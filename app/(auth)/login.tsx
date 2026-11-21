import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { DEMO_USERS, UserRole } from '../../data/mockData';
import { AppInput, AppButton } from '../../components/forms/AppForms';
import { OAuthService } from '../../services/auth/oauthService';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

const ROLE_ROUTE_MAP: Record<UserRole, string> = {
  ustadz: '/(ustadz)/dashboard',
  musyrif: '/(musyrif)/dashboard',
  wali: '/(wali)/dashboard',
  pimpinan: '/(pimpinan)/dashboard',
  santri: '/(santri)/dashboard',
};

/**
 * Halaman Login & Autentikasi JWT / OAuth PKCE (FR-002 + Tahap 3)
 * Mempertahankan pemilihan cepat 5 Akun Demo Role sekaligus memproses login melalui REST API Client + SecureStore.
 */
export default function LoginScreen() {
  const router = useRouter();
  const { loginWithCredentials, resetAllOnboarding, apiTransportMode } = useApp();

  const [selectedRole, setSelectedRole] = useState<UserRole>('ustadz');
  const [identifierInput, setIdentifierInput] = useState(DEMO_USERS.ustadz.email);
  const [passwordInput, setPasswordInput] = useState('ihsanku2026');
  const [errorMsg, setErrorMsg] = useState('');
  const [resetBanner, setResetBanner] = useState('');
  const [oauthNotice, setOauthNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const oauthStatus = OAuthService.getConfigStatus();

  const handleSelectRoleCard = (role: UserRole) => {
    setSelectedRole(role);
    setIdentifierInput(DEMO_USERS[role].email);
    setErrorMsg('');
  };

  const handleLoginSubmit = async () => {
    if (!identifierInput.trim() || !passwordInput.trim()) {
      setErrorMsg('Email/ID pengguna dan kata sandi wajib diisi.');
      return;
    }
    if (passwordInput.trim().length < 6) {
      setErrorMsg('Kata sandi minimal terdiri dari 6 karakter.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const result = await loginWithCredentials(
        identifierInput.trim(),
        passwordInput.trim(),
        selectedRole
      );
      if (!result.ok) {
        setErrorMsg(result.errorMessage || 'Autentikasi gagal.');
        return;
      }
      router.replace(ROLE_ROUTE_MAP[selectedRole] as any);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuthPkce = async () => {
    const res = await OAuthService.startAuthorizationCodePkceFlow();
    setOauthNotice(res.statusMessage);
  };

  const handleResetGuide = async () => {
    await resetAllOnboarding();
    setResetBanner('Status panduan interaktif (Onboarding) untuk semua role berhasil direset.');
  };

  const rolesList: UserRole[] = ['ustadz', 'musyrif', 'wali', 'pimpinan', 'santri'];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.brandBanner}>
          <Text style={styles.brandBadge}>SISTEM MANAJEMEN PESANTREN INKLUSIF • TAHAP 3</Text>
          <Text style={styles.brandTitle}>IHSANKU</Text>
          <Text style={styles.brandSubtitle}>
            Autentikasi JWT via REST API Client ({apiTransportMode.toUpperCase()}) dengan penyimpanan token aman di expo-secure-store.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionHeading}>1. Pilih Akun Simulasi Role (5 Peran IHSANKU)</Text>
          <Text style={styles.sectionSub}>
            Ketuk salah satu peran di bawah untuk mengisi kredensial demo secara otomatis:
          </Text>

          {rolesList.map((roleKey) => {
            const account = DEMO_USERS[roleKey];
            const isSelected = selectedRole === roleKey;
            return (
              <TouchableOpacity
                key={roleKey}
                style={[styles.roleOptionCard, isSelected && styles.roleOptionCardActive]}
                onPress={() => handleSelectRoleCard(roleKey)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`Pilih peran ${account.roleLabel}, ${account.name}`}
              >
                <View style={styles.roleOptionTop}>
                  <Text style={[styles.roleLabelText, isSelected && styles.roleLabelTextActive]}>
                    {isSelected ? '◉ ' : '○ '}
                    {account.roleLabel}
                  </Text>
                  <Text style={styles.roleIdChip}>{account.identifier}</Text>
                </View>
                <Text style={styles.rolePersonName}>{account.name}</Text>
                <Text style={styles.roleUnitText}>{account.unit}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionHeading}>2. Kredensial Masuk (JWT Token Authentication)</Text>
          <AppInput
            label="Email / Nomor Induk (NIP / NIS / ID Wali)"
            value={identifierInput}
            onChangeText={setIdentifierInput}
            placeholder="Masukkan email atau nomor induk"
            keyboardType="email-address"
            errorText={errorMsg}
          />
          <AppInput
            label="Kata Sandi"
            value={passwordInput}
            onChangeText={setPasswordInput}
            placeholder="Masukkan kata sandi"
            secureTextEntry={true}
          />

          {isSubmitting ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.loadingLabel}>Memverifikasi kredensial & menyimpan token JWT...</Text>
            </View>
          ) : null}

          <AppButton
            title={
              isSubmitting
                ? 'Memproses Autentikasi...'
                : `Masuk sebagai ${DEMO_USERS[selectedRole].roleLabel} →`
            }
            onPress={handleLoginSubmit}
            disabled={isSubmitting}
          />

          <View style={styles.oauthBox}>
            <Text style={styles.oauthTitle}>
              OAuth 2.0 (Authorization Code + PKCE):{' '}
              {oauthStatus.configured ? 'Terkonfigurasi' : 'Belum Dikonfigurasi'}
            </Text>
            <Text style={styles.oauthDesc}>
              Redirect URI: {oauthStatus.redirectUri}
            </Text>
            <AppButton
              title="Uji / Masuk dengan OAuth 2.0 (PKCE)"
              variant="secondary"
              onPress={handleOAuthPkce}
            />
            {oauthNotice ? <Text style={styles.oauthNotice}>{oauthNotice}</Text> : null}
          </View>

          <View style={styles.bottomLinksRow}>
            <TouchableOpacity
              style={styles.linkTouch}
              onPress={() => router.push('/(auth)/forgot-password' as any)}
              accessibilityRole="button"
              accessibilityLabel="Lupa kata sandi"
            >
              <Text style={styles.linkText}>Lupa Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkTouch}
              onPress={handleResetGuide}
              accessibilityRole="button"
              accessibilityLabel="Reset status panduan onboarding semua role"
            >
              <Text style={styles.linkText}>Reset Panduan Onboarding</Text>
            </TouchableOpacity>
          </View>

          {resetBanner ? <Text style={styles.resetNotice}>✓ {resetBanner}</Text> : null}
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
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  brandBanner: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
  },
  brandBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primaryLight,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textOnPrimary,
    marginBottom: 6,
  },
  brandSubtitle: {
    fontSize: 13,
    color: Colors.primaryLight,
    lineHeight: 19,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionHeading: {
    ...Typography.h3,
    marginBottom: 4,
  },
  sectionSub: {
    ...Typography.bodySecondary,
    marginBottom: Spacing.md,
  },
  roleOptionCard: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  roleOptionCardActive: {
    borderColor: Colors.primary,
    borderWidth: 2,
    backgroundColor: Colors.primarySoft,
  },
  roleOptionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  roleLabelText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  roleLabelTextActive: {
    color: Colors.primary,
  },
  roleIdChip: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  rolePersonName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  roleUnitText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  loadingLabel: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  oauthBox: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  oauthTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  oauthDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.xs,
  },
  oauthNotice: {
    fontSize: 12,
    color: Colors.warning,
    fontWeight: '600',
    marginTop: Spacing.xs,
    lineHeight: 17,
  },
  bottomLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  linkTouch: {
    minHeight: TouchTarget.minSize,
    justifyContent: 'center',
    paddingVertical: 4,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  resetNotice: {
    marginTop: Spacing.xs,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.success,
  },
});

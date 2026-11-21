import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '../../components/navigation/AppHeader';
import { AppInput, AppButton } from '../../components/forms/AppForms';
import { SuccessBanner } from '../../components/common/StateViews';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * Halaman Lupa Password (FR-003)
 */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [contact, setContact] = useState('');
  const [errorText, setErrorText] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const handleSendReset = () => {
    if (!contact.trim() || contact.trim().length < 5) {
      setErrorText('Masukkan alamat email atau nomor WhatsApp yang terdaftar.');
      setSentMessage('');
      return;
    }
    setErrorText('');
    setSentMessage(
      `Instruksi pemulihan kata sandi telah dikirimkan ke ${contact}. Silakan periksa pesan masuk Anda.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Lupa Password"
        subtitle="Pemulihan Akses Akun IHSANKU"
        showBack={true}
        fallbackRoute="/(auth)/login"
        showGuideButton={false}
        showRoleSwitch={false}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {sentMessage ? (
          <SuccessBanner message={sentMessage} onDismiss={() => setSentMessage('')} />
        ) : null}

        <View style={styles.card}>
          <Text style={styles.title}>Atur Ulang Kata Sandi</Text>
          <Text style={styles.description}>
            Masukkan email resmi pesantren, Nomor Induk (NIP/NIS), atau nomor WhatsApp Wali Santri yang terdaftar. Sistem akan mengirimkan kode verifikasi pemulihan.
          </Text>

          <AppInput
            label="Email / Nomor WhatsApp Terdaftar"
            value={contact}
            onChangeText={setContact}
            placeholder="Contoh: siti.nurhaliza@keluarga.id / 081130458899"
            errorText={errorText}
          />

          <AppButton title="Kirim Kode Pemulihan" onPress={handleSendReset} />
          <AppButton
            title="Kembali ke Halaman Login"
            variant="secondary"
            onPress={() => router.replace('/(auth)/login' as any)}
          />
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
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  title: {
    ...Typography.h2,
    marginBottom: Spacing.xs,
  },
  description: {
    ...Typography.bodySecondary,
    marginBottom: Spacing.lg,
  },
});

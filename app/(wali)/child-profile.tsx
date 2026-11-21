import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { StatusBadge } from '../../components/cards/AppCards';
import { TelephonyService } from '../../services/communication/telephonyService';
import { ENV } from '../../config/env';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * 2. Profil Anak & Kontak Pembimbing — Wali Santri (app/(wali)/child-profile.tsx)
 * Dilengkapi integrasi Telephony (Telepon & SMS via Linking) ke Ustadz, Musyrif, dan Pesantren.
 */
export default function WaliChildProfileScreen() {
  const { students } = useApp();
  const child = students[0];
  const [commStatus, setCommStatus] = useState('');

  const handleCall = async (phone: string, label: string) => {
    const res = await TelephonyService.openPhoneDialer(phone, label);
    setCommStatus(res.message);
  };

  const handleSms = async (phone: string, label: string) => {
    const res = await TelephonyService.openSmsComposer(
      phone,
      `Assalamu'alaikum ${label}, saya wali dari ${child.name} (${child.className}) ingin menanyakan perkembangan ananda.`,
      label
    );
    setCommStatus(res.message);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Profil Anak & Pembimbing"
        subtitle={child.name}
        showBack={true}
        fallbackRoute="/(wali)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.centerProfileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>MZ</Text>
          </View>
          <Text style={styles.childName}>{child.name}</Text>
          <Text style={styles.childSub}>NIS: {child.nis} • Angkatan {child.entryYear}</Text>
          <View style={{ marginTop: Spacing.sm }}>
            <StatusBadge label={`Status: ${child.boardingStatus}`} tone="success" />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Data Pendidikan & Asrama</Text>
          <View style={styles.rowItem}>
            <Text style={styles.label}>Kelas Formal</Text>
            <Text style={styles.value}>{child.formalGrade}</Text>
          </View>
          <View style={styles.rowItem}>
            <Text style={styles.label}>Madrasah Diniyah</Text>
            <Text style={styles.value}>{child.diniyahGrade}</Text>
          </View>
          <View style={styles.rowItem}>
            <Text style={styles.label}>Gedung & Kamar Asrama</Text>
            <Text style={styles.value}>
              {child.dormitory} — {child.roomNumber}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Kontak Pembimbing Resmi Pesantren</Text>
          {commStatus ? <Text style={styles.commFeedback}>ℹ {commStatus}</Text> : null}

          <View style={styles.contactBlock}>
            <View style={styles.contactRow}>
              <View style={styles.contactIconBox}>
                <Text style={styles.contactIcon}>📖</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.contactRole}>Ustadz Pembimbing Tahfidz & Akademik</Text>
                <Text style={styles.contactName}>{child.ustadzWali}</Text>
                <Text style={styles.contactPhone}>Telepon / SMS Resmi: {child.ustadzPhone}</Text>
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => handleCall(child.ustadzPhone, child.ustadzWali)}
                accessibilityRole="button"
                accessibilityLabel={`Hubungi telepon ${child.ustadzWali}`}
              >
                <Text style={styles.callBtnText}>☎ Telepon Ustadz</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.smsBtn}
                onPress={() => handleSms(child.ustadzPhone, child.ustadzWali)}
                accessibilityRole="button"
                accessibilityLabel={`Kirim SMS ke ${child.ustadzWali}`}
              >
                <Text style={styles.smsBtnText}>✉ Kirim SMS</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.contactBlock}>
            <View style={styles.contactRow}>
              <View style={styles.contactIconBox}>
                <Text style={styles.contactIcon}>🏠</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.contactRole}>Musyrif / Wali Kamar Asrama</Text>
                <Text style={styles.contactName}>{child.musyrifWali}</Text>
                <Text style={styles.contactPhone}>Telepon / SMS Resmi: {child.musyrifPhone}</Text>
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => handleCall(child.musyrifPhone, child.musyrifWali)}
                accessibilityRole="button"
                accessibilityLabel={`Hubungi telepon ${child.musyrifWali}`}
              >
                <Text style={styles.callBtnText}>☎ Telepon Musyrif</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.smsBtn}
                onPress={() => handleSms(child.musyrifPhone, child.musyrifWali)}
                accessibilityRole="button"
                accessibilityLabel={`Kirim SMS ke ${child.musyrifWali}`}
              >
                <Text style={styles.smsBtnText}>✉ Kirim SMS</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.contactBlock}>
            <View style={styles.contactRow}>
              <View style={styles.contactIconBox}>
                <Text style={styles.contactIcon}>🕌</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.contactRole}>Sekretariat Pondok Pesantren</Text>
                <Text style={styles.contactName}>{ENV.PESANTREN_REFERENCE.name}</Text>
                <Text style={styles.contactPhone}>
                  Call Center: {ENV.PESANTREN_REFERENCE.callCenterPhone}
                </Text>
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.callBtn}
                onPress={() =>
                  handleCall(ENV.PESANTREN_REFERENCE.callCenterPhone, ENV.PESANTREN_REFERENCE.name)
                }
                accessibilityRole="button"
                accessibilityLabel="Hubungi telepon sekretariat pesantren"
              >
                <Text style={styles.callBtnText}>☎ Hubungi Pesantren</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <RoleBottomNav role="wali" />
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
  centerProfileCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.primarySoft,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  avatarInitials: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
  },
  childName: {
    ...Typography.h2,
  },
  childSub: {
    ...Typography.bodySecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  commFeedback: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    backgroundColor: Colors.primarySoft,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginBottom: Spacing.sm,
  },
  rowItem: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  label: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  contactBlock: {
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactIconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  contactIcon: {
    fontSize: 18,
  },
  contactRole: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  contactName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 1,
  },
  contactPhone: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  callBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textOnPrimary,
  },
  smsBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
});

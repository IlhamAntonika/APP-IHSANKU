import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { AppButton } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { LIST_PERF_PROPS } from '../../components/common/listConfig';
import { getDefaultRouteForCategory } from '../../services/communication/notificationService';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

/**
 * 10. Notifikasi — Wali Santri (app/(wali)/notifications.tsx)
 * Terintegrasi dengan expo-notifications (izin notifikasi, local notification teruji,
 * arsitektur Expo Push Token, dan navigasi ke halaman terkait saat notifikasi diketuk).
 */
export default function WaliNotificationsScreen() {
  const router = useRouter();
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    notificationPermission,
    expoPushToken,
    registerPushNotifications,
    sendTestLocalNotification,
  } = useApp();
  const [notifFeedback, setNotifFeedback] = useState('');

  const handleRequestAndRegister = async () => {
    const res = await registerPushNotifications();
    setNotifFeedback(res.statusMessage);
  };

  const handleSendLocalTest = async () => {
    const res = await sendTestLocalNotification(
      'Tahfidz',
      'Pengingat Setoran Tahfidz Ananda',
      'Ketuk notifikasi ini untuk membuka halaman Progres Tahfidz Muhammad Zaki.'
    );
    setNotifFeedback(res.message);
  };

  const handleOpenNotification = (id: string, category: string) => {
    markNotificationRead(id);
    const route = getDefaultRouteForCategory(category);
    if (route !== '/(wali)/notifications') {
      router.push(route as any);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Notifikasi & Pengumuman"
        subtitle="Pemberitahuan Real-Time & Expo Notifications"
        showBack={true}
        fallbackRoute="/(wali)/dashboard"
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={notifications}
        keyExtractor={(item) => item.id}
        {...LIST_PERF_PROPS}
        ListHeaderComponent={
          <>
            <View style={styles.pushCard}>
              <View style={styles.topRow}>
                <Text style={styles.pushTitle}>Status Notifikasi Perangkat</Text>
                <StatusBadge
                  label={`Izin: ${notificationPermission}`}
                  tone={notificationPermission === 'granted' ? 'success' : 'warning'}
                />
              </View>
              <Text style={styles.pushDesc}>
                Expo Push Token: {expoPushToken || 'Belum terdaftar (Local Notification siap diuji)'}
              </Text>
              <View style={styles.btnRow}>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="Aktifkan Izin / Push"
                    variant="secondary"
                    onPress={handleRequestAndRegister}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <AppButton title="🔔 Uji Notifikasi Lokal" onPress={handleSendLocalTest} />
                </View>
              </View>
              {notifFeedback ? <Text style={styles.feedbackText}>ℹ {notifFeedback}</Text> : null}
            </View>

            <AppButton
              title="✓ Tandai Semua Notifikasi Sudah Dibaca"
              variant="secondary"
              onPress={markAllNotificationsRead}
            />
          </>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, !item.isRead && styles.unreadCard]}
            onPress={() => handleOpenNotification(item.id, item.category)}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}. ${item.message}`}
          >
            <View style={styles.topRow}>
              <StatusBadge
                label={item.category}
                tone={
                  item.category === 'Tahfidz'
                    ? 'success'
                    : item.category === 'Kesehatan' || item.category === 'Kedisiplinan'
                    ? 'warning'
                    : 'info'
                }
              />
              <Text style={styles.timeText}>
                {item.isRead ? 'Dibaca • ' : '● BARU • '}
                {item.createdAt}
              </Text>
            </View>
            <Text style={styles.titleText}>{item.title}</Text>
            <Text style={styles.messageText}>{item.message}</Text>
            <Text style={styles.navHint}>Ketuk untuk membuka halaman {item.category} ›</Text>
          </TouchableOpacity>
        )}
      />

      <RoleBottomNav role="wali" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  pushCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  pushTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  pushDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  feedbackText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  unreadCard: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  titleText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  messageText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  navHint: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 6,
  },
});

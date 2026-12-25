import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../context/AppContext';
import { DiagnosticsProvider } from '../context/DiagnosticsContext';
import { Colors } from '../constants/colors';
import { NotificationService } from '../services/communication/notificationService';
import { canRoleAccessRouteGroup, ROLE_HOME_ROUTE } from '../services/auth/authService';

const PROTECTED_ROLE_GROUPS = ['(ustadz)', '(musyrif)', '(wali)', '(pimpinan)', '(santri)'];

function RootNavigationGuard() {
  const router = useRouter();
  const segments = useSegments();
  const { currentUser, isHydratingSession } = useApp();

  // Proteksi halaman berdasarkan autentikasi dan role (RBAC)
  useEffect(() => {
    if (isHydratingSession) return;
    const firstSegment = segments[0] ? String(segments[0]) : '';

    if (PROTECTED_ROLE_GROUPS.includes(firstSegment)) {
      if (!currentUser) {
        router.replace('/(auth)/login' as any);
        return;
      }
      if (!canRoleAccessRouteGroup(currentUser.role, firstSegment)) {
        router.replace(ROLE_HOME_ROUTE[currentUser.role] as any);
      }
    }
  }, [currentUser, isHydratingSession, segments, router]);

  // Integrasi navigasi ketika aplikasi dibuka melalui notifikasi (foreground, background, cold start)
  useEffect(() => {
    NotificationService.configureForegroundHandler();

    const unsub = NotificationService.subscribeNotificationEvents({
      onNotificationTap: (targetRoute) => {
        if (targetRoute) {
          router.push(targetRoute as any);
        }
      },
    });

    NotificationService.checkInitialNotificationTap().then((initialRoute) => {
      if (initialRoute && currentUser) {
        router.push(initialRoute as any);
      }
    });

    return () => {
      unsub();
    };
  }, [router, currentUser]);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <DiagnosticsProvider>
          <RootNavigationGuard />
        </DiagnosticsProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}

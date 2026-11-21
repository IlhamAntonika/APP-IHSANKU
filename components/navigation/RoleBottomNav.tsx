import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { UserRole } from '../../data/mockData';
import { Colors } from '../../constants/colors';
import { Spacing, TouchTarget, Radius } from '../../constants/spacing';

interface NavTabItem {
  label: string;
  icon: string;
  route: string;
  isCenterHighlight?: boolean;
}

const ROLE_TABS: Record<UserRole, NavTabItem[]> = {
  ustadz: [
    { label: 'Beranda', icon: '⌂', route: '/(ustadz)/dashboard' },
    { label: 'Presensi', icon: '✓', route: '/(ustadz)/attendance' },
    { label: 'Tahfidz', icon: '📖', route: '/(ustadz)/tahfidz', isCenterHighlight: true },
    { label: 'Nilai', icon: '★', route: '/(ustadz)/grades' },
    { label: 'Santri', icon: '👥', route: '/(ustadz)/students' },
  ],
  musyrif: [
    { label: 'Beranda', icon: '⌂', route: '/(musyrif)/dashboard' },
    { label: 'Santri', icon: '👥', route: '/(musyrif)/students' },
    { label: 'Izin', icon: '⊞', route: '/(musyrif)/permissions', isCenterHighlight: true },
    { label: 'Disiplin', icon: '!', route: '/(musyrif)/violations' },
    { label: 'Riwayat', icon: '≡', route: '/(musyrif)/permission-history' },
  ],
  wali: [
    { label: 'Beranda', icon: '⌂', route: '/(wali)/dashboard' },
    { label: 'Akademik', icon: '★', route: '/(wali)/academic' },
    { label: 'Tahfidz', icon: '📖', route: '/(wali)/tahfidz', isCenterHighlight: true },
    { label: 'SPP', icon: '💳', route: '/(wali)/payments' },
    { label: 'Info', icon: '🔔', route: '/(wali)/notifications' },
  ],
  pimpinan: [
    { label: 'Beranda', icon: '⌂', route: '/(pimpinan)/dashboard' },
    { label: 'Santri', icon: '👥', route: '/(pimpinan)/student-summary' },
    { label: 'Keuangan', icon: '💳', route: '/(pimpinan)/finance-summary', isCenterHighlight: true },
    { label: 'Akademik', icon: '★', route: '/(pimpinan)/academic-reports' },
    { label: 'Admin', icon: '≡', route: '/(pimpinan)/admin-reports' },
  ],
  santri: [
    { label: 'Beranda', icon: '⌂', route: '/(santri)/dashboard' },
    { label: 'Kartu QR', icon: '▣', route: '/(santri)/identity-card', isCenterHighlight: true },
    { label: 'Pustaka', icon: '📚', route: '/(santri)/library' },
    { label: 'Cashless', icon: '💳', route: '/(santri)/cashless' },
  ],
};

/**
 * RoleBottomNav — Bottom Tab Navigation Spesifik per Role
 * Mengadopsi pola navigasi bawah dari referensi ZIP (dengan ikon + label teks jelas dan area sentuh >= 48dp).
 */
export const RoleBottomNav: React.FC<{ role: UserRole }> = ({ role }) => {
  const router = useRouter();
  const pathname = usePathname();
  const tabs = ROLE_TABS[role] || ROLE_TABS.ustadz;

  return (
    <View style={styles.bottomBar} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const cleanTarget = tab.route.replace(/\/\([^)]+\)/, '');
        const isActive = pathname === cleanTarget || pathname.endsWith(cleanTarget);

        return (
          <TouchableOpacity
            key={tab.route}
            style={[
              styles.tabItem,
              tab.isCenterHighlight && styles.centerTabItem,
              isActive && !tab.isCenterHighlight && styles.activeTabItem,
            ]}
            onPress={() => router.push(tab.route as any)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Menu ${tab.label}`}
          >
            <View
              style={[
                styles.iconWrap,
                tab.isCenterHighlight && styles.centerIconWrap,
                isActive && styles.activeIconWrap,
              ]}
            >
              <Text
                style={[
                  styles.iconText,
                  (isActive || tab.isCenterHighlight) && styles.activeIconText,
                ]}
              >
                {tab.icon}
              </Text>
            </View>
            <Text
              style={[
                styles.tabLabel,
                isActive && styles.activeTabLabel,
                tab.isCenterHighlight && styles.centerTabLabel,
              ]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    flex: 1,
    minHeight: TouchTarget.minSize,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  activeTabItem: {
    backgroundColor: Colors.primarySoft,
  },
  centerTabItem: {
    marginHorizontal: 2,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.primary,
  },
  activeIconWrap: {
    backgroundColor: Colors.primary,
  },
  iconText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  activeIconText: {
    color: Colors.textOnPrimary,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  activeTabLabel: {
    color: Colors.primary,
    fontWeight: '700',
  },
  centerTabLabel: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
});

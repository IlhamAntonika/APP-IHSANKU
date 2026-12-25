import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * RoleProfileCard — Mengadopsi desain kartu "Informasi Pribadi + Status Aktif" pada referensi ZIP (12.47.37.jpeg)
 */
const RoleProfileCardComponent: React.FC<{
  name: string;
  identifier: string;
  roleLabel: string;
  unit: string;
  statusLabel?: string;
  metaLeftLabel: string;
  metaLeftValue: string;
  metaRightLabel: string;
  metaRightValue: string;
}> = ({
  name,
  identifier,
  roleLabel,
  unit,
  statusLabel = 'Aktif',
  metaLeftLabel,
  metaLeftValue,
  metaRightLabel,
  metaRightValue,
}) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <View style={styles.profileHeaderBox}>
      <View style={styles.identityRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials || 'IH'}</Text>
        </View>
        <View style={styles.identityTextWrap}>
          <Text style={styles.userName}>{name}</Text>
          <Text style={styles.userId}>{identifier}</Text>
        </View>
      </View>

      <View style={styles.infoPanel}>
        <View style={styles.infoPanelHeader}>
          <Text style={styles.infoPanelTitle}>Informasi Peran & Tugas</Text>
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>● {statusLabel}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.metaGrid}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>{metaLeftLabel}</Text>
            <Text style={styles.metaValue}>{metaLeftValue}</Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>{metaRightLabel}</Text>
            <Text style={styles.metaValue}>{metaRightValue}</Text>
          </View>
        </View>
        <Text style={styles.unitFooter}>Unit: {unit}</Text>
      </View>
    </View>
  );
};

export const RoleProfileCard = React.memo(RoleProfileCardComponent);

export interface QuickMenuItem {
  label: string;
  icon: string;
  route: string;
  badgeText?: string;
}

/**
 * QuickMenuGrid — Mengadopsi grid menu ikon berlabel 4x2 dari referensi ZIP (12.47.37.jpeg)
 * Dibuat lebih clean, minimalis, dan menggunakan warna hijau pesantren.
 */
const QuickMenuGridComponent: React.FC<{
  title?: string;
  items: QuickMenuItem[];
  onSelectRoute: (route: string) => void;
}> = ({ title = 'Menu Utama Sesuai Peran', items, onSelectRoute }) => (
  <View style={styles.menuContainer}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.gridWrap}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.route + item.label}
          style={styles.gridButton}
          onPress={() => onSelectRoute(item.route)}
          accessibilityRole="button"
          accessibilityLabel={`Buka halaman ${item.label}`}
        >
          <View style={styles.gridIconBox}>
            <Text style={styles.gridIconGlyph}>{item.icon}</Text>
            {item.badgeText ? (
              <View style={styles.gridBadge}>
                <Text style={styles.gridBadgeText}>{item.badgeText}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.gridLabel} numberOfLines={2}>
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

export const QuickMenuGrid = React.memo(QuickMenuGridComponent);

/**
 * MetricSummaryRow — Mengadopsi 3 kartu metrik status (Total / Lulus / Belum) dari referensi ZIP (12.47.40 (1).jpeg)
 */
const MetricSummaryRowComponent: React.FC<{
  items: {
    label: string;
    value: string | number;
    tone: 'primary' | 'success' | 'warning' | 'error';
    icon: string;
  }[];
}> = ({ items }) => {
  const getToneStyle = (tone: 'primary' | 'success' | 'warning' | 'error') => {
    switch (tone) {
      case 'success':
        return { bg: Colors.successBg, text: Colors.success };
      case 'warning':
        return { bg: Colors.warningBg, text: Colors.warning };
      case 'error':
        return { bg: Colors.errorBg, text: Colors.error };
      default:
        return { bg: Colors.primarySoft, text: Colors.primary };
    }
  };

  return (
    <View style={styles.metricRow}>
      {items.map((item, idx) => {
        const palette = getToneStyle(item.tone);
        return (
          <View
            key={idx}
            style={[styles.metricBox, { backgroundColor: palette.bg }]}
            accessible={true}
            accessibilityLabel={`${item.label}: ${item.value}`}
          >
            <Text style={[styles.metricIcon, { color: palette.text }]}>{item.icon}</Text>
            <Text style={[styles.metricNumber, { color: palette.text }]}>{item.value}</Text>
            <Text style={styles.metricCaption}>{item.label}</Text>
          </View>
        );
      })}
    </View>
  );
};

export const MetricSummaryRow = React.memo(MetricSummaryRowComponent);

/**
 * GradeCircleBadge — Mengadopsi badge nilai melingkar dari referensi ZIP KHS/Transkrip (12.47.38 (2).jpeg)
 */
const GradeCircleBadgeComponent: React.FC<{
  value: string;
  caption?: string;
}> = ({ value, caption = 'Predikat' }) => (
  <View style={styles.gradeBadgeCol}>
    <Text style={styles.gradeCaption}>{caption}</Text>
    <View style={styles.gradeCircle}>
      <Text style={styles.gradeValueText}>{value}</Text>
    </View>
  </View>
);

export const GradeCircleBadge = React.memo(GradeCircleBadgeComponent);

/**
 * StatusBadge — Badge status dengan kombinasi Ikon + Teks + Warna (Inklusif bagi buta warna)
 */
const StatusBadgeComponent: React.FC<{
  label: string;
  tone?: 'success' | 'warning' | 'error' | 'info';
}> = ({ label, tone = 'success' }) => {
  const map = {
    success: { bg: Colors.successBg, border: Colors.successBorder, text: Colors.success, icon: '✓' },
    warning: { bg: Colors.warningBg, border: Colors.warningBorder, text: Colors.warning, icon: '⏱' },
    error: { bg: Colors.errorBg, border: Colors.errorBorder, text: Colors.error, icon: '!' },
    info: { bg: Colors.infoBg, border: Colors.infoBorder, text: Colors.info, icon: '•' },
  };
  const active = map[tone];
  return (
    <View style={[styles.statusPill, { backgroundColor: active.bg, borderColor: active.border }]}>
      <Text style={[styles.statusPillText, { color: active.text }]}>
        {active.icon} {label}
      </Text>
    </View>
  );
};

export const StatusBadge = React.memo(StatusBadgeComponent);

const styles = StyleSheet.create({
  profileHeaderBox: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  identityTextWrap: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textOnPrimary,
  },
  userId: {
    fontSize: 13,
    color: Colors.primaryLight,
    marginTop: 2,
  },
  infoPanel: {
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  infoPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoPanelTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textOnPrimary,
  },
  activeBadge: {
    backgroundColor: Colors.successBg,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  activeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: Spacing.sm,
  },
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  metaCol: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  metaLabel: {
    fontSize: 12,
    color: Colors.primaryLight,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textOnPrimary,
    marginTop: 2,
  },
  unitFooter: {
    fontSize: 12,
    color: Colors.textOnPrimary,
    marginTop: 4,
    fontWeight: '500',
  },
  menuContainer: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.md,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.md,
  },
  gridButton: {
    width: '23%',
    minHeight: 84,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  gridIconBox: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: Colors.successBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    position: 'relative',
  },
  gridIconGlyph: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary,
  },
  gridBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: Colors.error,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: Radius.full,
  },
  gridBadgeText: {
    color: Colors.textOnPrimary,
    fontSize: 9,
    fontWeight: '700',
  },
  gridLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 15,
  },
  metricRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  metricBox: {
    flex: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricIcon: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  metricNumber: {
    fontSize: 20,
    fontWeight: '800',
  },
  metricCaption: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  gradeBadgeCol: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.md,
  },
  gradeCaption: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  gradeCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.success,
    backgroundColor: Colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeValueText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.success,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
});

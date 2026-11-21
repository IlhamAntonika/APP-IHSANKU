import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, Radius, TouchTarget } from '../../constants/spacing';
import { Typography } from '../../constants/typography';

/**
 * SegmentedTabs — Mengadopsi tab switcher ("Semester Ini | Semua | Riwayat") pada referensi ZIP (12.47.38.jpeg)
 */
export const SegmentedTabs: React.FC<{
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
}> = ({ options, selected, onSelect }) => (
  <View style={styles.segmentedBar} accessibilityRole="tablist">
    {options.map((opt) => {
      const isSelected = opt === selected;
      return (
        <TouchableOpacity
          key={opt}
          style={[styles.segmentItem, isSelected && styles.segmentItemActive]}
          onPress={() => onSelect(opt)}
          accessibilityRole="tab"
          accessibilityState={{ selected: isSelected }}
          accessibilityLabel={`Filter ${opt}`}
        >
          <Text style={[styles.segmentText, isSelected && styles.segmentTextActive]}>
            {opt}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

export const AppInput: React.FC<{
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  secureTextEntry?: boolean;
  errorText?: string;
  multiline?: boolean;
}> = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  secureTextEntry = false,
  errorText,
  multiline = false,
}) => (
  <View style={styles.fieldGroup}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={[
        styles.inputBox,
        multiline && styles.inputMultiline,
        errorText ? styles.inputErrorBorder : null,
      ]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={Colors.textMuted}
      keyboardType={keyboardType}
      secureTextEntry={secureTextEntry}
      multiline={multiline}
      accessibilityLabel={label}
    />
    {errorText ? <Text style={styles.errorHelper}>⚠ {errorText}</Text> : null}
  </View>
);

export const AppButton: React.FC<{
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}> = ({ title, onPress, variant = 'primary', disabled = false }) => {
  const bg =
    variant === 'primary'
      ? Colors.primary
      : variant === 'danger'
      ? Colors.error
      : Colors.surfaceSecondary;
  const textCol = variant === 'secondary' ? Colors.textPrimary : Colors.textOnPrimary;

  return (
    <TouchableOpacity
      style={[
        styles.buttonBase,
        { backgroundColor: bg },
        variant === 'secondary' && styles.buttonSecondaryBorder,
        disabled && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <Text style={[styles.buttonText, { color: textCol }]}>{title}</Text>
    </TouchableOpacity>
  );
};

/**
 * ConfirmModal — Dialog Konfirmasi Keamanan UI/UX sebelum tindakan penting (Bab 10 SRS)
 */
export const ConfirmModal: React.FC<{
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  visible,
  title,
  message,
  confirmLabel = 'Ya, Konfirmasi',
  cancelLabel = 'Batal',
  onConfirm,
  onCancel,
}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.modalOverlay}>
      <View style={styles.modalCard} accessible={true} accessibilityRole="alert">
        <Text style={styles.modalTitle}>{title}</Text>
        <Text style={styles.modalMessage}>{message}</Text>
        <View style={styles.modalBtnRow}>
          <TouchableOpacity
            style={[styles.modalBtn, styles.modalBtnCancel]}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel={cancelLabel}
          >
            <Text style={styles.modalBtnCancelText}>{cancelLabel}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modalBtn, styles.modalBtnConfirm]}
            onPress={onConfirm}
            accessibilityRole="button"
            accessibilityLabel={confirmLabel}
          >
            <Text style={styles.modalBtnConfirmText}>{confirmLabel}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  segmentedBar: {
    flexDirection: 'row',
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.md,
    padding: 4,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.successBorder,
  },
  segmentItem: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  segmentItemActive: {
    backgroundColor: Colors.primary,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  segmentTextActive: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
  fieldGroup: {
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    ...Typography.label,
    marginBottom: 6,
  },
  inputBox: {
    minHeight: TouchTarget.inputHeight,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  inputMultiline: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  inputErrorBorder: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorBg,
  },
  errorHelper: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '600',
    marginTop: 4,
  },
  buttonBase: {
    minHeight: TouchTarget.buttonHeight,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    marginVertical: Spacing.xs,
  },
  buttonSecondaryBorder: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    ...Typography.h2,
    marginBottom: Spacing.sm,
  },
  modalMessage: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  modalBtn: {
    flex: 1,
    minHeight: TouchTarget.minSize,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnCancel: {
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalBtnConfirm: {
    backgroundColor: Colors.primary,
  },
  modalBtnCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  modalBtnConfirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textOnPrimary,
  },
});

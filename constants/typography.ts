import { TextStyle } from 'react-native';
import { Colors } from './colors';

/**
 * IHSANKU Design System — Typography
 * Ukuran teks dirancang nyaman dibaca oleh berbagai kelompok usia (termasuk Wali Santri & Pimpinan).
 */
export const Typography: Record<string, TextStyle> = {
  h1: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    color: Colors.textPrimary,
  },
  h2: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
    color: Colors.textPrimary,
  },
  h3: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  bodyLarge: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  bodySecondary: {
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    color: Colors.textPrimary,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 26,
    color: Colors.textPrimary,
  },
};

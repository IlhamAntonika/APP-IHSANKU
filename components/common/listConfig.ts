import { Platform } from 'react-native';

/**
 * Properti performa baku untuk seluruh FlatList IHSANKU (optimasi Tahap 5).
 * Membatasi jumlah baris yang dirender dalam satu batch dan membebaskan row
 * yang keluar dari viewport pada Android untuk menjaga FPS tetap stabil.
 */
export const LIST_PERF_PROPS = {
  initialNumToRender: 8,
  maxToRenderPerBatch: 8,
  updateCellsBatchingPeriod: 50,
  windowSize: 7,
  removeClippedSubviews: Platform.OS === 'android',
} as const;

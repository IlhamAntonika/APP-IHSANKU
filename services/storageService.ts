import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Layanan Penyimpanan Lokal (AsyncStorage Wrapper) — IHSANKU
 * Menangani pembacaan, penulisan, dan penghapusan state non-sensitif (cache offline, onboarding, antrean sinkronisasi).
 * CATATAN KEAMANAN: Token autentikasi sensitif TIDAK disimpan di sini, melainkan di expo-secure-store (services/auth/tokenStorage.ts).
 */
export const StorageService = {
  async getItem<T>(key: string, fallback: T): Promise<T> {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  async setItem<T>(key: string, value: T): Promise<boolean> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  async removeItem(key: string): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },
};

import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageService } from '../../services/storageService';

describe('services/storageService', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('setItem dan getItem menyimpan serta membaca JSON', async () => {
    const saved = await StorageService.setItem('@uji_cache', { total: 3 });
    expect(saved).toBe(true);

    const loaded = await StorageService.getItem('@uji_cache', { total: 0 });
    expect(loaded).toEqual({ total: 3 });
  });

  test('getItem mengembalikan fallback bila key tidak ada', async () => {
    const loaded = await StorageService.getItem('@tidak_ada', 'default');
    expect(loaded).toBe('default');
  });

  test('getItem mengembalikan fallback saat JSON rusak', async () => {
    await AsyncStorage.setItem('@rusak', '{bukan-json');
    const loaded = await StorageService.getItem('@rusak', { aman: true });
    expect(loaded).toEqual({ aman: true });
  });

  test('removeItem menghapus data tersimpan', async () => {
    await StorageService.setItem('@hapus', 1);
    expect(await StorageService.removeItem('@hapus')).toBe(true);
    expect(await AsyncStorage.getItem('@hapus')).toBeNull();
  });

  test('setItem mengembalikan false saat penyimpanan gagal', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('penuh'));
    expect(await StorageService.setItem('@gagal', 1)).toBe(false);
  });
});

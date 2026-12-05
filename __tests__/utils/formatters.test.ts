import { formatRupiah, maskSensitivePhone, maskVirtualAccount } from '../../utils/formatters';

describe('utils/formatters', () => {
  test('formatRupiah memformat angka dengan pemisah ribuan Indonesia', () => {
    expect(formatRupiah(1250000)).toBe('Rp1.250.000');
    expect(formatRupiah(0)).toBe('Rp0');
  });

  test('maskSensitivePhone menyamarkan digit tengah nomor telepon', () => {
    expect(maskSensitivePhone('081234567890')).toBe('0812345•••90');
    expect(maskSensitivePhone('1234')).toBe('1234');
    expect(maskSensitivePhone('')).toBe('');
  });

  test('maskVirtualAccount menyamarkan nomor virtual account', () => {
    expect(maskVirtualAccount('1234567890123456')).toBe('123456 •••• 3456');
    expect(maskVirtualAccount('123')).toBe('123');
  });
});

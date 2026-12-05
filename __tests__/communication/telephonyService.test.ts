import { Linking } from 'react-native';
import {
  sanitizePhoneNumber,
  TelephonyService,
  validatePhoneNumber,
} from '../../services/communication/telephonyService';

describe('services/communication/telephonyService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('sanitizePhoneNumber hanya menyisakan digit dan tanda plus', () => {
    expect(sanitizePhoneNumber('+62 (812) 3456-7890')).toBe('+6281234567890');
    expect(sanitizePhoneNumber('"><script>')).toBe('');
  });

  test('validatePhoneNumber memvalidasi panjang 8-15 digit', () => {
    expect(validatePhoneNumber('0812345678').valid).toBe(true);
    expect(validatePhoneNumber('123').valid).toBe(false);
    expect(validatePhoneNumber('').valid).toBe(false);
    expect(validatePhoneNumber('1234567890123456').valid).toBe(false);
    expect(validatePhoneNumber('"><script>alert(1)</script>').valid).toBe(false);
  });

  test('openPhoneDialer membuka tel: dengan nomor tersanitasi', async () => {
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValueOnce(true);
    const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(undefined as never);
    openSpy.mockClear();

    const result = await TelephonyService.openPhoneDialer('+62 812-3456-7890', 'UKS');

    expect(result.ok).toBe(true);
    expect(openSpy).toHaveBeenCalledWith('tel:+6281234567890');
    expect(result.message).toContain('UKS');
  });

  test('openPhoneDialer menolak nomor tidak valid sebelum membuka dialer', async () => {
    const canOpenSpy = jest.spyOn(Linking, 'canOpenURL');
    canOpenSpy.mockClear();

    const result = await TelephonyService.openPhoneDialer('12');

    expect(result.ok).toBe(false);
    expect(result.message).toContain('tidak valid');
    expect(canOpenSpy).not.toHaveBeenCalled();
  });

  test('openPhoneDialer menangani perangkat tanpa aplikasi telepon', async () => {
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValueOnce(false);

    const result = await TelephonyService.openPhoneDialer('081234567890');
    expect(result.ok).toBe(false);
    expect(result.message).toContain('tidak tersedia');
  });

  test('openSmsComposer membuka sms: dengan body ter-encode', async () => {
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValueOnce(true);
    const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(undefined as never);
    openSpy.mockClear();

    const result = await TelephonyService.openSmsComposer(
      '081234567890',
      'Assalamu alaikum UKS',
      'UKS'
    );

    expect(result.ok).toBe(true);
    const openedUrl = openSpy.mock.calls[0][0];
    expect(openedUrl).toContain('sms:081234567890');
    expect(openedUrl).toContain('body=Assalamu%20alaikum%20UKS');
  });
});

import { isSecureUrl, sanitizeExternalUrl } from '../../utils/urlSafety';

describe('utils/urlSafety', () => {
  describe('isSecureUrl', () => {
    test('menerima HTTPS', () => {
      expect(isSecureUrl('https://api.ihsanku.example.id/api/v1')).toBe(true);
    });

    test('menolak HTTP publik tetapi mengizinkan localhost untuk pengembangan', () => {
      expect(isSecureUrl('http://api.ihsanku.example.id')).toBe(false);
      expect(isSecureUrl('http://localhost:3000')).toBe(true);
      expect(isSecureUrl('http://10.0.2.2:8080')).toBe(true);
    });

    test('menolak URL tidak valid', () => {
      expect(isSecureUrl('bukan-url')).toBe(false);
      expect(isSecureUrl('')).toBe(false);
      expect(isSecureUrl('javascript:alert(1)')).toBe(false);
    });
  });

  describe('sanitizeExternalUrl', () => {
    test('menerima tautan http/https valid', () => {
      const https = sanitizeExternalUrl('https://drive.google.com/file/d/abc/view');
      expect(https.valid).toBe(true);
      expect(https.sanitized).toContain('https://drive.google.com');

      const http = sanitizeExternalUrl('http://figma.com/file/abc');
      expect(http.valid).toBe(true);
    });

    test('menolak protokol berbahaya', () => {
      expect(sanitizeExternalUrl('javascript:alert(1)').valid).toBe(false);
      expect(sanitizeExternalUrl('data:text/html;base64,PHNjcmlwdD4=').valid).toBe(false);
      expect(sanitizeExternalUrl('file:///etc/passwd').valid).toBe(false);
    });

    test('menolak URL dengan kredensial tersemat', () => {
      const result = sanitizeExternalUrl('https://user:password@example.com/evidence');
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('kredensial');
    });

    test('menolak URL kosong atau format tidak valid', () => {
      expect(sanitizeExternalUrl('').valid).toBe(false);
      expect(sanitizeExternalUrl('bukan url').valid).toBe(false);
    });
  });
});

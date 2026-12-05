import {
  describeAuditSeverity,
  describeAuditStatus,
  isSecureUrl,
  redactSensitiveHeaders,
  runSecurityAudit,
  sanitizeExternalUrl,
} from '../../services/security/securityAudit';

describe('services/security/securityAudit', () => {
  test('isSecureUrl mewajibkan HTTPS di luar localhost', () => {
    expect(isSecureUrl('https://api.ihsanku.id')).toBe(true);
    expect(isSecureUrl('http://api.ihsanku.id')).toBe(false);
    expect(isSecureUrl('http://localhost:3000')).toBe(true);
    expect(isSecureUrl('ftp://api.ihsanku.id')).toBe(false);
  });

  test('sanitizeExternalUrl menolak skema berbahaya dan kredensial URL', () => {
    expect(sanitizeExternalUrl('javascript:alert(1)').valid).toBe(false);
    expect(sanitizeExternalUrl('https://user:pass@drive.google.com/file').valid).toBe(false);
    expect(sanitizeExternalUrl('https://drive.google.com/file/d/abc').valid).toBe(true);
  });

  test('redactSensitiveHeaders menyamarkan seluruh header sensitif', () => {
    const redacted = redactSensitiveHeaders({
      Authorization: 'Bearer token',
      authorization: 'lower-case',
      Cookie: 'session',
      'X-Api-Key': 'api-key',
      'X-Refresh-Token': 'refresh',
      Accept: 'application/json',
    });

    expect(redacted.Authorization).toBe('[REDACTED]');
    expect(redacted.authorization).toBe('[REDACTED]');
    expect(redacted.Cookie).toBe('[REDACTED]');
    expect(redacted['X-Api-Key']).toBe('[REDACTED]');
    expect(redacted['X-Refresh-Token']).toBe('[REDACTED]');
    expect(redacted.Accept).toBe('application/json');
  });

  test('audit mode mock dengan penyimpanan bersih menghasilkan skor 100', () => {
    const report = runSecurityAudit({
      apiMode: 'mock',
      apiBaseUrl: 'https://api.ihsanku.example.id',
      asyncStorageKeys: ['@ihsanku_cached_entities_v3', '@ihsanku_sync_queue_v3'],
    });

    expect(report.failCount).toBe(0);
    expect(report.score).toBe(100);
    expect(report.findings).toHaveLength(8);
  });

  test('audit mode remote dengan HTTP menandai kegagalan kritis transport', () => {
    const report = runSecurityAudit({
      apiMode: 'remote',
      apiBaseUrl: 'http://api.ihsanku.example.id',
      asyncStorageKeys: [],
    });

    const transport = report.findings.find((finding) => finding.id === 'SEC-TRANSPORT');
    expect(transport?.status).toBe('fail');
    expect(transport?.severity).toBe('critical');
    expect(report.failCount).toBeGreaterThan(0);
    expect(report.score).toBeLessThan(100);
  });

  test('audit mendeteksi token yang salah disimpan di AsyncStorage', () => {
    const report = runSecurityAudit({
      apiMode: 'mock',
      apiBaseUrl: 'https://api.ihsanku.example.id',
      asyncStorageKeys: ['@ihsanku_access_token', 'ihsanku_refresh_token_v3', 'cache'],
    });

    const storage = report.findings.find((finding) => finding.id === 'SEC-STORAGE');
    expect(storage?.status).toBe('fail');
    expect(storage?.detail).toContain('refresh_token');
  });

  test('describeAuditStatus dan describeAuditSeverity menghasilkan label Bahasa Indonesia', () => {
    expect(describeAuditStatus('pass')).toBe('LULUS');
    expect(describeAuditStatus('warn')).toBe('PERINGATAN');
    expect(describeAuditStatus('fail')).toBe('GAGAL');
    expect(describeAuditSeverity('critical')).toBe('Kritis');
    expect(describeAuditSeverity('high')).toBe('Tinggi');
    expect(describeAuditSeverity('info')).toBe('Info');
  });
});

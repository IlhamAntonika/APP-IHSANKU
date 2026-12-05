import {
  base64UrlDecode,
  base64UrlEncode,
  decodeJwtPayload,
  maskTokenForDisplay,
  TokenStorage,
} from '../../services/auth/tokenStorage';

const userDTO = {
  id: 'USR-001',
  name: 'Uji Pengguna',
  role: 'wali' as const,
  role_label: 'Wali Santri',
  identifier: '081234567890',
  identifier_label: 'Nomor HP',
  email: 'wali@ihsanku.id',
  phone: '081234567890',
  unit: 'Keluarga Santri',
};

const tokens = {
  access_token: 'access-token-rahasia',
  refresh_token: 'refresh-token-rahasia',
  token_type: 'Bearer' as const,
  expires_in: 3600,
  issued_at: new Date().toISOString(),
  auth_provider: 'jwt_credentials' as const,
  is_mock_token: true,
};

describe('services/auth/tokenStorage', () => {
  beforeEach(async () => {
    await TokenStorage.clearSession();
  });

  test('saveSession menyimpan sesi dan getSession mengembalikannya', async () => {
    const saved = await TokenStorage.saveSession(tokens, userDTO);
    expect(saved.accessToken).toBe(tokens.access_token);
    expect(saved.metadata.isMockToken).toBe(true);

    const loaded = await TokenStorage.getSession();
    expect(loaded).not.toBeNull();
    expect(loaded?.accessToken).toBe(tokens.access_token);
    expect(loaded?.refreshToken).toBe(tokens.refresh_token);
    expect(loaded?.user.email).toBe('wali@ihsanku.id');
  });

  test('isTokenExpired menghitung masa berlaku token', async () => {
    await TokenStorage.saveSession(tokens, userDTO);
    expect(await TokenStorage.isTokenExpired()).toBe(false);

    await TokenStorage.saveSession(
      {
        ...tokens,
        issued_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        expires_in: 60,
      },
      userDTO
    );
    expect(await TokenStorage.isTokenExpired()).toBe(true);
  });

  test('clearSession menghapus seluruh token dari penyimpanan aman', async () => {
    await TokenStorage.saveSession(tokens, userDTO);
    await TokenStorage.clearSession();

    expect(await TokenStorage.getSession()).toBeNull();
    expect(await TokenStorage.getAccessToken()).toBeNull();
    expect(await TokenStorage.getRefreshToken()).toBeNull();
  });

  test('updateTokens memperbarui access token tanpa menghapus data user', async () => {
    await TokenStorage.saveSession(tokens, userDTO);
    await TokenStorage.updateTokens({
      ...tokens,
      access_token: 'access-token-baru',
      refresh_token: 'refresh-token-baru',
    });

    expect(await TokenStorage.getAccessToken()).toBe('access-token-baru');
    const session = await TokenStorage.getSession();
    expect(session?.user.email).toBe('wali@ihsanku.id');
  });

  test('maskTokenForDisplay tidak membocorkan isi token', () => {
    const token = 'eyJhbGciOiJIUzI1NiJ9.payload-rahasia.signature';
    const masked = maskTokenForDisplay(token);
    expect(masked).not.toContain('payload-rahasia');
    expect(masked).toContain('••••••');
    expect(maskTokenForDisplay(null)).toBe('Tidak ada token');
    expect(maskTokenForDisplay('pendek')).toBe('••••••••');
  });

  test('base64UrlEncode/Decode dan decodeJwtPayload bekerja dua arah', () => {
    const claims = { sub: 'USR-001', role: 'wali', iss: 'ihsanku-test' };
    const encoded = base64UrlEncode(JSON.stringify(claims));
    expect(JSON.parse(base64UrlDecode(encoded))).toEqual(claims);

    const fakeJwt = `header.${encoded}.signature`;
    expect(decodeJwtPayload(fakeJwt)).toEqual(claims);
    expect(decodeJwtPayload('bukan-jwt')).toBeNull();
  });

  test('getStorageBackendLabel melaporkan backend penyimpanan aman', async () => {
    const label = await TokenStorage.getStorageBackendLabel();
    expect(label).toContain('expo-secure-store');
  });
});

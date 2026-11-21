import * as AuthSession from 'expo-auth-session';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { ENV, isOAuthConfigured } from '../../config/env';

WebBrowser.maybeCompleteAuthSession();

/**
 * Arsitektur OAuth 2.0 (Authorization Code Flow + PKCE S256) — IHSANKU Tahap 3
 * PRINSIP KEJUJURAN TEKNIS:
 * Tidak membuat login OAuth palsu. Alur OAuth hanya dieksekusi jika EXPO_PUBLIC_OAUTH_CLIENT_ID
 * dan EXPO_PUBLIC_OAUTH_DISCOVERY_ISSUER benar-benar telah dikonfigurasi beserta backend penukar kode.
 */

export interface OAuthConfigStatus {
  configured: boolean;
  redirectUri: string;
  issuer: string;
  clientIdSet: boolean;
  message: string;
}

export interface OAuthPkcePrepareResult {
  configured: boolean;
  codeVerifier?: string;
  codeChallenge?: string;
  redirectUri: string;
  statusMessage: string;
}

export const OAuthService = {
  getConfigStatus(): OAuthConfigStatus {
    const redirectUri = AuthSession.makeRedirectUri({
      scheme: ENV.OAUTH_REDIRECT_SCHEME,
      path: 'auth/callback',
    });
    const configured = isOAuthConfigured();
    return {
      configured,
      redirectUri,
      issuer: ENV.OAUTH_DISCOVERY_ISSUER || '(Belum dikonfigurasi)',
      clientIdSet: Boolean(ENV.OAUTH_CLIENT_ID),
      message: configured
        ? 'OAuth 2.0 + PKCE siap digunakan dengan Identity Provider terkonfigurasi.'
        : 'OAuth 2.0 (PKCE) belum dikonfigurasi: lengkapi EXPO_PUBLIC_OAUTH_CLIENT_ID, EXPO_PUBLIC_OAUTH_DISCOVERY_ISSUER, dan endpoint backend /api/v1/auth/oauth/exchange.',
    };
  },

  async generatePkceChallenge(): Promise<{ codeVerifier: string; codeChallenge: string }> {
    const randomBytes = await Crypto.getRandomBytesAsync(32);
    const codeVerifier = Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const digest = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      codeVerifier,
      { encoding: Crypto.CryptoEncoding.BASE64 }
    );

    const codeChallenge = digest.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return { codeVerifier, codeChallenge };
  },

  async startAuthorizationCodePkceFlow(): Promise<OAuthPkcePrepareResult> {
    const status = this.getConfigStatus();
    if (!status.configured) {
      return {
        configured: false,
        redirectUri: status.redirectUri,
        statusMessage: status.message,
      };
    }

    const { codeVerifier, codeChallenge } = await this.generatePkceChallenge();
    const discovery = await AuthSession.fetchDiscoveryAsync(ENV.OAUTH_DISCOVERY_ISSUER);

    const authRequest = new AuthSession.AuthRequest({
      clientId: ENV.OAUTH_CLIENT_ID,
      redirectUri: status.redirectUri,
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Code,
      usePKCE: true,
    });

    const result = await authRequest.promptAsync(discovery);
    if (result.type === 'success' && result.params.code) {
      return {
        configured: true,
        codeVerifier,
        codeChallenge,
        redirectUri: status.redirectUri,
        statusMessage: 'Authorization code diterima. Lanjutkan penukaran kode pada backend /api/v1/auth/oauth/exchange.',
      };
    }

    return {
      configured: true,
      codeVerifier,
      codeChallenge,
      redirectUri: status.redirectUri,
      statusMessage: `Proses otorisasi OAuth berakhir dengan status: ${result.type}.`,
    };
  },
};

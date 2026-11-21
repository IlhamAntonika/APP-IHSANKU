# DOKUMENTASI AUTENTIKASI (JWT, SECURESTORE & OAUTH 2.0 PKCE) — IHSANKU TAHAP 3

## 1. Alur JWT Authentication (`services/auth/authService.ts`)
1. **Login (`POST /api/v1/auth/login`):** Pengguna memilih akun role atau mengisi kredensial pada `app/(auth)/login.tsx`. Response divalidasi oleh `parseUserDTO` dan `parseAuthTokenDTO`.
2. **Penyimpanan Token Aman (`services/auth/tokenStorage.ts`):**
   - `access_token`, `refresh_token`, metadata masa berlaku, dan sesi pengguna disimpan menggunakan **`expo-secure-store`** (Keychain pada iOS dan Android Keystore/EncryptedSharedPreferences).
   - Token autentikasi sensitif **tidak pernah** disimpan di `AsyncStorage`.
   - Khusus platform Web (di mana `expo-secure-store` native tidak tersedia), penyimpanan jatuh ke variabel memori sesi sementara (*in-memory fallback*).
3. **Automatic Bearer Injection:** `httpClient.ts` membaca `access_token` dari `TokenStorage` dan menyisipkan header `Authorization: Bearer <access_token>` secara otomatis untuk semua endpoint terproteksi (`requiresAuth: true`).
4. **Penanganan HTTP 401 & Single-Flight Refresh:**
   - Saat server mengembalikan HTTP `401 Unauthorized`, `httpClient.ts` memicu `refreshAccessTokenSingleFlight()` yang memanggil `POST /api/v1/auth/refresh`.
   - Mekanisme *single-flight* memastikan jika ada beberapa request gagal `401` bersamaan, hanya **satu** request refresh yang dikirim.
   - Jika refresh berhasil, token baru disimpan ke `SecureStore` dan request awal diulang otomatis. Jika gagal, `TokenStorage.clearSession()` dipanggil dan pengguna diarahkan ke layar login.
5. **Logout & Proteksi Halaman (RBAC):**
   - `AuthService.logout()` memanggil `/api/v1/auth/logout` (best-effort) lalu selalu menghapus seluruh token di `SecureStore` pada blok `finally`.
   - `RootNavigationGuard` pada `app/_layout.tsx` memeriksa status login dan kesesuaian grup rute Expo Router (`(ustadz)`, `(musyrif)`, `(wali)`, `(pimpinan)`, `(santri)`) terhadap `currentUser.role`.

## 2. Arsitektur OAuth 2.0 + PKCE (`services/auth/oauthService.ts`)
- Disiapkan menggunakan `expo-auth-session`, `expo-crypto` (SHA-256 *code challenge* S256), dan `expo-web-browser` dengan skema redirect `ihsanku://auth/callback`.
- **Kejujuran Status:** OAuth 2.0 tidak disimulasikan secara palsu. Apabila `EXPO_PUBLIC_OAUTH_CLIENT_ID` dan `EXPO_PUBLIC_OAUTH_DISCOVERY_ISSUER` belum diisi di `.env` (serta backend `/api/v1/auth/oauth/exchange` belum tersedia), aplikasi menampilkan status **"Belum Dikonfigurasi"** secara transparan.

## 3. Catatan Token pada Mode Mock
Pada mode `EXPO_PUBLIC_API_MODE=mock`, `mockApiAdapter.ts` menerbitkan token JWT struktural 3-segmen (`header.payload.signature`) yang ditandai eksplisit `is_mock_token: true` dan `iss: "ihsanku-mock-api-adapter"` khusus untuk pengujian alur penyimpanan, dekode klaim, auto-injection, dan simulasi refresh 401.

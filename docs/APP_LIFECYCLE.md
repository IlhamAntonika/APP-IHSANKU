# DOKUMENTASI APP LIFECYCLE (`AppState`) — IHSANKU TAHAP 3

## 1. Implementasi (`services/lifecycle/lifecycleService.ts` & `context/AppContext.tsx`)
Aplikasi menggunakan `AppState.addEventListener('change', ...)` yang dipasang satu kali pada level root `AppProvider` (dengan pembersihan `subscription.remove()` saat unmount) untuk mencegah listener ganda dan memory leak.

## 2. Penanganan Transisi Status
| Transisi AppState | Tindakan Otomatis Aplikasi IHSANKU |
| :--- | :--- |
| **`active` → `background` / `inactive`** | 1. Memanggil `SensorService.stopAllActiveSensors()` agar Accelerometer/Gyroscope tidak berjalan di background.<br>2. Memanggil `persistLocalSnapshot()` untuk mengamankan entitas dan antrean sinkronisasi ke `AsyncStorage`. |
| **`background` / `inactive` → `active` (Resume)** | 1. Memeriksa ulang status jaringan perangkat via `NetworkMonitor.checkNow()`.<br>2. Memeriksa masa berlaku Access Token di `SecureStore` dan memicu `AuthService.refreshToken()` jika mendekati kedaluwarsa.<br>3. Melanjutkan `triggerManualSync()` apabila jaringan aktif dan terdapat antrean `pending`/`failed` (terproteksi lock `isSyncingRef` agar tidak duplikat). |

## 3. Pemantauan Pengujian
Riwayat transisi lifecycle (`fromState → toState`, stempel waktu, dan ringkasan tindakan) tercatat secara real-time dan dapat dipantau langsung pada bagian **8. App Lifecycle (AppState)** di layar `app/(shared)/tahap3-lab.tsx`.

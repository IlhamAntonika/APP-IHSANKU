# PROFILING REPORT — IHSANKU TAHAP 4

**Fokus:** CPU, memori, baterai, frame rate, jank/ANR, dan kebocoran listener  
**Alat:** `services/performance/performanceMonitor.ts`, Lab T4, React Profiler (React DevTools), Android Studio Profiler, `adb shell dumpsys gfxinfo` & `batterystats`  
**Tanggal:** 3 Desember 2026

---

## 1. Ringkasan Eksekutif

IHSANKU adalah aplikasi Expo/React Native dengan beban utama: navigasi 36+ layar, daftar data santri, pembacaan sensor 300 ms, GPS, sinkronisasi antrean offline, dan notifikasi. Analisis statis + instrumentasi Tahap 4 menunjukkan:

- Tidak ada operasi I/O berat yang berjalan sinkron di UI thread; seluruh request, storage, GPS, dan sensor memakai `async/await` dengan `try/catch/finally`.
- Seluruh listener (sensor, `AppState`, `expo-network`, notifikasi, timer) dibersihkan pada cleanup; sensor dihentikan saat background → risiko memory leak/ANR rendah.
- Titik risiko performa utama adalah **re-render konteks global** saat log API berubah dan **render daftar panjang berbasis `ScrollView`** pada data besar. Rekomendasi optimasi dicantumkan pada §7.
- Instrumentasi Lab T4 menyediakan pengukuran FPS/jank, React Profiler, task CPU, heap JS, dan status baterai yang dapat direproduksi di perangkat.

> **Catatan metodologi:** angka native CPU/memori/baterai WAJIB diambil pada perangkat fisik (tidak tersedia di lingkungan build otomatis). Bagian §5 menyediakan format hasil dan §6 prosedur pengambilan. Metrik otomatis yang benar-benar terukur pada lingkungan pengujian dicantumkan pada §4.

---

## 2. Definisi Metrik & Ambang

| Metrik | Definisi | Ambang | Sumber |
| :--- | :--- | :--- | :--- |
| Average FPS | Rata-rata frame/detik dari `requestAnimationFrame` | ≥ 55 FPS baik; 45–54 jank ringan; < 45 jank signifikan | Lab T4 |
| Slowest FPS | FPS dari frame terpanjang | ≥ 30 FPS | Lab T4 |
| Jank frame | Frame > 33,3 ms (> 2× target 16,7 ms) | 0 ideal | Lab T4 |
| Frozen frame | Frame > 700 ms | 0 | Lab T4 |
| Dropped frame | Estimasi frame terlewat = Σ(round(delta/16,7)−1) | Minimalkan | Lab T4 |
| Smoothness score | 100 − (rasio jank × 120) − (frozen × 5) | ≥ 90 | Lab T4 |
| Render duration | `actualDuration` dari React Profiler | ≤ 16,7 ms per commit | Lab T4/React DevTools |
| Task CPU JS | Durasi task berat (mis. serialisasi 500 entitas) | ≤ 16,7 ms (satu frame) | Lab T4 |
| Heap JS | `performance.memory` bila tersedia | < 200 MB saat idle | Lab T4 |
| Baterai | Penurunan level per jam skenario | < 10%/jam idle | adb batterystats |
| ANR | Main thread diblokir > 5 detik | 0 | Perangkat/Play Console |

---

## 3. Skenario Profiling

| ID | Skenario | Langkah | Metrik |
| :--- | :--- | :--- | :--- |
| PROF-01 | Idle dashboard | Login → diamkan dashboard 30 detik | FPS, CPU, heap |
| PROF-02 | Navigasi antar layar | Beranda → Santri → Detail → kembali, 20× | FPS, render duration, ANR |
| PROF-03 | Scroll daftar santri | Scroll cepat daftar 50+ item | FPS, jank, dropped frame |
| PROF-04 | Render stress | Lab T4 → Render 300 baris | Render duration, slow render |
| PROF-05 | Sinkronisasi offline | Matikan jaringan → 20 input → online → sinkronkan | CPU, ANR, waktu sync |
| PROF-06 | Sensor + GPS | Patroli LBS → sensor aktif → background/resume | CPU, baterai, cleanup |
| PROF-07 | Local notification | Kirim notifikasi → ketuk → deep link | FPS, ANR |
| PROF-08 | Baterai 30 menit | Reset batterystats → alur utama 30 menit | %/jam, wake lock |

---

## 4. Hasil Terukur di Lingkungan Otomatis (Node.js)

Pengukuran berikut benar-benar dieksekusi oleh test suite (`__tests__/performance/performanceMonitor.test.ts`) dan bersifat deterministik:

| Uji | Input | Hasil | Status |
| :--- | :--- | :--- | :---: |
| Ringkasan 60 frame stabil | 60 × 16,67 ms | ±60 FPS, 0 jank, 0 frozen, skor 100 | Lulus |
| Deteksi frame 800 ms | [16,7; 50; 800; 16,7] | 2 jank, 1 frozen, estimasi > 40 frame terlewat | Lulus |
| Sampel kosong | [] | 0 FPS, skor 0 (tidak crash) | Lulus |
| Render lambat | 4,2 / 25,5 / 10 ms | 1 slow render, maks 25,5 ms, rata-rata 13,23 ms | Lulus |
| Task CPU sync/async | fungsi 42 & Promise | Tercatat dalam budget 16,7 ms | Lulus |
| Snapshot heap | runtime Node | `available=false`, catatan fallback Hermes | Lulus |

Selain itu, seluruh **129 test** selesai dalam ±5,6 detik pada mesin uji (Node.js v22, Windows 11), menunjukkan tidak ada test yang menggantung akibat timer/listener bocor.

---

## 5. Format & Analisis Hasil Profiling Perangkat

> Jalankan Lab T4 pada perangkat uji, lalu isi tabel berikut dari angka yang tampil (atau tangkapan layar sebagai evidence). Kolom “Hasil” sengaja disediakan untuk eksekusi perangkat.

### 5.1 Frame Rate & Render

| Skenario | Average FPS | Slowest FPS | Jank | Frozen | Skor | Status | Analisis |
| :--- | ---: | ---: | ---: | ---: | ---: | :---: | :--- |
| PROF-01 Idle dashboard | | | | | | | |
| PROF-02 Navigasi 20× | | | | | | | |
| PROF-03 Scroll daftar | | | | | | | |
| PROF-04 Render 300 baris | | | | | | | |

**Cara membaca:** jika average FPS < 55 atau jank > 0 pada PROF-03/04, periksa jumlah item yang dirender, `key` unik, dan pindahkan daftar besar ke `FlatList`. Jika render duration > 16,7 ms, bungkus item dengan `React.memo` dan hindari membuat objek/fungsi baru setiap render.

### 5.2 CPU (Android Studio Profiler)

| Skenario | Main thread (ms/frame) | JS thread | Temuan | Tindakan |
| :--- | ---: | :--- | :--- | :--- |
| Login & bootstrap | | | | |
| Sinkronisasi 20 antrean | | | | |
| Parsing 500 DTO (Lab T4) | | | | |

### 5.3 Memori (Android Studio Memory Profiler)

| Skenario | Heap setelah GC | Objek baru | Listener aktif | Temuan |
| :--- | ---: | :--- | :--- | :--- |
| Buka/tutup Lab T4 3× | | | | |
| Patroli LBS + sensor | | | | |
| Background/resume 5× | | | | |

**Indikator kebocoran:** heap terus naik setelah GC berulang, `Accelerometer`/`Gyroscope` masih mengirim data saat background, atau jumlah `AppState`/network listener bertambah setiap buka layar. Implementasi saat ini menghentikan sensor & membersihkan listener pada `AppState` change dan `useEffect` cleanup.

### 5.4 Baterai (adb batterystats)

| Skenario | Durasi | Level awal → akhir | Drain %/jam | Status |
| :--- | ---: | :--- | ---: | :---: |
| Idle dashboard | 30 menit | | | |
| GPS + sensor patroli | 30 menit | | | |
| Sinkronisasi offline | 30 menit | | | |

**Ambang:** idle < 10%/jam. GPS `Balanced` dan sensor 300 ms hanya aktif saat layar patroli dibuka; keduanya berhenti saat background sehingga drainase diharapkan rendah di luar skenario patroli.

---

## 6. Prosedur Pengambilan Metrik (Perangkat Fisik)

```bash
# 1. Frame & jank (Android)
adb shell dumpsys gfxinfo id.ac.umm.informatika.ihsanku reset
# jalankan skenario PROF-02/03
adb shell dumpsys gfxinfo id.ac.umm.informatika.ihsanku framestats

# 2. Baterai
adb shell dumpsys batterystats --reset
# jalankan skenario PROF-08 selama 30 menit
adb shell dumpsys batterystats > batterystats.txt

# 3. CPU & memori
# Android Studio → Profiler → pilih proses id.ac.umm.informatika.ihsanku
#    - CPU: Sample Java/Kotlin, rekam login + sinkronisasi
#    - Memory: rekam buka/tutup Lab T4 & patroli, lakukan GC berulang

# 4. React render
# Expo Dev Menu → React DevTools → Profiler → rekam interaksi → lihat commit duration
```

Di dalam aplikasi, buka **Lab T4**:

1. **Profiling Frame Rate** → pilih 5/10 detik → **Mulai Sampling Frame** → catat FPS, jank, frozen, skor.
2. **Profiling Render React** → **Render 300 Baris** → catat rata-rata/maks render & slow render.
3. **Profiling CPU** → **Ukur Parsing 500 Entitas** → catat durasi vs 16,7 ms.
4. **Profiling Memori** → **Baca Snapshot Heap** (Hermes: gunakan Android Studio).
5. **Profiling Baterai** → **Baca Status Baterai** → jalankan skenario 30 menit.

---

## 7. Analisis Risiko & Optimasi

### 7.1 Risiko yang Sudah Dimitigasi
| Risiko | Mitigasi terpasang |
| :--- | :--- |
| Sensor mengirim data saat background | `LifecycleService` → `SensorService.stopAllActiveSensors()` saat background/inactive; cleanup pada `useEffect` |
| Timer/listener bocor | Cleanup pada `AppContext`, `tahap3-lab`, `tahap4-lab`, sensor unsubscribe |
| I/O memblokir UI | `async/await`, `AbortController` timeout, loading state, tombol disabled |
| Cache menulis terlalu sering | Debounce persistensi 400 ms |
| Retry storm | Exponential backoff + jitter, retry selektif, maksimal 3 |
| Log token bocor | Redaksi Authorization/Cookie/token/secret/api-key |
| Instrumen FPS menciptakan jank | Progress di-throttle 500 ms, sampler tunggal |

### 7.2 Rekomendasi Lanjutan
1. **`FlatList`/`FlashList`** untuk daftar santri, pembayaran, dan notifikasi berukuran besar; saat ini beberapa layar memakai `ScrollView` + `map`.
2. **Pecah `AppContext`** menjadi context terpisah (auth, data, UI log) atau gunakan selector agar perubahan log API tidak me-render seluruh layar.
3. **`React.memo` + `useCallback`** pada item kartu daftar untuk menekan render ulang.
4. **Virtualisasi riwayat log** bila jumlah log dinaikkan dari 30.
5. **Profiling release build** (bukan dev) untuk angka FPS final karena dev mode memiliki overhead.
6. **Baseline profile Android** (Macrobenchmark) untuk mengukur startup.

---

## 8. Kesimpulan

Instrumentasi Tahap 4 berhasil menyediakan pengukuran FPS/jank, render, CPU task, heap, dan baterai yang dapat direproduksi. Tidak ditemukan indikasi kebocoran listener pada review implementasi; seluruh sumber daya native dibersihkan saat background/unmount. Angka perangkat pada §5 melengkapi laporan setelah Lab T4 dijalankan pada perangkat uji, dengan ambang dan interpretasi yang sudah ditetapkan.

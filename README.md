# 👁️ AI Age Scanner Pro v2.0

Aplikasi web canggih untuk mendeteksi usia dan gender secara real-time menggunakan AI (Face-API.js) dengan fitur-fitur profesional.

## 🚀 Fitur Lengkap

### 🎯 Core Features

- ✅ **Real-time Face Detection** - Deteksi wajah instant dengan face-api.js
- ✅ **Age Prediction** - Prediksi usia akurat dengan lock 3 detik
- ✅ **Gender Detection** - Deteksi gender + confidence percentage
- ✅ **Multi-Camera Support** - Dropdown pilihan kamera
- ✅ **Snapshot Feature** - Tombol 📸 untuk save hasil scan

### 🎨 UI/UX Features

- ✅ **Dark/Light Mode** - Toggle tema gelap/terang (tombol 🌙/☀️)
- ✅ **Fullscreen Mode** - Mode layar penuh untuk presentasi
- ✅ **Tutorial Overlay** - Panduan first-time user
- ✅ **Responsive Design** - Mobile & desktop friendly
- ✅ **Modern Cyberpunk Theme** - Desain futuristik dengan neon effects

### 📊 Advanced Features

- ✅ **Statistics Dashboard** - Total scan, rata-rata usia, FPS, latency
- ✅ **History Panel** - Simpan 5 hasil scan terakhir
- ✅ **Confidence Score** - Color-coded badges (High/Medium/Low)
- ✅ **Performance Metrics** - FPS counter & detection latency
- ✅ **Sound Effects** - Beep saat scan, ding saat lock, click saat foto

### ⌨️ Keyboard Shortcuts

- `Space` - Ambil Foto
- `R` - Reset Scan
- `F` - Toggle Fullscreen
- `T` - Toggle Theme (Dark/Light)

## 📋 Cara Menjalankan

### ⚠️ PENTING!

Aplikasi ini **TIDAK BISA** berjalan jika hanya di-klik ganda (`file://`). Anda **HARUS** menjalankannya melalui Local Server karena kebijakan keamanan browser.

### Opsi 1: VS Code Live Server (Disarankan)

1. Install ekstensi **"Live Server"** di VS Code
2. Buka file `index.html`
3. Klik kanan di area editor → **"Open with Live Server"**
4. Browser akan otomatis terbuka di `http://localhost:5500`

### Opsi 2: Python HTTP Server

Jika Anda memiliki Python terinstall:

```bash
# Buka terminal di folder projekai
cd c:\Users\INDONESIANA\OneDrive\Desktop\projekai

# Jalankan server
python -m http.server

# Buka browser dan akses:
# http://localhost:8000
```

### Opsi 3: Node.js HTTP Server

```bash
# Install http-server globally (sekali saja)
npm install -g http-server

# Jalankan di folder projekai
http-server

# Akses di browser:
# http://localhost:8080
```

## 🎮 Cara Menggunakan

### Langkah 1: Buka Kamera

1. Pilih kamera dari dropdown (jika ada lebih dari satu)
2. Klik tombol **"1. Buka Kamera"**
3. Izinkan akses kamera saat browser meminta

### Langkah 2: Aktifkan AI

1. Klik tombol **"2. Aktifkan AI"** (akan berdenyut setelah kamera aktif)
2. Tunggu loading model AI (5-10 detik tergantung internet)
3. Status AI akan berubah menjadi "Aktif"

### Langkah 3: Scan Wajah

1. Posisikan wajah di depan kamera
2. Sistem akan scan selama **3 detik** (progress: SCAN 0% → 100%)
3. Setelah 3 detik, hasil akan **LOCK** (kotak hijau ✓)
4. Hasil final tidak akan berubah lagi

### Langkah 4: Ambil Foto (Opsional)

- Klik tombol **📸** atau tekan `Space`
- Foto akan otomatis terdownload dengan hasil deteksi

## 📊 Memahami Confidence Score

Setiap hasil deteksi memiliki confidence badge:

| Badge     | Warna  | Arti                             |
| --------- | ------ | -------------------------------- |
| 🟢 High   | Hijau  | Confidence ≥ 80% (Sangat Akurat) |
| 🟡 Medium | Kuning | Confidence 60-79% (Cukup Akurat) |
| 🔴 Low    | Merah  | Confidence < 60% (Kurang Akurat) |

**Tips untuk Akurasi Tinggi:**

- Pastikan pencahayaan cukup
- Wajah menghadap kamera langsung
- Jarak ideal: 50-100cm dari kamera
- Hindari gerakan berlebihan saat scanning

## 🎯 Fitur Statistics Dashboard

Dashboard menampilkan 4 metrik real-time:

1. **Total Scan** - Jumlah wajah yang sudah di-scan
2. **Rata-rata Usia** - Average dari semua hasil scan
3. **FPS** - Frame Per Second (performa deteksi)
4. **Latency** - Waktu proses deteksi (ms)

## 📜 Riwayat Scan

- Menyimpan **5 hasil terakhir**
- Menampilkan: Waktu, Usia, Gender, Confidence
- Tombol **🗑️** untuk hapus item individual
- Tombol **"Hapus Riwayat"** untuk clear semua

## 🔧 Troubleshooting

### Kamera Tidak Muncul / Layar Hitam

1. Pastikan kamera tidak dipakai aplikasi lain (Zoom, Teams, dll)
2. Refresh halaman dan izinkan akses kamera lagi
3. Coba pilih kamera lain dari dropdown
4. Pastikan menggunakan **HTTPS** atau **localhost** (bukan `file://`)

### Model AI Gagal Load

1. Cek koneksi internet
2. Refresh halaman dan coba lagi
3. Buka console browser (F12) untuk lihat error detail
4. Pastikan tidak ada firewall/antivirus yang memblokir CDN

### Deteksi Tidak Akurat

1. Perbaiki pencahayaan ruangan
2. Posisikan wajah lebih dekat/jauh
3. Pastikan wajah menghadap kamera langsung
4. Tunggu hingga confidence badge hijau (🟢)

### FPS Rendah / Lag

1. Tutup aplikasi berat lainnya
2. Gunakan browser modern (Chrome/Edge recommended)
3. Kurangi resolusi kamera dari dropdown
4. Pastikan GPU acceleration aktif di browser

## 🛠️ Teknologi

- **HTML5** - Struktur aplikasi
- **CSS3** - Styling dengan Cyberpunk theme
- **JavaScript (Vanilla)** - Logic tanpa framework
- **[face-api.js](https://github.com/justadudewhohacks/face-api.js)** - AI model untuk deteksi wajah
- **WebRTC** - Akses webcam
- **Canvas API** - Drawing detection results
- **Web Audio API** - Sound effects

## 📦 File Structure

```
projekai/
├── index.html      # Main HTML file
├── style.css       # Styling & themes
├── script.js       # Core logic & AI
└── README.md       # Dokumentasi (file ini)
```

## 🎨 Customization

### Mengubah Durasi Scan

Edit di `script.js`:

```javascript
const SCAN_DURATION = 3000; // 3 detik (ubah sesuai keinginan)
```

### Mengubah Jumlah History

Edit di `script.js`:

```javascript
const MAX_HISTORY = 5; // Simpan 5 item (ubah sesuai keinginan)
```

### Mengubah Tema Warna

Edit di `style.css`:

```css
:root {
  --primary: #00f3ff; /* Cyan */
  --secondary: #bc13fe; /* Purple */
  --accent: #fcee0a; /* Yellow */
}
```

## 🔒 Privasi & Keamanan

- ✅ **100% Client-Side** - Semua pemrosesan di browser
- ✅ **No Server Upload** - Tidak ada gambar yang dikirim ke server
- ✅ **No Data Collection** - Tidak ada tracking/analytics
- ✅ **Offline Capable** - Bisa jalan tanpa internet (setelah model di-cache)

## 📄 Lisensi

Proyek ini dibuat untuk tujuan edukasi dan demonstrasi.

## 🤝 Kontribusi

Saran fitur atau bug report? Silakan buat issue atau pull request!

---

**Dibuat dengan ❤️ menggunakan AI & Modern Web Technologies**

Version: 2.0 Pro | Last Updated: 2025-11-22

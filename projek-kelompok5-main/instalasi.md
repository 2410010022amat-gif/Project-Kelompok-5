# Sistem Pendeteksi Sampah Organik dan Anorganik
## Menggunakan Kecerdasan Buatan Berbasis Python

Proyek ini terdiri dari **dua komponen**:
1. **Aplikasi Web** — Aplikasi web interaktif untuk mengunggah foto sampah dan mendeteksi jenisnya secara real-time.
2. **Script Python** — Script command-line yang dapat dijalankan langsung di komputer lokal.

Keduanya menggunakan AI Vision (Gemini 2.5 Flash) melalui Lovable AI Gateway untuk mengklasifikasikan gambar sampah ke dalam kategori: **organik**, **anorganik**, atau **bukan_sampah**.

---

## Daftar Isi
- [Persyaratan Umum](#persyaratan-umum)
- [A. Instalasi Aplikasi Web](#a-instalasi-aplikasi-web)
- [B. Instalasi Script Python](#b-instalasi-script-python)
- [C. Mendapatkan API Key](#c-mendapatkan-api-key)
- [Penggunaan](#penggunaan)
- [Struktur Kategori](#struktur-kategori)

---

## Persyaratan Umum

| Kebutuhan | Versi / Detail |
|-----------|----------------|
| Node.js   | 18+            |
| Bun       | Terbaru        |
| Python    | 3.8+           |
| API Key   | LOVABLE_API_KEY |

---

## A. Instalasi Aplikasi Web

### Langkah 1: Clone atau Download Proyek

```bash
# Jika menggunakan git
git clone <url-repository>
cd <nama-folder-proyek>

# Atau download ZIP dan extract, lalu masuk ke folder
```

### Langkah 2: Install Dependensi

```bash
bun install
```

> Jika belum punya Bun, install dulu:  
> `curl -fsSL https://bun.sh/install | bash`

### Langkah 3: Konfigurasi Environment Variable

```bash
# Buat file .env di root folder
touch .env
```

Isi file `.env` dengan API key Anda:

```env
LOVABLE_API_KEY=lovable_your_api_key_here
```

### Langkah 4: Jalankan Aplikasi

```bash
bun run dev
```

Buka browser dan akses: `http://localhost:3000`

### Langkah 5: Publish (Opsional)

Untuk men-deploy ke cloud:

```bash
bun run build
```

Atau gunakan fitur **Publish** di dashboard Lovable.

---

## B. Instalasi Script Python

### Langkah 1: Install Python dan pip

Pastikan Python 3.8+ sudah terinstall:

```bash
python --version
# atau
python3 --version
```

### Langkah 2: Install Library yang Diperlukan

```bash
pip install requests
```

### Langkah 3: Simpan Script

Pastikan file `deteksi_sampah.py` berada di folder yang diinginkan.

### Langkah 4: Atur API Key

Ada 3 cara mengatur API key:

**Cara A — Environment Variable (Linux/Mac):**
```bash
export LOVABLE_API_KEY="lovable_your_api_key_here"
```

**Cara B — Environment Variable (Windows CMD):**
```cmd
set LOVABLE_API_KEY=lovable_your_api_key_here
```

**Cara C — Edit langsung di script:**

Buka `deteksi_sampah.py` dan ganti baris:
```python
LOVABLE_API_KEY = os.environ.get("LOVABLE_API_KEY", "")
```

menjadi:
```python
LOVABLE_API_KEY = "lovable_your_api_key_here"
```

### Langkah 5: Jalankan Script

```bash
# Linux / Mac
python3 deteksi_sampah.py path/ke/gambar.jpg

# Windows
python deteksi_sampah.py path\ke\gambar.jpg
```

**Contoh:**
```bash
python3 deteksi_sampah.py ~/Pictures/sampah_plastik.jpg
```

---

## C. Mendapatkan API Key

1. Buka dashboard Lovable di browser
2. Masuk ke **Settings** → **Secrets** atau **API Keys**
3. Klik **Generate** atau **Copy** API Key
4. API key akan terlihat seperti: `lovable_xxxxxxxxxx...`
5. Paste API key tersebut ke file `.env` (web) atau environment variable (Python)

> **PENTING:** Jangan bagikan API key ke publik atau commit ke repository!

---

## Penggunaan

### Aplikasi Web

1. Buka halaman utama aplikasi
2. Seret gambar sampah ke area unggah, atau klik untuk memilih file
3. Tunggu beberapa detik
4. Hasil klasifikasi akan muncul dengan:
   - Kategori (Organik / Anorganik / Bukan Sampah)
   - Nama objek yang terdeteksi
   - Tingkat keyakinan AI
   - Penjelasan klasifikasi
   - Saran pengolahan/pembuangan

### Script Python

```bash
python3 deteksi_sampah.py <path_gambar>
```

Output akan ditampilkan di terminal dengan format berwarna dan rapi.

---

## Struktur Kategori

| Kategori | Contoh | Cara Pengolahan |
|----------|--------|-----------------|
| **Organik** | Sisa makanan, daun, kulit buah, kayu, kertas basah | Kompos, pupuk organik |
| **Anorganik** | Plastik, kaca, logam, kaleng, styrofoam, elektronik | Daur ulang, bank sampah |
| **Bukan Sampah** | Orang, hewan, pemandangan, barang berharga | Tidak perlu dibuang |

---

## Troubleshooting

### Error: "LOVABLE_API_KEY is not configured"
- Pastikan API key sudah diatur di `.env` (web) atau environment variable (Python)
- Restart terminal/server setelah mengatur environment variable

### Error: "Batas permintaan tercapai" (429)
- Terlalu banyak request dalam waktu singkat
- Tunggu 1-2 menit lalu coba lagi

### Error: "Kredit AI habis" (402)
- Kredit penggunaan AI di Lovable sudah habis
- Tambahkan kredit melalui dashboard Lovable → Workspace → Usage

### Error ModuleNotFoundError (Python)
```bash
pip install requests
```

### Web app tidak bisa diakses
- Pastikan port 3000 tidak digunakan aplikasi lain
- Coba jalankan dengan: `bun run dev -- --port 3001`

---

## Catatan Teknis

- **Model AI:** `google/gemini-2.5-flash`
- **Gateway:** Lovable AI Gateway (`ai.gateway.lovable.dev`)
- **Framework Web:** TanStack Start + React + Tailwind CSS
- **Python:** Hanya memerlukan library `requests`
- **Format Gambar:** JPG, PNG, WEBP (otomatis terdeteksi)

---

## Lisensi

Proyek ini dibuat untuk tujuan edukasi dan dapat digunakan secara bebas.

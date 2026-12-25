# PasarinAja

**PasarinAja** adalah E-Katalog UMKM Desa Paseban Kawis. Pengunjung bisa melihat produk UMKM desa dan menghubungi penjual lewat WhatsApp. Pelaku UMKM bisa mendaftarkan usaha dan mengelola produknya, sedangkan admin memverifikasi UMKM dan produk sebelum tampil di katalog.

## Fitur Utama

- **Katalog publik:** dashboard, pencarian produk, dan halaman detail dengan tombol "Hubungi Penjual via WhatsApp".
- **Akun dan peran:** registrasi, login, dan logout dengan dua role, yaitu `admin` dan `umkm`.
- **Pelaku UMKM:** mengisi form pendaftaran UMKM, mengelola produk (tambah, edit, hapus, unggah foto), dan mengubah data di Akun Saya.
- **Admin:** dashboard statistik, verifikasi UMKM dan produk, serta pengelolaan data.
- **Chatbot AI (Gemini):** asisten untuk pengunjung (rekomendasi produk) dan untuk pelaku UMKM (bantuan deskripsi produk dan promosi).
- **Telegram Bot:** notifikasi otomatis ke admin, verifikasi lewat tombol Setujui/Tolak, dan pengelolaan stok oleh UMKM.
- **Monitoring:** `X-Request-Id`, log request JSON, serta endpoint `/health`, `/ready`, dan `/api/metrics`.
- **Pengujian:** unit test dan integration test dengan Vitest dan Supertest, serta script load testing.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | Node.js, Express 5 |
| Tampilan | EJS, Tailwind CSS (CDN) |
| Database | PostgreSQL, Sequelize |
| AI | Google Gemini (`@google/genai`) |
| Bot | Telegram Bot API (`node-telegram-bot-api`, long polling) |
| Pengujian | Vitest, Supertest |

## Struktur Folder

```text
PAW-Project-PasarinAja/
├── README.md               # halaman ini
└── Project/                # kode aplikasi (semua perintah dijalankan di sini)
    ├── app.js              # titik masuk aplikasi
    ├── bots/               # Telegram Bot dan handler perintah
    ├── config/             # konfigurasi aplikasi, database, Gemini
    ├── controllers/        # logika tiap fitur
    ├── middlewares/        # auth, upload, sanitasi, validasi chat, error handler
    ├── models/             # model Sequelize (users, umkm, produk)
    ├── routes/             # definisi URL
    ├── scripts/            # load testing dan rekap log
    ├── services/           # layanan Gemini dan Telegram
    ├── utils/              # fungsi bantu, validasi, metrik, dan seed.js
    ├── views/              # halaman EJS
    ├── tests/              # unit dan integration test
    └── docs/
        ├── uml/            # dokumentasi diagram UML (Mermaid)
        └── tugas/          # dokumentasi tugas mingguan
```

---

## Menjalankan Project

### 1. Persiapan

Pastikan perangkat sudah memiliki:

| Kebutuhan | Keterangan |
|---|---|
| [Node.js](https://nodejs.org/) | Versi 20 atau lebih baru. Cek dengan `node -v`. |
| [PostgreSQL](https://www.postgresql.org/download/) | Server PostgreSQL berjalan di komputer (port bawaan `5432`). |
| [Git](https://git-scm.com/) | Untuk meng-clone repository. |
| Gemini API key *(opsional)* | Dari [Google AI Studio](https://aistudio.google.com/apikey), untuk fitur chatbot. |
| Token Telegram Bot *(opsional)* | Dari [@BotFather](https://t.me/BotFather), untuk fitur bot. |

### 2. Clone repository

```bash
git clone https://github.com/Syeeraaaa/PAW-Project-PasarinAja.git
cd PAW-Project-PasarinAja/Project
```

> Semua perintah berikutnya dijalankan di dalam folder `Project`.

### 3. Install dependency

```bash
npm install
```

### 4. Buat file `.env`

Salin file contoh, lalu isi sesuai komputer masing-masing:

```bash
# macOS / Linux
cp .env.example .env

# Windows (Command Prompt)
copy .env.example .env
```

Isi `.env`:

```env
# Database PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=PasarinAja
DB_USER=postgres
DB_PASSWORD=password_postgres_kamu

# Session (wajib diisi string acak)
SESSION_SECRET=isi_dengan_string_acak

# Port server (opsional, bawaan 3000)
PORT=3000

# Gemini (opsional, untuk chatbot)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite

# Telegram (opsional, untuk bot)
TELEGRAM_BOT_TOKEN=
TELEGRAM_BOT_USERNAME=
```

Untuk membuat `SESSION_SECRET` acak:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

| Variabel | Wajib | Keterangan |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Ya | Koneksi ke PostgreSQL. |
| `SESSION_SECRET` | Ya | Kunci untuk mengamankan session login. |
| `PORT` | Tidak | Port server, bawaan `3000`. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Tidak | Jika `GEMINI_API_KEY` kosong, chatbot menampilkan pesan "Fitur AI belum dikonfigurasi". Fitur lain tetap berjalan. |
| `TELEGRAM_BOT_TOKEN` | Tidak | Jika kosong, bot tidak dijalankan. Website tetap berjalan normal. |
| `TELEGRAM_BOT_USERNAME` | Tidak | Username bot tanpa `@`, dipakai untuk tautan di halaman Akun. |

> ⚠️ Jangan pernah meng-commit file `.env`. File ini sudah masuk `.gitignore`.

### 5. Siapkan database

Jalankan server sekali agar database dan tabel dibuat otomatis:

```bash
npm run dev
```

Jika muncul `Database PostgreSQL terhubung!`, hentikan server dengan `Ctrl + C`.

> Database juga bisa dibuat manual lewat pgAdmin atau psql: `CREATE DATABASE "PasarinAja";`

### 6. Isi data awal (seed)

```bash
node utils/seed.js
```

Perintah ini mengisi contoh UMKM, produk, dan dua akun untuk login:

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin12345` |
| Pelaku UMKM | `umkm` | `umkm12345` |

> ⚠️ `seed.js` **menghapus semua tabel lalu membuatnya ulang**. Jangan jalankan jika sudah ada data yang ingin disimpan.

### 7. Jalankan aplikasi

```bash
# mode development (otomatis restart saat file berubah)
npm run dev

# atau mode biasa
npm start
```

Buka di browser: **http://localhost:3000**

| Halaman | URL |
|---|---|
| Dashboard publik | `http://localhost:3000/` |
| Katalog produk | `http://localhost:3000/katalog` |
| Chatbot | `http://localhost:3000/chatbot` |
| Login | `http://localhost:3000/login` |
| Registrasi UMKM | `http://localhost:3000/register` |
| Dashboard admin | `http://localhost:3000/admin/dashboard` |
| Dashboard UMKM | `http://localhost:3000/umkm/dashboard` |

### 8. Menghubungkan Telegram Bot (opsional)

1. Buat bot di [@BotFather](https://t.me/BotFather) dengan `/newbot`, lalu isi `TELEGRAM_BOT_TOKEN` dan `TELEGRAM_BOT_USERNAME` di `.env`.
2. Jalankan ulang server. Di terminal akan muncul `[TELEGRAM] bot berjalan (long polling)`.
3. Login di website, buka halaman **Akun**, lalu klik **Hubungkan Telegram**.
4. Kirim `/start KODE` ke bot sesuai kode yang muncul (berlaku 10 menit).
5. Bot menampilkan menu sesuai role:
   - **Admin:** ⏳ Menunggu Verifikasi, 📊 Ringkasan, serta tombol Setujui/Tolak pada notifikasi.
   - **UMKM:** 📦 Produk Saya, 📉 Kurangi Stok, 🔄 Atur Stok, dan perintah `/produk`, `/stok ID`, `/kurangi ID JUMLAH`, `/setstok ID JUMLAH`.

---

## Endpoint API dan Monitoring

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/health` | Publik | Memeriksa proses server masih berjalan. |
| GET | `/ready` | Publik | Memeriksa koneksi database. Membalas `503` jika database terputus. |
| GET | `/api/metrics` | Publik | Total request, status, error 5xx, p50/p95/p99, dan memori. Kembali ke nol saat server dijalankan ulang. |
| GET | `/api/status` | Publik | Status server sederhana. |
| GET | `/api/produk`, `/api/produk/:id` | Publik | Hanya produk yang sudah diverifikasi admin. |
| POST | `/api/produk` | Admin | Menambah produk. |
| PUT, DELETE | `/api/produk/:id` | Admin | Mengubah atau menghapus produk. |
| POST | `/api/chat` | Publik | Mengirim pesan ke chatbot. |

Setiap response membawa header `X-Request-Id`. Log request ditulis ke terminal dan `Project/logs/app.log` tanpa query string, body, atau password.

---

## Menjalankan Pengujian

Pengujian tidak membutuhkan PostgreSQL, Gemini, atau Telegram karena model dan layanan luar di-mock.

```bash
# semua test
npm test

# integration test saja
npm run test:integration

# unit test saja
npm run test:unit

# laporan coverage (hasil HTML di folder coverage/)
npm run coverage
```

Load testing membutuhkan server dan database yang sedang berjalan. Jalankan dari terminal kedua:

```bash
# bawaan: 200 request per endpoint, 20 bersamaan, ke /health, /, dan /katalog
npm run loadtest

# mengatur jumlah request dan concurrency
npm run loadtest -- --requests 500 --concurrency 50

# rekap status dan error dari logs/app.log
npm run analisis-log
```

---

## Kendala Umum

| Masalah | Solusi |
|---|---|
| `Gagal terhubung ke database: password authentication failed` | Periksa `DB_USER` dan `DB_PASSWORD` di `.env`. |
| `Gagal terhubung ke database: connect ECONNREFUSED` | Server PostgreSQL belum berjalan. Nyalakan PostgreSQL, lalu coba lagi. |
| `Seed gagal: database "PasarinAja" does not exist` | Jalankan langkah 5 dulu untuk membuat database. |
| Chatbot menjawab "Fitur AI belum dikonfigurasi" | Isi `GEMINI_API_KEY` di `.env`, lalu jalankan ulang server. |
| `[TELEGRAM] polling error: 409 Conflict` | Ada dua proses yang memakai token bot yang sama. Pastikan hanya satu server yang berjalan, lalu jalankan ulang. |
| Port 3000 sudah dipakai | Ubah `PORT` di `.env`, misalnya `PORT=3001`. |
| Gambar login, register, atau produk contoh tidak muncul | Folder `public/images` tidak ikut di repository. Buat folder `Project/public/images` dan tambahkan gambar dengan nama yang sama (misalnya `login.jpg`, `register.jpg`, `sambal.jpg`). |

---

## Dokumentasi

| Dokumen | Lokasi |
|---|---|
| Diagram UML (Class, Object, Component, Deployment, Use Case, Activity, Sequence, State Machine) | [`Project/docs/uml/README.md`](Project/docs/uml/README.md) |
| Tugas Week 11 | [`Project/docs/tugas/Week11/week11-tugas.md`](Project/docs/tugas/Week11/week11-tugas.md) |
| Tugas Week 12 | [`Project/docs/tugas/Week12/week12-tugas.md`](Project/docs/tugas/Week12/week12-tugas.md) |
| Tugas Week 13 | [`Project/docs/tugas/Week13/week13-tugas.md`](Project/docs/tugas/Week13/week13-tugas.md) |
| Tugas Week 14 (Telegram Bot) | [`Project/docs/tugas/week14/week14-tugas.md`](Project/docs/tugas/week14/week14-tugas.md) |

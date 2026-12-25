# Week 15 - Pengujian Menyeluruh, Monitoring Performa, dan Refactoring PasarinAja

## 1. Identitas Project dan Deskripsi Aplikasi

| | |
|---|---|
| Nama aplikasi | PasarinAja |
| Nama | NIM |
| Syeera Silvia Erby | 20240140222 |
| Shafa Salsabila Ramadhani | 20240140208 |
| Sekar Kinasih | 20240140243 |
| Vania Azharia Putri | 20240140257 |
| Repository | https://github.com/Syeeraaaa/PAW-Project-PasarinAja |

PasarinAja adalah E-Katalog UMKM Desa Paseban Kawis. Pengunjung melihat produk dan menghubungi penjual lewat WhatsApp, pelaku UMKM mengelola produknya, dan admin memverifikasi UMKM serta produk sebelum tampil di katalog.

**Teknologi:** Node.js, Express 5, EJS, PostgreSQL, Sequelize, Google Gemini, Telegram Bot API, Vitest, Supertest.

**Fungsi utama:**

- **Pengunjung:** mencari produk, melihat detail, menghubungi penjual lewat WhatsApp, bertanya ke chatbot, dan membuat akun untuk mendaftarkan UMKM.
- **Pelaku UMKM:** mendaftarkan usaha, mengelola produk, dan mengubah data akun.
- **Admin:** memverifikasi UMKM dan produk, serta mengelola data.

| Halaman | Tampilan |
|---|---|
| Dashboard publik | ![Dashboard publik](./screenshoot/dashboard-publik.png) |
| Katalog | ![Katalog](./screenshoot/katalog.png) |
| Dashboard UMKM | ![Dashboard UMKM](./screenshoot/dashboard-umkm.png) |
| Dashboard admin | ![Dashboard admin](./screenshoot/dashboard-admin.png) |

### Kondisi awal sebelum perubahan

Fitur utama (katalog, login, kelola produk, dan verifikasi admin) sudah berjalan, tetapi masih ada masalah berikut:

- Menyimpan perubahan di halaman Akun Saya menghasilkan error 500.
- API untuk menambah, mengubah, dan menghapus produk bisa dipanggil tanpa login.
- API daftar produk menampilkan produk yang belum diverifikasi admin.
- JSON yang rusak dan harga desimal dibalas 500, bukan 400.
- Belum ada endpoint pemantauan, request ID, dan script load testing.

## 2. Hasil Review Kode Bersama Asisten

| | |
|---|---|
| Asisten | Mba Hanifa |
| Tanggal | 21 Desember 2026  |

| Bagian yang direview |  Yang disarankan asisten |
|---|---|
| Bagian folder tugas  | Dimasukkan ke dalam folder doc dan merapikan ./screenshoot hasil dokumentasi  |


## 3. Refactoring

### Refactoring 1: validasi produk yang berulang

**Masalah.** Fungsi `angkaValid` ditulis ulang di tiga controller, dan pengecekan data produk ditulis dua kali di `umkmController.js`. Harga desimal seperti `1.5` lolos validasi lalu ditolak PostgreSQL, sehingga pengguna menerima error 500.

**Dasar perubahan.** Temuan dari pemeriksaan kode: aturan yang sama ditulis di beberapa tempat, sehingga perubahan di satu tempat mudah terlewat di tempat lain. [ISI: tambahkan rekomendasi asisten]

**Sebelum** (`controllers/umkmController.js`, ada di `tambahProduk` dan `ubahProduk`):

```js
if (!teksValid(nama, 100) || !teksValid(kategori, 50) || !teksOpsional(deskripsi, 1000)
|| !produkModel.getCategories().includes(kategori)
|| !angkaValid(harga) || !angkaValid(stok)) {
return res.status(400).send('Nama, kategori, harga, dan stok wajib diisi dengan benar');
}
```

**Sesudah:**

```js
if (!produkValid(req.body, produkModel.getCategories())) {
  return res.status(400).send('Nama, kategori, harga, dan stok wajib diisi dengan benar');
}
```

**Commit:** `Week15(refactor): satukan validasi produk`

**Hasil.** Aturan validasi angka sekarang hanya ada di `utils/validasi.js`. Harga atau stok desimal dibalas 400.

### Refactoring 2: keamanan API dan penanganan error

**Masalah.**

1. `POST`, `PUT`, dan `DELETE /api/produk` bisa dipanggil tanpa login.
2. `GET /api/produk` menampilkan produk yang belum diverifikasi admin.
3. Menyimpan halaman Akun Saya menghasilkan error 500, karena controller memanggil `produkModel.syncUmkm` yang belum pernah dibuat.
4. JSON yang rusak dibalas 500, padahal kesalahannya ada di klien.

**Dasar perubahan.** Temuan dari pemeriksaan kode dan pengujian API. Tombol untuk mengubah produk memang tidak ada di halaman publik, tetapi server tetap menerima request yang dikirim langsung, jadi hak akses harus diperiksa di server. [ISI: tambahkan rekomendasi asisten]

**Sebelum:**

```js
router.delete('/api/produk/:id', productController.deleteApiProduct);
```

```js
const errorHandler = (err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server' });
};
```

**Sesudah:**

```js
router.delete('/api/produk/:id', wajibRoleApi('admin'), productController.deleteApiProduct);
```

```js
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Kesalahan dari sisi klien, misalnya JSON rusak, bukan kesalahan server
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'Permintaan tidak valid' });
  }

  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server' });
};
```

Fungsi `syncUmkm` juga ditambahkan di `models/productModel.js` (kodenya ada di bagian 8).

**Commit:**

- `Week15(refactor): wajibkan login admin pada API tulis produk`
- `Week15(refactor): perbaiki akun UMKM, error handling, dan test API`

**Hasil.** API tulis hanya untuk admin (401 jika belum login, 403 jika bukan admin), API baca hanya menampilkan produk terverifikasi, dan Akun Saya bisa disimpan.

## 4. Hasil Pengujian Ulang Setelah Refactoring

| Tahap | Hasil `npm test` |
|---|---|
| Setelah API mewajibkan login | 64 lulus, 8 gagal |
| Setelah test diperbarui | 77 lulus, 0 gagal |

Delapan test sempat gagal karena masih memanggil API tulis tanpa login, sehingga menerima 401. Ini bukan kerusakan fitur. Test diperbarui agar login sebagai admin, dan ditambah test baru untuk akses tanpa login (401), akses sebagai UMKM (403), dan JSON rusak (400).

![Hasil npm test](./screenshoot/npm-test-77-lulus.png)

| Fitur yang diuji ulang | Hasil yang diharapkan | Hasil sebenarnya |
|---|---|---|
| Simpan Akun Saya sebagai UMKM | Data tersimpan, nama UMKM pada produk ikut berubah | Nama usaha tersimpan tanpa error 500. Nama pada produk tidak ikut terubah tapi saat dilihat bagian detail yang berubahan hanya nama UMKM saja |
| Tambah produk dengan data valid | Produk tersimpan dengan status menunggu | Ya, dan harus dikonfirmasi oleh admi terlebih dahulu agar bisa di tampilkan |
| Tambah produk dengan data valid (harga `12000`) | Produk tersimpan dengan status menunggu | hasilnya langsung ada di websitenya tanpa ada pesan validasi |
| Tambah produk dengan harga `-12` dan `1.2` | Ditolak | Ditolak oleh validasi form di browser, produk tidak tersimpan |
| Tambah produk dengan harga `12.000` (memakai titik) | Tidak tersimpan dengan harga yang salah | Tersimpan sebagai Rp 12. hasilnya langsung ada di websitenya tanpa ada pesan validasi |
| `DELETE /api/produk/:id` tanpa login | 401 | 401 (diuji lewat integration test) |
| Verifikasi produk oleh admin | Produk tampil di katalog | Produk berhasil ditampilkan dikatalog |

![Akun Saya berhasil disimpan](./screenshoot/akun-saya-berhasil.png)

**Error yang tersisa:** tidak ada error 5xx pada log pengujian. Yang tersisa adalah 404 untuk tiga gambar, dijelaskan di bagian 7.

## 5. Link Video End-to-End Testing

Tautan: https://drive.google.com/drive/folders/1s5tChEzI8dYA-ffLfsGmd_J62mvB-WuX?usp=sharing

| Skenario | Jenis | Hasil |
|---|---|---|
| Login dengan password salah | Gagal / ditolak | Berhaisl ditolak |
| UMKM menambah produk baru | Berhasil | Berhasil |
| Produk belum diverifikasi dicari di katalog | Tidak ditampilkan | Produk yang tidak diverifikasi oleh admin berhasil tidak tampil di katalog |
| Admin menyetujui produk, lalu katalog dibuka lagi | Berhasil | Produk yang disetujui admin tampil di katalog publik |

## 6. Konfigurasi dan Hasil Load Testing

Script: `scripts/loadtest.js`, dijalankan dengan `npm run loadtest`.

| Konfigurasi | Nilai |
|---|---|
| Target | http://localhost:3000 |
| Endpoint | `/health`, `/`, `/katalog` |
| Jumlah request per endpoint | 200 |
| Concurrency | 20 |

**Pengujian 1**

| Endpoint | p50 | p95 | p99 | RPS | Berhasil | Gagal | HTTP Status |
|---|---|---|---|---|---|---|---|
| /health | 46.3 ms | 98.4 ms | 104.4 ms | 354.6 | 200 | 0 | 200: 200 |
| / | 236.4 ms | 291.9 ms | 299.6 ms | 80.9 | 200 | 0 | 200: 200 |
| /katalog | 277.9 ms | 428.3 ms | 470.8 ms | 68.4 | 200 | 0 | 200: 200 |

**Pengujian 2**

| Endpoint | p50 | p95 | p99 | RPS | Berhasil | Gagal | HTTP Status |
|---|---|---|---|---|---|---|---|
| /health | 22.7 ms | 53.5 ms | 61.9 ms | 725.6 | 200 | 0 | 200: 200 |
| / | 197.6 ms | 298.7 ms | 307.1 ms | 99.8 | 200 | 0 | 200: 200 |
| /katalog | 211.2 ms | 303.7 ms | 425.7 ms | 85.9 | 200 | 0 | 200: 200 |

![Hasil load testing](./screenshoot/loadtest.png)

**Pembahasan.** Pada kedua pengujian, `/health` paling cepat karena hanya mengirim JSON singkat tanpa merender halaman dan tanpa mengakses database. Endpoint `/` lebih lambat karena server merender halaman EJS. `/katalog` paling lambat karena server juga mengambil data produk dari PostgreSQL. RPS pada pengujian kedua lebih tinggi di semua endpoint, kemungkinan karena server sudah melewati tahap pemanasan. Seluruh 1.200 request mendapat status 200, tanpa error dan timeout.

## 7. Analisis Log, Error, dan Kendala

**Status pengujian:** selesai tanpa server error (5xx) dan tanpa timeout.

Log aplikasi (`logs/app.log`) mencatat 1.238 request: 1.202 dari dua kali load test (termasuk 2 request pemanasan) dan 36 dari pengujian lewat browser.

| Status | Jumlah | Keterangan |
|---|---|---|
| 2xx | 1.212 | Request berhasil. |
| 3xx | 17 | Redirect, misalnya setelah login, atau berkas dari cache browser. |
| 4xx | 9 | Gambar tidak ditemukan (404). |
| 5xx | 0 | Tidak ada server error. |
| Timeout / gagal terhubung | 0 | Dari hasil load test. |

![Hasil analisis log](./screenshoot/analisis-log.png)

**Error berulang**

| Request | Jumlah |
|---|---|
| 404 GET /images/seblak.jpg | 5 |
| 404 GET /images/sambal.jpg | 3 |
| 404 GET /images/login.jpg | 1 |

**Kendala**

| Kendala | Penyebab | Status |
|---|---|---|
| Tiga gambar tidak tampil (404) | Berkas tidak ada di `public/images` | Sudah di perbaiki|
| Telegram `409 Conflict` saat server dijalankan | Lebih dari satu proses memakai token bot yang sama | Selesai setelah hanya satu server yang dijalankan |

## 8. Implementasi JSDoc

JSDoc ditambahkan pada `utils/validasi.js`, `utils/metrics.js`, `scripts/loadtest.js`, dan fungsi `syncUmkm` di `models/productModel.js`. Contoh:

```js
/**
 * Menyamakan nama UMKM dan nomor WhatsApp pada semua produk milik satu UMKM.
 * Dipanggil setelah pemilik mengubah data di halaman Akun Saya.
 * @param {number} umkmId - ID UMKM pemilik produk.
 * @param {{umkm: string, no_whatsapp: string}} data - Data terbaru dari akun.
 * @returns {Promise<number>} Jumlah produk yang diperbarui.
 */
async function syncUmkm(umkmId, { umkm, no_whatsapp }) {
```

## 9. Ringkasan Perubahan README.md

- Menambahkan fitur monitoring dan load testing pada Fitur Utama.
- Menambahkan folder `scripts/` pada Struktur Folder.
- Menambahkan tabel Endpoint API dan Monitoring beserta hak aksesnya.
- Menambahkan cara menjalankan load testing dan rekap log.
- Menambahkan perintah `npm run test:unit`.

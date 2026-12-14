## 1. Diagram Komponen: Struktur Folder `tests`

Diagram ini menunjukkan hubungan antara folder `tests/` dan kode aplikasi yang diuji.

Diagram Komponen Folder tests

<img width="771" height="1600" alt="image" src="https://github.com/user-attachments/assets/91f31c7e-489b-45c3-b0d0-f4b105dd31bd" />



### Komponen

| Komponen | Keterangan |
|---|---|
| `tests/unit` | Menguji fungsi satu per satu pada controller, middleware, service, dan utils. |
| `tests/integration` | Menguji aplikasi lewat `app.js` (auth, product, user). |
| `tests/fixtures` | Data palsu untuk tes (`users.js`, `product.js`). |
| `tests/setup` | Konfigurasi dan helper tes (`test-setup.js`, `helpers.js`). |
| `vitest.config.js` | Konfigurasi Vitest, memuat `test-setup.js` otomatis. |
| Kode aplikasi | `app.js`, routes, controllers, middlewares, models, services, utils, config, dan views. |
| PostgreSQL | Basis data aplikasi, diakses lewat Sequelize. |

### Hubungan

| Hubungan | Penjelasan |
|---|---|
| Panah lurus | Satu bagian mengimpor atau menguji bagian lain. |
| Panah putus-putus | Tes integrasi me-mock model dengan `vi.spyOn`, sehingga tidak butuh database sungguhan. |

---

## 2. Sequence Diagram: Tes `POST /login`

Diagram ini menjelaskan alur satu tes integrasi di `auth.test.js`, yaitu admin berhasil login.

Sequence Diagram POST /login

<img width="1600" height="1051" alt="image" src="https://github.com/user-attachments/assets/c80a7f7f-c285-40be-b206-d38f49617712" />


### Peserta

| Peserta | Keterangan |
|---|---|
| `auth.test.js` | File tes yang menyiapkan mock dan memeriksa hasil. |
| `supertest` | Mengirim request HTTP ke aplikasi tanpa menjalankan server. |
| `app.js` | Aplikasi Express yang menerima request. |
| Middleware | `logger`, `sanitizeBody`, `session`, dan `muatUser`. |
| `authRoutes` | Mencocokkan route `POST /login`. |
| `authController` | Memproses login. |
| `userModel` (mock) | Pencarian user dan pengecekan password, diganti mock. |
| `req.session` | Menyimpan sesi pengguna yang login. |

### Langkah Utama

| Tahap | Penjelasan |
|---|---|
| 1. Persiapan | Tes memasang mock: `getByUsername` mengembalikan data admin dan `cekPassword` mengembalikan `true`. |
| 2. Request | Supertest mengirim `POST /login` ke `app.js`, lalu melewati middleware dan `authRoutes`. |
| 3. Proses | Controller merapikan username (trim dan huruf kecil), mencari user, lalu mengecek password. |
| 4. Session | Bila cocok, `session.regenerate()` membuat ID sesi baru untuk mencegah session fixation, lalu `userId` disimpan. |
| 5. Respons | Pengguna diarahkan (redirect) ke `/admin/dashboard` dengan cookie session. |
| 6. Pemeriksaan | Tes memastikan status 302, lokasi redirect, adanya cookie, dan `getByUsername` dipanggil dengan `'admin'`. |

---

## 3. Activity Diagram: Alur Menjalankan Tes

Diagram ini menjelaskan apa yang terjadi saat perintah npm untuk tes dijalankan.

Activity Diagram Menjalankan Tes

<img width="677" height="1600" alt="image" src="https://github.com/user-attachments/assets/07daa235-5350-462a-97ed-0813a38c52d6" />


### Perintah

| Perintah | Fungsi |
|---|---|
| `npm test` | Menjalankan semua tes. |
| `npm run test:unit` | Menjalankan tes unit saja. |
| `npm run test:integration` | Menjalankan tes integrasi saja. |
| `npm run coverage` | Menjalankan semua tes dan membuat laporan coverage di `coverage/`. |

### Tahapan

| Tahap | Penjelasan |
|---|---|
| Muat setup | `test-setup.js` mengatur `NODE_ENV=test`, `SESSION_SECRET`, dan kunci Gemini palsu. |
| Jalankan tes | Vitest menjalankan file tes. Mock dibersihkan otomatis antar tes (`clearMocks` dan `restoreMocks`). |
| Coverage | Hanya pada mode coverage, laporan v8 dibuat (teks di terminal dan HTML di `./coverage`). |
| Hasil | Menampilkan pass atau fail. Bila ada yang gagal, periksa tes tersebut lalu ulangi. |

---

## 4. Mindmap: Isi Folder

Diagram ini meringkas isi setiap folder pada projek.

Mindmap Isi Folder

<img width="1600" height="928" alt="image" src="https://github.com/user-attachments/assets/f5337744-9026-4003-9951-a51bdc3ec127" />


### Folder

| Folder | Isi |
|---|---|
| `config` | Konfigurasi aplikasi, koneksi database, dan Gemini. |
| `models` | Model Sequelize: user, umkm, product. |
| `controllers` | Logika tiap fitur: auth, admin, umkm, product, chat. |
| `routes` | Definisi URL dan penghubung ke controller. |
| `services` | Komunikasi dengan layanan eksternal (`gemini.service.js`). |
| `middlewares` | Autentikasi, sanitasi input, validasi chat, upload, logger, dan penanganan error. |
| `utils` | Fungsi bantu: format, sanitasi, validasi, dan data awal (seed). |
| `views` | Template EJS: auth, publik, umkm, admin, dan partials. |
| `public` | Berkas statis, termasuk `uploads/` untuk foto. |
| `tests` | `setup`, `fixtures`, `unit`, dan `integration`. |
| `tugas` | Laporan tugas dan screenshot. |

---

## 4b. Activity Diagram: Persiapan Sebelum Menjalankan Aplikasi

Diagram ini menjelaskan langkah yang dilakukan sebelum dan saat menjalankan aplikasi dengan `npm start`.

Activity Diagram Persiapan Aplikasi

<img width="510" height="1600" alt="image" src="https://github.com/user-attachments/assets/9f0f3a5f-806d-4dc0-baaa-f8e3b7cf5510" />

### Langkah

| Langkah | Penjelasan |
|---|---|
| 1. Buat `.env` | Berisi `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `SESSION_SECRET`, dan `GEMINI_API_KEY`. File ini tidak di-commit. |
| 2. Nyalakan PostgreSQL | Basis data harus aktif sebelum aplikasi berjalan. |
| 3. Jalankan aplikasi | `npm start` atau `npm run dev`. |
| 4. Buat database | `ensureDatabaseExists()` membuat database bila belum ada. |
| 5. Cek koneksi | `sequelize.authenticate()`. Bila gagal, server tidak dijalankan dan `.env` perlu diperiksa. |
| 6. Buat tabel | `sequelize.sync()` membuat tabel bila belum ada. |
| 7. Server aktif | `app.listen(config.port)`. |

**Catatan:** tes tidak butuh langkah ini, karena `app.js` hanya mengekspor `app` saat diimpor oleh tes.

---

## S1. Class Diagram

Diagram ini menggambarkan modul, fungsi, dan entitas data beserta hubungannya.

Class Diagram

<img width="510" height="1600" alt="image" src="https://github.com/user-attachments/assets/a4f8ceee-e1d2-4528-be14-8b62682b6cbe" />

### Kelompok

| Kelompok | Isi |
|---|---|
| Entitas | `User`, `Umkm`, `Produk` (dari model Sequelize). |
| Routes | `AuthRoutes`, `ChatRoutes`, `IndexRoutes`. |
| Controller | `AuthController`, `ProductController`, `ChatController`. |
| Model | `UserModel`: pencarian user, pembuatan akun, dan pengecekan password. |
| Middleware | `AuthMiddleware`, `SanitizeBody`, `ValidateChatInput`, `ErrorHandler`. |
| Service | `GeminiService`: komunikasi dengan Gemini. |
| Util | `Sanitize`, `Validasi`, `Formatter`. |
| Config | `Database` dan `GeminiConfig`. |

### Hubungan

| Hubungan | Penjelasan |
|---|---|
| Routes ke Controller | Route memanggil handler pada controller. |
| Controller ke Model/Service | Controller membaca atau menyimpan data lewat model, dan memanggil AI lewat service. |
| Model ke Database | Query dijalankan lewat Sequelize. |
| `User` ke `Umkm` | Satu akun terhubung ke satu UMKM (terisi setelah form pendaftaran). |
| `Umkm` ke `Produk` | Satu UMKM memiliki banyak produk. |

**Catatan:** kode berbentuk modul fungsi, bukan kelas, sehingga modul digambar dengan stereotip `<<module>>`, `<<util>>`, dan `<<config>>`.

---

## S2. Component Diagram

Diagram ini menggambarkan komponen utama sistem: browser, server, database, layanan AI, dan pengujian.

Component Diagram

<img width="1600" height="464" alt="image" src="https://github.com/user-attachments/assets/7808f91f-25bd-47fa-b003-90ac98090f7a" />

### Komponen

| Komponen | Keterangan |
|---|---|
| Browser | Menampilkan halaman EJS dan mengirim form atau Fetch ke server. |
| Pipeline middleware | `logger`, parser body, `sanitizeBody`, `express-session`, `muatUser`, dan file statis. |
| `app.js` dan routes | Menerima request dan meneruskan ke controller yang sesuai. |
| Controller | Logika tiap fitur. |
| Model dan `config/database.js` | Akses data lewat Sequelize ke PostgreSQL. |
| `gemini.service.js` | Berkomunikasi dengan Gemini API lewat HTTPS. |
| `errorHandler` | Menangkap error dari seluruh aplikasi. |
| Pengujian | Vitest dan Supertest, dengan setup dan fixtures. |

---

## S3. Package Diagram

Diagram ini menggambarkan pembagian folder dan ketergantungan antar paket.

Package Diagram

<img width="963" height="1600" alt="image" src="https://github.com/user-attachments/assets/c8d3c4e2-1e24-4554-965f-a95298cd1762" />

### Paket

| Paket | Isi | Bergantung pada |
|---|---|---|
| `middlewares/` | Auth, sanitasi, validasi chat, upload, logger, error handler | `routes/`, `utils/`, `models/` |
| `routes/` | Definisi URL | `controllers/` |
| `controllers/` | Logika fitur | `services/`, `models/`, `utils/`, `views/` |
| `services/` | Integrasi Gemini | `config/` |
| `models/` | Model Sequelize | `config/` |
| `utils/` | Fungsi bantu | Tidak ada |
| `config/` | Pengaturan, database, Gemini | Tidak ada |
| `tests/` | Tes unit dan integrasi | Controller, middleware, service, util, dan model (mock) |
| `tugas/` | Laporan dan screenshot | Tidak ada |

---

## S4. Deployment Diagram

Diagram ini menunjukkan di mana tiap bagian sistem berjalan.

Deployment Diagram

<img width="1600" height="421" alt="image" src="https://github.com/user-attachments/assets/70e4547f-e6a4-42d2-b079-5e0ca6eab296" />

### Node

| Node | Keterangan |
|---|---|
| Perangkat klien | Browser di laptop atau ponsel yang membuka halaman publik, UMKM, atau admin. |
| Server aplikasi | Node.js dengan Express di `config.port`. Menyimpan `.env` (rahasia lokal) dan `public/uploads` (foto). |
| Server basis data | PostgreSQL (port bawaan 5432), diakses lewat Sequelize. |
| Layanan AI eksternal | Gemini API lewat HTTPS, dipakai fitur chatbot. |
| Lingkungan pengujian | Vitest dan Supertest. Model di-mock, jadi tidak butuh PostgreSQL. |

### Koneksi


---

## S5. Use Case Diagram

Diagram ini menggambarkan siapa saja yang memakai sistem PasarinAja dan fitur apa yang bisa mereka lakukan.

Use Case Diagram PasarinAja

<img width="1403" height="1600" alt="image" src="https://github.com/user-attachments/assets/0bcc9c19-b5c9-4279-9b59-62029a50090d" />

### Aktor

| Aktor | Keterangan |
|---|---|
| Pengunjung / Pembeli | Pengguna yang belum login. Bisa melihat dashboard, katalog, detail produk, dan bertanya ke chatbot. Juga bisa registrasi dan login. |
| Pelaku UMKM | Pengguna terdaftar dengan role `umkm`. Mengelola produk, mengisi form pendaftaran UMKM, dan mengelola akunnya sendiri. |
| Admin | Pengguna dengan role `admin`. Mengelola data UMKM, data produk, dan akun lewat dashboard admin. |
| Gemini API | Sistem eksternal yang menjawab pertanyaan pada fitur chatbot. |

### Daftar Use Case

| Kode | Use Case | Keterangan |
|---|---|---|
| UC1 | Melihat dashboard publik | Halaman beranda untuk pengunjung. |
| UC2 | Melihat katalog produk | Menampilkan daftar produk UMKM. |
| UC3 | Melihat detail produk | Menampilkan informasi lengkap satu produk. |
| UC4 | Bertanya ke chatbot | Pengguna mengirim pesan, dijawab oleh Gemini. |
| UC5 | Registrasi akun UMKM | Membuat akun baru. Role selalu `umkm`, tidak bisa memilih `admin`. |
| UC6 | Login | Masuk dengan username dan password, lalu diarahkan sesuai role. |
| UC7 | Logout | Menghapus sesi dan kembali ke dashboard publik. |
| UC8 | Melihat dashboard UMKM | Ringkasan untuk pelaku UMKM. |
| UC9 | Mengisi form pendaftaran UMKM | Melengkapi data usaha setelah akun dibuat. |
| UC10 | Mengelola produk | Menambah, mengubah, dan menghapus produk milik UMKM. |
| UC11 | Mengunggah foto produk | Unggah foto JPG/PNG, maksimal 2 MB. |
| UC12 | Mengelola akun saya | Melihat dan mengubah data akun sendiri. |
| UC13 | Melihat dashboard admin | Ringkasan untuk admin. |
| UC14 | Mengelola data UMKM | Admin melihat dan mengelola data UMKM. |
| UC15 | Mengelola data produk | Admin melihat dan mengelola seluruh produk. |
| UC16 | Mengelola akun | Admin mengelola akun pengguna. |
| UC17 | Memvalidasi input chat dan rate limit | Memeriksa pesan chat dan membatasi frekuensi kirim. |
| UC18 | Memeriksa role dan sesi | Memastikan pengguna sudah login dan role-nya sesuai. |
| UC19 | Membersihkan input body | Membersihkan data form sebelum diproses. |

### Hubungan Antar Use Case

| Hubungan | Penjelasan |
|---|---|
| `include` | Use case selalu memanggil use case lain. Bertanya ke chatbot (UC4) selalu melewati validasi input (UC17). Mengelola produk (UC10), dashboard UMKM (UC8), dan dashboard admin (UC13) selalu melewati pemeriksaan role dan sesi (UC18). Registrasi (UC5) dan login (UC6) selalu melewati pembersihan input (UC19). |
| `extend` | Fitur tambahan yang dipakai bila diperlukan. Mengunggah foto (UC11) hanya terjadi saat mengelola produk (UC10). |


| Koneksi | Protokol |
|---|---|
| Browser ke server | HTTP (HTML dan JSON) |
| Server ke PostgreSQL | TCP lewat Sequelize |
| Server ke Gemini | HTTPS |
| Tes ke aplikasi | Mengimpor `app` tanpa `listen` |

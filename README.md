# Dokumentasi UML PasarinAja

Dokumen ini berisi diagram UML projek PasarinAja (Express, EJS, Sequelize + PostgreSQL, Gemini, dan Vitest). Diagram dibuat dengan PlantUML dan dikelompokkan menjadi dua: **Structure Diagram** (struktur sistem) dan **Behaviour Diagram** (perilaku sistem).

## Daftar Diagram

| No | Diagram | Kelompok | Tujuan |
|---|---|---|---|
| 1.1 | Class Diagram | Structure | Modul, fungsi, dan entitas beserta hubungannya |
| 1.2 | Object Diagram | Structure | Contoh data nyata dari class pada satu waktu |
| 1.3 | Component Diagram | Structure | Komponen perangkat lunak dan ketergantungannya |
| 1.4 | Deployment Diagram | Structure | Penempatan komponen pada perangkat dan jaringan |
| 2.1 | Use Case Diagram | Behaviour | Aktor dan fitur yang bisa dipakai |
| 2.2 | Activity Diagram | Behaviour | Alur kerja proses login |
| 2.3 | Sequence Diagram | Behaviour | Urutan pesan antar objek pada skenario login |
| 2.4 | State Machine Diagram | Behaviour | Perubahan status UMKM selama siklus hidupnya |

---

# 1. Structure Diagram

## 1.1 Class Diagram

Diagram ini menggambarkan cetak biru struktur sistem: entitas data, modul beserta fungsinya, dan hubungan antar-modul.

Class Diagram

<img width="1891" height="936" alt="image" src="https://github.com/user-attachments/assets/f1cea744-cce8-4dc0-a6a6-b91b5a7a7419" />

### Kelompok

| Kelompok | Isi |
|---|---|
| Entitas | `User`, `Umkm`, `Produk` (dari model Sequelize). |
| Routes | `AuthRoutes`, `IndexRoutes`, `ChatRoutes`. |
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
| Controller ke Model / Service | Controller membaca atau menyimpan data lewat model dan memanggil AI lewat service. |
| Model ke Database | Query dijalankan lewat Sequelize. |
| `User` ke `Umkm` | Satu akun terhubung ke satu UMKM (terisi setelah form pendaftaran dikirim). |
| `Umkm` ke `Produk` | Satu UMKM memiliki banyak produk. |

**Catatan:** kode berbentuk modul fungsi (`module.exports`), bukan kelas, sehingga modul digambar dengan stereotip `<<module>>`, `<<util>>`, `<<config>>`, dan `<<routes>>`.

---

## 1.2 Object Diagram

Diagram ini menggambarkan contoh nyata (instansiasi) dari class diagram pada satu waktu tertentu, untuk menguji apakah relasi antar-class masuk akal.

Object Diagram

<img width="558" height="390" alt="image" src="https://github.com/user-attachments/assets/9ea21fa2-8357-4dce-8462-8a0bd0f62576" />

### Objek

| Objek | Class | Keterangan |
|---|---|---|
| `admin` | `User` | Akun dengan role `admin`. Tidak terhubung ke UMKM (`umkm_id` kosong). |
| `budi` | `User` | Akun dengan role `umkm`. `umkm_id` mengarah ke UMKM miliknya. |
| `tokoMaju` | `Umkm` | Data usaha milik akun `budi`. |
| `keripik`, `bakpia` | `Produk` | Dua produk yang dijual oleh `tokoMaju`. |

### Yang Dibuktikan

| Relasi | Penjelasan |
|---|---|
| `User` ke `Umkm` | Akun UMKM terhubung ke satu UMKM lewat `umkm_id`, sedangkan akun admin tidak. |
| `Umkm` ke `Produk` | Satu UMKM dapat memiliki lebih dari satu produk. |
| Password | Disimpan dalam bentuk hash bcrypt, bukan teks asli. |

---

## 1.3 Component Diagram

Diagram ini mengelompokkan bagian sistem menjadi komponen terpisah dan menunjukkan ketergantungan di antaranya.

Component Diagram

<img width="2632" height="530" alt="image" src="https://github.com/user-attachments/assets/d771afca-691d-495c-aa64-7cf9921f6f62" />

### Komponen

| Komponen | Keterangan |
|---|---|
| Halaman EJS | Tampilan di browser: publik, UMKM, admin, dan auth. |
| `app.js` | Titik masuk aplikasi Express. |
| Middleware | `logger`, `sanitizeBody`, session, dan `muatUser`, dijalankan pada setiap request. |
| `routes` | Menentukan URL dan meneruskannya ke controller. |
| Middleware per route | `wajibRole`, `validateChatInput`, dan `upload`. |
| `controllers` | Logika tiap fitur. |
| `services` | Komunikasi dengan Gemini API. |
| `models` | Akses data lewat Sequelize. |
| `utils` | Fungsi bantu: format, sanitasi, dan validasi. |
| `errorHandler` | Menangkap error dari seluruh aplikasi. |
| `config` | Pengaturan aplikasi, database, dan Gemini. |
| Pengujian | Vitest dan Supertest, dengan setup dan fixtures. |

### Hubungan

| Hubungan | Penjelasan |
|---|---|
| Panah lurus | Satu komponen memakai komponen lain. |
| Panah putus-putus | Hubungan tidak langsung, misalnya render tampilan, panggilan HTTPS ke Gemini, atau model yang di-mock saat tes. |
| Tes ke `app.js` | Tes mengirim request ke `app` tanpa menjalankan server (`listen`). |

---

## 1.4 Deployment Diagram

Diagram ini menunjukkan di mana setiap bagian sistem berjalan pada perangkat keras dan jaringan.

Deployment Diagram

<img width="1110" height="518" alt="image" src="https://github.com/user-attachments/assets/2516b03c-9290-4920-8403-92078eb7c55a" />

### Node

| Node | Keterangan |
|---|---|
| Perangkat klien | Browser di laptop atau ponsel yang membuka halaman publik, UMKM, atau admin. |
| Server aplikasi | Node.js dengan Express di `config.port`. Menyimpan `.env` (rahasia lokal, tidak di-commit) dan `public/uploads` (foto). |
| Server basis data | PostgreSQL (port bawaan 5432), diakses lewat Sequelize. |
| Layanan AI eksternal | Gemini API lewat HTTPS, dipakai fitur chatbot. |
| Lingkungan pengujian | Vitest dan Supertest. Model di-mock, sehingga tidak butuh PostgreSQL. |

### Koneksi

| Koneksi | Protokol |
|---|---|
| Browser ke server | HTTP (HTML dan JSON) |
| Server ke PostgreSQL | TCP lewat Sequelize |
| Server ke Gemini | HTTPS |
| Tes ke aplikasi | Mengimpor `app` tanpa `listen` |

---

# 2. Behaviour Diagram

## 2.1 Use Case Diagram

Diagram ini menentukan batas sistem, aktor yang memakainya, dan fungsi utama yang tersedia.

Use Case Diagram

<img width="1187" height="1457" alt="image" src="https://github.com/user-attachments/assets/397a0c54-cd8a-42a0-8f29-e8d753be218a" />

### Aktor

| Aktor | Keterangan |
|---|---|
| Pengunjung / Pembeli | Pengguna yang belum login. Bisa melihat dashboard, katalog, detail produk, dan bertanya ke chatbot. Juga bisa registrasi dan login. |
| Pelaku UMKM | Pengguna dengan role `umkm`. Mengelola produk, mengisi form pendaftaran UMKM, dan mengelola akunnya sendiri. |
| Admin | Pengguna dengan role `admin`. Mengelola data UMKM, data produk, dan akun. |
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
| `include` | Use case selalu memanggil use case lain. Chatbot (UC4) selalu melewati validasi input (UC17). Mengelola produk (UC10), dashboard UMKM (UC8), dan dashboard admin (UC13) selalu melewati pemeriksaan role dan sesi (UC18). Registrasi (UC5) dan login (UC6) selalu melewati pembersihan input (UC19). |
| `extend` | Fitur tambahan yang dipakai bila diperlukan. Mengunggah foto (UC11) hanya terjadi saat mengelola produk (UC10). |

---

## 2.2 Activity Diagram

Diagram ini merinci alur kerja (workflow) dan logika proses bisnis dari use case **Login** (UC6).

Activity Diagram

<img width="1162" height="889" alt="image" src="https://github.com/user-attachments/assets/e63b18b0-a96c-4f5f-9f19-69e690a5959c" />

### Swimlane

| Lajur | Keterangan |
|---|---|
| Pengguna | Membuka halaman login, mengisi form, dan melihat hasilnya. |
| Sistem | Memproses input, memeriksa kredensial, membuat sesi, dan mengarahkan pengguna. |

### Langkah

| Tahap | Penjelasan |
|---|---|
| 1. Buka halaman | Pengguna membuka `/login`, sistem menampilkan form. |
| 2. Kirim form | Pengguna mengisi username dan password lalu mengirimnya. |
| 3. Bersihkan input | `sanitizeBody` membersihkan input, lalu username diubah ke huruf kecil. |
| 4. Cek kredensial | Sistem mencari user dan mengecek password dengan bcrypt. |
| 5a. Berhasil | Sesi dibuat ulang (`regenerate`), `userId` disimpan, lalu pengguna diarahkan sesuai role: `/admin/dashboard` untuk admin, `/umkm/dashboard` untuk UMKM. |
| 5b. Gagal | Sistem mengirim status 401 dengan pesan "Username atau password salah". Pesan sengaja sama untuk username salah maupun password salah, agar username tidak bisa ditebak. |

---

## 2.3 Sequence Diagram

Diagram ini memetakan urutan pertukaran pesan antar-objek berdasarkan waktu untuk skenario **Login** (UC6).

Sequence Diagram

<img width="1415" height="817" alt="image" src="https://github.com/user-attachments/assets/ebf43cfe-b93e-4761-89fa-6249c5e91b62" />

### Peserta

| Peserta | Keterangan |
|---|---|
| Pengguna | Orang yang mengisi form login. |
| Browser | Mengirim `POST /login`. |
| `app.js` | Aplikasi Express yang menerima request. |
| Middleware | `logger`, `sanitizeBody`, session, dan `muatUser`. |
| `authRoutes` | Mencocokkan route `POST /login`. |
| `authController` | Memproses login. |
| `userModel` | Mencari user dan mengecek password. |
| PostgreSQL | Menyimpan tabel `users`. |

### Langkah Utama

| Tahap | Penjelasan |
|---|---|
| 1. Request | Browser mengirim `POST /login`, melewati middleware, lalu masuk ke `authRoutes` dan `authController.login`. |
| 2. Pencarian | Controller merapikan username, lalu `userModel.getByUsername` mengambil data dari database. |
| 3. Pengecekan | `userModel.cekPassword` membandingkan password dengan hash. |
| 4a. Cocok | Sesi dibuat ulang (mencegah session fixation), `userId` disimpan, lalu respons 302 (redirect) sesuai role. |
| 4b. Tidak cocok | Respons 401 dengan pesan "Username atau password salah". |

---

## 2.4 State Machine Diagram

Diagram ini menggambarkan perubahan status (state) sebuah UMKM akibat kejadian (event) tertentu selama siklus hidupnya.

State Machine Diagram

<img width="484" height="505" alt="image" src="https://github.com/user-attachments/assets/47d24943-523d-48d4-b5c8-c276d4566b8a" />

### Status

| Status | Keterangan |
|---|---|
| Akun dibuat | Akun sudah ada, tetapi `umkm_id` masih kosong karena form pendaftaran belum dikirim. |
| Menunggu persetujuan | Form pendaftaran UMKM sudah dikirim dan menunggu keputusan admin. |
| Disetujui | Admin menyetujui. Pelaku UMKM dapat memakai fitur kelola produk. |
| Ditolak | Admin menolak pendaftaran. |

### Transisi

| Dari | Ke | Kejadian (event) |
|---|---|---|
| (awal) | Akun dibuat | Registrasi akun |
| Akun dibuat | Menunggu persetujuan | Mengirim form pendaftaran UMKM |
| Menunggu persetujuan | Disetujui | Admin menyetujui |
| Menunggu persetujuan | Ditolak | Admin menolak |

**Catatan:** middleware `wajibUmkmDisetujui` memastikan hanya UMKM berstatus **Disetujui** yang bisa mengakses fitur kelola produk.

---


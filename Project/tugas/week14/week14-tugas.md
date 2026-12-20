# Week 14 — Integrasi Telegram Bot pada PasarinAja

PasarinAja (E-Katalog UMKM Desa Paseban Kawis) sekarang terhubung dengan **PasarinAjaBot** (`@PasarinAja_Bot`). Bot ini terhubung langsung dengan proses bisnis aplikasi, yaitu **pendaftaran dan verifikasi UMKM serta produk**:

- **Notifikasi otomatis.** Saat pelaku UMKM mendaftarkan usaha atau menambah produk lewat website, admin langsung menerima notifikasi di Telegram, lengkap dengan tombol **Setujui** dan **Tolak**. Setelah admin memutuskan, pemilik UMKM ikut menerima kabar hasil verifikasinya.
- **Bot command.** Admin dan pelaku UMKM bisa memakai bot untuk mengambil dan mengubah data aplikasi, misalnya melihat data yang menunggu verifikasi, ringkasan status, daftar produk, dan stok.
- **Long polling.** Bot menerima update dari Telegram lewat long polling, sehingga bisa berjalan di lingkungan lokal tanpa webhook HTTPS.
- **DRY.** Semua pengiriman pesan memakai satu service bersama (`services/telegram.service.js`), dan semua pemeriksaan hak akses bot memakai satu modul `guard.js`.

---

## 1. Pembuatan Bot

Bot dibuat melalui akun resmi **@BotFather** di Telegram:

1. Kirim perintah `/newbot` ke @BotFather.
2. Isi nama bot: **PasarinAjaBot**.
3. Isi username bot: **PasarinAja_Bot** (wajib diakhiri `bot`).
4. BotFather memberikan **token HTTP API**. Token disimpan di file `.env`, tidak ditulis di source code.

![Pembuatan bot melalui BotFather (token disembunyikan)](botfather-env/botfather-token-disensor.png)

> Token pada screenshot sengaja disembunyikan karena token memberi akses penuh untuk mengendalikan bot.

---

## 2. Konfigurasi

### Environment

Kredensial disimpan di file `.env`, yang sudah masuk `.gitignore`. Repository hanya berisi `.env.example` dengan nilai contoh.

```env
TELEGRAM_BOT_TOKEN=token_dari_botfather
TELEGRAM_BOT_USERNAME=PasarinAja_Bot
```

| Variabel | Fungsi |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Token dari BotFather untuk mengakses Telegram Bot API. Jika kosong, bot tidak dijalankan dan website tetap berjalan normal. |
| `TELEGRAM_BOT_USERNAME` | Username bot, dipakai untuk membuat tautan `t.me/...` pada kartu Telegram di halaman Akun. |

### Mengapa tidak memakai `TELEGRAM_CHAT_ID` tetap?

Contoh di modul memakai satu `TELEGRAM_CHAT_ID` di `.env`. PasarinAja memakai cara yang lebih fleksibel: **setiap akun (admin maupun UMKM) menautkan Telegram-nya sendiri** dari website. Chat ID disimpan di database, sehingga:

- notifikasi verifikasi terkirim ke **semua admin** yang sudah menautkan akun,
- hasil verifikasi terkirim ke **pemilik UMKM yang bersangkutan**,
- bot bisa mengenali siapa pengirim perintah beserta role-nya.

Untuk itu, tabel `users` mendapat tiga kolom baru:

| Kolom | Keterangan |
|---|---|
| `telegram_chat_id` | Chat ID Telegram yang terhubung dengan akun (unik). |
| `kode_tautan` | Kode 6 karakter acak untuk menautkan akun. |
| `kode_kedaluwarsa` | Waktu kedaluwarsa kode (10 menit). |

### Alur menautkan akun

1. Pengguna login di website, membuka halaman **Akun**, lalu menekan **Hubungkan Telegram** (`POST /umkm/telegram/hubungkan` atau `POST /admin/telegram/hubungkan`).
2. Website menampilkan kode, misalnya `8MUURE`, yang berlaku 10 menit.
3. Pengguna mengirim `/start 8MUURE` ke bot.
4. Bot mencocokkan kode, menyimpan `telegram_chat_id`, lalu menampilkan menu sesuai role.
5. Tautan bisa diputus kapan saja lewat tombol **Putuskan** (`POST /.../telegram/putuskan`).

![Menautkan akun UMKM dengan /start KODE](umkm/image1.png)

---

## 3. Struktur Implementasi

```text
Project/
├── services/
│   └── telegram.service.js     # satu-satunya tempat yang memanggil Telegram Bot API (DRY)
├── bots/
│   ├── telegramBot.js          # menyalakan bot (long polling) dan mendaftarkan handler
│   └── handlers/
│       ├── guard.js            # cek akun terhubung, role, dan kepemilikan produk
│       ├── startHandler.js     # /start dan /start KODE
│       ├── menuHandler.js      # /menu, /bantuan, dan tombol menu
│       ├── produkHandler.js    # /produk
│       ├── stokHandler.js      # /stok, /kurangi, /setstok, tombol konfirmasi
│       └── verifikasiHandler.js# tombol Setujui / Tolak pada notifikasi
├── controllers/
│   ├── telegramController.js   # buat kode tautan & putuskan akun
│   ├── umkmController.js       # memicu notifikasi ke admin
│   └── adminController.js      # memicu notifikasi hasil verifikasi ke UMKM
└── models/
    ├── userModel.js            # kolom & fungsi Telegram
    └── productModel.js         # kurangiStok, setStok
```

### Penerapan DRY

| Bagian bersama | Dipakai oleh | Manfaat |
|---|---|---|
| `telegram.service.js` (`kirimPesan`, `kirimNotifikasi`, `esc`, `rupiah`, `tombolVerifikasi`) | Controller website **dan** semua handler bot | Cara mengirim pesan, escape HTML, format rupiah, dan tombol Setujui/Tolak hanya ditulis sekali. |
| `notifikasiStatusUmkm` / `notifikasiStatusProduk` | `adminController` (verifikasi dari website) **dan** `verifikasiHandler` (verifikasi dari Telegram) | Verifikasi lewat website atau lewat Telegram menghasilkan notifikasi yang sama ke pemilik UMKM. |
| `guard.js` (`ambilUser`, `produkMilik`, `aman`) | Semua handler | Cek akun terhubung, cek role, cek kepemilikan produk, dan penanganan error tidak diulang di setiap handler. |
| `productModel.getByUmkm`, `umkmModel.list`, `umkmModel.count` | Website **dan** bot | Bot memakai model yang sama dengan website, bukan query baru. |

---

## 4. Notifikasi Otomatis

### Proses bisnis yang memicu notifikasi

| Proses bisnis di website | Dipicu di | Penerima | Isi notifikasi |
|---|---|---|---|
| Pelaku UMKM mengirim **Form Pendaftaran UMKM** | `umkmController.storePendaftaran` | Semua admin | Nama usaha, pemilik, kategori, WhatsApp, tombol Setujui/Tolak |
| UMKM yang ditolak memperbaiki data di **Akun Saya** (ajukan ulang) | `umkmController.ubahAkun` | Semua admin | Sama seperti di atas |
| Pelaku UMKM **menambah produk** | `umkmController.tambahProduk` | Semua admin | Nama produk, UMKM, harga, stok, tombol Setujui/Tolak |
| Produk yang ditolak **diedit** (ajukan ulang) | `umkmController.ubahProduk` | Semua admin | Sama seperti di atas |
| Admin **menyetujui / menolak UMKM** (web atau Telegram) | `adminController` / `verifikasiHandler` | Pemilik UMKM | Status UMKM disetujui atau ditolak |
| Admin **menampilkan / menolak produk** (web atau Telegram) | `adminController` / `verifikasiHandler` | Pemilik UMKM | Status produk ditampilkan atau ditolak |

Notifikasi hanya dikirim **setelah** data berhasil disimpan. Contohnya pada pendaftaran UMKM:

```js
const baru = await umkmModel.create({ /* ... */ status: 'menunggu' });
await userModel.setUmkm(req.user.id, baru.id);
telegram.notifikasiAdminUmkmBaru(baru);   // dipanggil setelah create berhasil
res.redirect('/umkm/pendaftaran?berhasil=1');
```

### Alur notifikasi

```mermaid
sequenceDiagram
    autonumber
    actor U as Pelaku UMKM
    participant W as Website (umkmController)
    participant DB as PostgreSQL
    participant S as telegram.service
    participant T as Telegram Bot API
    actor A as Admin (Telegram)

    U->>W: Kirim Form Pendaftaran UMKM
    W->>DB: umkmModel.create (status = menunggu)
    DB-->>W: data UMKM baru
    W->>S: notifikasiAdminUmkmBaru(umkm)
    W-->>U: Redirect "pendaftaran berhasil"
    S->>DB: getAdminTelegramIds()
    S->>T: sendMessage + tombol Setujui / Tolak
    T-->>A: "Pendaftaran UMKM baru"
    A->>T: Tekan Setujui
    T->>S: callback_query umkm:setuju:ID
    S->>DB: cek role admin, cek status masih menunggu, update status = disetujui
    S->>T: "UMKM ... disetujui" ke admin
    S->>T: notifikasiStatusUmkm ke pemilik UMKM
```

### Screenshot notifikasi

**Pendaftaran UMKM baru masuk ke admin.** Notifikasi muncul otomatis setelah pelaku UMKM mengirim form pendaftaran di website.

![Notifikasi pendaftaran UMKM baru](admin/image2.png)

**Admin menekan Setujui.** Bot membalas "Berhasil", tombol hilang agar tidak bisa ditekan dua kali, dan status UMKM berubah menjadi disetujui.

![Admin menyetujui UMKM lewat Telegram](admin/image3.png)

**Produk baru masuk, lalu ditolak.** Setelah UMKM disetujui, produk yang ditambahkan lewat website langsung masuk sebagai notifikasi.

![Produk ditolak lewat Telegram](admin/image5.png)

**Produk berikutnya disetujui dan tampil di katalog.**

![Produk lain menunggu verifikasi](admin/image6.png)
![Produk Sambal Bawang ditampilkan](admin/image8.png)

<!-- Tambahkan screenshot halaman website saat proses bisnis dilakukan, misalnya halaman Form Pendaftaran UMKM atau Kelola Produk setelah dikirim -->
<!-- ![Proses bisnis di website](web/pendaftaran-umkm.png) -->

---

## 5. Bot Command

Semua perintah mengambil atau mengubah data dari database aplikasi lewat model yang sama dengan website, bukan membalas teks statis.

### Daftar perintah

| Perintah / tombol | Role | Fungsi | Data yang dipakai |
|---|---|---|---|
| `/start` | Semua | Petunjuk menautkan akun, atau langsung menampilkan menu bila sudah terhubung | `userModel.getByTelegramId` |
| `/start KODE` | Semua | Menautkan akun website ke Telegram | `userModel.hubungkanTelegram` |
| `/menu`, `/bantuan` | Admin & UMKM | Menu utama sesuai role | Data user dan status UMKM |
| ⏳ Menunggu Verifikasi | Admin | Menampilkan UMKM dan produk berstatus `menunggu`, lengkap dengan tombol Setujui/Tolak | `umkmModel.list`, `produkModel.getAll` |
| 📊 Ringkasan | Admin | Jumlah UMKM dan produk per status | `umkmModel.count`, `produkModel.getAll` |
| `/produk`, 📦 Produk Saya | UMKM | Daftar produk milik UMKM beserta stok dan status | `produkModel.getByUmkm` |
| `/stok ID` | UMKM | Stok dan status satu produk | `produkModel.getById` |
| `/kurangi ID JUMLAH`, 📉 Kurangi Stok | UMKM | Mengurangi stok saat ada pesanan lewat WhatsApp (dengan konfirmasi) | `produkModel.kurangiStok` |
| `/setstok ID JUMLAH`, 🔄 Atur Stok | UMKM | Mengatur ulang stok ke angka tertentu (dengan konfirmasi) | `produkModel.setStok` |

### Pembatasan akses

- **Akun belum terhubung** tidak bisa memakai perintah apa pun selain `/start`.
- **Role diperiksa di server.** `ambilUser(chatId, ['admin'])` dan `ambilUser(chatId, ['umkm'])` memastikan perintah admin hanya bisa dipakai admin, dan perintah stok hanya bisa dipakai UMKM.
- **Tombol Setujui/Tolak diperiksa ulang.** `callback_data` bisa dipalsukan, jadi `verifikasiHandler` tetap mengecek bahwa penekannya admin dan data masih berstatus `menunggu`. Jika admin lain sudah memprosesnya, muncul pesan "Sudah diproses".
- **Kepemilikan produk.** `produkMilik()` dan klausa `where: { id, umkm_id }` di model memastikan UMKM hanya bisa mengubah stok produknya sendiri.
- **Stok tidak bisa minus.** `kurangiStok` hanya berhasil bila `stok >= jumlah`, dan pengecekan ini dilakukan di query database.

### Screenshot command admin

**Menu admin dan Bantuan.**

![Menu dan bantuan admin](admin/image1.png)

**⏳ Menunggu Verifikasi** mengambil data `menunggu` langsung dari database: 0 UMKM dan 2 produk.

![Menunggu verifikasi](admin/image9.png)
![Daftar produk menunggu verifikasi](admin/image10.png)

**📊 Ringkasan** menampilkan jumlah UMKM dan produk per status dari database.

![Ringkasan admin](admin/image11.png)

### Screenshot command UMKM

**Menu UMKM dan 📦 Produk Saya.** Daftar produk berisi ID, nama, stok, dan status sesuai data di website.

![Produk saya](umkm/image2.png)

**🔄 Atur Stok.** Bot menampilkan daftar produk, lalu memberi petunjuk `/setstok ID JUMLAH_BARU`.

![Atur stok](umkm/image3.png)

**📉 Kurangi Stok.** Pilih produk, pilih jumlah yang terjual, lalu stok di database berkurang (pada contoh, stok "lal" berubah dari 8 menjadi 3).

![Pilih produk untuk dikurangi](umkm/image4.png)
![Stok berhasil dikurangi](umkm/image5.png)

**❓ Bantuan UMKM.**

![Bantuan UMKM](umkm/image6.png)

---

## 6. Long Polling

Bot dinyalakan sekali saat server berjalan (`app.js` memanggil `mulaiBot()` di `startServer()`):

```js
// bots/telegramBot.js
const bot = telegram.mulai({ polling: true });   // long polling
if (!bot) return;                                // token kosong: bot tidak dijalankan
handlers.forEach((h) => h.daftar(bot));          // daftarkan semua handler
bot.on('polling_error', (err) => console.error('[TELEGRAM] polling error:', err.message));
```

| Tahap | Penjelasan |
|---|---|
| Polling | `node-telegram-bot-api` terus meminta update baru ke Telegram Bot API (`getUpdates`). |
| Diteruskan ke handler | Pesan teks dicocokkan dengan `bot.onText(regex)` (misalnya `/^\/stok(?:\s+(\d+))?$/`), dan tombol diteruskan lewat `callback_query` berdasarkan awalan `callback_data` (`menu:`, `pilih:`, `stok:`, `umkm:`, `produk:`). |
| Proses dan respons | Handler memanggil model, lalu membalas lewat `telegram.kirimPesan`. |
| Satu proses polling | Bot hanya dibuat sekali di `mulaiBot()`. Saat pengujian (`require.main !== module`), server dan bot tidak dijalankan, sehingga tidak ada dua proses polling untuk token yang sama. |

---

## 7. Pengujian Integrasi

### Hasil pengujian

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Bukti |
|---|---|---|---|---|---|
| 1 | Menautkan akun | Buat kode di halaman Akun, kirim `/start KODE` | Akun terhubung dan menu sesuai role tampil | ✅ Berhasil | `umkm/image1.png` |
| 2 | Notifikasi pendaftaran UMKM | Kirim form pendaftaran UMKM di website | Admin menerima notifikasi dengan tombol Setujui/Tolak | ✅ Berhasil | `admin/image2.png` |
| 3 | Verifikasi UMKM dari Telegram | Tekan Setujui | Status UMKM menjadi `disetujui`, tombol hilang | ✅ Berhasil | `admin/image3.png` |
| 4 | Notifikasi produk baru | Tambah produk di Kelola Produk | Admin menerima notifikasi produk | ✅ Berhasil | `admin/image3.png` |
| 5 | Tolak produk | Tekan Tolak | Status produk menjadi `ditolak` | ✅ Berhasil | `admin/image5.png` |
| 6 | Setujui produk | Tekan Setujui | Produk berstatus `ditampilkan` dan muncul di katalog | ✅ Berhasil | `admin/image8.png` |
| 7 | Menunggu Verifikasi | Tekan ⏳ Menunggu Verifikasi | Menampilkan data `menunggu` dari database | ✅ Berhasil | `admin/image9.png`, `admin/image10.png` |
| 8 | Ringkasan | Tekan 📊 Ringkasan | Jumlah per status sesuai database | ✅ Berhasil | `admin/image11.png` |
| 9 | Produk Saya | Tekan 📦 Produk Saya | Daftar produk milik UMKM tampil | ✅ Berhasil | `umkm/image2.png` |
| 10 | Kurangi stok | Pilih produk dan jumlah | Stok di database berkurang | ✅ Berhasil (8 → 3) | `umkm/image5.png` |
| 11 | Atur stok | Tekan 🔄 Atur Stok dan pilih produk | Bot menampilkan stok sekarang dan petunjuk `/setstok ID JUMLAH_BARU` | ✅ Berhasil | `umkm/image3.png` |
| 12 | Website tetap jalan saat notifikasi gagal | Kosongkan `TELEGRAM_BOT_TOKEN` atau putuskan koneksi internet, lalu kirim form pendaftaran | Data tetap tersimpan dan halaman tetap redirect normal | ⬜ *(isi setelah diuji)* | *(tambahkan screenshot)* |

### Analisis

**Website tetap berjalan ketika notifikasi gagal.** Kegagalan Telegram tidak menggagalkan proses bisnis karena tiga hal:

1. `kirimPesan()` membungkus `bot.sendMessage` dengan `try/catch` dan hanya mengembalikan `false`. Fungsi ini tidak pernah melempar error.
2. Fungsi notifikasi dipanggil **tanpa `await`** di controller, setelah data tersimpan. Respons ke pengguna tidak menunggu Telegram.
3. Jika `TELEGRAM_BOT_TOKEN` kosong, `mulai()` mengembalikan `null` dan semua fungsi notifikasi langsung berhenti (`if (!bot) return false`). Website tetap berjalan normal, termasuk saat pengujian otomatis dengan Vitest.

Selain itu, semua handler bot dibungkus `aman()`, sehingga error di satu perintah hanya tercatat di log (`[TELEGRAM] error handler: ...`) dan tidak mematikan server.

**Kendala yang ditemukan dan solusinya:**

| Kendala | Penyebab | Solusi |
|---|---|---|
| Tombol Setujui bisa ditekan dua kali atau oleh dua admin sekaligus | Pesan notifikasi terkirim ke semua admin | Tombol dihapus setelah ditekan (`editMessageReplyMarkup`), dan status dicek ulang. Jika sudah bukan `menunggu`, muncul "Sudah diproses". |
| Nama produk berisi `<` atau `&` merusak format pesan | Pesan memakai `parse_mode: 'HTML'` | Semua data dari database di-escape dengan `esc()` di service bersama. |
| Tombol bisa dipalsukan (`callback_data` dikirim manual) | `callback_data` berasal dari klien | Role dan kepemilikan selalu dicek ulang di server sebelum data diubah. |
| `409 Conflict: terminated by other getUpdates request` | Dua proses polling memakai token yang sama, misalnya server dijalankan dua kali atau `nodemon` belum mematikan proses lama | Pastikan hanya satu server berjalan. Bot dibuat sekali di `mulaiBot()` dan tidak dijalankan saat pengujian. |
| Kode tautan bisa ditebak atau dipakai ulang | Kode lemah atau tidak kedaluwarsa | Kode 6 karakter dari `crypto.randomBytes`, berlaku 10 menit, dan dihapus setelah dipakai. |

---

## 8. Kesimpulan

Integrasi Telegram pada PasarinAja terhubung langsung dengan proses bisnis utama, yaitu pendaftaran dan verifikasi UMKM serta produk. Admin menerima notifikasi otomatis setelah data berhasil disimpan dan bisa memverifikasinya langsung dari Telegram. Pelaku UMKM menerima hasil verifikasi dan bisa mengelola stok lewat bot. Bot berjalan dengan long polling, perintah administratif dibatasi berdasarkan role, dan logika pengiriman pesan dipusatkan di satu service bersama (DRY). Kegagalan Telegram juga tidak mengganggu jalannya website.

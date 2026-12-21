# Tugas Week 12 — Pengujian Keamanan Aplikasi PasarinAja (Paseban Kawis)

Dokumen ini mencatat proses dan hasil pengujian keamanan pada aplikasi **PasarinAja**, katalog produk UMKM Desa Paseban Kawis, yang dijalankan secara lokal di `http://localhost:3000`.

---

## 1. Validasi Input Server-Side

Tujuan pengujian ini adalah memastikan validasi tidak hanya ada di browser (HTML/JavaScript), tetapi juga dijalankan di server. Validasi di sisi client mudah dilewati, misalnya dengan mengirim request langsung lewat DevTools atau menghapus atribut `required`.

### 1a. Request langsung ke API produk dengan data tidak valid

**Payload** (dijalankan di Console DevTools):

```js
fetch('/api/produk', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nama: '', kategori: 'Kerajinan', harga: 'abc' })
}).then(r => r.json().then(j => console.log(r.status, j)))
```

**screenshot**
![Validasi API produk](./Screenshoot/ValidasiAPIproduk.png)


### 1b. Form registrasi dengan format data salah

**Payload:**

| Field | Input | Aturan |
|-------|-------|--------|
| Username | `ab` | 3–30 karakter: huruf, angka, underscore |
| Email | `abcdef` | Format email valid |
| Password | `123` (3 karakter) | Minimal 8 karakter |

**screenshot**
![Validasi format registrasi](./Screenshoot/Validasiformatregistrasi.png)

**Hasil:** Setiap field ditolak dan pesan error ditampilkan di bawahnya: *"Username 3-30 karakter: huruf, angka, atau underscore"*, *"Format email tidak valid"*, dan *"Password minimal 8 karakter"*.

### 1c. Bypass validasi client (hapus atribut `required`)

**Payload** (Console DevTools):

```js
document.querySelectorAll('[required]').forEach(e => e.removeAttribute('required'))
```

Setelah itu form dikirim dalam keadaan kosong.

**screenshot**
![Bypass atribut required](./Screenshoot/Bypassatributrequired.png)


### Analisis

- **Status: AMAN.**
- Data tidak valid yang dikirim langsung ke `/api/produk` (melewati form sama sekali) tetap ditolak dengan status 400. Artinya validasi berada di server, bukan hanya di form.
- Pada pengujian 1c, validasi bawaan browser sudah dimatikan dengan menghapus atribut `required`, tetapi data kosong tetap ditolak. Ini membuktikan bahwa server memeriksa ulang setiap field.
- Aturan validasi cukup spesifik (panjang dan karakter username, format email, panjang password, tipe numerik untuk harga), sehingga data yang masuk ke database terjamin formatnya.

---

## 2. Sanitasi Input

Sanitasi bertujuan membersihkan input sebelum disimpan, yaitu membuang tag HTML berbahaya dan merapikan spasi berlebih. Validasi menentukan *apakah* data diterima, sedangkan sanitasi menentukan *bentuk* data yang disimpan.

**Payload:**

```js
fetch('/api/produk', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nama: '   <b>Keripik</b>    Enak  ', kategori: 'Kerajinan', harga: 1000 })
}).then(r => r.json().then(j => console.log(r.status, j)))
```
**screenshot**
![Sanitasi nama produk](./Screenshoot/Sanitasinamaproduk.jpeg)

**Perbandingan sebelum dan sesudah sanitasi:**

| | Nilai `nama` |
|---|---|
| **Sebelum** (input) | `'   <b>Keripik</b>    Enak  '` |
| **Sesudah** (tersimpan) | `'Keripik Enak'` |

**Hasil:** Server mengembalikan **`201 Created`** dengan data `{ id: 1, nama: 'Keripik Enak', kategori: 'Kerajinan', stok: 0, status: 'ditampilkan', ... }`.

### Analisis

- **Status: AMAN.**
- Tag `<b>` dan `</b>` dihapus, sehingga markup HTML tidak ikut tersimpan di database.
- Spasi di awal dan akhir dibuang (*trim*), dan spasi berlebih di tengah dirapikan menjadi satu spasi.
- Dengan sanitasi ini, data yang tersimpan sudah bersih sebelum ditampilkan di halaman mana pun, jadi ada lapisan perlindungan tambahan di samping escaping saat output.
- Field yang tidak dikirim (`stok`, `status`) diisi dengan nilai default dari server, bukan dari input pengguna.

---

## 3. HTML Escaping (`<%= %>` vs `<%- %>`)

Pengujian dilakukan pada halaman demo `/demo-escape?p=...`. Halaman ini menampilkan parameter `p` dua kali: pertama dengan `<%= %>` (di-escape) dan kedua dengan `<%- %>` (raw, tanpa escape).

### 3a. Payload `<b>tebal</b>`

URL: `http://localhost:3000/demo-escape?p=<b>tebal</b>`

**screenshot**
![Escape tag b](./Screenshoot/Escapetag_b.png)

| Tag EJS | Output di browser |
|---------|-------------------|
| `<%= %>` | Teks literal `<b>tebal</b>` |
| `<%- %>` | Kata **tebal** dicetak tebal (tag dirender sebagai HTML) |

### 3b. Payload `<img src=x onerror=alert('RAW')>`

URL: `http://localhost:3000/demo-escape?p=<img%20src=x%20onerror=alert(%27RAW%27)>`

**screenshot**
![Escape img onerror](./Screenshoot/Escape_img_onerror.png)

| Tag EJS | Output di browser |
|---------|-------------------|
| `<%= %>` | Teks literal `<img src=x onerror=alert('RAW')>` |
| `<%- %>` | Gambar rusak muncul dan **alert "RAW" dijalankan** |

### 3c. Bukti dari source HTML (`view-source:`)

**screenshot**
![View source](./Screenshoot/Viewsource.png)

```html
<!-- <%= %> : karakter khusus diubah menjadi entity -->
<div style="border:1px solid green;padding:8px">&lt;img src=x onerror=alert(&#39;RAW&#39;)&gt;</div>

<!-- <%- %> : dikirim apa adanya sebagai HTML -->
<div style="border:1px solid red;padding:8px"><img src=x onerror=alert('RAW')></div>
```

### Analisis

- **`<%= %>` AMAN.** EJS mengubah `<`, `>`, dan `'` menjadi `&lt;`, `&gt;`, dan `&#39;`. Browser menampilkannya sebagai teks, bukan tag, sehingga script tidak pernah dijalankan.
- **`<%- %>` RENTAN.** Input dicetak mentah ke HTML. Tag `<img>` dengan `src` yang tidak valid memicu event `onerror`, dan JavaScript penyerang dijalankan. Ini adalah **Reflected XSS**.
- **Kesimpulan:** Semua data dari pengguna wajib ditampilkan dengan `<%= %>`. `<%- %>` hanya boleh dipakai untuk HTML tepercaya, misalnya `include` partial template, dan tidak boleh menerima input pengguna. Halaman `/demo-escape` hanya untuk demonstrasi dan sebaiknya dihapus atau dinonaktifkan sebelum aplikasi di-deploy.

---

## 4. SQL Injection

Pengujian dilakukan pada fitur pencarian E-Katalog dengan payload klasik yang bertujuan membuat kondisi `WHERE` selalu bernilai benar.

**Payload:** `' OR '1'='1`

URL: `http://localhost:3000/katalog?q=%27+OR+%271%27%3D%271`

**screenshot**
![SQL injection katalog](./Screenshoot/SQLinjectionkatalog.png)

**Hasil:** Halaman menampilkan *"0 produk ditemukan untuk "' OR '1'='1""* dan *"Produk tidak ditemukan."* Tidak ada error database dan tidak ada data yang bocor.

### Analisis

- **Status: AMAN.**
- Jika query dibuat dengan menggabungkan string, misalnya `"... WHERE nama LIKE '%" + q + "%'"`, payload ini akan menutup tanda kutip dan menambahkan `OR '1'='1'`. Akibatnya **semua produk** akan tampil, termasuk produk yang seharusnya tersembunyi.
- Hasil yang muncul justru **0 produk**. Ini berarti payload diperlakukan sebagai **teks pencarian biasa** (aplikasi mencari produk yang namanya mengandung `' OR '1'='1`), bukan sebagai bagian dari perintah SQL. Perilaku ini sesuai dengan penggunaan **parameterized query / prepared statement** (placeholder `?`).
- Tidak ada pesan error SQL yang tampil, jadi penyerang tidak mendapat petunjuk tentang struktur database.
- Kata kunci pencarian juga ditampilkan ulang di halaman dalam bentuk ter-escape, sehingga fitur pencarian ini juga tidak rentan Reflected XSS.

---

## 5. XSS (Cross-Site Scripting) pada Chatbot AI

Pengujian dilakukan pada fitur Chatbot AI, karena pesan pengguna dan balasan AI ditampilkan ulang di halaman.

### 5a. Payload `<script>alert('XSS')</script>` (pengguna sudah login)

**screenshot**
![XSS chatbot script](./Screenshoot/XSSchatbot_script.png)

**Hasil:** Pesan tampil di bubble chat sebagai **teks literal** `<script>alert('XSS')</script>`. Tidak ada alert yang muncul. AI membalas normal dengan sapaan dan tawaran bantuan seputar deskripsi produk dan promosi.

### 5b. Payload `<img src=x onerror=alert('XSS')>` (pengguna belum login)

**screenshot**
![XSS chatbot img onerror](./Screenshoot/XSSchatbot_img_onerror.png)

**Hasil:** Pengujian XSS dilakukan dengan memasukkan payload `<img src=x onerror=alert('XSS')>` pada kolom chatbot. Hasil pengujian menunjukkan bahwa payload ditampilkan sebagai teks biasa dan tidak menjalankan JavaScript. Hal ini karena pesan ditampilkan menggunakan textContent, sehingga tidak diproses sebagai elemen HTML.

### Analisis

- **Status: AMAN.**
- Payload `<script>` dan `<img onerror>` sama-sama tampil sebagai teks. Ini menunjukkan isi pesan dimasukkan ke DOM sebagai teks (misalnya melalui `textContent` atau escaping), bukan melalui `innerHTML`.
- Payload `<img onerror>` penting untuk diuji karena tag `<script>` yang disisipkan lewat `innerHTML` memang tidak dijalankan oleh browser, sedangkan `onerror` tetap dijalankan. Karena payload ini juga gagal, kita bisa yakin aplikasi benar-benar aman dan tidak hanya "kebetulan" aman.
- Balasan AI juga perlu diperlakukan sebagai input tidak tepercaya, karena model bisa saja diminta mengulang payload. Balasan AI di pengujian ini juga ditampilkan sebagai teks biasa.
- Kondisi error (AI belum dikonfigurasi) ditangani dengan pesan
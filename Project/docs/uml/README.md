# Dokumentasi UML PasarinAja

PasarinAja adalah E-Katalog UMKM Desa Paseban Kawis yang dibangun dengan **Express, EJS, Sequelize + PostgreSQL, Gemini API, Telegram Bot (long polling), dan Vitest**. Dokumen ini berisi diagram UML projek PasarinAja yang ditulis dengan **PlantUML** (`.puml`).

### Struktur Folder

```text
Project/docs/uml/
├── README.md                       # dokumen ini
└── puml/                           # kode sumber setiap diagram
    ├── 1.1-class-diagram.puml
    ├── 1.2-object-diagram.puml
    ├── 1.3-component-diagram.puml
    ├── 1.4-deployment-diagram.puml
    ├── 2.1-use-case-diagram.puml
    ├── 2.2-activity-diagram.puml
    ├── 2.3-sequence-diagram.puml
    └── 2.4-state-machine-diagram.puml
```

### Cara Melihat dan Mengedit Diagram

- **Di GitHub:** gambar setiap diagram dirender otomatis oleh server resmi PlantUML. Kode lengkapnya bisa dibuka lewat bagian **Kode PlantUML** di bawah setiap gambar.
- **Di VS Code:** pasang ekstensi **PlantUML** (jebbs), buka file `.puml`, lalu tekan `Alt + D` untuk pratinjau. Untuk menyimpan sebagai gambar, gunakan perintah `PlantUML: Export Current Diagram`.
- **Online:** salin isi file `.puml` ke [plantuml.com/plantuml](https://www.plantuml.com/plantuml/uml/).

> Jika isi file `.puml` diubah, perbarui juga kode dan tautan gambar di README ini (salin tautan **SVG** dari plantuml.com) agar tetap sama.

Dokumentasi tugas mingguan ada di `Project/docs/tugas/`.

Diagram dikelompokkan menjadi dua: **Structure Diagram** (struktur sistem) dan **Behaviour Diagram** (perilaku sistem).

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

![1.1 Class Diagram](https://www.plantuml.com/plantuml/svg/dLTBRzms4BxhLn0-oStQYA_6meZNRb8ZJM74IQ_6x79MIuiYLN9enotytmjIBvBQTOpSfEyRSXwQbpvO0aEkaMmZmTeJBg0oq1GaI28xEprZLnvdrntEJjWjM312NJv0OMkXMl1mE7n9PCJQ4TvijBeJ_o9xNqZS4YFDZAXsnBWmk26XLL6qiAcXGdRqko91O8_OVmNhxc7VBHgsNA9ddYyk0iFOEy7PEHEAkZTdqIXea9qpIqQegeEn0I4ph0LhdxJX6MoqzATHkQO4tWYrOAwfc-F-_gPkxbELX19z5EutEw2EY--hDSTx0aUWzZ4rSf3k2Om5Tiuu41QClKnEDtNpKwSLD73VOYEag3CTWN8MTf0h1y9A6_66G2bz_xG3ij2s6RFLfFEeeWsE4lxehRC4vEmGqWQLKrNb5emBY-GUdF2Ff2NKnudhjqPpLx_9-RVvjWDJGNpKagxZTuwsDgAr8h6_WcOD9hlBvy4UA4kDmv4x71I2fXMo1fM5vIMgZg_Q4IR5SUberw5ikJJXuU9YP6yKnn-7QPzaXzbBNmI7wQiTq9oDhRtIYeoM4itCv8bYosMZkPCuVMU3YgFvKrT2bSSnz1KhOGdDWCfKP4PgH-MUtDhG6zHVWzsjDHYUcl0P2AIkKl0Q2OHCCH-UjQO1h90kMz6hjmEwCGY44p7WhkLxSOuIPtZQD7x5DKlQu2qg3bi20sD8oLV0hgl7qRGPieFMsRdGPUrKPb_8g5yny16Ds8eQhF0kZkRv8ec1IImr9mZkCNey-v9azQiMriA8vjOtk-pajtuSl7fQgAqU14i_itfprWxei-OucDSwShOUTSHLzKLpbBC16T0z2YkarVCDBmK_Ze3l_RGiXx6Pv6F9WM10iBxjvsKGNh1XV0wvWnJ2A7WtBszuvjAtC08d0tPkxLHLWnhZuEVXWlafUfDOEGZSy38dGoPDl8tAR49Npy6onAeXiAFopgwqXWu5KmfBvLP86h_RBBmRxHILNPS_6DIkl4F88jHWenznPb1Vwgzyu4ifoqFsM0IpsPKrFYVVp8EtRYt59gEwz9Y5xPTyyDNY3AXAt96kemnPi0VNIDXDAJGJy2DwJ-uBpYK-WPaFmOdoGHfVfa0r3iZd_H2g9tWGwwzQOkatl-D8AEeeGSW3ryFIabNzto253uJl6pUgTNH0-sCkDsXO0u4L7mtM3fNDh__UIWtym9qka1yrwN8hKF9vlExGF8fD6gnFs0WbUeOjbxPxcgubKCzGXdrkmOnuWcUW1HkQrRpXlN9LuoI8KhTM7C-wPrVI2qPOsmNBPVxIrBVoifjALv7uyR1b3JAX7VZFj0BZocXjpqIw6H24sl0u4xiBbJiMm06-doNJ7MdOLvhYY0-1MccV7MjDMO1MEX_aAqr_WE9-SyfEX1-qdWk0No7Zzywc6F6b5BzFKp96ttLXBjUQKbi-EJ0yjnkQjP2XceRFw8jefIKEHTtPySN_clI3OsmAq80gjsgCMwVd6WZMO7qURRJQYghNzixYFmwb_u4yPtV3ipyNVWoFpexOoSa5Etf_UdfsrFqtdRD-9o_2Qoposz7mVp495T4IVNfwaIseHRn4UtgsGnRH7kq5qZKiPzDcDJiRQZf7vxj54M_duTfqjvhpgTgStgCXMl2znApJvGBfwjH5DLg6WdV3fbBC5_4ej9r8jiqEaJr8_lJmg7mFcJMp8bzLK-txs4JzFe5SHRPgUf6aDnTxDihKZoBjvJChvlJaGjwzivlZdkMfg2FDkDonk7i5htm7cQ4_EpMPcZEfZw4zPTPF6_505DDUDrnU99lLU77TzHN_FhIaheqaIDz44km3AkuQ-Jy0)

<details>
<summary>Kode PlantUML (<code>puml/1.1-class-diagram.puml</code>)</summary>

```plantuml
@startuml class-diagram
title 1.1 Class Diagram - PasarinAja
skinparam classAttributeIconSize 0
left to right direction

package "Entitas" {
  class User <<entity>> {
    +id : int
    +username : string
    +email : string
    +password : string
    +role : enum(admin, umkm)
    +umkm_id : int
    +telegram_chat_id : string
    +kode_tautan : string
    +kode_kedaluwarsa : date
  }
  class Umkm <<entity>> {
    +id : int
    +nama_pemilik : string
    +nama_usaha : string
    +kategori : string
    +email : string
    +no_whatsapp : string
    +foto : string
    +pesan : text
    +status : enum(menunggu, disetujui, ditolak)
  }
  class Produk <<entity>> {
    +id : int
    +nama : string
    +kategori : string
    +harga : int
    +stok : int
    +deskripsi : text
    +gambar : string
    +umkm : string
    +umkm_id : int
    +no_whatsapp : string
    +status : enum(menunggu, ditampilkan, ditolak)
  }
}

package "Routes" {
  class AuthRoutes <<routes>>
  class IndexRoutes <<routes>>
  class UmkmRoutes <<routes>>
  class AdminRoutes <<routes>>
  class ChatRoutes <<routes>>
}

package "Controllers" {
  class AuthController <<module>> {
    +renderLogin()
    +renderRegister()
    +login()
    +register()
    +logout()
  }
  class ProductController <<module>> {
    +renderDashboard()
    +renderKatalog()
    +renderDetail()
    +renderChatbot()
    +getApiProducts()
    +createApiProduct()
    +updateApiProduct()
    +deleteApiProduct()
  }
  class UmkmController <<module>> {
    +renderDashboard()
    +storePendaftaran()
    +tambahProduk()
    +ubahProduk()
    +hapusProduk()
    +ubahAkun()
  }
  class AdminController <<module>> {
    +renderDashboard()
    +verifikasiUmkm()
    +tolakUmkm()
    +verifikasiProduk()
    +tolakProduk()
    +hapusUmkm()
  }
  class ChatController <<module>> {
    +kirimPesan()
  }
  class TelegramController <<module>> {
    +infoTelegram(user)
    +buatKode()
    +putuskan()
  }
}

package "Models" {
  class UserModel <<module>> {
    +getById(id)
    +getByUsername(username)
    +create(data)
    +cekPassword(user, password)
    +setUmkm(id, umkmId)
    +buatKodeTautan(id)
    +hubungkanTelegram(kode, chatId)
    +getByTelegramId(chatId)
    +getAdminTelegramIds()
    +getTelegramIdByUmkm(umkmId)
    +putuskanTelegram(id)
  }
  class UmkmModel <<module>> {
    +list(filter)
    +getById(id)
    +count(status)
    +create(data)
    +update(id, data)
    +remove(id)
  }
  class ProductModel <<module>> {
    +getAll()
    +getById(id)
    +search(keyword)
    +searchPublic(keyword)
    +getByUmkm(umkmId)
    +create(data)
    +update(id, data)
    +remove(id)
    +kurangiStok(id, umkmId, jumlah)
    +setStok(id, umkmId, stok)
  }
}

package "Middlewares" {
  class AuthMiddleware <<middleware>> {
    +muatUser()
    +wajibRole(role)
    +muatUmkm()
    +wajibUmkmDisetujui()
  }
  class ValidateChatInput <<middleware>> {
    +validateChatInput()
    +batasiFrekuensi()
  }
  class Upload <<middleware>> {
    +uploadFoto(field)
  }
}

package "Services" {
  class GeminiService <<service>> {
    +tanya(pesan, riwayat, user)
  }
  class TelegramService <<service>> {
    +mulai(opsi)
    +kirimPesan(chatId, teks, opsi)
    +kirimNotifikasi(daftarChatId, teks)
    +notifikasiAdminUmkmBaru(umkm)
    +notifikasiAdminProdukBaru(produk)
    +notifikasiStatusUmkm(umkm)
    +notifikasiStatusProduk(produk)
  }
}

package "Bot" {
  class TelegramBot <<bot>> {
    +mulaiBot()
  }
  class BotHandlers <<bot>> {
    startHandler
    menuHandler
    produkHandler
    stokHandler
    verifikasiHandler
    +daftar(bot)
  }
  class Guard <<bot>> {
    +ambilUser(chatId, roleBoleh)
    +produkMilik(user, id)
    +aman(fn)
  }
}

class Database <<config>> {
  +sequelize : Sequelize
}

User "1" --> "0..1" Umkm : umkm_id
Umkm "1" --> "0..*" Produk : umkm_id

AuthRoutes ..> AuthController
IndexRoutes ..> ProductController
UmkmRoutes ..> UmkmController
UmkmRoutes ..> AuthMiddleware
UmkmRoutes ..> Upload
UmkmRoutes ..> TelegramController
AdminRoutes ..> AdminController
AdminRoutes ..> AuthMiddleware
AdminRoutes ..> TelegramController
ChatRoutes ..> ValidateChatInput
ChatRoutes ..> ChatController

AuthController ..> UserModel
ProductController ..> ProductModel
UmkmController ..> UmkmModel
UmkmController ..> ProductModel
UmkmController ..> UserModel
UmkmController ..> TelegramService
AdminController ..> UmkmModel
AdminController ..> ProductModel
AdminController ..> TelegramService
ChatController ..> GeminiService
TelegramController ..> UserModel

GeminiService ..> ProductModel
GeminiService ..> UmkmModel
TelegramService ..> UserModel

TelegramBot ..> BotHandlers
TelegramBot ..> TelegramService
BotHandlers ..> Guard
BotHandlers ..> TelegramService
BotHandlers ..> UmkmModel
BotHandlers ..> ProductModel
Guard ..> UserModel

UserModel ..> User
UmkmModel ..> Umkm
ProductModel ..> Produk
User ..> Database
Umkm ..> Database
Produk ..> Database
@enduml
```

</details>

### Kelompok

| Kelompok | Isi |
|---|---|
| Entitas | `User`, `Umkm`, `Produk` (dari model Sequelize). |
| Routes | `AuthRoutes`, `IndexRoutes`, `UmkmRoutes`, `AdminRoutes`, `ChatRoutes`. |
| Controller | `AuthController`, `ProductController`, `UmkmController`, `AdminController`, `ChatController`, `TelegramController`. |
| Model | `UserModel`, `UmkmModel`, `ProductModel`: semua query database ada di sini, termasuk tautan Telegram dan pengubahan stok. |
| Middleware | `AuthMiddleware`, `ValidateChatInput`, `Upload` (serta `sanitizeBody`, `logger`, `errorHandler` yang dipasang global). |
| Service | `GeminiService` (chatbot AI) dan `TelegramService` (satu-satunya modul yang memanggil Telegram Bot API, dipakai bersama oleh website dan bot). |
| Bot | `TelegramBot` menyalakan long polling, `BotHandlers` menangani perintah dan tombol, `Guard` memeriksa akun terhubung, role, dan kepemilikan produk. |
| Config | `Database` (Sequelize + PostgreSQL). |

### Hubungan

| Hubungan | Penjelasan |
|---|---|
| Routes ke Controller | Route memanggil handler pada controller (panah putus-putus = ketergantungan). |
| Controller ke Model / Service | Controller membaca atau menyimpan data lewat model dan memanggil AI lewat service. |
| Model ke Entitas | Model membungkus entitas Sequelize dan mengembalikan objek biasa. |
| `User` ke `Umkm` | Satu akun terhubung ke paling banyak satu UMKM (terisi setelah form pendaftaran dikirim). |
| `Umkm` ke `Produk` | Satu UMKM memiliki banyak produk. |
| Controller dan Bot ke `TelegramService` | Website dan bot memakai service yang sama untuk mengirim pesan (prinsip DRY). |

**Catatan:** kode berbentuk modul fungsi (`module.exports`), bukan kelas, sehingga modul digambar dengan stereotip `<<module>>`, `<<middleware>>`, `<<service>>`, `<<bot>>`, `<<config>>`, dan `<<routes>>`.

---

## 1.2 Object Diagram

Diagram ini menggambarkan contoh nyata (instansiasi) dari class diagram pada satu waktu tertentu, untuk menguji apakah relasi antar-class masuk akal.

![1.2 Object Diagram](https://www.plantuml.com/plantuml/svg/ZP9DQzn038Rl_XN2XzvsiTqcJGC9sz138ImDf3qlMdjYo_DbPZI4KlhVY-nTnqvAwN7UPomzacSN6GCdQy0VUrNpfY5i0zgCYOs2Sbl1jn70bmd01XumOY3tkSVCg2S6zX2exHWQ2gfcyYxBfcgGOsF9mJNyY2haW16cu5S6G0tSG9a1fAY2GwlWvdG_pm2KHJ9piXkcdjZZbXhX0yRux8FKo3kC7Hphy7DWGS6RTQrajJsCxLmo9llzedTC3ItjnlCiLxsI4xfoas3NocbRU_kVMcApjf8bi39AzdkeE-Gfpilg_OUBouzNd_AbCtljzzWdyPPIuZrdgyKwj7WOb2L3MkhToNIFwDX7dvzvYjYXqEzUUv0YWZIoQdqW0NlKwD31EzYJInR7dJf_UEwG8mw3tBcihcRRGdXav1G5DHGLfpxHQWgj0WsauHeUWc-I7iSuXs-ca3ht9_X8hjNUjTAbmz0AB2-AeXYxUfcqAjxiT-d3Q0SoMWPPlWNK0-5Qw9IjNiJPvsvYzrYZQ-4hzPYMIjLQgVoNabKkkRPDey_u1ZURMrZywDE7sHm9VrdXN_4ypvdkb6kIDNy0)

<details>
<summary>Kode PlantUML (<code>puml/1.2-object-diagram.puml</code>)</summary>

```plantuml
@startuml object-diagram
title 1.2 Object Diagram - PasarinAja
left to right direction

object "admin : User" as admin {
  id = 1
  username = "admin"
  email = "admin@pasarinaja.id"
  password = "hash bcrypt"
  role = "admin"
  umkm_id = null
}

object "budi : User" as budi {
  id = 2
  username = "budi"
  email = "budi@gmail.com"
  password = "hash bcrypt"
  role = "umkm"
  umkm_id = 1
  telegram_chat_id = "123456789"
}

object "tokoMaju : Umkm" as tokoMaju {
  id = 1
  nama_pemilik = "Budi Santoso"
  nama_usaha = "Toko Maju"
  kategori = "Makanan & Minuman"
  no_whatsapp = "6281234567890"
  status = "disetujui"
}

object "keripik : Produk" as keripik {
  id = 1
  nama = "Keripik Singkong"
  harga = 15000
  stok = 20
  umkm_id = 1
  status = "ditampilkan"
}

object "bakpia : Produk" as bakpia {
  id = 2
  nama = "Bakpia Kacang Hijau"
  harga = 25000
  stok = 10
  umkm_id = 1
  status = "menunggu"
}

budi --> tokoMaju : umkm_id
tokoMaju --> keripik : umkm_id
tokoMaju --> bakpia : umkm_id
@enduml
```

</details>

### Objek

| Objek | Class | Keterangan |
|---|---|---|
| `admin` | `User` | Akun dengan role `admin`. Tidak terhubung ke UMKM (`umkm_id` kosong). |
| `budi` | `User` | Akun dengan role `umkm`. `umkm_id` mengarah ke UMKM miliknya, dan `telegram_chat_id` terisi karena sudah menautkan Telegram. |
| `tokoMaju` | `Umkm` | Data usaha milik akun `budi`, sudah disetujui admin. |
| `keripik`, `bakpia` | `Produk` | Dua produk milik `tokoMaju`: satu sudah tampil di katalog, satu masih menunggu verifikasi. |

### Yang Dibuktikan

| Relasi | Penjelasan |
|---|---|
| `User` ke `Umkm` | Akun UMKM terhubung ke satu UMKM lewat `umkm_id`, sedangkan akun admin tidak. |
| `Umkm` ke `Produk` | Satu UMKM dapat memiliki lebih dari satu produk dengan status berbeda. |
| Password | Disimpan dalam bentuk hash bcrypt, bukan teks asli. |

---

## 1.3 Component Diagram

Diagram ini mengelompokkan bagian sistem menjadi komponen terpisah dan menunjukkan ketergantungan di antaranya.

![1.3 Component Diagram](https://www.plantuml.com/plantuml/svg/NLFBRjim4BphAnO-10aYkoXwyw68dGH9YhfmupmELGzhSotJfaYMNCPjYlvxGOfov9n8pGntXvpLXMTq71e5AzDOeqdpK4Yi7JO5IrO47qUVuBBZuAhbO0XpzEYadconKBHcO0DErXi68HsjM1fT51PNEwm91bDdzfxS0FuM03zkKM636gw_B2fzQiDIoLq967XJGcXsJGae6gdFVW9wU9AqzyM_Nh69LNA7NlOimEat8sYqzMUv1LexslfKO69jH6PI24LxT0IrCajKbLQchicLu55BbgyqDU9FMMbFtakZIsW2ygCdbyhSf4EpvrZBcS3KLhzFstSDB3b8cahlSIkNzqPHBXUlL-bWbK5HmWigAP3fSeDyfstWjvfjfvNHx8nIvDfsbs_VaVRaNkIAVALhQgIM9J0fYWabzIBJKTeOGQejCalR20QMobTwRLo3pFstwBnvcOuyHc4sj9PrfTkr186CI_HKGkkWSxcMTPIJSyRTeXOgF-Dr3uY2fM7_eJCzDLpfSzYqj8SJg0CwaGvE3HzDmPnq7ROITKxyIJ9vXdDO14ikxcEI72oSm5h-vk1oOW_aEGrKPnq6S-EvThJu_dKG5LVJOgLC432uINU2oVmk4UrdHpvarz7QGTA1HP465uR3pt42OGot3mzpSFGhaESYGf4wJ5MtIMWUgdPvGsRFHLuJrf-5tZvnEUBty64WtXDjldrqDFhS_dim1aTQa3kOFigm0sC-yI6EsdH0jjFXVQnTkWl5iJbIPQodkfh261Rn7PLyfJTrD9ppQXzxSSmTukhOD0YzW6HZZMD0Q-6KKLi49JsJFilAM2Jx64DZLhlYWhG8ZVeF)

<details>
<summary>Kode PlantUML (<code>puml/1.3-component-diagram.puml</code>)</summary>

```plantuml
@startuml component-diagram
title 1.3 Component Diagram - PasarinAja
left to right direction

package "Browser" {
  [Halaman EJS\n(publik, auth, umkm, admin)] as Views
}

package "Aplikasi PasarinAja (Node.js)" {
  [app.js] as App
  [Middleware global\nlogger, sanitizeBody,\nsession, muatUser] as GlobalMW
  [routes] as Routes
  [Middleware per route\nwajibRole, muatUmkm,\nupload, validateChatInput] as RouteMW
  [controllers] as Controllers
  [services\ngemini, telegram] as Services
  [models] as Models
  [utils\nformatter, sanitize, validasi] as Utils
  [config\nconfig, database, gemini] as Config
  [errorHandler] as ErrorHandler
  [bots/telegramBot\n+ handlers & guard] as Bot
}

package "Pengujian" {
  [Vitest + Supertest\nsetup & fixtures] as Tests
}

database "PostgreSQL" as DB
cloud "Gemini API" as Gemini
cloud "Telegram Bot API" as Telegram

Views --> App : HTTP request
App --> GlobalMW
GlobalMW --> Routes
Routes --> RouteMW
RouteMW --> Controllers
Controllers --> Models
Controllers --> Services
Controllers --> Utils
Controllers ..> Views : render
App --> ErrorHandler
App --> Bot
Bot --> Services
Bot --> Models
Services --> Models
Models --> Config
Services --> Config
Models --> DB : Sequelize
Services ..> Gemini : HTTPS
Services ..> Telegram : HTTPS
Tests --> App : import app (tanpa listen)
Tests ..> Models : mock
@enduml
```

</details>

### Komponen

| Komponen | Keterangan |
|---|---|
| Halaman EJS | Tampilan di browser: publik, UMKM, admin, dan auth. |
| `app.js` | Titik masuk aplikasi Express. |
| Middleware global | `logger`, `sanitizeBody`, session, dan `muatUser`, dijalankan pada setiap request. |
| `routes` | Menentukan URL dan meneruskannya ke controller. |
| Middleware per route | `wajibRole`, `muatUmkm`, `wajibUmkmDisetujui`, `upload`, dan `validateChatInput`. |
| `controllers` | Logika tiap fitur. |
| `services` | Komunikasi dengan Gemini API dan Telegram Bot API. |
| `models` | Akses data lewat Sequelize. |
| `utils` | Fungsi bantu: format, sanitasi, dan validasi. |
| `errorHandler` | Menangkap error dari seluruh aplikasi. |
| `config` | Pengaturan aplikasi, database, dan Gemini. |
| `bots/telegramBot` | Bot Telegram (long polling) yang dinyalakan bersama server. Handler memakai model yang sama dengan website. |
| Pengujian | Vitest dan Supertest, dengan setup dan fixtures. |

### Hubungan

| Hubungan | Penjelasan |
|---|---|
| Panah lurus | Satu komponen memakai komponen lain. |
| Panah putus-putus | Hubungan tidak langsung, misalnya render tampilan, panggilan HTTPS ke layanan luar, atau model yang di-mock saat tes. |
| Tes ke `app.js` | Tes mengirim request ke `app` tanpa menjalankan server (`listen`). |

---

## 1.4 Deployment Diagram

Diagram ini menunjukkan di mana setiap bagian sistem berjalan pada perangkat keras dan jaringan.

![1.4 Deployment Diagram](https://www.plantuml.com/plantuml/svg/XPDDRnf138Rl-oiiJg04KDlqWX0A1DGafUbMIzlBNioksKvsrZETyTAaLVvxjLy4caYzsUF7jlpQS-a5dPI5XfIiDey5iGnJXPd38X0bck3Dw0AMXo0ico0C8KIFJl7y7WDDEm4nu5JsGo1LZX9HXeE0JKhG2yaXPpaAVDIAEEQ-HYl6mXYiOKzwq0FqS5K51QRJbFOgeTaC_WG0JOdlj8M5CxyykPfjRPXEwO6Iike6nFlPB7ZgkaRazkHWRhNAqQiwRMvj-_ngbpkJqkZUrsXbhtZ_iaFD0w0JjSD4eFSiHCpzrODrv3sSmUes6iHiZPC998PtAXjLJbsyfVuf9AIf4dTXfDB8S0RMQAquQmHQ60cTIGA0f-0uRqIyZxalAiKSKZLCJ54eQN9Ml3zXRRdLAXcNLXjCVSpzdH7Je5-RjnSABj0h3qiKhB7budK9KnJSeg_sRRnaZg8lQvYyltZtDcR1BMaeFJb_3cMH5-TWdKdBlAxOydNdH9ioXTuQ7v6HOPLx8SUecs4whzvAOvuiy0CLYXNCmvkQRznvU7C0Dgt4bPO7h7kimCFmQyLPNdA6325nLjuhv9RsqXp6oVZF4dzJGbxW3ABIaglicFk5IKbNoobCaZTwDrpLiRlcuN3MdGPCu7gp2Q5_lVcqXZ7SHf_l1a4NhC1EDPZ0vYg4CKJqioIjVbFG7ih_iEDg1wdQnj59aIE5kZYS7kXHiVhcZjpkhbfTHgFZ8LLHVGf0Qq6GBO9MNeY3I-AqBFHV)

<details>
<summary>Kode PlantUML (<code>puml/1.4-deployment-diagram.puml</code>)</summary>

```plantuml
@startuml deployment-diagram
title 1.4 Deployment Diagram - PasarinAja
left to right direction

node "Perangkat Klien\n(laptop / ponsel)" as Client <<device>> {
  node "Web Browser" as Browser <<execution env>>
}

node "Server Aplikasi" as AppServer <<device>> {
  node "Node.js" as NodeEnv <<execution env>> {
    artifact "PasarinAja\n(Express + EJS)\nport: config.port" as Express
    artifact "telegramBot\n(long polling)" as BotProc
  }
  artifact ".env\n(tidak di-commit)" as Env
  artifact "public/uploads\n(foto)" as Uploads
}

node "Server Basis Data" as DBServer <<device>> {
  database "PostgreSQL :5432\ntabel users, umkm, produk" as Postgres
}

cloud "Layanan Eksternal" as Eksternal <<external>> {
  node "Gemini API" as GeminiAPI
  node "Telegram Bot API" as TelegramAPI
}

node "Lingkungan Pengujian" as TestEnv <<device>> {
  artifact "Vitest + Supertest\n(model di-mock)" as Vitest
}

Browser --> Express : HTTP (HTML / JSON)
Express --> Postgres : TCP / Sequelize
BotProc --> Postgres : TCP / Sequelize
Express --> GeminiAPI : HTTPS
BotProc --> TelegramAPI : HTTPS (long polling)
Express -- Env
Express -- Uploads
Vitest ..> Express : import app tanpa listen
@enduml
```

</details>

### Node

| Node | Keterangan |
|---|---|
| Perangkat klien | Browser di laptop atau ponsel yang membuka halaman publik, UMKM, atau admin. |
| Server aplikasi | Node.js dengan Express di `config.port`, ditambah proses bot Telegram. Menyimpan `.env` (rahasia lokal, tidak di-commit) dan `public/uploads` (foto). |
| Server basis data | PostgreSQL (port bawaan 5432), diakses lewat Sequelize. |
| Layanan eksternal | Gemini API untuk chatbot dan Telegram Bot API untuk notifikasi admin. |
| Lingkungan pengujian | Vitest dan Supertest. Model di-mock, sehingga tidak butuh PostgreSQL. |

### Koneksi

| Koneksi | Protokol |
|---|---|
| Browser ke server | HTTP (HTML dan JSON) |
| Server ke PostgreSQL | TCP lewat Sequelize |
| Server ke Gemini dan Telegram | HTTPS |
| Tes ke aplikasi | Mengimpor `app` tanpa `listen` |

---

# 2. Behaviour Diagram

## 2.1 Use Case Diagram

Diagram ini menentukan batas sistem, aktor yang memakainya, dan fungsi utama yang tersedia.

![2.1 Use Case Diagram](https://www.plantuml.com/plantuml/svg/XLNRZY8t47ttLvHuc3Sck9lB48tGJeWKhH8aj1i-eA2Bnjk-8Dkz2Ohoxv6zDBJTpEIDEkUKxJh7k3yvZzQtIaBhQ7n0H-DAO6rHCI-y92YUEUmSmHeTmQy_A1Z35XrQeT--8PDqzE0DM56VF5J2qi4BevbhX3vZa9_nq61DN_r54WGQTIs9CJnuOs6q9Lst-bkhQ_W9jgJs9CK8qC6Tk4ibDYtiDhzlhefGxrIZEiLRfOIENFpLmR-H4bh0s_Ppv7wKRzlFyFhgBiwJMgqwwPyaAKmPXLsHITbj2XXz5G7iEJA2VnW4FuETCDgjEMn8YXDwgD2TzWPj1UTsBqKJzzYjUQelRle6FKfJmzcQgktKHQekxwkJHo5JSPcAf_0BMO_wWj0G74xezyPVfTDKEeClL0ldBJe1sBJwRljkFKkrS_Z3r5VVT-jvIYu2QTfkcqNAlZmmfxVHIwfUmePqBPo0ex4ApgGhF7gqc9nkcVa_YLqaZSJK7Jx9b3mgMrtNU8AZyQOJPX7nehTaDCVX1JjnbX0l7yo8juiQ15d3jBVw4oXItycAesX251Lwx0_BizpuxF-QKmkoAFdyTjWuLtBEB5c-W0sfxoX55HON-jpwUAdW2Inw0YcKw7BdMV0y9A_8YiOXM2C9di2H4vqyIvw7wDMUh1Ed1lLrixsfBbr3bdeHKyVM1tKS9Vbd1q7M4CCdAnI2DhwpBE_A_wn5zE1kiQI_q0-wiYjHbBsGd3VDEsqb-vUntWCv7g_YUp60YY5K3g7f49eDeNdOidjOUvqPj1X2BqDeEOJuv05M3B7YWQxW3x2IiVZQtmxMhtYPbjEqdANbF2cBILhoj2mO2qzgg6vV51OlKe1wtmuMxya3i1o0SSNdvtYO1VmChwz27sHRqMh5mcjvfLu659zym9KVSDCFkDdxt8rQ3gZv-nJd7JU97FtjILSfjSoPekYQfkzJivJwHBfgbVmF)

<details>
<summary>Kode PlantUML (<code>puml/2.1-use-case-diagram.puml</code>)</summary>

```plantuml
@startuml use-case-diagram
title 2.1 Use Case Diagram - PasarinAja
left to right direction
skinparam packageStyle rectangle

actor "Pengunjung / Pembeli" as Pengunjung
actor "Pelaku UMKM" as PelakuUmkm
actor "Admin" as Admin
actor "Gemini API" as GeminiAPI <<system>>
actor "Telegram" as TelegramAPI <<system>>

rectangle "Sistem PasarinAja" {
  usecase "UC1 Melihat dashboard publik" as UC1
  usecase "UC2 Melihat katalog produk" as UC2
  usecase "UC3 Melihat detail produk" as UC3
  usecase "UC4 Bertanya ke chatbot" as UC4
  usecase "UC5 Registrasi akun UMKM" as UC5
  usecase "UC6 Login" as UC6
  usecase "UC7 Logout" as UC7
  usecase "UC8 Melihat dashboard UMKM" as UC8
  usecase "UC9 Mengisi form pendaftaran UMKM" as UC9
  usecase "UC10 Mengelola produk" as UC10
  usecase "UC11 Mengunggah foto" as UC11
  usecase "UC12 Mengelola akun saya" as UC12
  usecase "UC13 Melihat dashboard admin" as UC13
  usecase "UC14 Mengelola & memverifikasi data UMKM" as UC14
  usecase "UC15 Mengelola & memverifikasi data produk" as UC15
  usecase "UC16 Melihat akun admin" as UC16
  usecase "UC17 Memvalidasi input chat & rate limit" as UC17
  usecase "UC18 Memeriksa role & sesi" as UC18
  usecase "UC19 Membersihkan input body" as UC19
  usecase "UC20 Menautkan akun Telegram" as UC20
  usecase "UC21 Menerima notifikasi Telegram" as UC21
  usecase "UC22 Memverifikasi lewat Telegram" as UC22
  usecase "UC23 Mengelola stok lewat Telegram" as UC23
}

Pengunjung --> UC1
Pengunjung --> UC2
Pengunjung --> UC3
Pengunjung --> UC4
Pengunjung --> UC5
Pengunjung --> UC6

PelakuUmkm --> UC4
PelakuUmkm --> UC7
PelakuUmkm --> UC8
PelakuUmkm --> UC9
PelakuUmkm --> UC10
PelakuUmkm --> UC12
PelakuUmkm --> UC20
PelakuUmkm --> UC21
PelakuUmkm --> UC23

Admin --> UC7
Admin --> UC13
Admin --> UC14
Admin --> UC15
Admin --> UC16
Admin --> UC20
Admin --> UC21
Admin --> UC22

UC4 --> GeminiAPI
UC21 --> TelegramAPI
UC22 --> TelegramAPI
UC23 --> TelegramAPI

UC4 ..> UC17 : <<include>>
UC8 ..> UC18 : <<include>>
UC10 ..> UC18 : <<include>>
UC13 ..> UC18 : <<include>>
UC14 ..> UC18 : <<include>>
UC15 ..> UC18 : <<include>>
UC5 ..> UC19 : <<include>>
UC6 ..> UC19 : <<include>>
UC11 ..> UC10 : <<extend>>
UC11 ..> UC9 : <<extend>>
UC22 ..> UC14 : <<extend>>
UC22 ..> UC15 : <<extend>>
@enduml
```

</details>

### Aktor

| Aktor | Keterangan |
|---|---|
| Pengunjung / Pembeli | Pengguna yang belum login. Bisa melihat dashboard, katalog, detail produk, dan bertanya ke chatbot. Juga bisa registrasi dan login. |
| Pelaku UMKM | Pengguna dengan role `umkm`. Mengisi form pendaftaran UMKM, mengelola produk, dan mengelola akunnya sendiri. |
| Admin | Pengguna dengan role `admin`. Mengelola dan memverifikasi data UMKM serta produk. |
| Gemini API | Sistem eksternal yang menjawab pertanyaan pada fitur chatbot. |
| Telegram | Sistem eksternal tempat bot PasarinAja mengirim notifikasi dan menerima perintah. |

### Daftar Use Case

| Kode | Use Case | Keterangan |
|---|---|---|
| UC1 | Melihat dashboard publik | Halaman beranda untuk pengunjung. |
| UC2 | Melihat katalog produk | Menampilkan produk berstatus `ditampilkan`, bisa dicari. |
| UC3 | Melihat detail produk | Informasi lengkap satu produk dan tombol WhatsApp penjual. |
| UC4 | Bertanya ke chatbot | Pengguna mengirim pesan, dijawab oleh Gemini (persona publik atau UMKM). |
| UC5 | Registrasi akun UMKM | Membuat akun baru. Role selalu `umkm`, tidak bisa memilih `admin`. |
| UC6 | Login | Masuk dengan username dan password, lalu diarahkan sesuai role. |
| UC7 | Logout | Menghapus sesi dan kembali ke dashboard publik. |
| UC8 | Melihat dashboard UMKM | Ringkasan jumlah produk per status. |
| UC9 | Mengisi form pendaftaran UMKM | Melengkapi data usaha setelah akun dibuat. |
| UC10 | Mengelola produk | Menambah, mengubah, dan menghapus produk milik UMKM (hanya bila UMKM disetujui). |
| UC11 | Mengunggah foto | Unggah foto JPG/PNG, maksimal 2 MB. |
| UC12 | Mengelola akun saya | Melihat dan mengubah data akun dan UMKM sendiri. |
| UC13 | Melihat dashboard admin | Statistik UMKM dan produk serta pendaftar terbaru. |
| UC14 | Mengelola & memverifikasi data UMKM | Tambah, ubah, setujui, tolak, dan hapus UMKM. |
| UC15 | Mengelola & memverifikasi data produk | Ubah, tampilkan, tolak, dan hapus produk. |
| UC16 | Melihat akun admin | Menampilkan data akun admin. |
| UC17 | Memvalidasi input chat dan rate limit | Memeriksa pesan chat dan membatasi frekuensi kirim. |
| UC18 | Memeriksa role dan sesi | Memastikan pengguna sudah login dan role-nya sesuai. |
| UC19 | Membersihkan input body | Membersihkan data form sebelum diproses. |
| UC20 | Menautkan akun Telegram | Membuat kode di halaman Akun, lalu mengirim `/start KODE` ke bot. Bisa diputus kembali. |
| UC21 | Menerima notifikasi Telegram | Admin menerima UMKM/produk baru, pemilik UMKM menerima hasil verifikasi. |
| UC22 | Memverifikasi lewat Telegram | Admin menekan Setujui/Tolak pada notifikasi, atau melihat Menunggu Verifikasi dan Ringkasan. |
| UC23 | Mengelola stok lewat Telegram | Pelaku UMKM melihat produk, mengurangi stok, dan mengatur stok (`/produk`, `/stok`, `/kurangi`, `/setstok`). |

### Hubungan Antar Use Case

| Hubungan | Penjelasan |
|---|---|
| `include` | Use case selalu memanggil use case lain. Chatbot (UC4) selalu melewati validasi input (UC17). Dashboard UMKM (UC8), mengelola produk (UC10), dashboard admin (UC13), serta pengelolaan data oleh admin (UC14, UC15) selalu melewati pemeriksaan role dan sesi (UC18). Registrasi (UC5) dan login (UC6) selalu melewati pembersihan input (UC19). |
| `extend` | Fitur tambahan yang dipakai bila diperlukan. Mengunggah foto (UC11) hanya terjadi saat mengelola produk (UC10) atau mengisi form pendaftaran (UC9). Verifikasi lewat Telegram (UC22) adalah cara lain untuk memverifikasi data UMKM (UC14) dan produk (UC15). |

**Catatan:** UC21, UC22, dan UC23 hanya bisa dipakai setelah akun ditautkan (UC20). Bot memeriksa akun dan role setiap kali perintah dikirim.

---

## 2.2 Activity Diagram

Diagram ini merinci alur kerja (workflow) dan logika proses bisnis dari use case **Login** (UC6).

![2.2 Activity Diagram](https://www.plantuml.com/plantuml/svg/PP8vRnin48Lx_ee7LrBXA362559XvsW2H41WmvsRsULeTx3aSC4ZWWBz-82xkWANvBpvvitnb3B5NBm3jLd-I3xSMw4kaZTPicCyV7Z0rrC8F-OGxl4hTA9Ol7x_iZJc-9krwuhIqKmuizwoRyf0wCcH9yNALVt675yaPVP78piiNegb7bFaSOdSis9neALXbnYBB9Q6fG7MMrRoexY15BiGFKum8FB8b0q0t7YepvhKIHAKn579ComfHaff7wBTN3HSeJdu9hYvfpbqyJdf4gba-SlVWZt0isyu9kbhfkXOyfNMbORwQyc1qPTOTXYu5NULjHHdOsWuMaeKA-kSTeFZbeUBQLZMZXHD6m_ZLBIXTjXJjATketYaJBaaVFxuQMwO4-cRthsUBL6cSYKcSjJVNIU9VI-EiQXoMCdiItLsEpgqeGt3unAIpZk2XZnlRhBjcq8PnP5sI9m4YyWTAqVAl7pJ2lEi1_7ZgUcVTcDOhUocgtWEZY_dGDQBJjndjXAvpNMeg-bxPIdrJQ2wplbaYX_yUt7z_KyxbRgvb_MMdVIKSH5LtuK4CJZUc9J3Q9vORV7k7m00)

<details>
<summary>Kode PlantUML (<code>puml/2.2-activity-diagram.puml</code>)</summary>

```plantuml
@startuml activity-diagram
title 2.2 Activity Diagram - Login (UC6)

|Pengguna|
start
:Membuka halaman /login;
|Sistem|
if (Sudah login?) then (ya)
else (tidak)
  :Menampilkan form login;
  repeat
    |Pengguna|
    :Mengisi username dan password;
    :Menekan tombol Login;
    |Sistem|
    :sanitizeBody membersihkan input;
    :Mengubah username ke huruf kecil;
    :Mencari user berdasarkan username;
    :Mengecek password dengan bcrypt;
  backward :Mengirim status 401 dan pesan\n"Username atau password salah";
  repeat while (User ditemukan dan password cocok?) is (tidak) not (ya)
  :Membuat ulang sesi (regenerate)\ndan menyimpan userId;
endif
if (Role?) then (admin)
  :Redirect ke /admin/dashboard;
else (umkm)
  :Redirect ke /umkm/dashboard;
endif
|Pengguna|
:Melihat dashboard sesuai role;
stop
@enduml
```

</details>

### Swimlane

| Lajur | Keterangan |
|---|---|
| Pengguna | Membuka halaman login, mengisi form, dan melihat hasilnya. |
| Sistem | Memproses input, memeriksa kredensial, membuat sesi, dan mengarahkan pengguna. |

### Langkah

| Tahap | Penjelasan |
|---|---|
| 1. Buka halaman | Pengguna membuka `/login`. Jika sudah login, langsung diarahkan ke dashboard; jika belum, sistem menampilkan form. |
| 2. Kirim form | Pengguna mengisi username dan password lalu mengirimnya. |
| 3. Bersihkan input | `sanitizeBody` membersihkan input, lalu username diubah ke huruf kecil. |
| 4. Cek kredensial | Sistem mencari user dan mengecek password dengan bcrypt. |
| 5a. Berhasil | Sesi dibuat ulang (`regenerate`), `userId` disimpan, lalu pengguna diarahkan sesuai role: `/admin/dashboard` untuk admin, `/umkm/dashboard` untuk UMKM. |
| 5b. Gagal | Sistem mengirim status 401 dengan pesan "Username atau password salah". Pesan sengaja sama untuk username salah maupun password salah, agar username tidak bisa ditebak. |

---

## 2.3 Sequence Diagram

Diagram ini memetakan urutan pertukaran pesan antar-objek berdasarkan waktu untuk skenario **Login** (UC6).

![2.3 Sequence Diagram](https://www.plantuml.com/plantuml/svg/TP9RRnCn48NV_IkEye1s8PVI8XuY5TfDWgYKg25fnFDaFMpCUksjBuJowz7kva90F7g-cUCpnxxpWLo8bORdvyWcvu5KL3YgH511Cww7DrWV4AOTmW1pMoY3P3DvdmgAmPfORTa9GNcm3hqbcwA8XdeWZwMeoGMLgvfCG2zpTk_PjIYxH5JNm---9VUNPA6arBmdnorT_3KNmsvbO-1kTlKldLWJdDNwSE_aiYDwTWihMRTmin2I0ct9CtfBwqFXUFrbth9f9iGIWm_8CCQ3LsX63LMCLwZ9-xrriezIgxABI6HDypt6M3wkdp3IRV6-AIumXhP5mQuFJqO5zOipAr_wyEozigQFAbBOU7PYqGoiC8RXdo59nQevJpe1PHB7ptquzgcO745mgahIOR1pksSt8Sz9UZBRjMqQ1mM7x6Lpg2V7XbHisYkdpPhhsNmsUS9hV5ezBbeDZw-VPwlPUVbRV1JJ38EZwfQSyYt62ANrrXIjui5S2oXGX8bQ2s7hqDMa2bp5aem0pXvpBfU7R5k7_LFKgG3-q0qkCaRuHjepactkNkemp6rLa-DKi952a0wdQUGsj-NngaR0yVFmaFxGSS667GLEql_rD6uU96vRzqCbcvVySUe_V9ERgskiM2h7US28PANCI9BVRIqvsSKmYbLPdOi2wC9SOemdgcgbIp8u3tdsaHISrIouMRPDBoX99KWIHkSTFMdQNVXvT_KMZeritY26NVSdyGOrUp9WvwoxCD0xVe_EwwLohutrZesCbVuD)

<details>
<summary>Kode PlantUML (<code>puml/2.3-sequence-diagram.puml</code>)</summary>

```plantuml
@startuml sequence-diagram
title 2.3 Sequence Diagram - Login (UC6)
autonumber

actor "Pengguna" as P
participant "Browser" as B
participant "app.js" as A
participant "Middleware" as M
participant "authRoutes" as R
participant "authController" as C
participant "userModel" as UM
database "PostgreSQL" as DB

P -> B : Isi username & password, klik Login
B -> A : POST /login
A -> M : logger, sanitizeBody, session, muatUser
M -> R : next()
R -> C : login(req, res)
C -> C : trim().toLowerCase() username
C -> UM : getByUsername(username)
UM -> DB : SELECT * FROM users WHERE username = ?
DB --> UM : baris user / kosong
UM --> C : user atau null

opt user ditemukan
  C -> UM : cekPassword(user, password)
  UM --> C : true / false (bcrypt.compare)
end

alt password cocok
  C -> C : req.session.regenerate()
  C -> C : req.session.userId = user.id, save()
  C --> B : 302 Redirect /admin/dashboard atau /umkm/dashboard
  B --> P : Tampilkan dashboard sesuai role
else user tidak ada / password salah
  C --> B : 401 render auth/login + pesan error
  B --> P : "Username atau password salah"
end
@enduml
```

</details>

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

![2.4 State Machine Diagram](https://www.plantuml.com/plantuml/svg/VL9BImCn4BxdLmmzMM4Ln9EWMEYj58gFaufCpMmQayoM98FuxsMpRTnMx2dp-Bxvvf7xb35c2HvInanDm8-DPMgqHHCng6op9xYwk8R7FW_B8G_p8GzDYKk2v-LYgLGf0fEP4mPjru9v0fYWz-V5LRyct8045zwjXe39Ri1rgMDJYoo9XOqHs59CbELJa4krVK9Ln4tfNXBSmYJiWfDQQ6u7kYtiwgbg7V1rHHy0Mfibme9yvn5MiTFY85DSYyEHKEuykfrCiTNkFP8OS4gzdBz1qzp1mLOUoDYK8oOBw8GhQDpEJ0VB48Wnh75JjWyUsIHXCzvnpnkjQM6Z3T1sCS2MM6ERCI8FnwkmVxM-Tw6pBrh39JoHf_uJJ8-f-uahiVX_M7lWKOyhykXa62aG6z8smpPshVMlV8QVuf11-c6demlrHVf5ZLJD1hVxdpdMEW4x6EG4xfvOI_0_)

<details>
<summary>Kode PlantUML (<code>puml/2.4-state-machine-diagram.puml</code>)</summary>

```plantuml
@startuml state-machine-diagram
title 2.4 State Machine Diagram - Status UMKM

state "Akun dibuat" as AkunDibuat
AkunDibuat : umkm_id masih kosong

state "Menunggu persetujuan" as Menunggu
Menunggu : status = "menunggu"

state "Disetujui" as Disetujui
Disetujui : status = "disetujui"
Disetujui : fitur Kelola Produk terbuka

state "Ditolak" as Ditolak
Ditolak : status = "ditolak"

[*] --> AkunDibuat : Registrasi akun
[*] --> Disetujui : Admin menambah UMKM langsung
AkunDibuat --> Menunggu : Kirim form pendaftaran UMKM
Menunggu --> Disetujui : Admin menyetujui (web / Telegram)
Menunggu --> Ditolak : Admin menolak (web / Telegram)
Ditolak --> Menunggu : Pelaku UMKM mengedit profil\n(ajukan ulang)
Disetujui --> [*] : Admin menghapus UMKM
Ditolak --> [*] : Admin menghapus UMKM
Menunggu --> [*] : Admin menghapus UMKM
@enduml
```

</details>

### Status

| Status | Keterangan |
|---|---|
| Akun dibuat | Akun sudah ada, tetapi `umkm_id` masih kosong karena form pendaftaran belum dikirim. |
| Menunggu persetujuan | Form pendaftaran UMKM sudah dikirim (`status = menunggu`) dan menunggu keputusan admin. |
| Disetujui | Admin menyetujui. Pelaku UMKM dapat memakai fitur kelola produk. |
| Ditolak | Admin menolak pendaftaran. |

### Transisi

| Dari | Ke | Kejadian (event) |
|---|---|---|
| (awal) | Akun dibuat | Registrasi akun |
| (awal) | Disetujui | Admin menambah UMKM langsung dari halaman Data UMKM |
| Akun dibuat | Menunggu persetujuan | Mengirim form pendaftaran UMKM |
| Menunggu persetujuan | Disetujui | Admin menyetujui di website (`verifikasiUmkm`) atau menekan Setujui di Telegram |
| Menunggu persetujuan | Ditolak | Admin menolak di website (`tolakUmkm`) atau menekan Tolak di Telegram |
| Ditolak | Menunggu persetujuan | Pelaku UMKM mengubah data di Akun Saya, otomatis diajukan ulang |
| Menunggu / Disetujui / Ditolak | (akhir) | Admin menghapus UMKM, produknya ikut terhapus |

Setiap kali UMKM masuk ke status Menunggu, admin menerima notifikasi Telegram. Setiap kali status berubah menjadi Disetujui atau Ditolak, pemilik UMKM menerima kabar lewat Telegram (bila akunnya sudah ditautkan).

**Catatan:** middleware `wajibUmkmDisetujui` memastikan hanya UMKM berstatus **Disetujui** yang bisa mengakses fitur kelola produk.

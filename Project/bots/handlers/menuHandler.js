const telegram = require('../../services/telegram.service');
const umkmModel = require('../../models/umkmModel');
const produkModel = require('../../models/productModel');
const { ambilUser, aman, produkMilik } = require('./guard');

const { esc, rupiah, tombolVerifikasi } = telegram;

const MAKS_TOMBOL = 15; // jumlah produk pada daftar pilihan
const MAKS_KARTU = 5;   // jumlah kartu verifikasi sekali tampil

const tombol = (teks, data) => ({ text: teks, callback_data: data });
const keyboard = (baris) => ({ reply_markup: { inline_keyboard: baris } });

const tombolMenu = keyboard([[tombol('🏠 Menu', 'menu:utama')]]);

const MENU_UMKM = keyboard([
  [tombol('📦 Produk Saya', 'menu:produk'), tombol('📉 Kurangi Stok', 'menu:kurangi')],
  [tombol('🔄 Atur Stok', 'menu:isi'), tombol('❓ Bantuan', 'menu:bantuan')],
]);
const MENU_ADMIN = keyboard([
  [tombol('⏳ Menunggu Verifikasi', 'menu:verifikasi')],
  [tombol('📊 Ringkasan', 'menu:ringkasan'), tombol('❓ Bantuan', 'menu:bantuan')],
]);
const MENU_BANTUAN = keyboard([[tombol('❓ Bantuan', 'menu:bantuan')]]);

const labelProduk = (p) => {
  const nama = p.nama.length > 28 ? `${p.nama.slice(0, 27)}…` : p.nama;
  return `${nama} (stok ${p.stok})`;
};

// ---------- Sambutan sesuai role ----------
const sapaanUmkm = async (user) => {
  const kepala = `Halo <b>${esc(user.username)}</b> 👋\nKamu masuk sebagai <b>Pelaku UMKM</b>.\n\n`;
  if (!user.umkm_id) {
    return { teks: kepala + '<b>Yang perlu kamu lakukan:</b>\nBuka website PasarinAja, masuk ke menu <b>Pendaftaran UMKM</b>, lalu isi formulirnya. Hasil verifikasi admin akan dikabari di sini.', menu: MENU_BANTUAN };
  }
  const umkm = await umkmModel.getById(user.umkm_id);
  const status = umkm ? umkm.status : null;
  const langkah = {
    menunggu: 'Pendaftaran UMKM kamu sedang diperiksa admin. Hasilnya akan dikabari di sini.',
    ditolak: 'Pendaftaran UMKM kamu ditolak. Perbaiki datanya di menu <b>Akun Saya</b> di website, lalu otomatis diajukan ulang.',
    disetujui: 'UMKM kamu sudah disetujui. Tambah atau ubah produk lewat website. Stok bisa kamu kelola langsung di sini lewat tombol di bawah.',
  }[status] || 'Silakan cek status UMKM kamu di website.';
  return {
    teks: `${kepala}<b>Yang perlu kamu lakukan:</b>\n${langkah}\n\nPilih menu di bawah.`,
    menu: status === 'disetujui' ? MENU_UMKM : MENU_BANTUAN,
  };
};

const tampilMenu = async (chatId, user) => {
  if (user.role === 'admin') {
    return telegram.kirimPesan(chatId,
      `Halo <b>${esc(user.username)}</b> 👋\nKamu masuk sebagai <b>Admin</b>.\n\n` +
      '<b>Tugas kamu:</b>\nMemeriksa UMKM dan produk yang baru didaftarkan. Notifikasi masuk otomatis ke sini, lengkap dengan tombol <b>Setujui</b> dan <b>Tolak</b>.\n\nPilih menu di bawah.',
      MENU_ADMIN);
  }
  const { teks, menu } = await sapaanUmkm(user);
  return telegram.kirimPesan(chatId, teks, menu);
};

const teksBantuan = (role) => (role === 'admin'
  ? '<b>Bantuan Admin</b>\n• Notifikasi UMKM atau produk baru masuk otomatis.\n• Tekan <b>Setujui</b> atau <b>Tolak</b> pada notifikasi.\n• ⏳ Menunggu Verifikasi menampilkan semua yang belum diproses.\n• /menu menampilkan menu utama.'
  : '<b>Bantuan UMKM</b>\n• Tambah atau ubah produk lewat website.\n• 📦 Produk Saya: daftar produk dan stok.\n• 📉 Kurangi Stok: pilih produk lalu jumlah yang terjual.\n• 🔄 Atur Stok: isi ulang stok ke angka tertentu.\n• Hasil verifikasi admin dikabari otomatis di sini.\n• /menu menampilkan menu utama.');

// ---------- Aksi admin ----------
const aksiAdmin = async (chatId, aksi) => {
  const kirim = (teks, opsi) => telegram.kirimPesan(chatId, teks, opsi);

  if (aksi === 'verifikasi') {
    const [umkmList, semuaProduk] = await Promise.all([
      umkmModel.list({ status: 'menunggu' }),
      produkModel.getAll(),
    ]);
    const produkList = semuaProduk.filter((p) => p.status === 'menunggu');

    if (!umkmList.length && !produkList.length) {
      return kirim('Tidak ada yang menunggu verifikasi. 🎉', tombolMenu);
    }
    await kirim(`Menunggu verifikasi: <b>${umkmList.length}</b> UMKM dan <b>${produkList.length}</b> produk.`);

    for (const u of umkmList.slice(0, MAKS_KARTU)) {
      await kirim(`<b>UMKM</b>\nUsaha: ${esc(u.nama_usaha)}\nPemilik: ${esc(u.nama_pemilik)}\nKategori: ${esc(u.kategori)}`,
        tombolVerifikasi('umkm', u.id));
    }
    for (const p of produkList.slice(0, MAKS_KARTU)) {
      await kirim(`<b>Produk</b>\n${esc(p.nama)}\nUMKM: ${esc(p.umkm)}\nHarga: ${rupiah(p.harga)} | Stok: ${p.stok}`,
        tombolVerifikasi('produk', p.id));
    }
    const sisa = Math.max(0, umkmList.length - MAKS_KARTU) + Math.max(0, produkList.length - MAKS_KARTU);
    return kirim(sisa > 0 ? `Masih ada ${sisa} lagi. Buka website untuk melihat semuanya.` : 'Itu semuanya.', tombolMenu);
  }

  if (aksi === 'ringkasan') {
    const [menunggu, disetujui, ditolak] = await Promise.all(
      ['menunggu', 'disetujui', 'ditolak'].map((s) => umkmModel.count(s)));
    const produk = await produkModel.getAll();
    const hitung = (s) => produk.filter((p) => p.status === s).length;
    return kirim(
      `<b>Ringkasan</b>\n\n<b>UMKM</b>\nMenunggu: ${menunggu}\nDisetujui: ${disetujui}\nDitolak: ${ditolak}\n\n` +
      `<b>Produk</b>\nMenunggu: ${hitung('menunggu')}\nDitampilkan: ${hitung('ditampilkan')}\nDitolak: ${hitung('ditolak')}`,
      tombolMenu);
  }
};

// ---------- Aksi UMKM ----------
const aksiUmkm = async (chatId, user, jenis, aksi, idStr) => {
  const kirim = (teks, opsi) => telegram.kirimPesan(chatId, teks, opsi);
  if (!user.umkm_id) return kirim('Kamu belum mendaftarkan UMKM. Buka website untuk mendaftar.', tombolMenu);

  if (jenis === 'menu' && aksi === 'produk') {
    const daftarProduk = await produkModel.getByUmkm(user.umkm_id);
    if (!daftarProduk.length) return kirim('Belum ada produk. Tambah produk lewat website.', tombolMenu);
    const baris = daftarProduk.map((p) => `${p.id}. ${esc(p.nama)} | stok ${p.stok} | ${esc(p.status)}`);
    return kirim(`<b>Produk kamu</b>\n${baris.join('\n')}`, tombolMenu);
  }

  // Daftar pilihan produk untuk kurangi / atur stok
  if (jenis === 'menu' && (aksi === 'kurangi' || aksi === 'isi')) {
    const daftarProduk = (await produkModel.getByUmkm(user.umkm_id)).slice(0, MAKS_TOMBOL);
    if (!daftarProduk.length) return kirim('Belum ada produk. Tambah produk lewat website.', tombolMenu);
    const baris = daftarProduk.map((p) => [tombol(labelProduk(p), `pilih:${aksi}:${p.id}`)]);
    baris.push([tombol('🏠 Menu', 'menu:utama')]);
    return kirim(aksi === 'kurangi' ? 'Pilih produk yang stoknya mau dikurangi:' : 'Pilih produk yang stoknya mau diatur:', keyboard(baris));
  }

  // Setelah memilih produk
  if (jenis === 'pilih') {
    const p = await produkMilik(user, Number(idStr));
    if (!p) return kirim('Produk tidak ditemukan di UMKM kamu.', tombolMenu);

    if (aksi === 'kurangi') {
      if (p.stok <= 0) return kirim(`Stok <b>${esc(p.nama)}</b> sudah habis.`, tombolMenu);
      const baris = [[1, 2, 5, 10].filter((n) => n <= p.stok).map((n) => tombol(`-${n}`, `stok:kurangi:${p.id}:${n}`))];
      baris.push([tombol('❌ Batal', 'stok:batal')]);
      return kirim(`<b>${esc(p.nama)}</b>\nStok sekarang: ${p.stok}\nBerapa yang terjual?`, keyboard(baris));
    }
    if (aksi === 'isi') {
      return kirim(
        `<b>${esc(p.nama)}</b>\nStok sekarang: ${p.stok}\n\nUntuk mengatur stok, kirim:\n<code>/setstok ${p.id} JUMLAH_BARU</code>\nContoh: <code>/setstok ${p.id} 50</code>`,
        tombolMenu);
    }
  }
};

const daftar = (bot) => {
  bot.onText(/^\/(?:menu|bantuan)$/, aman(async (msg) => {
    const user = await ambilUser(msg.chat.id);
    if (user) await tampilMenu(msg.chat.id, user);
  }));

  bot.on('callback_query', aman(async (query) => {
    const data = query.data || '';
    if (!/^(menu|pilih):/.test(data)) return; // bukan tombol milik handler ini

    await bot.answerCallbackQuery(query.id);
    const chatId = query.from.id;
    const user = await ambilUser(chatId);
    if (!user) return;

    const [jenis, aksi, idStr] = data.split(':');
    if (jenis === 'menu' && aksi === 'utama') return tampilMenu(chatId, user);
    if (jenis === 'menu' && aksi === 'bantuan') return telegram.kirimPesan(chatId, teksBantuan(user.role), tombolMenu);

    // Setiap role hanya boleh memakai aksinya sendiri
    if (user.role === 'admin') return aksiAdmin(chatId, aksi);
    if (user.role === 'umkm') return aksiUmkm(chatId, user, jenis, aksi, idStr);
  }));
};

module.exports = { daftar, tampilMenu, tombolMenu };
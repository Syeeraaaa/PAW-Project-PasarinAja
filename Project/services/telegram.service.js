
const TelegramBot = require('node-telegram-bot-api');

let bot = null;

// Dipanggil sekali dari bots/telegramBot.js saat server menyala
const mulai = (opsi = { polling: true }) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.warn('[TELEGRAM] TELEGRAM_BOT_TOKEN kosong, bot tidak dijalankan');
    return null;
  }
  bot = new TelegramBot(token, opsi);
  return bot;
};

const ambilBot = () => bot;

// Escape untuk parse_mode HTML, supaya nama produk tidak merusak pesan
const esc = (t) =>
  String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Kirim satu pesan. Tidak pernah melempar error agar website tetap jalan.
const kirimPesan = async (chatId, teks, opsi = {}) => {
  if (!bot || !chatId) return false;
  try {
    await bot.sendMessage(chatId, teks, { parse_mode: 'HTML', ...opsi });
    return true;
  } catch (err) {
    console.error('[TELEGRAM] gagal kirim:', err.message);
    return false;
  }
};

// Kirim ke banyak penerima (misalnya semua admin)
const kirimNotifikasi = async (daftarChatId, teks, opsi = {}) => {
  const hasil = await Promise.all(daftarChatId.map((id) => kirimPesan(id, teks, opsi)));
  return hasil.filter(Boolean).length;
};
const rupiah = (n) => `Rp ${Number(n).toLocaleString('id-ID')}`;

const tombolVerifikasi = (jenis, id) => ({
  reply_markup: {
    inline_keyboard: [[
      { text: '✅ Setujui', callback_data: `${jenis}:setuju:${id}` },
      { text: '❌ Tolak', callback_data: `${jenis}:tolak:${id}` },
    ]],
  },
});

// Ke semua admin: ada UMKM baru menunggu verifikasi
const notifikasiAdminUmkmBaru = async (umkm) => {
  if (!bot) return false; // tanpa token (termasuk saat test), tidak menyentuh database
  try {
    const ids = await require('../models/userModel').getAdminTelegramIds();
    return await kirimNotifikasi(ids,
      `<b>Pendaftaran UMKM baru</b>\nUsaha: ${esc(umkm.nama_usaha)}\nPemilik: ${esc(umkm.nama_pemilik)}\n` +
      `Kategori: ${esc(umkm.kategori)}\nWhatsApp: ${esc(umkm.no_whatsapp)}`,
      tombolVerifikasi('umkm', umkm.id));
  } catch (err) {
    console.error('[TELEGRAM] notifikasi admin gagal:', err.message);
    return false;
  }
};

// Ke semua admin: ada produk baru menunggu verifikasi
const notifikasiAdminProdukBaru = async (produk) => {
  if (!bot) return false;
  try {
    const ids = await require('../models/userModel').getAdminTelegramIds();
    return await kirimNotifikasi(ids,
      `<b>Produk baru menunggu verifikasi</b>\nProduk: ${esc(produk.nama)}\nUMKM: ${esc(produk.umkm)}\n` +
      `Harga: ${rupiah(produk.harga)}\nStok: ${produk.stok}`,
      tombolVerifikasi('produk', produk.id));
  } catch (err) {
    console.error('[TELEGRAM] notifikasi admin gagal:', err.message);
    return false;
  }
};

// Ke pemilik UMKM: hasil verifikasi UMKM
const notifikasiStatusUmkm = async (umkm) => {
  if (!bot) return false;
  try {
    const chatId = await require('../models/userModel').getTelegramIdByUmkm(umkm.id);
    if (!chatId) return false;
    if (umkm.status === 'disetujui') {
      return await kirimPesan(chatId, `UMKM <b>${esc(umkm.nama_usaha)}</b> disetujui. Sekarang kamu bisa menambah produk.`);
    }
    if (umkm.status === 'ditolak') {
      return await kirimPesan(chatId, `UMKM <b>${esc(umkm.nama_usaha)}</b> ditolak. Perbaiki data di menu Akun Saya, lalu ajukan ulang.`);
    }
    return false;
  } catch (err) {
    console.error('[TELEGRAM] notifikasi status gagal:', err.message);
    return false;
  }
};

// Ke pemilik UMKM: hasil verifikasi produk
const notifikasiStatusProduk = async (produk) => {
  if (!bot || !produk.umkm_id) return false;
  try {
    const chatId = await require('../models/userModel').getTelegramIdByUmkm(produk.umkm_id);
    if (!chatId) return false;
    if (produk.status === 'ditampilkan') {
      return await kirimPesan(chatId, `Produk <b>${esc(produk.nama)}</b> disetujui dan sudah tampil di katalog.`);
    }
    if (produk.status === 'ditolak') {
      return await kirimPesan(chatId, `Produk <b>${esc(produk.nama)}</b> ditolak. Perbaiki produknya di website, nanti diajukan ulang.`);
    }
    return false;
  } catch (err) {
    console.error('[TELEGRAM] notifikasi status gagal:', err.message);
    return false;
  }
};

module.exports = { 
    mulai, ambilBot, esc,
    kirimPesan, kirimNotifikasi, rupiah, 
    tombolVerifikasi, notifikasiAdminUmkmBaru, notifikasiAdminProdukBaru, 
    notifikasiStatusUmkm, notifikasiStatusProduk };
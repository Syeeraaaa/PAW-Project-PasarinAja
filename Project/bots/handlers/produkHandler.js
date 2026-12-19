
const telegram = require('../../services/telegram.service');
const produkModel = require('../../models/productModel');
const { ambilUser } = require('./guard');

const { esc } = telegram;

const daftar = (bot) => {
  bot.onText(/^\/produk$/, async (msg) => {
    const chatId = msg.chat.id;
    const user = await ambilUser(chatId, ['umkm']);
    if (!user) return;

    const daftarProduk = await produkModel.getByUmkm(user.umkm_id); // sesuaikan cara mengambil UMKM milik user
    if (!daftarProduk.length) return telegram.kirimPesan(chatId, 'Belum ada produk.');

    const baris = daftarProduk.map((p) => `${p.id}. ${esc(p.nama)} | stok ${p.stok} | ${esc(p.status)}`);
    telegram.kirimPesan(chatId, `<b>Produk kamu</b>\n${baris.join('\n')}`);
  });
};

module.exports = { daftar };
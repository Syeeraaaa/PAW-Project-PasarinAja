bots/handlers/stokHandlers.js

const telegram = require('../../services/telegram.service');
const produkModel = require('../../models/productModel');
const { ambilUser, aman, produkMilik } = require('./guard');
const { tombolMenu } = require('./menuHandler');

const { esc } = telegram;
const MAKS = 100000;

const tombolKonfirmasi = (dataYa) => ({
  reply_markup: {
    inline_keyboard: [[
      { text: '✅ Ya', callback_data: dataYa },
      { text: '❌ Batal', callback_data: 'stok:batal' },
    ]],
  },
});

const daftar = (bot) => {
  // /stok 3
  bot.onText(/^\/stok(?:\s+(\d+))?$/, aman(async (msg, match) => {
    const chatId = msg.chat.id;
    const user = await ambilUser(chatId, ['umkm']);
    if (!user) return;
    if (!match[1]) return telegram.kirimPesan(chatId, 'Format: <code>/stok ID</code>. Lihat ID produk lewat /produk.');

    const p = await produkMilik(user, Number(match[1]));
    if (!p) return telegram.kirimPesan(chatId, 'Produk tidak ditemukan di UMKM kamu.');
    telegram.kirimPesan(chatId, `<b>${esc(p.nama)}</b>\nStok: ${p.stok}\nStatus: ${esc(p.status)}`);
  }));

  // /kurangi 3 2 : pesanan masuk lewat WhatsApp
  bot.onText(/^\/kurangi\s+(\d+)\s+(\d+)$/, aman(async (msg, match) => {
    const chatId = msg.chat.id;
    const user = await ambilUser(chatId, ['umkm']);
    if (!user) return;

    const id = Number(match[1]);
    const jumlah = Number(match[2]);
    if (jumlah < 1 || jumlah > MAKS) return telegram.kirimPesan(chatId, `Jumlah harus 1 sampai ${MAKS}.`);

    const p = await produkMilik(user, id);
    if (!p) return telegram.kirimPesan(chatId, 'Produk tidak ditemukan di UMKM kamu.');
    if (jumlah > p.stok) {
      return telegram.kirimPesan(chatId, `Stok <b>${esc(p.nama)}</b> hanya tinggal ${p.stok}, tidak bisa dikurangi ${jumlah}.`);
    }
    telegram.kirimPesan(chatId,
      `Kurangi stok <b>${esc(p.nama)}</b> dari ${p.stok} menjadi ${p.stok - jumlah}?`,
      tombolKonfirmasi(`stok:kurangi:${id}:${jumlah}`));
  }));

  // /setstok 3 25 : isi ulang stok
  bot.onText(/^\/setstok\s+(\d+)\s+(\d+)$/, aman(async (msg, match) => {
    const chatId = msg.chat.id;
    const user = await ambilUser(chatId, ['umkm']);
    if (!user) return;

    const id = Number(match[1]);
    const stokBaru = Number(match[2]);
    if (stokBaru > MAKS) return telegram.kirimPesan(chatId, `Stok maksimal ${MAKS}.`);

    const p = await produkMilik(user, id);
    if (!p) return telegram.kirimPesan(chatId, 'Produk tidak ditemukan di UMKM kamu.');
    telegram.kirimPesan(chatId,
      `Ubah stok <b>${esc(p.nama)}</b> dari ${p.stok} menjadi ${stokBaru}?`,
      tombolKonfirmasi(`stok:set:${id}:${stokBaru}`));
  }));

  // Tombol Ya / Batal / pilihan jumlah dari menu
  bot.on('callback_query', aman(async (query) => {
    const data = query.data || '';
    if (!data.startsWith('stok:')) return;

    const lepasTombol = () =>
      bot.editMessageReplyMarkup({ inline_keyboard: [] },
        { chat_id: query.message.chat.id, message_id: query.message.message_id }).catch(() => {});

    if (data === 'stok:batal') {
      await lepasTombol();
      return bot.answerCallbackQuery(query.id, { text: 'Dibatalkan' });
    }

    const m = /^stok:(kurangi|set):(\d+):(\d+)$/.exec(data);
    if (!m) return bot.answerCallbackQuery(query.id);

    const chatId = query.from.id;
    const user = await ambilUser(chatId, ['umkm']);
    if (!user) return bot.answerCallbackQuery(query.id, { text: 'Akun tidak valid', show_alert: true });

    const [, aksi, idStr, nStr] = m;
    await lepasTombol(); // lepas tombol dulu agar tidak terpencet dua kali
    const hasil = aksi === 'kurangi'
      ? await produkModel.kurangiStok(Number(idStr), user.umkm_id, Number(nStr))
      : await produkModel.setStok(Number(idStr), user.umkm_id, Number(nStr));

    if (!hasil) {
      return bot.answerCallbackQuery(query.id, { text: 'Gagal: stok tidak cukup atau produk bukan milikmu', show_alert: true });
    }
    await bot.answerCallbackQuery(query.id, { text: 'Stok diperbarui' });
    telegram.kirimPesan(chatId,
      `Stok <b>${esc(hasil.nama)}</b> sekarang <b>${hasil.stok}</b>.` + (hasil.stok === 0 ? '\n⚠️ Stok habis.' : ''),
      tombolMenu);
  }));
};

module.exports = { daftar };
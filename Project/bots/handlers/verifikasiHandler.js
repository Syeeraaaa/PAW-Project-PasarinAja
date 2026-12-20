bots/handlers/verifikasiHandler.js

const telegram = require('../../services/telegram.service');
const umkmModel = require('../../models/umkmModel');
const produkModel = require('../../models/productModel');
const { ambilUser, aman } = require('./guard');

const { esc } = telegram;

const STATUS_AKHIR = {
  umkm: { setuju: 'disetujui', tolak: 'ditolak' },
  produk: { setuju: 'ditampilkan', tolak: 'ditolak' },
};

const daftar = (bot) => {
  bot.on('callback_query', aman(async (query) => {
    const cocok = /^(umkm|produk):(setuju|tolak):(\d+)$/.exec(query.data || '');
    if (!cocok) return; // bukan tombol milik handler ini

    const [, jenis, aksi, idStr] = cocok;
    const chatId = query.from.id;

    // Hanya admin yang boleh menekan tombol, callback_data bisa dipalsukan
    const admin = await ambilUser(chatId, ['admin']);
    if (!admin) return bot.answerCallbackQuery(query.id, { text: 'Hanya admin yang bisa memverifikasi', show_alert: true });

    const model = jenis === 'umkm' ? umkmModel : produkModel;
    const data = await model.getById(Number(idStr));
    const lepasTombol = () =>
      bot.editMessageReplyMarkup({ inline_keyboard: [] },
        { chat_id: query.message.chat.id, message_id: query.message.message_id }).catch(() => {});

    if (!data) {
      await lepasTombol();
      return bot.answerCallbackQuery(query.id, { text: 'Data sudah tidak ada', show_alert: true });
    }
    // Admin lain mungkin sudah memproses lebih dulu
    if (data.status !== 'menunggu') {
      await lepasTombol();
      return bot.answerCallbackQuery(query.id, { text: `Sudah diproses (${data.status})`, show_alert: true });
    }

    const hasil = await model.update(Number(idStr), { status: STATUS_AKHIR[jenis][aksi] });
    await lepasTombol();
    await bot.answerCallbackQuery(query.id, { text: 'Berhasil' });

    const nama = jenis === 'umkm' ? hasil.nama_usaha : hasil.nama;
    telegram.kirimPesan(chatId,
      `${aksi === 'setuju' ? '✅' : '❌'} ${jenis === 'umkm' ? 'UMKM' : 'Produk'} <b>${esc(nama)}</b> ${esc(hasil.status)}.`);

    // Beri tahu pemilik UMKM
    if (jenis === 'umkm') telegram.notifikasiStatusUmkm(hasil);
    else telegram.notifikasiStatusProduk(hasil);
  }));
};

module.exports = { daftar };
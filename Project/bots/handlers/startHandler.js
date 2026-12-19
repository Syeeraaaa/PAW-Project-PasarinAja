
const telegram = require('../../services/telegram.service');
const userModel = require('../../models/userModel');
const { aman } = require('./guard');
const { tampilMenu } = require('./menuHandler');

const { esc } = telegram;

const daftar = (bot) => {
  bot.onText(/^\/start(?:\s+(\w+))?$/, aman(async (msg, match) => {
    const chatId = msg.chat.id;
    const kode = match[1];

    if (!kode) {
      // Sudah terhubung: langsung tampilkan menu sesuai role
      const user = await userModel.getByTelegramId(chatId);
      if (user) return tampilMenu(chatId, user);

      return telegram.kirimPesan(chatId,
        'Halo! Untuk menghubungkan akun, buka menu <b>Akun</b> di website PasarinAja, ' +
        'klik <b>Hubungkan Telegram</b>, lalu kirim <code>/start KODE</code> di sini.');
    }

    const user = await userModel.hubungkanTelegram(kode.toUpperCase(), chatId);
    if (!user) {
      return telegram.kirimPesan(chatId, 'Kode tidak valid atau sudah kedaluwarsa. Buat kode baru di website.');
    }
    await telegram.kirimPesan(chatId, `Akun <b>${esc(user.username)}</b> (${esc(user.role)}) berhasil terhubung.`);
    await tampilMenu(chatId, user);
  }));
};

module.exports = { daftar };
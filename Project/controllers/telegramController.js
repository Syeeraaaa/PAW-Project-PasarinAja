const userModel = require('../models/userModel');

const AKSI = { admin: '/admin/telegram', umkm: '/umkm/telegram' };
const HALAMAN_AKUN = { admin: '/admin/akun', umkm: '/umkm/akun' };

// Data untuk kartu Telegram di halaman Akun
exports.infoTelegram = (user) => {
  const kodeAktif = Boolean(user.kode_tautan && user.kode_kedaluwarsa
    && new Date(user.kode_kedaluwarsa) > new Date());
  return {
    aksi: AKSI[user.role],
    peran: user.role,
    terhubung: Boolean(user.telegram_chat_id),
    kode: kodeAktif ? user.kode_tautan : null,
    kedaluwarsa: kodeAktif
      ? new Date(user.kode_kedaluwarsa).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })
      : null,
    botUsername: (process.env.TELEGRAM_BOT_USERNAME || '').replace(/^@/, ''),
  };
};

exports.buatKode = async (req, res, next) => {
  try {
    await userModel.buatKodeTautan(req.user.id);
    res.redirect(HALAMAN_AKUN[req.user.role]);
  } catch (error) {
    next(error);
  }
};

exports.putuskan = async (req, res, next) => {
  try {
    await userModel.putuskanTelegram(req.user.id);
    res.redirect(HALAMAN_AKUN[req.user.role]);
  } catch (error) {
    next(error);
  }
};
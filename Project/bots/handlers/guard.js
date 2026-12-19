const userModel = require('../../models/userModel');
const telegram = require('../../services/telegram.service');

// Mengembalikan user kalau lolos, atau null (dan membalas pesan penolakan)
const ambilUser = async (chatId, roleBoleh = []) => {
  const user = await userModel.getByTelegramId(chatId);
  if (!user) {
    await telegram.kirimPesan(chatId, 'Akun belum terhubung. Kirim /start untuk petunjuk.');
    return null;
  }
  if (roleBoleh.length && !roleBoleh.includes(user.role)) {
    await telegram.kirimPesan(chatId, `Perintah ini khusus ${roleBoleh.join(' atau ')}.`);
    return null;
  }
  return user;
};
// Bungkus handler agar error tidak mematikan server
const aman = (fn) => async (...args) => {
  try {
    await fn(...args);
  } catch (err) {
    console.error('[TELEGRAM] error handler:', err.message);
  }
};

const produkModel = require('../../models/productModel');

// Produk harus milik UMKM pengirim. Bila bukan, dianggap tidak ada
const produkMilik = async (user, id) => {
  if (!user.umkm_id) return null;
  const p = await produkModel.getById(id);
  return p && p.umkm_id === user.umkm_id ? p : null;
};

module.exports = { ambilUser, aman, produkMilik };
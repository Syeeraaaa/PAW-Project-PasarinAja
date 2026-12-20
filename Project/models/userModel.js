models/userModel.js

const crypto = require('crypto');
const { DataTypes, Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define(
  'User',
  {
    username: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false }, // hash, bukan password asli
    role: { type: DataTypes.ENUM('admin', 'umkm'), allowNull: false, defaultValue: 'umkm' },
    umkm_id: { type: DataTypes.INTEGER }, // terisi setelah Form Pendaftaran dikirim
    // Integrasi Telegram
    telegram_chat_id: { type: DataTypes.STRING(20), unique: true },
    kode_tautan: { type: DataTypes.STRING(10) },
    kode_kedaluwarsa: { type: DataTypes.DATE },
  },
  { tableName: 'users' }
);

const keObjek = (u) => (u ? u.get({ plain: true }) : null);
const tanpaPassword = { attributes: { exclude: ['password'] } };

async function getById(id) {
  return keObjek(await User.findByPk(id, tanpaPassword));
}

async function getByEmail(email) {
  return keObjek(await User.findOne({ where: { email }, ...tanpaPassword }));
}

// DENGAN hash password, khusus proses login
async function getByUsername(username) {
  return keObjek(await User.findOne({ where: { username } }));
}

async function create({ username, email, password, role = 'umkm', umkm_id }) {
  const hash = await bcrypt.hash(password, 10);
  await User.create({ username, email, password: hash, role, umkm_id });
}

async function cekPassword(user, password) {
  return bcrypt.compare(password, user.password);
}

// Hubungkan akun dengan data UMKM miliknya
async function setUmkm(id, umkmId) {
  await User.update({ umkm_id: umkmId }, { where: { id } });
}

// ===== Telegram =====

const HURUF_KODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tanpa 0/O dan 1/I agar tidak membingungkan
const MASA_BERLAKU_KODE_MENIT = 10;

const acakKode = (panjang = 6) =>
  Array.from(crypto.randomBytes(panjang), (b) => HURUF_KODE[b % HURUF_KODE.length]).join('');

// Dipanggil dari halaman Akun di website (user sudah login)
async function buatKodeTautan(id) {
  const kode = acakKode();
  const kedaluwarsa = new Date(Date.now() + MASA_BERLAKU_KODE_MENIT * 60 * 1000);
  await User.update({ kode_tautan: kode, kode_kedaluwarsa: kedaluwarsa }, { where: { id } });
  return { kode, kedaluwarsa };
}

// Dipanggil dari bot saat /start KODE. Mengembalikan user, atau null bila kode salah/kedaluwarsa
async function hubungkanTelegram(kode, chatId) {
  const user = await User.findOne({
    where: { kode_tautan: kode, kode_kedaluwarsa: { [Op.gt]: new Date() } },
  });
  if (!user) return null;

  // Satu chat hanya boleh terhubung ke satu akun
  await User.update({ telegram_chat_id: null }, { where: { telegram_chat_id: String(chatId) } });
  await user.update({
    telegram_chat_id: String(chatId),
    kode_tautan: null,
    kode_kedaluwarsa: null,
  });
  return keObjek(await User.findByPk(user.id, tanpaPassword));
}

async function getByTelegramId(chatId) {
  return keObjek(await User.findOne({ where: { telegram_chat_id: String(chatId) }, ...tanpaPassword }));
}

// Daftar chat_id semua admin yang sudah menghubungkan Telegram (untuk notifikasi)
async function getAdminTelegramIds() {
  const admin = await User.findAll({
    where: { role: 'admin', telegram_chat_id: { [Op.ne]: null } },
    attributes: ['telegram_chat_id'],
  });
  return admin.map((a) => a.telegram_chat_id);
}

async function putuskanTelegram(id) {
  await User.update({ telegram_chat_id: null }, { where: { id } });
}
// Chat id pemilik UMKM (untuk notifikasi status). Null bila belum menghubungkan Telegram
async function getTelegramIdByUmkm(umkmId) {
  const u = await User.findOne({
    where: { umkm_id: umkmId, telegram_chat_id: { [Op.ne]: null } },
    attributes: ['telegram_chat_id'],
  });
  return u ? u.telegram_chat_id : null;
}

module.exports = {
  User, getById, getByEmail, getByUsername, create, cekPassword, setUmkm,
  buatKodeTautan, hubungkanTelegram, getByTelegramId, getAdminTelegramIds, putuskanTelegram, getTelegramIdByUmkm,
};
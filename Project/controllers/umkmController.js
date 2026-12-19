const config = require('../config/config');
const umkmModel = require('../models/umkmModel');
const produkModel = require('../models/productModel');
const userModel = require('../models/userModel');
const { formatRupiah } = require('../utils/formatter');
const { teksValid, teksOpsional, waValid } = require('../utils/validasi');
const telegram = require('../services/telegram.service');
const { infoTelegram } = require('./telegramController');

const angkaValid = (v) =>
  v !== undefined && String(v).trim() !== '' && Number.isFinite(Number(v)) && Number(v) >= 0;

const pathFoto = (file) => (file ? `/uploads/${file.filename}` : undefined);

// Produk hanya boleh diubah atau dihapus oleh UMKM pemiliknya
const ambilProdukMilik = async (id, umkmId) => {
  const produk = await produkModel.getById(id);
  return produk && produk.umkm_id === umkmId ? produk : null;
};

// ---------- DASHBOARD ----------
exports.renderDashboard = async (req, res, next) => {
  try {
    let ringkasan = { total: 0, ditampilkan: 0, menunggu: 0, ditolak: 0 };
    let ditolak = [];

    if (req.umkm) {
      const produk = await produkModel.getByUmkm(req.umkm.id);
      const hitung = (status) => produk.filter((p) => p.status === status).length;
      ringkasan = {
        total: produk.length,
        ditampilkan: hitung('ditampilkan'),
        menunggu: hitung('menunggu'),
        ditolak: hitung('ditolak'),
      };
      ditolak = produk.filter((p) => p.status === 'ditolak');
    }

    res.render('umkm/dashboard', { appName: config.appName, umkm: req.umkm, ringkasan, ditolak });
  } catch (error) {
    next(error);
  }
};

// ---------- KELOLA PRODUK (CRUD) ----------
exports.renderKelolaProduk = async (req, res, next) => {
  try {
    const produk = await produkModel.getByUmkm(req.umkm.id);
    res.render('umkm/kelola-produk', {
      appName: config.appName,
      umkm: req.umkm,
      produk,
      kategori: produkModel.getCategories(),
      formatRupiah,
    });
  } catch (error) {
    next(error);
  }
};

exports.tambahProduk = async (req, res, next) => {
  try {
    const { nama, kategori, harga, stok, deskripsi } = req.body;
    if (!teksValid(nama, 100) || !teksValid(kategori, 50) || !teksOpsional(deskripsi, 1000)
    || !produkModel.getCategories().includes(kategori)
    || !angkaValid(harga) || !angkaValid(stok)) {
    return res.status(400).send('Nama, kategori, harga, dan stok wajib diisi dengan benar');
    }
    const produk = await produkModel.create({
      nama, kategori, harga, stok, deskripsi,
      gambar: pathFoto(req.file),
      umkm: req.umkm.nama_usaha,
      umkm_id: req.umkm.id,
      no_whatsapp: req.umkm.no_whatsapp,
      status: 'menunggu', // menunggu verifikasi admin
    });
    telegram.notifikasiAdminProdukBaru(produk);
    res.redirect('/umkm/produk');
  } catch (error) {
    next(error);
  }
};

exports.ubahProduk = async (req, res, next) => {
  try {
    const produk = await ambilProdukMilik(req.params.id, req.umkm.id);
    if (!produk) return res.status(404).send('Produk tidak ditemukan');
    const { nama, kategori, harga, stok, deskripsi } = req.body;
    if (!teksValid(nama, 100) || !teksValid(kategori, 50) || !teksOpsional(deskripsi, 1000)
    || !produkModel.getCategories().includes(kategori)
    || !angkaValid(harga) || !angkaValid(stok)) {
    return res.status(400).send('Nama, kategori, harga, dan stok wajib diisi dengan benar');
    }
    const hasil = await produkModel.update(req.params.id, {
      nama, kategori, harga, stok, deskripsi,
      ...(req.file && { gambar: pathFoto(req.file) }),
      // produk yang ditolak lalu diperbaiki diajukan ulang ke admin
      status: produk.status === 'ditolak' ? 'menunggu' : produk.status,
    });
    if (produk.status === 'ditolak') telegram.notifikasiAdminProdukBaru(hasil);
    res.redirect('/umkm/produk');
  } catch (error) {
    next(error);
  }
};

exports.hapusProduk = async (req, res, next) => {
  try {
    const produk = await ambilProdukMilik(req.params.id, req.umkm.id);
    if (!produk) return res.status(404).send('Produk tidak ditemukan');
    await produkModel.remove(req.params.id);
    res.redirect('/umkm/produk');
  } catch (error) {
    next(error);
  }
};

// ---------- FORM PENDAFTARAN ----------
exports.renderFormPendaftaran = (req, res) => {
  res.render('umkm/form-pendaftaran', {
    appName: config.appName,
    kategori: produkModel.getCategories(),
    berhasil: req.query.berhasil === '1',
    umkm: req.umkm,
    emailUser: req.user.email,
  });
};

exports.storePendaftaran = async (req, res, next) => {
  try {
    const { nama_pemilik, nama_usaha, no_whatsapp, kategori, pesan } = req.body;
    if (req.umkm) return res.redirect('/umkm/pendaftaran');
    if (!teksValid(nama_pemilik, 100) || !teksValid(nama_usaha, 100) || !teksValid(kategori, 50)
    || !teksOpsional(pesan, 500) || !waValid(no_whatsapp)) {
      return res.status(400).send('Data pendaftaran tidak valid (periksa nama, kategori, dan nomor WhatsApp)');
    }
    const baru = await umkmModel.create({
      nama_pemilik, nama_usaha, no_whatsapp, kategori, pesan,
      email: req.user.email, // email diambil dari akun
      foto: pathFoto(req.file),
      status: 'menunggu',
    });
    await userModel.setUmkm(req.user.id, baru.id);
    telegram.notifikasiAdminUmkmBaru(baru);
    res.redirect('/umkm/pendaftaran?berhasil=1');
  } catch (error) {
    next(error);
  }
};

// ---------- AKUN SAYA ----------
exports.renderAkun = (req, res) => {
  res.render('umkm/akunSaya', {
    appName: config.appName,
    umkm: req.umkm,
    telegram: infoTelegram(req.user),
  });
};

exports.ubahAkun = async (req, res, next) => {
  try {
    if (!req.umkm) return res.redirect('/umkm/pendaftaran');

    const { nama_pemilik, nama_usaha, no_whatsapp } = req.body;
    if (!teksValid(nama_pemilik, 100) || !teksValid(nama_usaha, 100) || !waValid(no_whatsapp)) {
      return res.status(400).send('Data tidak valid');
    }
    const hasil = await umkmModel.update(req.umkm.id, {
      nama_pemilik, nama_usaha, no_whatsapp,
      // pendaftaran yang ditolak, setelah diperbaiki, diajukan ulang
      ...(req.umkm.status === 'ditolak' && { status: 'menunggu' }),
    });
    await produkModel.syncUmkm(req.umkm.id, { umkm: nama_usaha, no_whatsapp });
    if (req.umkm.status === 'ditolak') telegram.notifikasiAdminUmkmBaru(hasil);
    res.redirect('/umkm/akun');
  } catch (error) {
    next(error);
  }
};
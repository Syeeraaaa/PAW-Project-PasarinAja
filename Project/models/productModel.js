const { DataTypes, Op, fn, col, where } = require('sequelize');
const sequelize = require('../config/database');

// Kategori mengikuti pilihan "Kategori Usaha" pada form pendaftaran UMKM
const KATEGORI = [
  'Makanan & Minuman',
  'Kerajinan',
  'Fashion',
  'Pertanian',
  'Lainnya',
];

// Definisi tabel "produk"
const Product = sequelize.define(
  'Product',
  {
    nama: { type: DataTypes.STRING, allowNull: false },
    kategori: { type: DataTypes.STRING, allowNull: false },
    harga: { type: DataTypes.INTEGER, allowNull: false },
    stok: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    deskripsi: { type: DataTypes.TEXT },
    gambar: { type: DataTypes.STRING },
    umkm: { type: DataTypes.STRING },
    umkm_id: { type: DataTypes.INTEGER }, 
    no_whatsapp: { type: DataTypes.STRING },
    status: {
      type: DataTypes.ENUM('menunggu', 'ditampilkan', 'ditolak'),
      allowNull: false,
      defaultValue: 'ditampilkan',
    },
  },
  { tableName: 'produk' }
);

// Kolom yang boleh diubah lewat create/update
const KOLOM = [
  'nama',
  'kategori',
  'harga',
  'stok',
  'deskripsi',
  'gambar',
  'umkm',
  'umkm_id', 
  'no_whatsapp',
  'status',
];

// Ambil hanya kolom yang diizinkan dari data masukan
const ambilKolom = (data = {}) => {
  const hasil = {};
  for (const kolom of KOLOM) {
    if (data[kolom] !== undefined) hasil[kolom] = data[kolom];
  }
  if (hasil.harga !== undefined) hasil.harga = Number(hasil.harga);
  if (hasil.stok !== undefined) hasil.stok = Number(hasil.stok);
  if (hasil.umkm_id !== undefined && hasil.umkm_id !== null && hasil.umkm_id !== '') {
    hasil.umkm_id = Number(hasil.umkm_id);
  }
  return hasil;
};

// Ubah instance Sequelize jadi objek biasa
const keObjek = (produk) => (produk ? produk.get({ plain: true }) : null);

// ----------------------------------------------------------------
// READ
// ----------------------------------------------------------------

// Semua produk
async function getAll() {
  const daftar = await Product.findAll({ order: [['id', 'ASC']] });
  return daftar.map(keObjek);
}

// Satu produk berdasarkan ID, atau null bila tidak ada
async function getById(id) {
  return keObjek(await Product.findByPk(id));
}

// Produk berdasarkan kategori (tidak membedakan huruf besar/kecil)
async function getByCategory(kategori) {
  const kunci = String(kategori).trim().toLowerCase();
  const daftar = await Product.findAll({
    where: where(fn('lower', col('kategori')), kunci),
    order: [['id', 'ASC']],
  });
  return daftar.map(keObjek);
}

// Cari produk dari nama, deskripsi, atau nama UMKM
async function search(keyword) {
  const kunci = String(keyword).trim();
  if (kunci === '') return getAll();

  // escape karakter khusus LIKE supaya % dan _ dianggap huruf biasa
  const aman = kunci.replace(/[\\%_]/g, '\\$&');
  const pola = `%${aman}%`;

  const daftar = await Product.findAll({
    where: {
      [Op.or]: [
        { nama: { [Op.iLike]: pola } },
        { deskripsi: { [Op.iLike]: pola } },
        { umkm: { [Op.iLike]: pola } },
      ],
    },
    order: [['id', 'ASC']],
  });
  return daftar.map(keObjek);
}

// Daftar kategori yang tersedia
function getCategories() {
  return [...KATEGORI];
}

// Jumlah seluruh produk
async function count() {
  return Product.count();
}

// ----------------------------------------------------------------
// CREATE, UPDATE, DELETE
// ----------------------------------------------------------------

// Tambah produk baru, mengembalikan produk yang tersimpan
async function create(data) {
  const produkBaru = await Product.create(ambilKolom(data));
  return keObjek(produkBaru);
}

// Ubah sebagian atau seluruh data produk, mengembalikan produk terbaru atau null
async function update(id, data) {
  const produk = await Product.findByPk(id);
  if (!produk) return null;

  await produk.update(ambilKolom(data));
  return keObjek(produk);
}

// Hapus produk, mengembalikan produk yang dihapus atau null
async function remove(id) {
  const produk = await Product.findByPk(id);
  if (!produk) return null;

  const dihapus = keObjek(produk);
  await produk.destroy();
  return dihapus;
}

// ----------------------------------------------------------------
// FUNGSI TAMBAHAN (UMKM)
// ----------------------------------------------------------------

// Produk milik satu UMKM (halaman Kelola Produk)
async function getByUmkm(umkmId) {
  // Pastikan umkmId diubah ke Number agar cocok dengan tipe INTEGER di DB
  const idAngka = Number(umkmId);
  
  // Jika bukan angka yang valid, kembalikan array kosong (mencegah error SQL)
  if (isNaN(idAngka)) return [];

  const daftar = await Product.findAll({ 
    where: { umkm_id: idAngka }, 
    order: [['id', 'DESC']] 
  });
  return daftar.map(keObjek);
}

// Pencarian untuk halaman publik: hanya produk yang sudah diverifikasi admin
async function searchPublic(keyword) {
  const semua = await search(keyword);
  return semua.filter((p) => p.status === 'ditampilkan');
}

async function removeByUmkm(umkmId) {
  await Product.destroy({ where: { umkm_id: umkmId } });
}

/**
 * Menyamakan nama UMKM dan nomor WhatsApp pada semua produk milik satu UMKM.
 * Dipanggil setelah pemilik mengubah data di halaman Akun Saya.
 * @param {number} umkmId - ID UMKM pemilik produk.
 * @param {{umkm: string, no_whatsapp: string}} data - Data terbaru dari akun.
 * @returns {Promise<number>} Jumlah produk yang diperbarui.
 */
async function syncUmkm(umkmId, { umkm, no_whatsapp }) {
  const [diubah] = await Product.update(
    ambilKolom({ umkm, no_whatsapp }),
    { where: { umkm_id: umkmId } }
  );
  return diubah;
}

// Kurangi stok. Hanya berhasil bila produk milik umkmId dan stok cukup. Mengembalikan produk, atau null
async function kurangiStok(id, umkmId, jumlah) {
  const n = Number(jumlah);
  if (!umkmId || !Number.isInteger(n) || n <= 0) return null;
  const [diubah] = await Product.update(
    { stok: sequelize.literal(`stok - ${n}`) }, // n sudah dipastikan integer
    { where: { id, umkm_id: umkmId, stok: { [Op.gte]: n } } }
  );
  return diubah ? getById(id) : null;
}

// Set stok ke angka tertentu, hanya untuk produk milik umkmId
async function setStok(id, umkmId, stok) {
  const n = Number(stok);
  if (!umkmId || !Number.isInteger(n) || n < 0) return null;
  const [diubah] = await Product.update({ stok: n }, { where: { id, umkm_id: umkmId } });
  return diubah ? getById(id) : null;
}

module.exports = {
  Product, // dipakai seeder
  getAll,
  getById,
  getByCategory,
  search,
  getCategories,
  count,
  create,
  update,
  remove,
  getByUmkm,
  searchPublic,
  removeByUmkm,
  syncUmkm,
  kurangiStok,
  setStok,
};
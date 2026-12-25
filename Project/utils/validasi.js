const teksValid = (v, maks) => typeof v === 'string' && v.trim() !== '' && v.length <= maks;
const teksOpsional = (v, maks) => v === undefined || v === '' || (typeof v === 'string' && v.length <= maks);
const waValid = (v) => v === undefined || v === '' || /^\+?[0-9]{8,15}$/.test(v);

const MAKS_INTEGER = 2147483647; // batas kolom INTEGER di PostgreSQL

/**
 * Memeriksa apakah nilai bisa disimpan sebagai harga atau stok.
 * @param {string|number|undefined} v - Nilai dari form atau JSON.
 * @returns {boolean} true bila berupa bilangan bulat dari 0 sampai batas INTEGER PostgreSQL.
 */
const angkaValid = (v) => {
  if (!['string', 'number'].includes(typeof v) || String(v).trim() === '') return false;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= MAKS_INTEGER;
};

/**
 * Memeriksa data produk dari form UMKM (dipakai saat tambah dan ubah produk).
 * @param {Object} data - Isi form: nama, kategori, harga, stok, deskripsi.
 * @param {string[]} daftarKategori - Kategori yang diperbolehkan.
 * @returns {boolean} true bila semua kolom valid.
 */
const produkValid = ({ nama, kategori, harga, stok, deskripsi }, daftarKategori) =>
  teksValid(nama, 100)
  && daftarKategori.includes(kategori)
  && teksOpsional(deskripsi, 1000)
  && angkaValid(harga)
  && angkaValid(stok);

module.exports = { teksValid, teksOpsional, waValid, angkaValid, produkValid };

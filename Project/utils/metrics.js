// utils/metrics.js
// Metrik performa disimpan di memori proses, jadi kembali ke nol saat server dijalankan ulang.

const MAKS_SAMPEL = 1000; // cukup untuk persentil, dan memori tidak terus bertambah

let durasi = [];
let total = 0;
let status = {};

/**
 * Menghitung persentil dengan metode nearest-rank.
 * @param {number[]} data - Kumpulan durasi dalam milidetik.
 * @param {number} p - Persentil yang dicari (0-100).
 * @returns {number} Nilai persentil, atau 0 bila data kosong.
 */
function persentil(data, p) {
  if (data.length === 0) return 0;
  const urut = [...data].sort((a, b) => a - b);
  const posisi = Math.ceil((p / 100) * urut.length) - 1;
  return urut[Math.max(0, posisi)];
}

/**
 * Mencatat satu request yang sudah selesai.
 * @param {number} kodeStatus - HTTP status dari response.
 * @param {number} ms - Lama pemrosesan dalam milidetik.
 * @returns {void}
 */
function catat(kodeStatus, ms) {
  total += 1;
  status[kodeStatus] = (status[kodeStatus] || 0) + 1;
  durasi.push(ms);
  if (durasi.length > MAKS_SAMPEL) durasi.shift();
}

/**
 * Menyusun ringkasan metrik untuk GET /api/metrics.
 * @returns {Object} Total request, status, error 5xx, persentil durasi, dan memori.
 */
function ringkasan() {
  const mb = (byte) => Math.round((byte / 1024 / 1024) * 10) / 10;
  const memori = process.memoryUsage();
  return {
    uptime_detik: Math.round(process.uptime()),
    total_request: total,
    status: { ...status },
    error_5xx: Object.entries(status)
      .filter(([kode]) => Number(kode) >= 500)
      .reduce((jumlah, [, n]) => jumlah + n, 0),
    durasi_ms: {
      sampel: durasi.length,
      p50: persentil(durasi, 50),
      p95: persentil(durasi, 95),
      p99: persentil(durasi, 99),
    },
    memori_mb: { rss: mb(memori.rss), heap_terpakai: mb(memori.heapUsed) },
  };
}

module.exports = { persentil, catat, ringkasan };

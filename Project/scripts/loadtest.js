// scripts/loadtest.js
// Uji beban lewat HTTP ke server yang sedang berjalan.
// Contoh: npm run loadtest -- --requests 200 --concurrency 20 --endpoints "/health,/,/katalog"

const { parseArgs } = require('node:util');
const { persentil } = require('../utils/metrics');

const { values: opsi } = parseArgs({
  options: {
    target: { type: 'string', default: 'http://localhost:3000' },
    requests: { type: 'string', default: '200' },
    concurrency: { type: 'string', default: '20' },
    timeout: { type: 'string', default: '10000' }, // ms per request
    endpoints: { type: 'string', default: '/health,/,/katalog' },
  },
});

const angka = (nama) => {
  const n = Number(opsi[nama]);
  if (!Number.isInteger(n) || n < 1) {
    console.error(`--${nama} harus bilangan bulat minimal 1`);
    process.exit(1);
  }
  return n;
};

const jumlah = angka('requests');
const concurrency = angka('concurrency');
const batasWaktu = angka('timeout');

/**
 * Mengirim satu request GET dan mengukur durasinya sampai body selesai diterima.
 * @param {string} url - Alamat lengkap yang diuji.
 * @returns {Promise<{hasil: string, ms: number}>} HTTP status, 'timeout', atau 'gagal terhubung'.
 */
async function kirim(url) {
  const mulai = performance.now();
  let hasil;
  try {
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(batasWaktu) });
    await res.arrayBuffer();
    hasil = String(res.status);
  } catch (error) {
    hasil = error.name === 'TimeoutError' ? 'timeout' : 'gagal terhubung';
  }
  return { hasil, ms: performance.now() - mulai };
}

/**
 * Menguji satu endpoint dengan sejumlah request, paling banyak `concurrency` sekaligus.
 * @param {string} endpoint - Path yang diuji, misalnya "/health".
 * @returns {Promise<Object>} Satu baris tabel hasil.
 */
async function uji(endpoint) {
  const url = new URL(endpoint, opsi.target).href;
  const catatan = [];
  let berikutnya = 0;

  const pekerja = async () => {
    while (berikutnya < jumlah) {
      berikutnya += 1;
      catatan.push(await kirim(url));
    }
  };

  const mulai = performance.now();
  await Promise.all(Array.from({ length: Math.min(concurrency, jumlah) }, pekerja));
  const detik = (performance.now() - mulai) / 1000;

  // Persentil hanya dari request yang mendapat response
  const durasi = catatan.filter((c) => /^\d+$/.test(c.hasil)).map((c) => c.ms);
  const status = {};
  for (const c of catatan) status[c.hasil] = (status[c.hasil] || 0) + 1;
  const berhasil = catatan.filter((c) => /^[23]\d\d$/.test(c.hasil)).length;
  const ms = (p) => (durasi.length ? `${persentil(durasi, p).toFixed(1)} ms` : '-');

  return {
    Endpoint: endpoint,
    p50: ms(50),
    p95: ms(95),
    p99: ms(99),
    RPS: Number((durasi.length / detik).toFixed(1)),
    Berhasil: berhasil,
    Gagal: jumlah - berhasil,
    'HTTP Status': Object.entries(status).map(([k, n]) => `${k}: ${n}`).join(', '),
  };
}

(async () => {
  console.log(`Target         : ${opsi.target}`);
  console.log(`Jumlah request : ${jumlah} per endpoint`);
  console.log(`Concurrency    : ${concurrency}\n`);

  const daftar = opsi.endpoints.split(',').map((e) => e.trim()).filter(Boolean);
  await kirim(new URL('/health', opsi.target).href); // pemanasan, tidak dihitung

  const tabel = [];
  for (const endpoint of daftar) tabel.push(await uji(endpoint));
  console.table(tabel);

  // Versi Markdown, tinggal disalin ke dokumentasi
  const kolom = Object.keys(tabel[0]);
  console.log(`\n| ${kolom.join(' | ')} |\n|${kolom.map(() => '---').join('|')}|`);
  for (const b of tabel) console.log(`| ${kolom.map((k) => b[k]).join(' | ')} |`);
})();

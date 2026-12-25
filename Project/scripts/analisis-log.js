// scripts/analisis-log.js
// Merekap logs/app.log: jumlah per status dan error yang berulang.
// Timeout tidak tercatat di sini; jumlahnya dilihat dari hasil loadtest.

const fs = require('fs');
const path = require('path');

const berkas = process.argv[2] || path.join(__dirname, '..', 'logs', 'app.log');
if (!fs.existsSync(berkas)) {
  console.error(`File log tidak ditemukan: ${berkas}. Jalankan server dan buka beberapa halaman dulu.`);
  process.exit(1);
}

const data = [];
for (const baris of fs.readFileSync(berkas, 'utf8').split('\n')) {
  try {
    if (baris.trim()) data.push(JSON.parse(baris));
  } catch {
    // baris terpotong, misalnya karena server dimatikan saat menulis
  }
}

const hitung = (kunci, daftar) => {
  const hasil = {};
  for (const d of daftar) hasil[kunci(d)] = (hasil[kunci(d)] || 0) + 1;
  return Object.entries(hasil).sort((a, b) => b[1] - a[1]);
};

console.log(`Total request: ${data.length}`);
console.table(hitung((d) => `${Math.floor(d.status / 100)}xx`, data).map(([Status, Jumlah]) => ({ Status, Jumlah })));

const error = data.filter((d) => d.status >= 400);
if (error.length === 0) {
  console.log('Tidak ada response 4xx atau 5xx.');
} else {
  console.log('Response 4xx dan 5xx, dari yang paling sering:');
  console.table(hitung((d) => `${d.status} ${d.method} ${d.path}`, error).slice(0, 20)
    .map(([Request, Jumlah]) => ({ Request, Jumlah })));
}

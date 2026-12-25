// middlewares/logger.js
// Memberi X-Request-Id, mengukur durasi, dan mencatat setiap request sebagai satu baris JSON
// ke terminal dan ke logs/app.log.

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const metrics = require('../utils/metrics');

// Saat test, log tidak ditulis ke file
let berkas = null;
if (process.env.NODE_ENV !== 'test') {
  const folder = path.join(__dirname, '..', 'logs');
  fs.mkdirSync(folder, { recursive: true });
  berkas = fs.createWriteStream(path.join(folder, 'app.log'), { flags: 'a' });
  berkas.on('error', (err) => console.error('Gagal menulis log:', err.message));
}

const logger = (req, res, next) => {
  const mulai = process.hrtime.bigint();
  req.id = `req-${crypto.randomUUID()}`;
  res.setHeader('X-Request-Id', req.id);

  // Query string dan body sengaja tidak dicatat karena bisa berisi data pengguna
  const alamat = req.originalUrl.split('?')[0];

  // 'finish' terjadi saat response selesai dikirim
  res.on('finish', () => {
    const ms = Math.round(Number(process.hrtime.bigint() - mulai) / 1e4) / 100;
    metrics.catat(res.statusCode, ms);

    const baris = JSON.stringify({
      timestamp: new Date().toISOString(),
      request_id: req.id,
      method: req.method,
      path: alamat,
      status: res.statusCode,
      response_time_ms: ms,
    });
    console.log(baris);
    if (berkas) berkas.write(`${baris}\n`);
  });

  next();
};

module.exports = logger;

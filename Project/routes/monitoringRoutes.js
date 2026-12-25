const express = require('express');
const router = express.Router();
const sequelize = require('../config/database');
const metrics = require('../utils/metrics');

// Proses masih hidup. Tidak menyentuh database.
router.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime_detik: Math.round(process.uptime()) });
});

// Aplikasi siap melayani: database harus bisa dihubungi
router.get('/ready', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: 'ready', database: 'terhubung' });
  } catch (error) {
    console.error(`[READY] ${req.id} database tidak bisa dihubungi:`, error.message);
    res.status(503).json({ status: 'not_ready', database: 'terputus' });
  }
});

router.get('/api/metrics', (req, res) => {
  res.status(200).json(metrics.ringkasan());
});

module.exports = router;

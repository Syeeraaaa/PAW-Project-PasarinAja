const { bersihTeks } = require('../utils/sanitize');

const LEWATI = new Set(['password', 'message']); 
const MULTILINE = new Set(['deskripsi', 'pesan']);

const sanitizeBody = (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== 'object') return next();

  for (const [kunci, nilai] of Object.entries(body)) {
    if (LEWATI.has(kunci)) continue;
    if (typeof nilai === 'string') {
      body[kunci] = bersihTeks(nilai, { multiline: MULTILINE.has(kunci) });
    } else if (nilai !== null && typeof nilai === 'object') {
      return res.status(400).json({ message: 'Format input tidak valid' });
    }
  }
  next();
};

module.exports = sanitizeBody;
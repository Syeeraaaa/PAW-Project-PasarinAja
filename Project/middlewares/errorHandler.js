// middlewares/errorHandler.js
// Middleware: menangani error yang diteruskan lewat next(error) dari controller.

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Kesalahan dari sisi klien, misalnya JSON rusak, bukan kesalahan server
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'Permintaan tidak valid' });
  }

  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server' });
};

module.exports = errorHandler;
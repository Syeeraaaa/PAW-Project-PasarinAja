const telegram = require('../services/telegram.service');
const handlers = [
  require('./handlers/startHandler'),
  require('./handlers/menuHandler'),
  require('./handlers/produkHandler'),
  require('./handlers/stokHandler'),
  require('./handlers/verifikasiHandler'),
];

const mulaiBot = () => {
  const bot = telegram.mulai({ polling: true });
  if (!bot) return;

  handlers.forEach((h) => h.daftar(bot));
  bot.setMyCommands([
  { command: 'start', description: 'Mulai dan tampilkan menu' },
  { command: 'menu', description: 'Menu utama' },
  { command: 'bantuan', description: 'Bantuan' },
  ]).catch(() => {});

  bot.on('polling_error', (err) => console.error('[TELEGRAM] polling error:', err.message));
  console.log('[TELEGRAM] bot berjalan (long polling)');
};

module.exports = { mulaiBot };
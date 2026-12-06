const SCRIPT = /<(script|style)\b[\s\S]{0,}?<\/\1\s{0,}>/gi;
const TAG = /<\/?[a-zA-Z!][^>]*>/g; 
const KONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const bersihTeks = (nilai, { maks = 2000, multiline = false } = {}) => {
  if (typeof nilai !== 'string') return '';
  let t = nilai.replace(KONTROL, '').replace(SCRIPT, ' ').replace(TAG, ' ');
  t = multiline
    ? t.replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n')
    : t.replace(/\s+/g, ' ');
  return t.trim().slice(0, maks);
};


const escapeLike = (q) => q.replace(/[\\%_]/g, '\\$&');

module.exports = { bersihTeks, escapeLike };
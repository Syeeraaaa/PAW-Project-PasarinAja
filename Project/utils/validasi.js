const teksValid = (v, maks) => typeof v === 'string' && v.trim() !== '' && v.length <= maks;
const teksOpsional = (v, maks) => v === undefined || v === '' || (typeof v === 'string' && v.length <= maks);
const waValid = (v) => v === undefined || v === '' || /^\+?[0-9]{8,15}$/.test(v);

module.exports = { teksValid, teksOpsional, waValid };
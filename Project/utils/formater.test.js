import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { formatRupiah, formatTimestamp } = require('../../../utils/formatter');

describe('formatRupiah', () => {
  it('memformat angka ribuan dengan titik', () => {
    expect(formatRupiah(15000)).toBe('Rp 15.000');
    expect(formatRupiah(1250000)).toBe('Rp 1.250.000');
  });

  it('memformat angka kecil dan nol', () => {
    expect(formatRupiah(0)).toBe('Rp 0');
    expect(formatRupiah(500)).toBe('Rp 500');
  });
});

describe('formatTimestamp', () => {
  it('menghasilkan format YYYY-MM-DD HH:mm:ss', () => {
    expect(formatTimestamp(new Date())).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });

  it('memberi angka 0 di depan untuk bulan/tanggal satu digit', () => {
    const hasil = formatTimestamp(new Date(2026, 0, 5, 3, 4, 9));
    expect(hasil).toBe('2026-01-05 03:04:09');
  });
});
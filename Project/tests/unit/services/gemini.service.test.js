import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const generateContent = vi.fn();
let service;
let gemini;
let produkModel;
let umkmModel;

beforeAll(() => {
  // ganti library Gemini dengan versi palsu (tidak ada panggilan internet)
  class FakeGoogleGenAI {
    constructor() {
      this.models = { generateContent };
    }
  }
  const lib = require.resolve('@google/genai');
  require.cache[lib] = { id: lib, filename: lib, loaded: true, exports: { GoogleGenAI: FakeGoogleGenAI } };

  const svc = require.resolve('../../../services/gemini.service');
  delete require.cache[svc];
  service = require(svc);
  gemini = require('../../../config/gemini');
  produkModel = require('../../../models/productModel');
  umkmModel = require('../../../models/umkmModel');
});

const siapkanDB = () => {
  vi.spyOn(produkModel, 'searchPublic').mockResolvedValue([
    { nama: 'Keripik Singkong', kategori: 'Makanan & Minuman', harga: 15000, stok: 20, umkm: 'UMKM Test', deskripsi: 'Renyah' },
  ]);
  vi.spyOn(umkmModel, 'list').mockResolvedValue([]);
  vi.spyOn(produkModel, 'getCategories').mockReturnValue(['Makanan & Minuman', 'Kerajinan']);
};

const apiKeyAsli = process.env.GEMINI_API_KEY;
afterEach(() => {
  gemini.apiKey = apiKeyAsli;
});

describe('gemini.service tanya()', () => {
  it('mengembalikan jawaban Gemini bila sukses', async () => {
    siapkanDB();
    generateContent.mockResolvedValue({ text: 'Halo dari Gemini' });

    const hasil = await service.tanya({ pesan: 'Ada keripik?', riwayat: [], user: null });

    expect(JSON.stringify(hasil)).toContain('Halo dari Gemini');
    expect(generateContent).toHaveBeenCalledTimes(1);
    // data produk dari DB ikut dikirim ke Gemini sebagai context
    expect(JSON.stringify(generateContent.mock.calls[0][0])).toContain('Keripik Singkong');
  });

  it('error 502 bila Gemini membalas kosong', async () => {
    siapkanDB();
    generateContent.mockResolvedValue({ text: '' });
    await expect(service.tanya({ pesan: 'Halo', riwayat: [], user: null })).rejects.toMatchObject({ status: 502 });
  });

  it('error 429 bila kuota Gemini habis', async () => {
    siapkanDB();
    generateContent.mockRejectedValue(Object.assign(new Error('quota'), { status: 429 }));
    await expect(service.tanya({ pesan: 'Halo', riwayat: [], user: null })).rejects.toMatchObject({ status: 429 });
  });

  it('error 503 bila API key belum diisi (Gemini tidak dipanggil)', async () => {
    gemini.apiKey = '';
    await expect(service.tanya({ pesan: 'Halo', riwayat: [], user: null })).rejects.toMatchObject({ status: 503 });
    expect(generateContent).not.toHaveBeenCalled();
  });
});
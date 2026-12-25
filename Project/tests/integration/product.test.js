import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'node:module';
import request from 'supertest';
import { produkContoh, produkBaru } from '../fixtures/product.js';
import { admin, umkmUser } from '../fixtures/users.js';

const require = createRequire(import.meta.url);
const app = require('../../app');
const produkModel = require('../../models/productModel');
const userModel = require('../../models/userModel');

// Login lewat route asli, model user dipalsukan
const loginSebagai = async (user) => {
  vi.spyOn(userModel, 'getByUsername').mockResolvedValue(user);
  vi.spyOn(userModel, 'cekPassword').mockResolvedValue(true);
  vi.spyOn(userModel, 'getById').mockResolvedValue(user);
  const agen = request.agent(app);
  await agen.post('/login').type('form').send({ username: user.username, password: 'apa-saja' });
  return agen;
};

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {}); // diam-kan logger
});

describe('GET /api/produk', () => {
  it('200 dan mengembalikan daftar produk', async () => {
    // model dipalsukan: tidak ada query ke PostgreSQL
    for (const fn of ['getAll', 'search', 'searchPublic', 'getByCategory']) {
      vi.spyOn(produkModel, fn).mockResolvedValue([produkContoh]);
    }
    const res = await request(app).get('/api/produk');
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).toContain('Keripik Singkong');
  });
});

describe('GET /api/produk/:id', () => {
  it('200 bila produk ada', async () => {
    vi.spyOn(produkModel, 'getById').mockResolvedValue(produkContoh);
    const res = await request(app).get('/api/produk/1');
    expect(res.status).toBe(200);
    expect(res.body.nama).toBe('Keripik Singkong');
    expect(produkModel.getById).toHaveBeenCalledWith('1');
  });

  it('404 bila produk tidak ditemukan', async () => {
    vi.spyOn(produkModel, 'getById').mockResolvedValue(null);
    const res = await request(app).get('/api/produk/999');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Produk tidak ditemukan');
  });

  it('404 bila ID bukan angka (tidak sampai ke database)', async () => {
    const spy = vi.spyOn(produkModel, 'getById');
    const res = await request(app).get('/api/produk/abc');
    expect(res.status).toBe(404);
    expect(spy).not.toHaveBeenCalled();
  });

  it('500 bila database error (ditangani errorHandler)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(produkModel, 'getById').mockRejectedValue(new Error('DB mati'));
    const res = await request(app).get('/api/produk/1');
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).toContain('Terjadi kesalahan pada server');
  });
});

describe('akses tulis API produk', () => {
  it.each([
    ['post', '/api/produk'],
    ['put', '/api/produk/1'],
    ['delete', '/api/produk/1'],
  ])('401 bila belum login: %s %s', async (metode, url) => {
    const res = await request(app)[metode](url).send(produkBaru);
    expect(res.status).toBe(401);
  });

  it('403 bila login sebagai UMKM', async () => {
    const agenUmkm = await loginSebagai(umkmUser);
    const res = await agenUmkm.delete('/api/produk/1');
    expect(res.status).toBe(403);
  });

  it('400 bila JSON rusak, bukan 500', async () => {
    const res = await request(app).post('/api/produk').type('json').send('{rusak');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/produk', () => {
  let agen;
  beforeEach(async () => { agen = await loginSebagai(admin); });

  it('201 bila data valid', async () => {
    vi.spyOn(produkModel, 'create').mockResolvedValue({ id: 7, ...produkBaru });
    const res = await agen.post('/api/produk').send(produkBaru);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 7, nama: 'Tas Anyaman' });
    expect(produkModel.create).toHaveBeenCalledWith(produkBaru);
  });

  it('400 dan tidak menyimpan bila data tidak lengkap', async () => {
    const create = vi.spyOn(produkModel, 'create');
    const res = await agen.post('/api/produk').send({ nama: 'Tanpa harga' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/wajib/i);
    expect(create).not.toHaveBeenCalled();
  });

  it('400 bila harga negatif', async () => {
    const create = vi.spyOn(produkModel, 'create');
    const res = await agen.post('/api/produk').send({ ...produkBaru, harga: -500 });
    expect(res.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });
});

describe('PUT /api/produk/:id', () => {
  let agen;
  beforeEach(async () => { agen = await loginSebagai(admin); });

  it('200 bila berhasil diubah', async () => {
    vi.spyOn(produkModel, 'update').mockResolvedValue({ ...produkContoh, harga: 20000 });
    const res = await agen.put('/api/produk/1').send({ harga: 20000 });
    expect(res.status).toBe(200);
    expect(res.body.harga).toBe(20000);
  });

  it('404 bila produk tidak ada', async () => {
    vi.spyOn(produkModel, 'update').mockResolvedValue(null);
    const res = await agen.put('/api/produk/999').send({ harga: 20000 });
    expect(res.status).toBe(404);
  });

  it('400 bila harga bukan angka', async () => {
    const update = vi.spyOn(produkModel, 'update');
    const res = await agen.put('/api/produk/1').send({ harga: 'mahal' });
    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
});

describe('DELETE /api/produk/:id', () => {
  let agen;
  beforeEach(async () => { agen = await loginSebagai(admin); });

  it('200 bila berhasil dihapus', async () => {
    vi.spyOn(produkModel, 'remove').mockResolvedValue(produkContoh);
    const res = await agen.delete('/api/produk/1');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Produk berhasil dihapus');
  });

  it('404 bila produk tidak ada', async () => {
    vi.spyOn(produkModel, 'remove').mockResolvedValue(null);
    const res = await agen.delete('/api/produk/999');
    expect(res.status).toBe(404);
  });
});

describe('route yang tidak ada', () => {
  it('404', async () => {
    const res = await request(app).get('/api/tidak-ada');
    expect(res.status).toBe(404);
  });
});
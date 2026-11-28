import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { mockReq, mockRes } from '../../setup/helpers.js';
import { produkContoh, produkBaru } from '../../fixtures/product.js';
const require = createRequire(import.meta.url);
const controller = require('../../../controllers/productController');
const produkModel = require('../../../models/productModel');

describe('getApiProductById', () => {
  it('200 + data bila produk ada', async () => {
    vi.spyOn(produkModel, 'getById').mockResolvedValue(produkContoh);
    const res = mockRes();
    await controller.getApiProductById(mockReq({ params: { id: '1' } }), res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(produkContoh);
  });

  it('404 bila produk tidak ada', async () => {
    vi.spyOn(produkModel, 'getById').mockResolvedValue(null);
    const res = mockRes();
    await controller.getApiProductById(mockReq({ params: { id: '99' } }), res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Produk tidak ditemukan' });
  });

  it('error DB diteruskan ke next', async () => {
    const err = new Error('DB error');
    vi.spyOn(produkModel, 'getById').mockRejectedValue(err);
    const next = vi.fn();
    await controller.getApiProductById(mockReq({ params: { id: '1' } }), mockRes(), next);
    expect(next).toHaveBeenCalledWith(err);
  });
});

describe('createApiProduct', () => {
  it('201 bila data valid', async () => {
    vi.spyOn(produkModel, 'create').mockResolvedValue({ id: 5, ...produkBaru });
    const res = mockRes();
    await controller.createApiProduct(mockReq({ body: produkBaru }), res, vi.fn());
    expect(produkModel.create).toHaveBeenCalledWith(produkBaru);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it.each([
    ['nama kosong', { ...produkBaru, nama: '' }],
    ['kategori kosong', { ...produkBaru, kategori: undefined }],
    ['harga negatif', { ...produkBaru, harga: -1 }],
    ['harga bukan angka', { ...produkBaru, harga: 'abc' }],
    ['stok bukan angka', { ...produkBaru, stok: 'banyak' }],
  ])('400 dan tidak menyimpan bila %s', async (_label, body) => {
    const create = vi.spyOn(produkModel, 'create');
    const res = mockRes();
    await controller.createApiProduct(mockReq({ body }), res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(create).not.toHaveBeenCalled();
  });
});

describe('updateApiProduct', () => {
  it('200 bila berhasil diubah', async () => {
    vi.spyOn(produkModel, 'update').mockResolvedValue({ ...produkContoh, harga: 20000 });
    const res = mockRes();
    await controller.updateApiProduct(mockReq({ params: { id: '1' }, body: { harga: 20000 } }), res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('400 bila harga/stok bukan angka', async () => {
    const update = vi.spyOn(produkModel, 'update');
    const res = mockRes();
    await controller.updateApiProduct(mockReq({ params: { id: '1' }, body: { harga: 'x' } }), res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('404 bila produk tidak ada', async () => {
    vi.spyOn(produkModel, 'update').mockResolvedValue(null);
    const res = mockRes();
    await controller.updateApiProduct(mockReq({ params: { id: '99' }, body: { harga: 1000 } }), res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(404);
  });
});

describe('deleteApiProduct', () => {
  it('200 + pesan sukses bila berhasil dihapus', async () => {
    vi.spyOn(produkModel, 'remove').mockResolvedValue(produkContoh);
    const res = mockRes();
    await controller.deleteApiProduct(mockReq({ params: { id: '1' } }), res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Produk berhasil dihapus' });
  });

  it('404 bila produk tidak ada', async () => {
    vi.spyOn(produkModel, 'remove').mockResolvedValue(null);
    const res = mockRes();
    await controller.deleteApiProduct(mockReq({ params: { id: '99' } }), res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('error DB diteruskan ke next', async () => {
    const err = new Error('DB error');
    vi.spyOn(produkModel, 'remove').mockRejectedValue(err);
    const next = vi.fn();
    await controller.deleteApiProduct(mockReq({ params: { id: '1' } }), mockRes(), next);
    expect(next).toHaveBeenCalledWith(err);
  });
});
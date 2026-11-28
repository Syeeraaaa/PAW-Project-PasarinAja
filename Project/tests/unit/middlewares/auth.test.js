import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { mockReq, mockRes } from '../../setup/helpers.js';
import { admin, umkmUser, umkmDisetujui, umkmMenunggu } from '../../fixtures/users.js';
const require = createRequire(import.meta.url);
const auth = require('../../../middlewares/auth');
const userModel = require('../../../models/userModel');
const umkmModel = require('../../../models/umkmModel');

describe('muatUser', () => {
  it('req.user = null bila belum login (tanpa query DB)', async () => {
    const spy = vi.spyOn(userModel, 'getById');
    const req = mockReq();
    const res = mockRes();
    const next = vi.fn();
    await auth.muatUser(req, res, next);
    expect(req.user).toBeNull();
    expect(res.locals.user).toBeNull();
    expect(spy).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith();
  });

  it('memuat user dari session', async () => {
    vi.spyOn(userModel, 'getById').mockResolvedValue(admin);
    const req = mockReq({ session: { userId: 1 } });
    const res = mockRes();
    await auth.muatUser(req, res, vi.fn());
    expect(req.user).toEqual(admin);
    expect(res.locals.user).toEqual(admin);
  });

  it('menghapus userId dari session bila akun sudah tidak ada', async () => {
    vi.spyOn(userModel, 'getById').mockResolvedValue(null);
    const req = mockReq({ session: { userId: 99 } });
    await auth.muatUser(req, mockRes(), vi.fn());
    expect(req.session.userId).toBeUndefined();
  });

  it('meneruskan error DB ke next(error)', async () => {
    const err = new Error('DB mati');
    vi.spyOn(userModel, 'getById').mockRejectedValue(err);
    const next = vi.fn();
    await auth.muatUser(mockReq({ session: { userId: 1 } }), mockRes(), next);
    expect(next).toHaveBeenCalledWith(err);
  });
});

describe('wajibRole', () => {
  it('redirect ke /login bila belum login', () => {
    const res = mockRes();
    const next = vi.fn();
    auth.wajibRole('admin')({ user: null }, res, next);
    expect(res.redirect).toHaveBeenCalledWith('/login');
    expect(next).not.toHaveBeenCalled();
  });

  it('403 bila role tidak sesuai', () => {
    const res = mockRes();
    const next = vi.fn();
    auth.wajibRole('admin')({ user: umkmUser }, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('lanjut (next) bila role sesuai', () => {
    const next = vi.fn();
    auth.wajibRole('admin')({ user: admin }, mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe('muatUmkm', () => {
  it('req.umkm = null bila user belum punya umkm_id', async () => {
    const req = { user: admin };
    await auth.muatUmkm(req, mockRes(), vi.fn());
    expect(req.umkm).toBeNull();
  });

  it('memuat UMKM milik user', async () => {
    vi.spyOn(umkmModel, 'getById').mockResolvedValue(umkmDisetujui);
    const req = { user: umkmUser };
    await auth.muatUmkm(req, mockRes(), vi.fn());
    expect(umkmModel.getById).toHaveBeenCalledWith(10);
    expect(req.umkm).toEqual(umkmDisetujui);
  });
});

describe('wajibUmkmDisetujui', () => {
  it('lanjut bila UMKM berstatus disetujui', () => {
    const next = vi.fn();
    auth.wajibUmkmDisetujui({ umkm: umkmDisetujui }, mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it.each([[umkmMenunggu], [null]])('redirect ke dashboard bila UMKM = %o', (umkm) => {
    const res = mockRes();
    const next = vi.fn();
    auth.wajibUmkmDisetujui({ umkm }, res, next);
    expect(res.redirect).toHaveBeenCalledWith('/umkm/dashboard');
    expect(next).not.toHaveBeenCalled();
  });
});
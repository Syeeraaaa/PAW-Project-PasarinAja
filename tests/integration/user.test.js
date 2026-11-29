import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'node:module';
import request from 'supertest';
import { admin } from '../fixtures/users.js';

const require = createRequire(import.meta.url);
const app = require('../../app');
const userModel = require('../../models/userModel');

const dataValid = { username: 'budi_umkm', email: 'budi@test.com', password: 'rahasia123' };

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(userModel, 'getByUsername').mockResolvedValue(null);
  vi.spyOn(userModel, 'getByEmail').mockResolvedValue(null);
});

describe('GET /register', () => {
  it('200 dan menampilkan form registrasi', async () => {
    const res = await request(app).get('/register');
    expect(res.status).toBe(200);
    expect(res.text).toContain('<form');
  });
});

describe('POST /register', () => {
  it('berhasil: redirect ke /login?daftar=1 dan role selalu umkm', async () => {
    const create = vi.spyOn(userModel, 'create').mockResolvedValue({ id: 3, ...dataValid, role: 'umkm' });
    const res = await request(app)
      .post('/register')
      .type('form')
      .send({ ...dataValid, role: 'admin' }); // percobaan menyisipkan role admin
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login?daftar=1');
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].role).toBe('umkm');
  });

  it.each([
    ['username mengandung spasi/huruf besar', { ...dataValid, username: 'Budi Santoso' }],
    ['username terlalu pendek', { ...dataValid, username: 'ab' }],
    ['password kurang dari 8 karakter', { ...dataValid, password: '123' }],
    ['email tidak valid', { ...dataValid, email: 'bukan-email' }],
  ])('ditolak dan tidak menyimpan: %s', async (_label, body) => {
    const create = vi.spyOn(userModel, 'create');
    const res = await request(app).post('/register').type('form').send(body);
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
    expect(create).not.toHaveBeenCalled();
  });

  it('ditolak bila username sudah dipakai', async () => {
    userModel.getByUsername.mockResolvedValue(admin);
    const create = vi.spyOn(userModel, 'create');
    const res = await request(app).post('/register').type('form').send({ ...dataValid, username: 'admin' });
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(create).not.toHaveBeenCalled();
  });
});
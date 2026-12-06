import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'node:module';
import request from 'supertest';
import { admin, umkmUser } from '../fixtures/users.js';

const require = createRequire(import.meta.url);
const app = require('../../app');
const userModel = require('../../models/userModel');

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

describe('GET /login', () => {
  it('200 dan menampilkan halaman login', async () => {
    const res = await request(app).get('/login');
    expect(res.status).toBe(200);
    expect(res.text).toContain('<form');
  });
});

describe('POST /login', () => {
  it('401 bila password salah', async () => {
    vi.spyOn(userModel, 'getByUsername').mockResolvedValue(admin);
    vi.spyOn(userModel, 'cekPassword').mockResolvedValue(false);
    const res = await request(app).post('/login').type('form').send({ username: 'admin', password: 'salah' });
    expect(res.status).toBe(401);
    expect(res.text).toContain('Username atau password salah');
    expect(res.headers['set-cookie']).toBeUndefined(); // belum ada session
  });

  it('401 dengan pesan yang sama bila username tidak terdaftar', async () => {
    vi.spyOn(userModel, 'getByUsername').mockResolvedValue(null);
    const cek = vi.spyOn(userModel, 'cekPassword');
    const res = await request(app).post('/login').type('form').send({ username: 'hantu', password: 'apa-saja' });
    expect(res.status).toBe(401);
    expect(res.text).toContain('Username atau password salah');
    expect(cek).not.toHaveBeenCalled();
  });

  it('admin berhasil login: redirect ke /admin/dashboard + cookie session', async () => {
    vi.spyOn(userModel, 'getByUsername').mockResolvedValue(admin);
    vi.spyOn(userModel, 'cekPassword').mockResolvedValue(true);
    const res = await request(app).post('/login').type('form').send({ username: 'Admin', password: 'admin12345' });
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/admin/dashboard');
    expect(res.headers['set-cookie']).toBeDefined();
    expect(userModel.getByUsername).toHaveBeenCalledWith('admin'); // username diubah ke huruf kecil
  });

  it('UMKM berhasil login: redirect ke /umkm/dashboard', async () => {
    vi.spyOn(userModel, 'getByUsername').mockResolvedValue(umkmUser);
    vi.spyOn(userModel, 'cekPassword').mockResolvedValue(true);
    const res = await request(app).post('/login').type('form').send({ username: 'umkm', password: 'umkm12345' });
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/umkm/dashboard');
  });
});

describe('proteksi route (middleware + session)', () => {
  it('belum login mengakses /admin/dashboard: redirect ke /login', async () => {
    const res = await request(app).get('/admin/dashboard');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  it('login sebagai UMKM lalu buka /admin/dashboard: 403', async () => {
    vi.spyOn(userModel, 'getByUsername').mockResolvedValue(umkmUser);
    vi.spyOn(userModel, 'cekPassword').mockResolvedValue(true);
    vi.spyOn(userModel, 'getById').mockResolvedValue(umkmUser);

    const agent = request.agent(app); // agent menyimpan cookie session
    await agent.post('/login').type('form').send({ username: 'umkm', password: 'umkm12345' });

    const res = await agent.get('/admin/dashboard');
    expect(res.status).toBe(403);
  });
});
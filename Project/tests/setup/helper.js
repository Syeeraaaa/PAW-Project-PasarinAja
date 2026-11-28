import { vi } from 'vitest';

// req/res palsu untuk menguji controller dan middleware tanpa server
export const mockRes = () => {
  const res = { locals: {} };
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  res.redirect = vi.fn().mockReturnValue(res);
  res.render = vi.fn().mockReturnValue(res);
  return res;
};

export const mockReq = (overrides = {}) => ({
  body: {},
  params: {},
  query: {},
  session: {},
  ip: '127.0.0.1',
  ...overrides,
});
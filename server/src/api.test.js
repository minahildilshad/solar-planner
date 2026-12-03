import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { openDb } from './db.js';
import { createApp } from './app.js';

let db, app;

beforeEach(async () => {
  process.env.ADMIN_PASSWORD = 'secret123';
  db = await openDb(':memory:'); // a fresh throwaway database for every test
  app = createApp(db);
});
afterEach(() => db.close());

const good = { mode: 'units', amount: 500, systemType: 'on-grid' };

describe('POST /api/calculate', () => {
  it('returns a result using the stored assumptions', async () => {
    const res = await request(app).post('/api/calculate').send(good);
    expect(res.status).toBe(200);
    expect(res.body.panels).toBeGreaterThan(0);
    expect(res.body.totalCost).toBeGreaterThan(0);
    expect(res.body.timeline).toHaveLength(16);
  });

  it('returns 400 with a message for bad input', async () => {
    const res = await request(app).post('/api/calculate').send({ ...good, amount: -1 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/amount/);
  });

  it('returns 400 when the body is missing', async () => {
    const res = await request(app).post('/api/calculate');
    expect(res.status).toBe(400);
  });

  it('returns 400 for broken JSON', async () => {
    const res = await request(app).post('/api/calculate').set('Content-Type', 'application/json').send('{oops');
    expect(res.status).toBe(400);
  });
});

describe('admin routes', () => {
  const auth = { 'x-admin-password': 'secret123' };

  it('refuse requests with no password', async () => {
    expect((await request(app).get('/api/admin/assumptions')).status).toBe(401);
  });
  it('refuse a wrong password', async () => {
    const res = await request(app).get('/api/admin/assumptions').set('x-admin-password', 'nope');
    expect(res.status).toBe(401);
  });
  it('are disabled when ADMIN_PASSWORD is not set', async () => {
    delete process.env.ADMIN_PASSWORD;
    const res = await request(app).get('/api/admin/assumptions').set('x-admin-password', '');
    expect(res.status).toBe(503);
  });
  it('list assumptions with the right password', async () => {
    const res = await request(app).get('/api/admin/assumptions').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.find((r) => r.key === 'panelPricePerWatt')).toBeDefined();
  });

  it('an edit changes the next calculation', async () => {
    const before = await request(app).post('/api/calculate').send(good);
    const put = await request(app).put('/api/admin/assumptions/panelPricePerWatt').set(auth).send({ value: 90 });
    expect(put.status).toBe(200);
    const after = await request(app).post('/api/calculate').send(good);
    expect(after.body.totalCost).toBeGreaterThan(before.body.totalCost);
  });

  it('PUT needs the password too', async () => {
    const res = await request(app).put('/api/admin/assumptions/panelPricePerWatt').send({ value: 1 });
    expect(res.status).toBe(401);
  });
  it('rejects an unknown key', async () => {
    const res = await request(app).put('/api/admin/assumptions/nope').set(auth).send({ value: 1 });
    expect(res.status).toBe(404);
  });
  it('rejects non-numbers and negatives', async () => {
    const put = (value) => request(app).put('/api/admin/assumptions/panelPricePerWatt').set(auth).send({ value });
    expect((await put('50')).status).toBe(400);
    expect((await put(-5)).status).toBe(400);
    expect((await put(null)).status).toBe(400);
  });
  it('rejects zero for a divisor like sun hours', async () => {
    const res = await request(app).put('/api/admin/assumptions/sunHoursPerDay').set(auth).send({ value: 0 });
    expect(res.status).toBe(400);
  });
  it('rejects a fraction above 1', async () => {
    const res = await request(app).put('/api/admin/assumptions/performanceRatio').set(auth).send({ value: 1.5 });
    expect(res.status).toBe(400);
  });
});

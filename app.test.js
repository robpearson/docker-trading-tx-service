const request = require('supertest');
const { createApp } = require('./app');

describe('Trading Tx Service', () => {
  const app = createApp();

  test('GET /health reports healthy', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Healthy');
  });

  test('GET /transactions returns the seeded transactions', async () => {
    const res = await request(app).get('/transactions');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(3);
  });

  test('GET /transactions?status=pending returns only pending transactions', async () => {
    const res = await request(app).get('/transactions?status=pending');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every(t => t.status === 'PENDING')).toBe(true);
  });

  test('GET /transactions/:id returns 404 for an unknown id', async () => {
    const res = await request(app).get('/transactions/TX-0000');
    expect(res.status).toBe(404);
  });

  test('POST /trade creates a pending transaction', async () => {
    const res = await request(app).post('/trade').send({ pair: 'AUD/NZD', side: 'buy', amount: 1000 });
    expect(res.status).toBe(201);
    expect(res.body.side).toBe('BUY');
    expect(res.body.status).toBe('PENDING');
  });

  test('POST /trade rejects incomplete requests', async () => {
    const res = await request(app).post('/trade').send({ pair: 'AUD/NZD' });
    expect(res.status).toBe(400);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';

test('GET /api/health returns ok status', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.service, 'travel-with-me-api');
});

test('POST /api/auth/register rejects invalid body via Zod validation', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'A', email: 'not-an-email', password: '123' });
  assert.equal(res.status, 400);
  assert.equal(res.body.message, 'Validation failed');
});

test('GET /api/auth/me blocks unauthenticated request', async () => {
  const res = await request(app).get('/api/auth/me');
  assert.equal(res.status, 401);
});

test('GET /api/admin/stats blocks unauthenticated request', async () => {
  const res = await request(app).get('/api/admin/stats');
  assert.equal(res.status, 401);
});

test('POST /api/chat validates empty message', async () => {
  const res = await request(app).post('/api/chat').send({ message: '' });
  assert.equal(res.status, 400);
});

test('POST /api/chat answers Kochi to Munnar transport question from database', async () => {
  const res = await request(app)
    .post('/api/chat')
    .send({ message: 'How can I travel from Kochi to Munnar?' });
  assert.equal(res.status, 200);
  assert.match(res.body.reply, /130/);
  assert.match(res.body.reply, /unverified|Not verified/i);
});

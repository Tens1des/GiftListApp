import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { app } from '../server.js';

test('GET /health returns ok', async () => {
  const res = await request(app).get('/health');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body?.ok, true);
});

test('POST /api/auth/register requires email and password', async () => {
  const res = await request(app).post('/api/auth/register').send({});
  assert.strictEqual(res.status, 400);
  assert.ok(res.body?.error);
});

test('POST /api/auth/register creates user and returns token', async () => {
  const email = `test-${Date.now()}@example.com`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email, password: 'pass123' });
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.token);
  assert.strictEqual(res.body.email, email);
  assert.ok(res.body.userId);
});

test('POST /api/auth/register duplicate email returns 409', async () => {
  const email = `dup-${Date.now()}@example.com`;
  await request(app).post('/api/auth/register').send({ email, password: 'a' });
  const res = await request(app).post('/api/auth/register').send({ email, password: 'b' });
  assert.strictEqual(res.status, 409);
});

test('POST /api/auth/login requires email and password', async () => {
  const res = await request(app).post('/api/auth/login').send({});
  assert.strictEqual(res.status, 400);
});

test('POST /api/auth/login invalid credentials returns 401', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'nonexistent@x.com', password: 'wrong' });
  assert.strictEqual(res.status, 401);
});

test('POST /api/auth/login returns token for valid user', async () => {
  const email = `login-${Date.now()}@example.com`;
  await request(app).post('/api/auth/register').send({ email, password: 'secret' });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'secret' });
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.token);
  assert.strictEqual(res.body.email, email);
});

test('GET /api/auth/me without token returns 401', async () => {
  const res = await request(app).get('/api/auth/me');
  assert.strictEqual(res.status, 401);
});

test('GET /api/auth/me with valid token returns user', async () => {
  const email = `me-${Date.now()}@example.com`;
  const reg = await request(app).post('/api/auth/register').send({ email, password: 'p' });
  const token = reg.body.token;
  const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.email, email);
  assert.ok(res.body.id);
});

test('GET /api/lists without token returns 401', async () => {
  const res = await request(app).get('/api/lists');
  assert.strictEqual(res.status, 401);
});

test('GET /api/lists with token returns empty array', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `lists-${Date.now()}@x.com`,
    password: 'p',
  });
  const res = await request(app)
    .get('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`);
  assert.strictEqual(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.strictEqual(res.body.length, 0);
});

test('POST /api/lists creates list', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `list-create-${Date.now()}@x.com`,
    password: 'p',
  });
  const token = reg.body.token;
  const res = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Birthday', occasion: 'Birthday' });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.title, 'Birthday');
  assert.strictEqual(res.body.occasion, 'Birthday');
  assert.ok(res.body.id);
  assert.ok(res.body.shareId);
});

test('POST /api/lists without title returns 400', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `list-400-${Date.now()}@x.com`,
    password: 'p',
  });
  const res = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ occasion: 'X' });
  assert.strictEqual(res.status, 400);
});

test('GET /api/lists/:id returns list with items', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `list-get-${Date.now()}@x.com`,
    password: 'p',
  });
  const token = reg.body.token;
  const created = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'My List' });
  const listId = created.body.id;
  const res = await request(app)
    .get(`/api/lists/${listId}`)
    .set('Authorization', `Bearer ${token}`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.id, listId);
  assert.strictEqual(res.body.title, 'My List');
  assert.ok(Array.isArray(res.body.items));
});

test('GET /api/lists/:id wrong id returns 404', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `list-404-${Date.now()}@x.com`,
    password: 'p',
  });
  const res = await request(app)
    .get('/api/lists/nonexistent-id')
    .set('Authorization', `Bearer ${reg.body.token}`);
  assert.strictEqual(res.status, 404);
});

test('PATCH /api/lists/:id updates list', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `list-patch-${Date.now()}@x.com`,
    password: 'p',
  });
  const token = reg.body.token;
  const created = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Original' });
  const res = await request(app)
    .patch(`/api/lists/${created.body.id}`)
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Updated' });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.title, 'Updated');
});

test('DELETE /api/lists/:id returns 204', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `list-del-${Date.now()}@x.com`,
    password: 'p',
  });
  const token = reg.body.token;
  const created = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'To Delete' });
  const res = await request(app)
    .delete(`/api/lists/${created.body.id}`)
    .set('Authorization', `Bearer ${token}`);
  assert.strictEqual(res.status, 204);
});

test('POST /api/items requires listId and title', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `item-400-${Date.now()}@x.com`,
    password: 'p',
  });
  const res = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ listId: 'some-id' });
  assert.strictEqual(res.status, 400);
});

test('POST /api/items creates item', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `item-create-${Date.now()}@x.com`,
    password: 'p',
  });
  const token = reg.body.token;
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'List' });
  const res = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${token}`)
    .send({ listId: list.body.id, title: 'Item', price: 100 });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.title, 'Item');
  assert.strictEqual(res.body.listId, list.body.id);
  assert.strictEqual(res.body.price, 100);
});

test('GET /api/share/by/:shareId returns list without auth', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `share-${Date.now()}@x.com`,
    password: 'p',
  });
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ title: 'Shared List' });
  const shareId = list.body.shareId;
  const res = await request(app).get(`/api/share/by/${shareId}`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.title, 'Shared List');
  assert.strictEqual(res.body.shareId, shareId);
  assert.ok(Array.isArray(res.body.items));
});

test('GET /api/share/by/:shareId invalid shareId returns 404', async () => {
  const res = await request(app).get('/api/share/by/invalid-share-id');
  assert.strictEqual(res.status, 404);
});

test('POST /api/share/by/:shareId/reserve/:itemId reserves item', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `reserve-${Date.now()}@x.com`,
    password: 'p',
  });
  const token = reg.body.token;
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'L' });
  const item = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${token}`)
    .send({ listId: list.body.id, title: 'Gift' });
  const shareId = list.body.shareId;
  const res = await request(app)
    .post(`/api/share/by/${shareId}/reserve/${item.body.id}`)
    .send({ guestName: 'Alice' });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.reserved, true);
});

test('POST /api/share/by/:shareId/contribute/:itemId requires valid amount', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `contrib-${Date.now()}@x.com`,
    password: 'p',
  });
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ title: 'L' });
  const item = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ listId: list.body.id, title: 'G' });
  const res = await request(app)
    .post(`/api/share/by/${list.body.shareId}/contribute/${item.body.id}`)
    .send({ amount: -5 });
  assert.strictEqual(res.status, 400);
});

test('POST /api/share/by/:shareId/contribute/:itemId accepts amount', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `contrib-ok-${Date.now()}@x.com`,
    password: 'p',
  });
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ title: 'L' });
  const item = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ listId: list.body.id, title: 'G' });
  const res = await request(app)
    .post(`/api/share/by/${list.body.shareId}/contribute/${item.body.id}`)
    .send({ amount: 50 });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.contributed, true);
  assert.strictEqual(res.body.total, 50);
});

test('POST /api/share/by/:shareId/contribute/:itemId rejects overflow over item price', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `contrib-overflow-${Date.now()}@x.com`,
    password: 'p',
  });
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ title: 'L' });
  const item = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ listId: list.body.id, title: 'G', price: 100 });
  await request(app)
    .post(`/api/share/by/${list.body.shareId}/contribute/${item.body.id}`)
    .send({ amount: 60 });
  const res = await request(app)
    .post(`/api/share/by/${list.body.shareId}/contribute/${item.body.id}`)
    .send({ amount: 50 });
  assert.strictEqual(res.status, 400);
  assert.ok(res.body?.error?.includes('exceed'));
});

test('DELETE /api/items/:id returns 409 when item has contributions', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `del-409-${Date.now()}@x.com`,
    password: 'p',
  });
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ title: 'L' });
  const item = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ listId: list.body.id, title: 'G' });
  await request(app)
    .post(`/api/share/by/${list.body.shareId}/contribute/${item.body.id}`)
    .send({ amount: 10 });
  const res = await request(app)
    .delete(`/api/items/${item.body.id}`)
    .set('Authorization', `Bearer ${reg.body.token}`);
  assert.strictEqual(res.status, 409);
  assert.ok(res.body?.error);
});

test('POST /api/share/by/:shareId/unreserve/:itemId without token returns 401', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `unreserve-${Date.now()}@x.com`,
    password: 'p',
  });
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ title: 'L' });
  const item = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ listId: list.body.id, title: 'G' });
  await request(app).post(`/api/share/by/${list.body.shareId}/reserve/${item.body.id}`).send({ guestName: 'Guest' });
  const res = await request(app).post(`/api/share/by/${list.body.shareId}/unreserve/${item.body.id}`);
  assert.strictEqual(res.status, 401);
});

test('POST /api/share/by/:shareId/unreserve/:itemId as list owner returns 200', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    email: `unreserve-owner-${Date.now()}@x.com`,
    password: 'p',
  });
  const list = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ title: 'L' });
  const item = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${reg.body.token}`)
    .send({ listId: list.body.id, title: 'G' });
  await request(app).post(`/api/share/by/${list.body.shareId}/reserve/${item.body.id}`).send({ guestName: 'Guest' });
  const res = await request(app)
    .post(`/api/share/by/${list.body.shareId}/unreserve/${item.body.id}`)
    .set('Authorization', `Bearer ${reg.body.token}`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.unreserved, true);
});

test('POST /api/fetch-url requires url', async () => {
  const res = await request(app).post('/api/fetch-url').send({});
  assert.strictEqual(res.status, 400);
});

test('POST /api/fetch-url invalid url returns 400', async () => {
  const res = await request(app).post('/api/fetch-url').send({ url: 'not-a-url' });
  assert.strictEqual(res.status, 400);
});

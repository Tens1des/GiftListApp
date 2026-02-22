import { Router } from 'express';
import { nanoid } from 'nanoid';
import db from '../db.js';
import { verifyToken } from '../auth.js';
import { getItemsForList } from './lists.js';

const router = Router();

router.get('/by/:shareId', async (req, res) => {
  const list = await db.get(
    'SELECT id, title, occasion, shareId, createdAt FROM lists WHERE shareId = ?',
    [req.params.shareId]
  );
  if (!list) return res.status(404).json({ error: 'List not found' });
  list.items = await getItemsForList(list.id, false);
  res.json(list);
});

router.post('/by/:shareId/reserve/:itemId', async (req, res) => {
  const list = await db.get('SELECT id FROM lists WHERE shareId = ?', [req.params.shareId]);
  if (!list) return res.status(404).json({ error: 'List not found' });
  const item = await db.get('SELECT id FROM items WHERE id = ? AND listId = ?', [req.params.itemId, list.id]);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  const existing = await db.get('SELECT id FROM reservations WHERE itemId = ?', [req.params.itemId]);
  if (existing) return res.status(409).json({ error: 'Already reserved' });

  const auth = req.headers.authorization;
  const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null;
  const payload = token ? verifyToken(token) : null;
  const userId = payload?.userId ?? null;
  const guestName = (req.body && req.body.guestName) || null;

  const id = nanoid();
  await db.run(
    'INSERT INTO reservations (id, itemId, userId, guestName, createdAt) VALUES (?, ?, ?, ?, ?)',
    [id, req.params.itemId, userId, guestName, Date.now()]
  );
  const emit = req.app.locals.emitListUpdate;
  if (typeof emit === 'function') await emit(req.params.shareId);
  res.status(201).json({ reserved: true });
});

router.post('/by/:shareId/contribute/:itemId', async (req, res) => {
  const list = await db.get('SELECT id FROM lists WHERE shareId = ?', [req.params.shareId]);
  if (!list) return res.status(404).json({ error: 'List not found' });
  const item = await db.get('SELECT id, price FROM items WHERE id = ? AND listId = ?', [req.params.itemId, list.id]);
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const amount = Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: 'Valid amount required' });

  const auth = req.headers.authorization;
  const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null;
  const payload = token ? verifyToken(token) : null;
  const userId = payload?.userId ?? null;
  const guestName = (req.body && req.body.guestName) || null;

  const id = nanoid();
  await db.run(
    'INSERT INTO contributions (id, itemId, userId, guestName, amount, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [id, req.params.itemId, userId, guestName, amount, Date.now()]
  );
  const sum = await db.get('SELECT COALESCE(SUM(amount), 0) AS total FROM contributions WHERE itemId = ?', [req.params.itemId]);
  const emit = req.app.locals.emitListUpdate;
  if (typeof emit === 'function') await emit(req.params.shareId);
  res.status(201).json({ contributed: true, total: sum?.total ?? 0 });
});

export default router;

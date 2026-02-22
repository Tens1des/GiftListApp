import { Router } from 'express';
import { nanoid } from 'nanoid';
import db from '../db.js';
import { authMiddleware } from '../auth.js';

const router = Router();

async function getItemsForList(listId, forOwner) {
  const items = await db.all(
    'SELECT id, listId, title, url, price, imageUrl, createdAt FROM items WHERE listId = ? ORDER BY createdAt',
    [listId]
  );
  for (const item of items) {
    const reserved = await db.get('SELECT 1 FROM reservations WHERE itemId = ?', [item.id]);
    item.reserved = !!reserved;
    if (!forOwner) {
      const res = await db.get('SELECT guestName FROM reservations WHERE itemId = ?', [item.id]);
      item.reservedBy = res?.guestName ?? (res ? 'Кто-то' : null);
    }
    const sum = await db.get('SELECT COALESCE(SUM(amount), 0) AS total FROM contributions WHERE itemId = ?', [item.id]);
    item.contributedTotal = sum?.total ?? 0;
  }
  return items;
}

router.use(authMiddleware);

router.get('/', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const lists = await db.all(
    'SELECT id, userId, title, occasion, shareId, createdAt FROM lists WHERE userId = ? ORDER BY createdAt DESC',
    [req.userId]
  );
  res.json(lists);
});

router.post('/', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const { title, occasion } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Title required' });
  const id = nanoid();
  const shareId = nanoid(10);
  const createdAt = Date.now();
  await db.run(
    'INSERT INTO lists (id, userId, title, occasion, shareId, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [id, req.userId, title, occasion || null, shareId, createdAt]
  );
  const list = await db.get('SELECT id, userId, title, occasion, shareId, createdAt FROM lists WHERE id = ?', [id]);
  res.status(201).json(list);
});

router.get('/:id', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const list = await db.get(
    'SELECT id, userId, title, occasion, shareId, createdAt FROM lists WHERE id = ? AND userId = ?',
    [req.params.id, req.userId]
  );
  if (!list) return res.status(404).json({ error: 'List not found' });
  list.items = await getItemsForList(list.id, true);
  res.json(list);
});

router.patch('/:id', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const { title, occasion } = req.body || {};
  const list = await db.get('SELECT id FROM lists WHERE id = ? AND userId = ?', [req.params.id, req.userId]);
  if (!list) return res.status(404).json({ error: 'List not found' });
  if (title !== undefined) await db.run('UPDATE lists SET title = ? WHERE id = ?', [title, req.params.id]);
  if (occasion !== undefined) await db.run('UPDATE lists SET occasion = ? WHERE id = ?', [occasion, req.params.id]);
  const updated = await db.get('SELECT id, userId, title, occasion, shareId, createdAt FROM lists WHERE id = ?', [req.params.id]);
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const list = await db.get('SELECT id FROM lists WHERE id = ? AND userId = ?', [req.params.id, req.userId]);
  if (!list) return res.status(404).json({ error: 'List not found' });
  await db.run('DELETE FROM lists WHERE id = ?', [req.params.id]);
  res.status(204).send();
});

export default router;
export { getItemsForList };

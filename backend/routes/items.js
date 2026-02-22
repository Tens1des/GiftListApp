import { Router } from 'express';
import { nanoid } from 'nanoid';
import db from '../db.js';
import { authMiddleware } from '../auth.js';

const router = Router();

async function ensureListOwner(listId, userId) {
  const list = await db.get('SELECT id, userId FROM lists WHERE id = ?', [listId]);
  if (!list || list.userId !== userId) return null;
  return list;
}

router.use(authMiddleware);

router.post('/', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const { listId, title, url, price, imageUrl } = req.body || {};
  if (!listId || !title) return res.status(400).json({ error: 'listId and title required' });
  if (!(await ensureListOwner(listId, req.userId))) return res.status(404).json({ error: 'List not found' });
  const id = nanoid();
  const createdAt = Date.now();
  await db.run(
    'INSERT INTO items (id, listId, title, url, price, imageUrl, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, listId, title, url || null, price ?? null, imageUrl || null, createdAt]
  );
  const item = await db.get('SELECT id, listId, title, url, price, imageUrl, createdAt FROM items WHERE id = ?', [id]);
  res.status(201).json(item);
});

router.patch('/:id', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const { title, url, price, imageUrl } = req.body || {};
  const item = await db.get('SELECT id, listId FROM items WHERE id = ?', [req.params.id]);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (!(await ensureListOwner(item.listId, req.userId))) return res.status(404).json({ error: 'List not found' });
  if (title !== undefined) await db.run('UPDATE items SET title = ? WHERE id = ?', [title, req.params.id]);
  if (url !== undefined) await db.run('UPDATE items SET url = ? WHERE id = ?', [url, req.params.id]);
  if (price !== undefined) await db.run('UPDATE items SET price = ? WHERE id = ?', [price, req.params.id]);
  if (imageUrl !== undefined) await db.run('UPDATE items SET imageUrl = ? WHERE id = ?', [imageUrl, req.params.id]);
  const updated = await db.get('SELECT id, listId, title, url, price, imageUrl, createdAt FROM items WHERE id = ?', [req.params.id]);
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const item = await db.get('SELECT id, listId FROM items WHERE id = ?', [req.params.id]);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (!(await ensureListOwner(item.listId, req.userId))) return res.status(404).json({ error: 'List not found' });
  const contrib = await db.get('SELECT 1 FROM contributions WHERE itemId = ?', [req.params.id]);
  if (contrib) {
    return res.status(409).json({
      error: 'Item has contributions; delete or move them first, or contact support',
    });
  }
  await db.run('DELETE FROM items WHERE id = ?', [req.params.id]);
  res.status(204).send();
});

export default router;

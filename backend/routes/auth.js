import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import db from '../db.js';
import { signToken, authMiddleware } from '../auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  const id = nanoid();
  const passwordHash = bcrypt.hashSync(password, 10);
  const createdAt = Date.now();
  try {
    await db.run(
      'INSERT INTO users (id, email, passwordHash, createdAt) VALUES (?, ?, ?, ?)',
      [id, email.toLowerCase(), passwordHash, createdAt]
    );
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE' || e.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    throw e;
  }
  const token = signToken({ userId: id });
  res.json({ token, userId: id, email: email.toLowerCase() });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  const user = await db.get('SELECT id, passwordHash FROM users WHERE email = ?', [email.toLowerCase()]);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = signToken({ userId: user.id });
  res.json({ token, userId: user.id, email: email.toLowerCase() });
});

router.get('/me', authMiddleware, async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
  const user = await db.get('SELECT id, email, createdAt FROM users WHERE id = ?', [req.userId]);
  if (!user) return res.status(401).json({ error: 'User not found' });
  res.json(user);
});

export default router;

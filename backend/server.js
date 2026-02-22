import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import db from './db.js';
import { getItemsForList } from './routes/lists.js';
import authRoutes from './routes/auth.js';
import listRoutes from './routes/lists.js';
import itemRoutes from './routes/items.js';
import shareRoutes from './routes/share.js';
import scrapeRoutes from './routes/scrape.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: '*' },
});

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/share', shareRoutes);
app.use('/api', scrapeRoutes);

app.get('/health', (_, res) => res.json({ ok: true }));

async function emitListUpdate(shareId) {
  const list = await db.get('SELECT id FROM lists WHERE shareId = ?', [shareId]);
  if (!list) return;
  const listRow = await db.get('SELECT id, title, occasion, shareId, createdAt FROM lists WHERE id = ?', [list.id]);
  const items = await getItemsForList(list.id, false);
  io.to(`list:${shareId}`).emit('list:updated', { list: listRow, items });
}

io.on('connection', (socket) => {
  socket.on('subscribe', (shareId) => {
    if (shareId) socket.join(`list:${shareId}`);
  });
  socket.on('unsubscribe', (shareId) => {
    if (shareId) socket.leave(`list:${shareId}`);
  });
});

app.locals.emitListUpdate = emitListUpdate;

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

await db.init();
if (process.env.NODE_ENV !== 'test') {
  httpServer.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
    if (process.env.DATABASE_URL) console.log('Using PostgreSQL (Supabase)');
    else console.log('Using SQLite');
  });
}

export { app, io, emitListUpdate };

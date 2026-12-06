import express from 'express';
import { validateEntry } from './validation.js';

export function createApp({ entryRepository, eventBus }) {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  app.get('/api/entries', async (_req, res, next) => {
    try {
      res.json(await entryRepository.list());
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/entries', async (req, res, next) => {
    const { value, error } = validateEntry(req.body);
    if (error) return res.status(400).json({ error });
    try {
      const saved = await entryRepository.upsert(value);
      eventBus.publish(saved);
      res.json(saved);
    } catch (err) {
      next(err);
    }
  });

  // Live updates: each upsert is pushed to connected clients as a Server-Sent Event.
  app.get('/api/entries/stream', (req, res) => {
    res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.flushHeaders();
    res.write(': connected\n\n');

    const unsubscribe = eventBus.subscribe((entry) => {
      res.write(`event: entry\ndata: ${JSON.stringify(entry)}\n\n`);
    });
    const heartbeat = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => {
      clearInterval(heartbeat);
      unsubscribe();
    });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

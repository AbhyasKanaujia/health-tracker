import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createEventBus } from '../src/eventBus.js';

function fakeRepo() {
  const store = new Map();
  return {
    store,
    async upsert({ date, metric, value, unit }) {
      const doc = { date, metric, value, unit };
      store.set(`${date}|${metric}`, doc);
      return doc;
    },
    async list() {
      return [...store.values()];
    },
  };
}

describe('POST /api/entries', () => {
  let repo;
  let bus;
  let app;

  beforeEach(() => {
    repo = fakeRepo();
    bus = createEventBus();
    app = createApp({ entryRepository: repo, eventBus: bus });
  });

  it('upserts a valid entry and returns it', async () => {
    const res = await request(app)
      .post('/api/entries')
      .send({ date: '2026-03-01', metric: 'water', value: 1500, unit: 'ml' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ date: '2026-03-01', metric: 'water', value: 1500, unit: 'ml' });
  });

  it('replaces the value for the same date+metric instead of adding a second entry', async () => {
    await request(app).post('/api/entries').send({ date: '2026-03-01', metric: 'water', value: 1000 });
    await request(app).post('/api/entries').send({ date: '2026-03-01', metric: 'water', value: 2000 });
    const list = await repo.list();
    expect(list).toHaveLength(1);
    expect(list[0].value).toBe(2000);
  });

  it('publishes the saved entry so live clients get it', async () => {
    const received = [];
    bus.subscribe((entry) => received.push(entry));
    await request(app).post('/api/entries').send({ date: '2026-03-02', metric: 'steps', value: 8000 });
    expect(received).toEqual([expect.objectContaining({ date: '2026-03-02', metric: 'steps', value: 8000 })]);
  });

  it.each([
    ['missing date', { metric: 'water', value: 1 }],
    ['bad date format', { date: '01-03-2026', metric: 'water', value: 1 }],
    ['unknown metric', { date: '2026-03-01', metric: 'sleep', value: 1 }],
    ['non-numeric value', { date: '2026-03-01', metric: 'water', value: 'lots' }],
    ['negative value', { date: '2026-03-01', metric: 'water', value: -5 }],
  ])('rejects invalid body (%s) with 400 and stores nothing', async (_name, body) => {
    const res = await request(app).post('/api/entries').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
    expect(repo.store.size).toBe(0);
  });
});

describe('GET /api/entries', () => {
  it('returns stored entries', async () => {
    const repo = fakeRepo();
    await repo.upsert({ date: '2026-03-01', metric: 'water', value: 1, unit: 'L' });
    const app = createApp({ entryRepository: repo, eventBus: createEventBus() });
    const res = await request(app).get('/api/entries');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });
});

describe('event bus', () => {
  it('delivers to all subscribers and supports unsubscribe', () => {
    const bus = createEventBus();
    const a = [];
    const b = [];
    const unsubA = bus.subscribe((e) => a.push(e));
    bus.subscribe((e) => b.push(e));
    bus.publish({ id: 1 });
    unsubA();
    bus.publish({ id: 2 });
    expect(a).toEqual([{ id: 1 }]);
    expect(b).toEqual([{ id: 1 }, { id: 2 }]);
  });
});

import 'dotenv/config';
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import { createEntryRepository } from '../src/repositories/entryRepository.js';
import { connectDb, disconnectDb } from '../src/db.js';
import { Entry } from '../src/models/Entry.js';

// Runs against Atlas when MONGODB_URI is set (server/.env). Uses a separate
// database so the app's own data is never touched.
const uri = process.env.MONGODB_URI;

describe.skipIf(!uri)('entryRepository against MongoDB Atlas', () => {
  beforeAll(async () => {
    await connectDb(uri, 'health_tracker_test');
  });

  beforeEach(async () => {
    await Entry.deleteMany({});
  });

  afterAll(async () => {
    await Entry.deleteMany({});
    await disconnectDb();
  });

  it('upserts: one document per date+metric and the latest value wins', async () => {
    const repo = createEntryRepository();
    await repo.upsert({ date: '2026-03-01', metric: 'water', value: 1000, unit: 'ml' });
    const updated = await repo.upsert({ date: '2026-03-01', metric: 'water', value: 2500, unit: 'ml' });
    expect(updated.value).toBe(2500);
    expect(await Entry.countDocuments({ date: '2026-03-01', metric: 'water' })).toBe(1);
  });

  it('lists stored entries', async () => {
    const repo = createEntryRepository();
    await repo.upsert({ date: '2026-03-01', metric: 'weight', value: 70, unit: 'kg' });
    await repo.upsert({ date: '2026-03-01', metric: 'steps', value: 9000, unit: 'steps' });
    const list = await repo.list();
    expect(list.map((e) => e.metric).sort()).toEqual(['steps', 'weight']);
  });
});

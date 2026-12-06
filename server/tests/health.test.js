import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createEventBus } from '../src/eventBus.js';

describe('GET /api/health', () => {
  it('responds with ok: true', async () => {
    const app = createApp({ entryRepository: {}, eventBus: createEventBus() });
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

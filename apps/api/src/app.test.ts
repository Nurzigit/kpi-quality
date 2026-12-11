import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { createLogger } from './logger.js';

// TEST_MONGO_URI позволяет использовать внешнюю MongoDB (например, из Docker) вместо встроенной.
let mongo: MongoMemoryServer | undefined;
const app = createApp(
  { CORS_ORIGIN: 'http://localhost', NODE_ENV: 'test' },
  createLogger('silent'),
);

beforeAll(async () => {
  const external = process.env.TEST_MONGO_URI;
  if (!external) mongo = await MongoMemoryServer.create();
  await mongoose.connect(external ?? mongo!.getUri());
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await mongo?.stop();
});

describe('API', () => {
  it('reports health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'up' });
  });

  it('serves the KPI catalog', async () => {
    const res = await request(app).get('/api/kpi/catalog');
    expect(res.status).toBe(200);
    expect(res.body.groups).toEqual(['time', 'cost', 'quality', 'process']);
    expect(res.body.kpis.length).toBeGreaterThan(10);
  });

  it('calculates Q without saving', async () => {
    const res = await request(app)
      .post('/api/assessments/calculate')
      .send({ values: { testCoverage: 80, onTimeTasks: 90 } });
    expect(res.status).toBe(200);
    expect(res.body.q).toBeCloseTo(0.85);
  });

  it('rejects invalid input with 400', async () => {
    const res = await request(app)
      .post('/api/assessments/calculate')
      .send({ values: { x: 'a' } });
    expect(res.status).toBe(400);
  });

  it('saves and lists assessments', async () => {
    const created = await request(app)
      .post('/api/assessments')
      .send({ projectName: 'Demo', values: { defectDensity: 2 } });
    expect(created.status).toBe(201);
    const list = await request(app).get('/api/assessments');
    expect(list.body).toHaveLength(1);
    expect(list.body[0].projectName).toBe('Demo');
  });

  it('returns 404 for unknown routes', async () => {
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });
});

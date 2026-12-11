import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp, type AppConfig } from './app.js';
import { createLogger } from './logger.js';
import type { Fetch } from './modules/integrations/github.service.js';

// TEST_MONGO_URI позволяет использовать внешнюю MongoDB (например, из Docker) вместо встроенной.
let mongo: MongoMemoryServer | undefined;

const cfg: AppConfig = {
  CORS_ORIGIN: 'http://localhost',
  NODE_ENV: 'test',
  JWT_SECRET: 'test-secret-test-secret-test-secret!!',
  COOKIE_SECURE: false,
  LLM_PROVIDER: 'none',
  LLM_MODEL: 'test',
};

const fakeGithub: Fetch = async (url) => {
  const u = String(url);
  const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
  const recent = new Date().toISOString();
  const created = new Date(Date.now() - 4 * 86_400_000).toISOString();
  if (u.includes('/missing/')) return new Response('{}', { status: 404 });
  if (u.includes('/limited/'))
    return new Response('{}', {
      status: 403,
      headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1800000000' },
    });
  if (u.includes('/forbidden/')) return new Response('{}', { status: 403 });
  if (u.includes('/commits')) return json(Array.from({ length: 60 }, () => ({})));
  if (u.includes('/reviews')) return json(u.includes('/pulls/1/') ? [{}] : []);
  if (u.includes('/pulls'))
    return json([
      { number: 1, merged_at: recent },
      { number: 2, merged_at: recent },
    ]);
  if (u.includes('/issues'))
    return json([
      { created_at: created, closed_at: recent },
      { created_at: recent, closed_at: recent, pull_request: {} },
    ]);
  return new Response('{}', { status: 500 });
};

const app = createApp(cfg, createLogger('silent'), {
  llm: { name: 'fake', complete: async (_s, p) => `LLM: ${p.length > 0 ? 'ok' : ''}` },
  fetchImpl: fakeGithub,
});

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

const user = { name: 'Нуржигит', email: 'Student@Example.com', password: 'Str0ngPass!' };

describe('public API', () => {
  it('reports health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body).toEqual({ status: 'ok', db: 'up' });
  });

  it('serves the KPI catalog', async () => {
    const res = await request(app).get('/api/kpi/catalog');
    expect(res.body.groups).toEqual(['time', 'cost', 'quality', 'process']);
  });

  it('returns 404 for unknown routes', async () => {
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });
});

describe('auth', () => {
  it('blocks the calculator, AI and integrations without a session', async () => {
    expect(
      (await request(app).post('/api/assessments/calculate').send({ values: {} })).status,
    ).toBe(401);
    expect((await request(app).post('/api/ai/ahp').send({ comparisons: [] })).status).toBe(401);
    expect(
      (await request(app).post('/api/integrations/github/import').send({ repo: 'a/b' })).status,
    ).toBe(401);
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

  it('registers, sets an httpOnly cookie and rejects duplicates', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: user.name, email: 'student@example.com' });
    expect(res.body.passwordHash).toBeUndefined();
    expect(String(res.headers['set-cookie'])).toMatch(/kpi_session=.*HttpOnly/);
    expect((await request(app).post('/api/auth/register').send(user)).status).toBe(409);
  });

  it('validates registration input', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'x', email: 'bad', password: '123' });
    expect(res.status).toBe(400);
  });

  it('rejects a wrong password with the same message as an unknown email', async () => {
    const a = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-pass' });
    const b = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrong-pass' });
    expect(a.status).toBe(401);
    expect(a.body).toEqual(b.body);
  });

  it('logs in, reads /me and logs out', async () => {
    const agent = request.agent(app);
    expect((await agent.post('/api/auth/login').send(user)).status).toBe(200);
    expect((await agent.get('/api/auth/me')).body.email).toBe('student@example.com');
    expect((await agent.post('/api/auth/logout')).status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('rejects a forged cookie', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', 'kpi_session=forged.token.value');
    expect(res.status).toBe(401);
  });
});

describe('authenticated features', () => {
  const agent = request.agent(app);
  beforeAll(async () => {
    await agent.post('/api/auth/login').send(user);
  });

  it('calculates Q', async () => {
    const res = await agent
      .post('/api/assessments/calculate')
      .send({ values: { testCoverage: 80, onTimeTasks: 90 } });
    expect(res.body.q).toBeCloseTo(0.85);
  });

  it('saves assessments per user and forecasts the project trend', async () => {
    for (const cov of [90, 80, 70]) {
      const r = await agent
        .post('/api/assessments')
        .send({ projectName: 'Demo', values: { testCoverage: cov } });
      expect(r.status).toBe(201);
    }
    const list = await agent.get('/api/assessments');
    expect(list.body).toHaveLength(3);

    const other = request.agent(app);
    await other.post('/api/auth/register').send({ ...user, email: 'other@example.com' });
    expect((await other.get('/api/assessments')).body).toHaveLength(0);

    const f = await agent.get('/api/ai/forecast').query({ project: 'Demo', horizon: 3 });
    expect(f.status).toBe(200);
    expect(f.body.slope).toBeCloseTo(-0.1);
    expect(f.body.stepsUntilThreshold).toBe(1);
    expect((await agent.get('/api/ai/forecast').query({ project: 'None' })).status).toBe(422);
  });

  it('computes AHP weights', async () => {
    const res = await agent
      .post('/api/ai/ahp')
      .send({ comparisons: [{ a: 'quality', b: 'time', value: 3 }] });
    expect(res.body.groupWeights.quality).toBeGreaterThan(res.body.groupWeights.time);
    expect(res.body.consistent).toBe(true);
  });

  it('interprets an assessment through the LLM provider', async () => {
    const res = await agent
      .post('/api/ai/interpret')
      .send({ values: { testCoverage: 40, onTimeTasks: 95 } });
    expect(res.body.source).toBe('llm');
    expect(res.body.insights.priorities[0].kpiId).toBe('testCoverage');
  });

  it('imports GitHub metrics', async () => {
    const res = await agent.post('/api/integrations/github/import').send({ repo: 'owner/repo' });
    expect(res.status).toBe(200);
    expect(res.body.values).toEqual({
      integrationFrequency: 14,
      codeReviewCompliance: 50,
      taskLeadTime: 4,
    });
    expect(
      (await agent.post('/api/integrations/github/import').send({ repo: 'missing/repo' })).status,
    ).toBe(404);
    expect(
      (await agent.post('/api/integrations/github/import').send({ repo: 'limited/repo' })).status,
    ).toBe(429);
    expect(
      (await agent.post('/api/integrations/github/import').send({ repo: 'forbidden/repo' })).status,
    ).toBe(403);
    expect(
      (await agent.post('/api/integrations/github/import').send({ repo: 'not a repo' })).status,
    ).toBe(400);
  });
});

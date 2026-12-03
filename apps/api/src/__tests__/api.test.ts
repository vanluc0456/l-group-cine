import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app';
import { ensureSeeded } from '../db/seed';
import { prisma } from '../db/prisma';

let app: FastifyInstance;

beforeAll(async () => {
  await ensureSeeded();
  app = await buildApp();
  await app.ready();
});

afterAll(async () => {
  await app.close();
  await prisma.$disconnect();
});

describe('CineFlow API', () => {
  it('GET /health returns ok', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true, service: 'cineflow-api' });
  });

  it('GET /api/catalog/home returns deduplicated 4K catalog', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/catalog/home' });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.trending.length).toBeGreaterThanOrEqual(5);
    expect(body.ultraHd.length).toBeGreaterThanOrEqual(3);

    // Ensure no duplicate (tmdbId, mediaType)
    const keys = body.trending.map((m: { tmdbId: number; mediaType: string }) => `${m.tmdbId}-${m.mediaType}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('handles Register -> Login -> QR TV Login -> Sync Progress', async () => {
    const email = `user_${Date.now()}@cineflow.test`;
    const reg = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { email, password: 'password123', name: 'Tester' },
    });
    expect(reg.statusCode).toBe(200);
    const { token, user } = reg.json();
    const profileId = user.profiles[0].id;

    // QR TV Login flow
    const qrCreate = await app.inject({ method: 'POST', url: '/api/auth/qr/create' });
    expect(qrCreate.statusCode).toBe(200);
    const { sessionId } = qrCreate.json();

    const qrPoll1 = await app.inject({ method: 'GET', url: `/api/auth/qr/poll/${sessionId}` });
    expect(qrPoll1.json().status).toBe('pending');

    const qrConfirm = await app.inject({
      method: 'POST',
      url: '/api/auth/qr/confirm',
      headers: { Authorization: `Bearer ${token}` },
      payload: { sessionId },
    });
    expect(qrConfirm.statusCode).toBe(200);

    const qrPoll2 = await app.inject({ method: 'GET', url: `/api/auth/qr/poll/${sessionId}` });
    expect(qrPoll2.json().status).toBe('confirmed');
    expect(qrPoll2.json().token).toBeTruthy();

    // Sync progress
    const home = await app.inject({ method: 'GET', url: '/api/catalog/home' });
    const firstMediaId = home.json().trending[0].id;

    const save = await app.inject({
      method: 'PUT',
      url: '/api/sync/progress',
      headers: { Authorization: `Bearer ${token}` },
      payload: {
        profileId,
        mediaId: firstMediaId,
        positionSeconds: 120,
        durationSeconds: 600,
      },
    });
    expect(save.statusCode).toBe(200);

    const cw = await app.inject({
      method: 'GET',
      url: `/api/sync/continue-watching?profileId=${profileId}`,
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(cw.statusCode).toBe(200);
    expect(cw.json()[0].positionSeconds).toBe(120);
  });
});

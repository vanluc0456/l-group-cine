import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { mapMediaItem, prisma } from '../db/prisma';

const progressSchema = z.object({
  profileId: z.string().min(1),
  mediaId: z.string().min(1),
  season: z.number().int().min(0).default(0),
  episode: z.number().int().min(0).default(0),
  positionSeconds: z.number().int().min(0),
  durationSeconds: z.number().int().min(0),
});

async function assertProfileOwner(profileId: string, userId: string) {
  const profile = await prisma.profile.findFirst({
    where: { id: profileId, userId },
  });
  return profile;
}

export async function syncRoutes(app: FastifyInstance) {
  app.get('/api/sync/continue-watching', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { profileId } = request.query as { profileId?: string };
    if (!profileId) return reply.status(400).send({ error: 'Missing profileId' });

    const user = request.user as { sub: string };
    if (!(await assertProfileOwner(profileId, user.sub))) {
      return reply.status(403).send({ error: 'Forbidden profile' });
    }

    const rows = await prisma.watchHistory.findMany({
      where: { profileId },
      include: {
        media: {
          include: {
            sources: {
              where: { isHealthy: true },
              include: { provider: { select: { name: true } } },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 20,
    });

    return rows.map((r) => ({
      id: r.id,
      profileId: r.profileId,
      mediaId: r.mediaId,
      season: r.season,
      episode: r.episode,
      positionSeconds: r.positionSeconds,
      durationSeconds: r.durationSeconds,
      updatedAt: r.updatedAt.toISOString(),
      media: mapMediaItem(r.media),
    }));
  });

  app.put('/api/sync/progress', { preHandler: [app.authenticate] }, async (request, reply) => {
    const parsed = progressSchema.safeParse(request.body);
    if (!parsed.success) return reply.status(400).send({ error: 'Invalid progress payload' });

    const user = request.user as { sub: string };
    const { profileId, mediaId, season, episode, positionSeconds, durationSeconds } = parsed.data;
    if (!(await assertProfileOwner(profileId, user.sub))) {
      return reply.status(403).send({ error: 'Forbidden profile' });
    }

    const record = await prisma.watchHistory.upsert({
      where: {
        profileId_mediaId_season_episode: { profileId, mediaId, season, episode },
      },
      create: { profileId, mediaId, season, episode, positionSeconds, durationSeconds },
      update: { positionSeconds, durationSeconds },
    });

    return {
      ...record,
      updatedAt: record.updatedAt.toISOString(),
    };
  });

  app.get('/api/sync/watchlist', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { profileId } = request.query as { profileId?: string };
    if (!profileId) return reply.status(400).send({ error: 'Missing profileId' });

    const user = request.user as { sub: string };
    if (!(await assertProfileOwner(profileId, user.sub))) {
      return reply.status(403).send({ error: 'Forbidden profile' });
    }

    const items = await prisma.watchlist.findMany({
      where: { profileId },
      include: {
        media: {
          include: {
            sources: {
              where: { isHealthy: true },
              include: { provider: { select: { name: true } } },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return items.map((w) => mapMediaItem(w.media));
  });

  app.post('/api/sync/watchlist/toggle', { preHandler: [app.authenticate] }, async (request, reply) => {
    const body = z
      .object({ profileId: z.string().min(1), mediaId: z.string().min(1) })
      .safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: 'Invalid payload' });

    const user = request.user as { sub: string };
    const { profileId, mediaId } = body.data;
    if (!(await assertProfileOwner(profileId, user.sub))) {
      return reply.status(403).send({ error: 'Forbidden profile' });
    }

    const existing = await prisma.watchlist.findUnique({
      where: { profileId_mediaId: { profileId, mediaId } },
    });

    if (existing) {
      await prisma.watchlist.delete({ where: { id: existing.id } });
      return { added: false };
    }

    await prisma.watchlist.create({ data: { profileId, mediaId } });
    return { added: true };
  });
}

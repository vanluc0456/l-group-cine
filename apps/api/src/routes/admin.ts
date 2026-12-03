import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { mapMediaItem, prisma } from '../db/prisma';
import { syncProviderById } from '../modules/aggregator/syncService';

export async function adminRoutes(app: FastifyInstance) {
  app.get('/api/admin/providers', { preHandler: [app.requireAdmin] }, async () => {
    const providers = await prisma.sourceProvider.findMany({
      orderBy: { priority: 'asc' },
      include: { _count: { select: { sources: true } } },
    });
    return providers.map((p) => ({
      ...p,
      lastSyncedAt: p.lastSyncedAt ? p.lastSyncedAt.toISOString() : null,
    }));
  });

  app.post('/api/admin/providers', { preHandler: [app.requireAdmin] }, async (request, reply) => {
    const body = z
      .object({
        name: z.string().min(2),
        adapterType: z.enum([
          'builtin_4k',
          'internet_archive',
          'custom_json',
          'iptv_m3u',
          'nasa_api',
          'wikimedia_api',
          'youtube_rss',
          'jellyfin_api',
          'vsmov_api',
        ]),
        baseUrl: z.string().url().optional().or(z.literal('')),
        priority: z.number().int().min(1).max(100).default(10),
      })
      .safeParse(request.body);

    if (!body.success) return reply.status(400).send({ error: 'Dữ liệu nguồn không hợp lệ.' });

    const provider = await prisma.sourceProvider.create({
      data: {
        name: body.data.name,
        adapterType: body.data.adapterType,
        baseUrl: body.data.baseUrl || null,
        priority: body.data.priority,
      },
      include: { _count: { select: { sources: true } } },
    });
    return {
      ...provider,
      lastSyncedAt: null,
    };
  });

  app.patch('/api/admin/providers/:id', { preHandler: [app.requireAdmin] }, async (request) => {
    const { id } = request.params as { id: string };
    const body = z.object({ enabled: z.boolean() }).parse(request.body);
    const updated = await prisma.sourceProvider.update({
      where: { id },
      data: { enabled: body.enabled },
      include: { _count: { select: { sources: true } } },
    });
    return {
      ...updated,
      lastSyncedAt: updated.lastSyncedAt ? updated.lastSyncedAt.toISOString() : null,
    };
  });

  app.post('/api/admin/providers/:id/sync', { preHandler: [app.requireAdmin] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      return await syncProviderById(id);
    } catch (err) {
      return reply.status(400).send({ error: err instanceof Error ? err.message : 'Sync failed' });
    }
  });

  app.patch('/api/admin/media/:id/featured', { preHandler: [app.requireAdmin] }, async (request) => {
    const { id } = request.params as { id: string };
    const body = z.object({ isFeatured: z.boolean() }).parse(request.body);
    const updated = await prisma.mediaItem.update({
      where: { id },
      data: { isFeatured: body.isFeatured },
    });
    return mapMediaItem(updated);
  });
}

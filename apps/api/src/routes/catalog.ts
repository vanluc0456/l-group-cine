import type { FastifyInstance } from 'fastify';
import { config } from '../config';
import { mapMediaItem, prisma, safeJsonParse } from '../db/prisma';
import { fetchVsmovDetailBySlug, fetchVsmovList, fetchVsmovMenus } from './vsmov';

async function fetchTasteDiveTitles(query: string, mediaType: string): Promise<string[]> {
  if (!config.tastediveApiKey || !query.trim()) {
    return [];
  }
  try {
    const params = new URLSearchParams({
      q: query.trim(),
      type: mediaType === 'tv' ? 'show' : 'movie',
      limit: '8',
      k: config.tastediveApiKey,
    });
    const res = await fetch(`https://tastedive.com/api/similar?${params.toString()}`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      similar?: { results?: Array<{ name?: string; Name?: string }> };
      Similar?: { Results?: Array<{ name?: string; Name?: string }> };
    };
    const results = data.similar?.results ?? data.Similar?.Results ?? [];
    return results
      .map((r) => (r.name ?? r.Name) ?? '')
      .map((name) => name.trim().toLowerCase())
      .filter(Boolean);
  } catch {
    return [];
  }
}

let homeCache: { expiresAt: number; payload: unknown } | null = null;
const HOME_CACHE_TTL_MS = 5 * 60 * 1000;

export async function catalogRoutes(app: FastifyInstance) {
  app.get('/api/catalog/home', async (_request, reply) => {
    reply.header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    if (process.env.NODE_ENV !== 'test' && homeCache && Date.now() < homeCache.expiresAt) {
      return homeCache.payload;
    }
    const allMedia = await prisma.mediaItem.findMany({
      include: {
        sources: {
          where: { isHealthy: true },
          include: { provider: { select: { name: true } } },
        },
      },
      orderBy: [{ isFeatured: 'desc' }, { releaseYear: 'desc' }, { createdAt: 'desc' }],
    });

    const mapped = allMedia.map(mapMediaItem);
    const moviesAndSeries = mapped.filter((m) => !m.title.startsWith('[Live TV]'));
    const featured = moviesAndSeries.filter((m) => m.isFeatured).slice(0, 6);
    const trending = moviesAndSeries.slice(0, 20);
    const movies = moviesAndSeries.filter((m) => m.mediaType === 'movie').slice(0, 20);
    const ultraHd = moviesAndSeries.filter((m) => m.sources?.some((s) => s.quality === '4K')).slice(0, 12);
    const series = moviesAndSeries.filter((m) => m.mediaType === 'tv').slice(0, 20);
    const vsmov = moviesAndSeries
      .filter((m) => m.sources?.some((s) => s.providerName === 'VSMOV API'))
      .slice(0, 20);
    const anime = moviesAndSeries
      .filter((m) =>
        m.genres.some((g) => ['anime', 'hoạt hình', 'phim hoạt hình', 'animation'].includes(g.toLowerCase())),
      )
      .slice(0, 20);
    const vietnam = moviesAndSeries
      .filter((m) => m.genres.some((g) => g.toLowerCase() === 'phim việt nam'))
      .slice(0, 20);

    const genreCounts = new Map<string, number>();
    for (const item of moviesAndSeries) {
      for (const g of item.genres) {
        if (g && g.toLowerCase() !== 'undefined' && g !== 'Chính chủ') {
          genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
        }
      }
    }
    const genres = Array.from(genreCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'))
      .map(([g]) => g);

    const [
      vsmovHomeRes,
      vsmovSubteamRes,
      vsmovSingleRes,
      vsmovSeriesRes,
      vsmovAnimeRes,
      vsmovMenusRes,
    ] = await Promise.allSettled([
      fetchVsmovList({ mode: 'home', limit: 12 }),
      fetchVsmovList({ mode: 'list', slug: 'subteam', limit: 12 }),
      fetchVsmovList({ mode: 'list', slug: 'phim-le', limit: 12 }),
      fetchVsmovList({ mode: 'list', slug: 'phim-bo', limit: 12 }),
      fetchVsmovList({ mode: 'list', slug: 'hoat-hinh', limit: 12 }),
      fetchVsmovMenus(),
    ]);

    const vsmovLive = vsmovHomeRes.status === 'fulfilled' ? vsmovHomeRes.value.items : [];
    const vsmovSubteam = vsmovSubteamRes.status === 'fulfilled' ? vsmovSubteamRes.value.items : [];
    const vsmovSingle = vsmovSingleRes.status === 'fulfilled' ? vsmovSingleRes.value.items : [];
    const vsmovSeries = vsmovSeriesRes.status === 'fulfilled' ? vsmovSeriesRes.value.items : [];
    const vsmovAnime = vsmovAnimeRes.status === 'fulfilled' ? vsmovAnimeRes.value.items : [];
    const vsmovMenus =
      vsmovMenusRes.status === 'fulfilled'
        ? vsmovMenusRes.value
        : { genres: [], countries: [], years: [] };

    const payload = {
      featured: featured.length ? featured : trending.slice(0, 3),
      trending,
      movies: vsmovSingle.length ? vsmovSingle : movies,
      ultraHd,
      series: vsmovSeries.length ? vsmovSeries : series,
      vsmov: vsmovLive.length ? vsmovLive : vsmov,
      vsmovSubteam,
      anime: vsmovAnime.length ? vsmovAnime : anime,
      vietnam,
      genres,
      vsmovMenus,
    };

    if (process.env.NODE_ENV !== 'test') {
      homeCache = { expiresAt: Date.now() + HOME_CACHE_TTL_MS, payload };
    }
    return payload;
  });

  app.get('/api/catalog', async (request) => {
    const query = request.query as {
      q?: string;
      genre?: string;
      year?: string;
      type?: string;
      quality?: string;
      provider?: string;
      page?: string;
      limit?: string;
    };

    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 36)));

    const items = await prisma.mediaItem.findMany({
      where: {
        sources: { some: { isHealthy: true } },
        ...(query.type && query.type !== 'all' ? { mediaType: query.type } : {}),
        ...(query.year ? { releaseYear: Number(query.year) } : {}),
      },
      include: {
        sources: {
          where: { isHealthy: true },
          include: { provider: { select: { name: true } } },
        },
      },
      orderBy: [{ releaseYear: 'desc' }, { createdAt: 'desc' }],
    });

    const qLower = query.q?.trim().toLowerCase();
    const genreLower = query.genre?.trim().toLowerCase();
    const qualityFilter = query.quality?.trim().toUpperCase();
    const providerLower = query.provider?.trim().toLowerCase();

    const filtered = items
      .map(mapMediaItem)
      .filter((item) => {
        if (qLower) {
          const hay = `${item.title} ${item.originalTitle ?? ''} ${item.overview ?? ''}`.toLowerCase();
          if (!hay.includes(qLower)) return false;
        }
        if (genreLower) {
          if (!item.genres.some((g) => g.toLowerCase() === genreLower)) return false;
        }
        if (qualityFilter) {
          if (!item.sources?.some((s) => s.quality.toUpperCase() === qualityFilter)) return false;
        }
        if (providerLower) {
          if (!item.sources?.some((s) => s.providerName.toLowerCase() === providerLower)) return false;
        }
        return true;
      });

    const start = (page - 1) * limit;
    return {
      items: filtered.slice(start, start + limit),
      total: filtered.length,
      page,
      limit,
    };
  });

  app.get('/api/catalog/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    let normalizedId = id;
    try {
      normalizedId = decodeURIComponent(id);
    } catch {
      normalizedId = id;
    }

    if (normalizedId.startsWith('vsmov:')) {
      const slug = normalizedId.slice('vsmov:'.length);
      const vsmovItem = await fetchVsmovDetailBySlug(slug);
      if (!vsmovItem) {
        return reply.status(404).send({ error: 'Không tìm thấy phim trên VSMOV.' });
      }
      return { ...vsmovItem, related: [] };
    }

    const item = await prisma.mediaItem.findUnique({
      where: { id: normalizedId },
      include: {
        sources: {
          where: { isHealthy: true },
          include: { provider: { select: { name: true, priority: true } } },
          orderBy: [{ season: 'asc' }, { episode: 'asc' }],
        },
      },
    });

    if (!item) {
      return reply.status(404).send({ error: 'Không tìm thấy phim.' });
    }

    const mapped = mapMediaItem(item);
    const allOthers = await prisma.mediaItem.findMany({
      where: { id: { not: item.id } },
      include: {
        sources: {
          where: { isHealthy: true },
          include: { provider: { select: { name: true } } },
        },
      },
      take: 24,
      orderBy: { rating: 'desc' },
    });

    const mappedOthers = allOthers.map(mapMediaItem);
    const tasteDiveNames = await fetchTasteDiveTitles(
      mapped.originalTitle || mapped.title,
      mapped.mediaType,
    );
    const tasteDiveMatches =
      tasteDiveNames.length > 0
        ? mappedOthers.filter((other) => {
            const t1 = other.title.toLowerCase();
            const t2 = (other.originalTitle || '').toLowerCase();
            return tasteDiveNames.some((n) => n === t1 || (t2 && n === t2));
          })
        : [];
    const genreMatches = mappedOthers.filter(
      (other) =>
        !tasteDiveMatches.some((m) => m.id === other.id) &&
        other.genres.some((g) => mapped.genres.includes(g)),
    );
    const related = [...tasteDiveMatches, ...genreMatches].slice(0, 4);

    return { ...mapped, related };
  });

  app.get('/api/catalog/:id/comments', async (request) => {
    const { id } = request.params as { id: string };
    const comments = await prisma.comment.findMany({
      where: { mediaId: id },
      include: { user: { select: { email: true, profiles: { take: 1, select: { name: true } } } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return comments.map((c) => ({
      id: c.id,
      userId: c.userId,
      userName: c.user.profiles[0]?.name || c.user.email.split('@')[0],
      mediaId: c.mediaId,
      rating: c.rating,
      content: c.content,
      createdAt: c.createdAt.toISOString(),
    }));
  });

  app.post('/api/catalog/:id/comments', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as { rating?: number; content?: string };
    const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
    const content = (body.content || '').trim();
    if (!content) return reply.status(400).send({ error: 'Nội dung bình luận không được để trống.' });

    const payload = request.user as { sub: string };
    const created = await prisma.comment.create({
      data: {
        userId: payload.sub,
        mediaId: id,
        rating,
        content,
      },
      include: { user: { select: { email: true, profiles: { take: 1, select: { name: true } } } } },
    });
    return {
      id: created.id,
      userId: created.userId,
      userName: created.user.profiles[0]?.name || created.user.email.split('@')[0],
      mediaId: created.mediaId,
      rating: created.rating,
      content: created.content,
      createdAt: created.createdAt.toISOString(),
    };
  });
}

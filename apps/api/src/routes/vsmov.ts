import type { FastifyInstance } from 'fastify';
import type { MediaItemDTO, StreamSourceDTO } from '@cineflow/shared-types';

const PHIM_API = 'https://phimapi.com';
const VSMOV_API = 'https://vsmov.com/api';

interface MenuItem {
  _id: string | number;
  name: string;
  slug: string;
}

interface RawMovieListItem {
  _id?: string;
  slug?: string;
  name?: string;
  origin_name?: string;
  poster_url?: unknown;
  thumb_url?: unknown;
  year?: number;
  type?: string;
  quality?: string;
  lang?: string;
  episode_current?: string;
  tmdb?: { id?: string | number; vote_average?: string | number; type?: string };
  category?: Array<{ name?: string; slug?: string }>;
}

interface MenusCache {
  expiresAt: number;
  data: {
    genres: MenuItem[];
    countries: MenuItem[];
    years: MenuItem[];
  };
}

let menusCache: MenusCache | null = null;

function normalizeTitleKey(title?: string, year?: number | null): string {
  const base = (title || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
  return year ? `${base}-${year}` : base;
}

function deduplicateMediaItems(primary: MediaItemDTO[], secondary: MediaItemDTO[]): MediaItemDTO[] {
  const seenSlugs = new Set<string>();
  const seenTitles = new Set<string>();
  const merged: MediaItemDTO[] = [];

  for (const item of [...primary, ...secondary]) {
    const slugKey = item.id.replace(/^vsmov:/, '').toLowerCase();
    const titleKey = normalizeTitleKey(item.title, item.releaseYear);
    if (seenSlugs.has(slugKey) || (titleKey && seenTitles.has(titleKey))) {
      continue;
    }
    seenSlugs.add(slugKey);
    if (titleKey) seenTitles.add(titleKey);
    merged.push(item);
  }

  return merged;
}

function resolvePosterImage(url?: unknown, cdnHost?: string): string | null {
  if (typeof url !== 'string' || !url.trim()) return null;
  const clean = url.trim();
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
  const base = (cdnHost || 'https://phimimg.com').replace(/\/+$/, '');
  return `${base}/${clean.replace(/^\/+/, '')}`;
}

export function mapListItem(item: RawMovieListItem, cdnHost?: string): MediaItemDTO {
  const slug = item.slug || item._id || 'unknown';
  const ratingNum = Number(item.tmdb?.vote_average);
  const isMovie = item.type === 'single' || item.tmdb?.type === 'movie';
  return {
    id: `vsmov:${slug}`,
    tmdbId: Number(item.tmdb?.id) || 0,
    mediaType: isMovie ? 'movie' : 'tv',
    title: item.name || 'Chưa rõ tên',
    originalTitle: item.origin_name || null,
    overview: item.episode_current ? `Trạng thái: ${item.episode_current}` : null,
    posterUrl: resolvePosterImage(item.poster_url, cdnHost),
    backdropUrl: resolvePosterImage(item.thumb_url, cdnHost),
    releaseYear: item.year || null,
    rating: Number.isFinite(ratingNum) && ratingNum > 0 ? Number(ratingNum.toFixed(1)) : null,
    durationMinutes: null,
    genres: (item.category ?? []).map((c) => c.name).filter((n): n is string => Boolean(n)),
    isFeatured: false,
    sources: [
      {
        id: `lcine-preview-${slug}`,
        providerId: 'lcine_hls',
        providerName: 'L Cine',
        season: isMovie ? 0 : 1,
        episode: isMovie ? 0 : 1,
        serverLabel: item.lang || 'Vietsub',
        quality: item.quality || 'HD',
        language: item.lang || 'Vietsub',
        streamUrl: '',
        streamType: 'hls',
        subtitles: [],
        isHealthy: true,
      },
    ],
  };
}

export async function fetchVsmovMenus() {
  if (menusCache && Date.now() < menusCache.expiresAt) {
    return menusCache.data;
  }

  const fetchMenu = async (url: string): Promise<MenuItem[]> => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return [];
      const json = (await res.json()) as MenuItem[] | { data?: { items?: MenuItem[] } };
      return Array.isArray(json) ? json : (json.data?.items ?? []);
    } catch {
      return [];
    }
  };

  const [phimGenres, phimCountries, vsGenres, vsCountries] = await Promise.all([
    fetchMenu(`${PHIM_API}/the-loai`),
    fetchMenu(`${PHIM_API}/quoc-gia`),
    fetchMenu(`${VSMOV_API}/the-loai`),
    fetchMenu(`${VSMOV_API}/quoc-gia`),
  ]);

  const dedupeMenus = (a: MenuItem[], b: MenuItem[]) => {
    const seen = new Set<string>();
    const out: MenuItem[] = [];
    for (const m of [...a, ...b]) {
      if (!m.slug || seen.has(m.slug)) continue;
      seen.add(m.slug);
      out.push(m);
    }
    return out;
  };

  const genres = dedupeMenus(phimGenres, vsGenres);
  const countries = dedupeMenus(phimCountries, vsCountries);

  const currentYear = new Date().getFullYear();
  const years: MenuItem[] = [];
  for (let y = currentYear; y >= 1995; y -= 1) {
    years.push({ _id: String(y), name: String(y), slug: String(y) });
  }

  const data = { genres, countries, years };
  if (genres.length || countries.length) {
    menusCache = { expiresAt: Date.now() + 30 * 60 * 1000, data };
  }
  return data;
}

async function fetchFromPhimApi(params: {
  mode: string;
  slug?: string;
  q?: string;
  page: number;
  limit: number;
  type?: string;
  year?: string;
  country?: string;
  category?: string;
}) {
  let endpoint = '/danh-sach/phim-moi-cap-nhat';
  const qs = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });

  if (params.mode === 'search' && params.q?.trim()) {
    endpoint = '/v1/api/tim-kiem';
    qs.set('keyword', params.q.trim());
  } else if (params.mode === 'genre' && params.slug) {
    endpoint = `/v1/api/the-loai/${encodeURIComponent(params.slug)}`;
  } else if (params.mode === 'country' && params.slug) {
    endpoint = `/v1/api/quoc-gia/${encodeURIComponent(params.slug)}`;
  } else if (params.mode === 'year' && params.slug) {
    endpoint = `/v1/api/nam/${encodeURIComponent(params.slug)}`;
  } else if (params.mode === 'list' && params.slug && params.slug !== 'phim-moi-cap-nhat') {
    endpoint = `/v1/api/danh-sach/${encodeURIComponent(params.slug)}`;
  } else if (params.type && params.type !== 'all') {
    const typeMap: Record<string, string> = {
      single: 'phim-le',
      series: 'phim-bo',
      hoathinh: 'hoat-hinh',
      tvshows: 'tv-shows',
    };
    endpoint = `/v1/api/danh-sach/${typeMap[params.type] || 'phim-moi-cap-nhat'}`;
  }

  if (params.year) qs.set('year', params.year);
  if (params.country) qs.set('country', params.country);
  if (params.category) qs.set('category', params.category);

  const res = await fetch(`${PHIM_API}${endpoint}?${qs.toString()}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return { items: [] as MediaItemDTO[], totalItems: 0, totalPages: 1 };

  const json = (await res.json()) as {
    items?: RawMovieListItem[];
    pagination?: { totalItems?: number; totalPages?: number };
    data?: {
      APP_DOMAIN_CDN_IMAGE?: string;
      items?: RawMovieListItem[];
      params?: { pagination?: { totalItems?: number; totalPages?: number } };
    };
  };

  const rawItems = json.data?.items ?? json.items ?? [];
  const cdnHost = json.data?.APP_DOMAIN_CDN_IMAGE || 'https://phimimg.com';
  const pag = json.data?.params?.pagination ?? json.pagination;

  return {
    items: rawItems.map((item) => mapListItem(item, cdnHost)),
    totalItems: pag?.totalItems ?? rawItems.length,
    totalPages: pag?.totalPages ?? 1,
  };
}

async function fetchFromVsmov(params: {
  mode: string;
  slug?: string;
  q?: string;
  page: number;
  limit: number;
  type?: string;
  year?: string;
  country?: string;
  category?: string;
}) {
  let endpoint = '/danh-sach/phim-moi-cap-nhat';
  const qs = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });

  if (params.mode === 'search' && params.q?.trim()) {
    endpoint = '/tim-kiem';
    qs.set('keyword', params.q.trim());
  } else if (params.mode === 'genre' && params.slug) {
    endpoint = `/the-loai/${encodeURIComponent(params.slug)}`;
  } else if (params.mode === 'country' && params.slug) {
    endpoint = `/quoc-gia/${encodeURIComponent(params.slug)}`;
  } else if (params.mode === 'year' && params.slug) {
    endpoint = `/nam/${encodeURIComponent(params.slug)}`;
  } else if (params.mode === 'list' && params.slug) {
    if (params.slug === 'hoat-hinh') {
      endpoint = '/the-loai/hoat-hinh';
    } else {
      endpoint = `/danh-sach/${encodeURIComponent(params.slug)}`;
    }
  }

  if (params.type && params.type !== 'all') qs.set('type', params.type);
  if (params.year) qs.set('year', params.year);
  if (params.country) qs.set('country', params.country);
  if (params.category) qs.set('category', params.category);

  const res = await fetch(`${VSMOV_API}${endpoint}?${qs.toString()}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return { items: [] as MediaItemDTO[], totalItems: 0, totalPages: 1 };

  const json = (await res.json()) as {
    pathImage?: string;
    items?: RawMovieListItem[];
    pagination?: { totalItems?: number; totalPages?: number };
  };

  const rawItems = json.items ?? [];
  return {
    items: rawItems.map((item) => mapListItem(item, json.pathImage)),
    totalItems: json.pagination?.totalItems ?? rawItems.length,
    totalPages: json.pagination?.totalPages ?? 1,
  };
}

export async function fetchVsmovList(params: {
  mode?: string;
  slug?: string;
  q?: string;
  page?: number;
  limit?: number;
  type?: string;
  year?: string;
  country?: string;
  category?: string;
  status?: string;
  sort?: string;
}) {
  const mode = params.mode || 'home';
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(48, Math.max(1, params.limit || 24));

  // Subteam là danh mục đặc thù của VSMOV
  if (mode === 'list' && params.slug === 'subteam') {
    const vs = await fetchFromVsmov({ ...params, mode, page, limit });
    return {
      items: deduplicateMediaItems(vs.items, []),
      pagination: {
        totalItems: vs.totalItems,
        totalItemsPerPage: limit,
        currentPage: page,
        totalPages: vs.totalPages,
      },
    };
  }

  // Gọi song song 2 nguồn và lọc trùng (ưu tiên phimapi.com có link_m3u8)
  const [phimRes, vsRes] = await Promise.allSettled([
    fetchFromPhimApi({ ...params, mode, page, limit }),
    fetchFromVsmov({ ...params, mode, page, limit }),
  ]);

  const phimData = phimRes.status === 'fulfilled' ? phimRes.value : { items: [], totalItems: 0, totalPages: 1 };
  const vsData = vsRes.status === 'fulfilled' ? vsRes.value : { items: [], totalItems: 0, totalPages: 1 };

  const merged = deduplicateMediaItems(phimData.items, vsData.items).slice(0, limit);

  if (params.sort === 'year_desc') {
    merged.sort((a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0));
  } else if (params.sort === 'rating_desc') {
    merged.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  }

  return {
    items: merged,
    pagination: {
      totalItems: Math.max(phimData.totalItems, vsData.totalItems, merged.length),
      totalItemsPerPage: limit,
      currentPage: page,
      totalPages: Math.max(phimData.totalPages, vsData.totalPages, 1),
    },
  };
}

async function fetchMovieDetailFromHost(
  baseUrl: string,
  slug: string,
  sourceTag: 'primary' | 'backup',
): Promise<MediaItemDTO | null> {
  try {
    const res = await fetch(`${baseUrl}/phim/${encodeURIComponent(slug)}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      status?: boolean;
      movie?: {
        _id?: string;
        slug?: string;
        name?: string;
        origin_name?: string;
        content?: string;
        type?: string;
        poster_url?: unknown;
        thumb_url?: unknown;
        time?: string;
        quality?: string;
        lang?: string;
        year?: number;
        tmdb?: { id?: string | number; vote_average?: string | number; season?: number | null };
        category?: Array<{ name?: string }>;
      };
      episodes?: Array<{
        server_name?: string;
        server_data?: Array<{
          name?: string;
          slug?: string;
          link_m3u8?: string;
          link_embed?: string;
        }>;
      }>;
    };

    const movie = json.movie;
    if (!movie) return null;

    const isMovie = movie.type === 'single';
    const sources: StreamSourceDTO[] = [];

    (json.episodes ?? []).forEach((server, srvIdx) => {
      const rawServer = (server.server_name || `Server ${srvIdx + 1}`).replace(/\s+/g, ' ').trim();
      const serverLabel = sourceTag === 'backup' ? `${rawServer} (Dự phòng)` : rawServer;
      (server.server_data ?? []).forEach((ep, epIdx) => {
        const m3u8 = ep.link_m3u8?.trim();
        const embed = ep.link_embed?.trim();
        const streamUrl = m3u8 || embed;
        if (!streamUrl) return;
        const epMatch = (ep.name || ep.slug || '').match(/(\d+)/);
        const epNum = isMovie ? 0 : epMatch ? Number(epMatch[1]) : epIdx + 1;
        sources.push({
          id: `lcine-${sourceTag}-${slug}-${srvIdx}-${epIdx}`,
          providerId: `lcine_${sourceTag}`,
          providerName: 'L Cine',
          season: isMovie ? 0 : movie.tmdb?.season || 1,
          episode: epNum,
          serverLabel: isMovie ? serverLabel : `Tập ${epNum} • ${serverLabel}`,
          quality: movie.quality || 'HD',
          language: movie.lang || 'Vietsub',
          streamUrl,
          streamType: m3u8 ? 'hls' : 'embed',
          subtitles: [],
          isHealthy: true,
        });
      });
    });

    if (sources.length === 0) return null;

    const cleanOverview =
      typeof movie.content === 'string'
        ? movie.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
        : null;
    const ratingNum = Number(movie.tmdb?.vote_average);
    const timeMatch = typeof movie.time === 'string' ? movie.time.match(/(\d+)/) : null;

    return {
      id: `vsmov:${movie.slug || slug}`,
      tmdbId: Number(movie.tmdb?.id) || 0,
      mediaType: isMovie ? 'movie' : 'tv',
      title: movie.name || 'Chưa rõ tên',
      originalTitle: movie.origin_name || null,
      overview: cleanOverview,
      posterUrl: resolvePosterImage(movie.poster_url),
      backdropUrl: resolvePosterImage(movie.thumb_url),
      releaseYear: movie.year || null,
      rating: Number.isFinite(ratingNum) && ratingNum > 0 ? Number(ratingNum.toFixed(1)) : null,
      durationMinutes: timeMatch ? Number(timeMatch[1]) : null,
      genres: (movie.category ?? []).map((c) => c.name).filter((n): n is string => Boolean(n)),
      isFeatured: false,
      sources,
    };
  } catch {
    return null;
  }
}

export async function fetchVsmovDetailBySlug(slug: string): Promise<MediaItemDTO | null> {
  const [primary, backup] = await Promise.all([
    fetchMovieDetailFromHost(PHIM_API, slug, 'primary'),
    fetchMovieDetailFromHost(VSMOV_API, slug, 'backup'),
  ]);

  const base = primary || backup;
  if (!base) return null;

  // Gộp nguồn phát từ 2 nguồn và lọc trùng streamUrl, ưu tiên HLS sạch logo lên trước
  const seenUrls = new Set<string>();
  const combinedSources: StreamSourceDTO[] = [];
  for (const src of [...(primary?.sources ?? []), ...(backup?.sources ?? [])]) {
    if (!src.streamUrl || seenUrls.has(src.streamUrl)) continue;
    seenUrls.add(src.streamUrl);
    combinedSources.push(src);
  }

  return {
    ...base,
    posterUrl: primary?.posterUrl || backup?.posterUrl || null,
    backdropUrl: primary?.backdropUrl || backup?.backdropUrl || null,
    overview: primary?.overview || backup?.overview || null,
    sources: combinedSources,
  };
}

export async function vsmovRoutes(app: FastifyInstance) {
  app.get('/api/vsmov/menus', async () => {
    return fetchVsmovMenus();
  });

  app.get('/api/vsmov/catalog', async (request, reply) => {
    const q = request.query as {
      mode?: string;
      slug?: string;
      q?: string;
      page?: string;
      limit?: string;
      type?: string;
      year?: string;
      country?: string;
      category?: string;
      status?: string;
      sort?: string;
    };
    try {
      return await fetchVsmovList({
        mode: q.mode,
        slug: q.slug,
        q: q.q,
        page: q.page ? Number(q.page) : 1,
        limit: q.limit ? Number(q.limit) : 24,
        type: q.type,
        year: q.year,
        country: q.country,
        category: q.category,
        status: q.status,
        sort: q.sort,
      });
    } catch (err) {
      return reply.status(502).send({
        error: err instanceof Error ? err.message : 'Không lấy được dữ liệu phim.',
      });
    }
  });
}

import { config } from '../../config';
import { prisma } from '../../db/prisma';
import { getAdapter } from './adapters';
import type { AggregatedMediaInput } from './types';

async function enrichFromTmdb(item: AggregatedMediaInput): Promise<AggregatedMediaInput> {
  if (!config.tmdbApiKey || item.tmdbId >= 900000) {
    return item;
  }
  try {
    const isBearer = config.tmdbApiKey.startsWith('eyJ');
    const url = isBearer
      ? `https://api.themoviedb.org/3/${item.mediaType}/${item.tmdbId}?language=vi-VN`
      : `https://api.themoviedb.org/3/${item.mediaType}/${item.tmdbId}?api_key=${encodeURIComponent(config.tmdbApiKey)}&language=vi-VN`;
    const res = await fetch(url, {
      headers: isBearer ? { Authorization: `Bearer ${config.tmdbApiKey}` } : undefined,
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return item;
    const tmdb = (await res.json()) as {
      title?: string;
      name?: string;
      overview?: string;
      poster_path?: string;
      backdrop_path?: string;
      vote_average?: number;
      genres?: Array<{ name: string }>;
    };
    return {
      ...item,
      title: tmdb.title || tmdb.name || item.title,
      overview: tmdb.overview || item.overview,
      posterUrl: tmdb.poster_path ? `https://image.tmdb.org/t/p/w500${tmdb.poster_path}` : item.posterUrl,
      backdropUrl: tmdb.backdrop_path ? `https://image.tmdb.org/t/p/original${tmdb.backdrop_path}` : item.backdropUrl,
      rating: tmdb.vote_average ? Number(tmdb.vote_average.toFixed(1)) : item.rating,
      genres: tmdb.genres?.length ? tmdb.genres.map((g) => g.name) : item.genres,
    };
  } catch {
    return item;
  }
}

async function enrichFromOmdb(item: AggregatedMediaInput): Promise<AggregatedMediaInput> {
  if (!config.omdbApiKey) {
    return item;
  }
  const queryTitle = item.originalTitle || item.title;
  if (!queryTitle) {
    return item;
  }
  try {
    const params = new URLSearchParams({
      apikey: config.omdbApiKey,
      t: queryTitle,
      type: item.mediaType === 'tv' ? 'series' : 'movie',
    });
    if (item.releaseYear) {
      params.set('y', String(item.releaseYear));
    }
    const res = await fetch(`https://www.omdbapi.com/?${params.toString()}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return item;
    const omdb = (await res.json()) as {
      Response?: string;
      Plot?: string;
      Poster?: string;
      imdbRating?: string;
      Genre?: string;
    };
    if (omdb.Response !== 'True') return item;

    const imdbRating = Number(omdb.imdbRating);
    const omdbGenres =
      omdb.Genre && omdb.Genre !== 'N/A'
        ? omdb.Genre.split(',').map((g) => g.trim()).filter(Boolean)
        : [];

    return {
      ...item,
      overview: item.overview || (omdb.Plot && omdb.Plot !== 'N/A' ? omdb.Plot : undefined),
      posterUrl: item.posterUrl || (omdb.Poster && omdb.Poster !== 'N/A' ? omdb.Poster : undefined),
      rating:
        Number.isFinite(imdbRating) && imdbRating > 0
          ? Number(imdbRating.toFixed(1))
          : item.rating,
      genres: item.genres.length > 0 ? item.genres : omdbGenres,
    };
  } catch {
    return item;
  }
}

/**
 * Đồng bộ dữ liệu từ 1 SourceProvider vào DB.
 * Tự động chống trùng lặp theo (tmdbId, mediaType).
 */
export async function syncProviderById(providerId: string): Promise<{
  syncedItems: number;
  syncedSources: number;
}> {
  const provider = await prisma.sourceProvider.findUnique({ where: { id: providerId } });
  if (!provider) {
    throw new Error('SourceProvider not found');
  }

  const adapter = getAdapter(provider.adapterType);
  const rawItems = await adapter.fetchCatalog(provider.baseUrl);

  let syncedItems = 0;
  let syncedSources = 0;

  for (const raw of rawItems) {
    const tmdbEnriched = await enrichFromTmdb(raw);
    const item = await enrichFromOmdb(tmdbEnriched);

    const media = await prisma.mediaItem.upsert({
      where: {
        tmdbId_mediaType: {
          tmdbId: item.tmdbId,
          mediaType: item.mediaType,
        },
      },
      create: {
        tmdbId: item.tmdbId,
        mediaType: item.mediaType,
        title: item.title,
        originalTitle: item.originalTitle,
        overview: item.overview,
        posterUrl: item.posterUrl,
        backdropUrl: item.backdropUrl,
        releaseYear: item.releaseYear,
        rating: item.rating,
        durationMinutes: item.durationMinutes,
        genresJson: JSON.stringify(item.genres ?? []),
        isFeatured: Boolean(item.isFeatured),
      },
      update: {
        title: item.title,
        overview: item.overview ?? undefined,
        posterUrl: item.posterUrl ?? undefined,
        backdropUrl: item.backdropUrl ?? undefined,
        rating: item.rating ?? undefined,
        genresJson: JSON.stringify(item.genres ?? []),
      },
    });
    syncedItems += 1;

    for (const src of item.sources) {
      const season = src.season ?? 0;
      const episode = src.episode ?? 0;
      await prisma.mediaSource.upsert({
        where: {
          mediaId_providerId_season_episode_serverLabel: {
            mediaId: media.id,
            providerId: provider.id,
            season,
            episode,
            serverLabel: src.serverLabel,
          },
        },
        create: {
          mediaId: media.id,
          providerId: provider.id,
          season,
          episode,
          serverLabel: src.serverLabel,
          quality: src.quality,
          language: src.language,
          streamUrl: src.streamUrl,
          streamType: src.streamType,
          subtitlesJson: JSON.stringify(src.subtitles ?? []),
          introStartSec: src.introStartSec ?? null,
          introEndSec: src.introEndSec ?? null,
          isHealthy: true,
        },
        update: {
          quality: src.quality,
          language: src.language,
          streamUrl: src.streamUrl,
          streamType: src.streamType,
          subtitlesJson: JSON.stringify(src.subtitles ?? []),
          introStartSec: src.introStartSec ?? null,
          introEndSec: src.introEndSec ?? null,
          isHealthy: true,
        },
      });
      syncedSources += 1;
    }
  }

  await prisma.sourceProvider.update({
    where: { id: provider.id },
    data: { lastSyncedAt: new Date() },
  });

  return { syncedItems, syncedSources };
}

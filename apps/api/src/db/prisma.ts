import { PrismaClient } from '@prisma/client';
import type { MediaItemDTO, StreamSourceDTO, SubtitleTrack } from '@cineflow/shared-types';

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'file:./dev.db';
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapSource(
  src: {
    id: string;
    providerId: string;
    season: number;
    episode: number;
    serverLabel: string;
    quality: string;
    language: string;
    streamUrl: string;
    streamType: string;
    subtitlesJson: string;
    introStartSec: number | null;
    introEndSec: number | null;
    isHealthy: boolean;
    provider?: { name: string };
  }
): StreamSourceDTO {
  return {
    id: src.id,
    providerId: src.providerId,
    providerName: src.provider?.name ?? 'Unknown',
    season: src.season,
    episode: src.episode,
    serverLabel: src.serverLabel,
    quality: src.quality,
    language: src.language,
    streamUrl: src.streamUrl,
    streamType: src.streamType,
    subtitles: safeJsonParse<SubtitleTrack[]>(src.subtitlesJson, []),
    introStartSec: src.introStartSec,
    introEndSec: src.introEndSec,
    isHealthy: src.isHealthy,
  };
}

export function mapMediaItem(
  item: {
    id: string;
    tmdbId: number;
    mediaType: string;
    title: string;
    originalTitle: string | null;
    overview: string | null;
    posterUrl: string | null;
    backdropUrl: string | null;
    releaseYear: number | null;
    rating: number | null;
    durationMinutes: number | null;
    genresJson: string;
    isFeatured: boolean;
    sources?: Array<Parameters<typeof mapSource>[0]>;
  }
): MediaItemDTO {
  return {
    id: item.id,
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
    genres: safeJsonParse<string[]>(item.genresJson, []),
    isFeatured: item.isFeatured,
    sources: item.sources ? item.sources.map(mapSource) : undefined,
  };
}

import type { MediaType, StreamQuality, StreamType, SubtitleTrack } from '@cineflow/shared-types';

export interface AggregatedSourceInput {
  season?: number;
  episode?: number;
  serverLabel: string;
  quality: StreamQuality | string;
  language: string;
  streamUrl: string;
  streamType: StreamType | string;
  subtitles?: SubtitleTrack[];
  introStartSec?: number | null;
  introEndSec?: number | null;
}

export interface AggregatedMediaInput {
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  originalTitle?: string;
  overview?: string;
  posterUrl?: string;
  backdropUrl?: string;
  releaseYear?: number;
  rating?: number;
  durationMinutes?: number;
  genres: string[];
  isFeatured?: boolean;
  sources: AggregatedSourceInput[];
}

export interface ISourceAdapter {
  readonly type: string;
  fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]>;
}

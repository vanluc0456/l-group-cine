export type MediaType = 'movie' | 'tv';
export type StreamQuality = '4K' | '1080p' | '720p' | 'Auto';
export type StreamType = 'hls' | 'dash' | 'mp4' | 'youtube' | 'embed';

export interface SubtitleTrack {
  lang: string;
  label: string;
  url: string;
}

export interface StreamSourceDTO {
  id: string;
  providerId: string;
  providerName: string;
  season: number;
  episode: number;
  serverLabel: string;
  quality: StreamQuality | string;
  language: string;
  streamUrl: string;
  streamType: StreamType | string;
  subtitles: SubtitleTrack[];
  introStartSec?: number | null;
  introEndSec?: number | null;
  isHealthy: boolean;
}

export interface MediaItemDTO {
  id: string;
  tmdbId: number;
  mediaType: MediaType | string;
  title: string;
  originalTitle?: string | null;
  overview?: string | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  releaseYear?: number | null;
  rating?: number | null;
  durationMinutes?: number | null;
  genres: string[];
  isFeatured: boolean;
  sources?: StreamSourceDTO[];
  related?: MediaItemDTO[];
}

export interface CommentDTO {
  id: string;
  userId: string;
  userName: string;
  mediaId: string;
  rating: number;
  content: string;
  createdAt: string;
}

export interface ProfileDTO {
  id: string;
  name: string;
  avatarColor: string;
  isKids: boolean;
}

export interface UserDTO {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN' | string;
  profiles: ProfileDTO[];
}

export interface AuthResponseDTO {
  token: string;
  user: UserDTO;
}

export interface WatchProgressDTO {
  id: string;
  profileId: string;
  mediaId: string;
  season: number;
  episode: number;
  positionSeconds: number;
  durationSeconds: number;
  updatedAt: string;
  media?: MediaItemDTO;
}

export interface SourceProviderDTO {
  id: string;
  name: string;
  adapterType: 'internet_archive' | 'custom_json' | 'builtin_4k' | string;
  baseUrl?: string | null;
  priority: number;
  enabled: boolean;
  lastSyncedAt?: string | null;
  _count?: {
    sources: number;
  };
}

export interface QrSessionCreateDTO {
  sessionId: string;
  qrPayload: string;
  expiresInSeconds: number;
}

export interface QrSessionPollDTO {
  status: 'pending' | 'confirmed' | 'expired';
  token?: string;
  user?: UserDTO;
}

export interface CatalogFilterParams {
  q?: string;
  genre?: string;
  year?: number;
  type?: MediaType | 'all';
  quality?: string;
  provider?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

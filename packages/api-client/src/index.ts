import type {
  AuthResponseDTO,
  CatalogFilterParams,
  CommentDTO,
  MediaItemDTO,
  PaginatedResponse,
  ProfileDTO,
  QrSessionCreateDTO,
  QrSessionPollDTO,
  SourceProviderDTO,
  UserDTO,
  WatchProgressDTO,
} from '@cineflow/shared-types';

export interface CineFlowClientConfig {
  baseUrl: string;
  getToken?: () => string | null | Promise<string | null>;
}

export class CineFlowClient {
  private baseUrl: string;
  private getToken?: () => string | null | Promise<string | null>;

  constructor(config: CineFlowClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.getToken = config.getToken;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    };

    if (this.getToken) {
      const token = await this.getToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || errBody.message || `HTTP ${res.status}`);
    }

    return res.json() as Promise<T>;
  }

  // Catalog
  getAppVersion() {
    return this.request<{
      version: string;
      buildNumber: number;
      releaseDate: string;
      autoUpdateSupported: boolean;
      changelog: string[];
      downloadUrl: string | null;
    }>('/api/app/version');
  }

  getHome() {
    return this.request<{
      featured: MediaItemDTO[];
      trending: MediaItemDTO[];
      movies: MediaItemDTO[];
      ultraHd: MediaItemDTO[];
      series: MediaItemDTO[];
      vsmov: MediaItemDTO[];
      vsmovSubteam?: MediaItemDTO[];
      anime: MediaItemDTO[];
      vietnam: MediaItemDTO[];
      genres: string[];
      vsmovMenus?: {
        genres: Array<{ _id: string | number; name: string; slug: string }>;
        countries: Array<{ _id: string | number; name: string; slug: string }>;
        years: Array<{ _id: string | number; name: string; slug: string }>;
      };
    }>('/api/catalog/home');
  }

  getVsmovMenus() {
    return this.request<{
      genres: Array<{ _id: string | number; name: string; slug: string }>;
      countries: Array<{ _id: string | number; name: string; slug: string }>;
      years: Array<{ _id: string | number; name: string; slug: string }>;
    }>('/api/vsmov/menus');
  }

  getVsmovCatalog(params: {
    mode?: string;
    slug?: string;
    q?: string;
    page?: number;
    limit?: number;
    type?: string;
    year?: string;
    country?: string;
    category?: string;
    sort?: 'updated' | 'year_desc' | 'rating_desc';
  }) {
    const qs = new URLSearchParams();
    if (params.mode) qs.set('mode', params.mode);
    if (params.slug) qs.set('slug', params.slug);
    if (params.q) qs.set('q', params.q);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.type && params.type !== 'all') qs.set('type', params.type);
    if (params.year) qs.set('year', params.year);
    if (params.country) qs.set('country', params.country);
    if (params.category) qs.set('category', params.category);
    if (params.sort && params.sort !== 'updated') qs.set('sort', params.sort);
    const query = qs.toString();
    return this.request<{
      items: MediaItemDTO[];
      pagination: {
        totalItems: number;
        totalItemsPerPage: number;
        currentPage: number;
        totalPages: number;
      };
    }>(`/api/vsmov/catalog${query ? `?${query}` : ''}`);
  }

  searchCatalog(params: CatalogFilterParams = {}) {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.genre) qs.set('genre', params.genre);
    if (params.year) qs.set('year', String(params.year));
    if (params.type && params.type !== 'all') qs.set('type', params.type);
    if (params.quality) qs.set('quality', params.quality);
    if (params.provider) qs.set('provider', params.provider);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return this.request<PaginatedResponse<MediaItemDTO>>(
      `/api/catalog${query ? `?${query}` : ''}`
    );
  }

  getMediaDetail(id: string) {
    return this.request<MediaItemDTO>(`/api/catalog/${encodeURIComponent(id)}`);
  }

  getComments(mediaId: string) {
    return this.request<CommentDTO[]>(`/api/catalog/${encodeURIComponent(mediaId)}/comments`);
  }

  addComment(mediaId: string, rating: number, content: string) {
    return this.request<CommentDTO>(`/api/catalog/${encodeURIComponent(mediaId)}/comments`, {
      method: 'POST',
      body: JSON.stringify({ rating, content }),
    });
  }

  createProfile(name: string, isKids: boolean) {
    return this.request<ProfileDTO>('/api/auth/profiles', {
      method: 'POST',
      body: JSON.stringify({ name, isKids }),
    });
  }

  // Auth
  register(email: string, password: string, name?: string) {
    return this.request<AuthResponseDTO>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  login(email: string, password: string) {
    return this.request<AuthResponseDTO>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  me() {
    return this.request<UserDTO>('/api/auth/me');
  }

  // TV QR Login
  createQrSession() {
    return this.request<QrSessionCreateDTO>('/api/auth/qr/create', {
      method: 'POST',
    });
  }

  pollQrSession(sessionId: string) {
    return this.request<QrSessionPollDTO>(
      `/api/auth/qr/poll/${encodeURIComponent(sessionId)}`
    );
  }

  confirmQrSession(sessionId: string) {
    return this.request<{ ok: boolean }>('/api/auth/qr/confirm', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    });
  }

  // Sync (Continue Watching & Watchlist)
  getContinueWatching(profileId: string) {
    return this.request<WatchProgressDTO[]>(
      `/api/sync/continue-watching?profileId=${encodeURIComponent(profileId)}`
    );
  }

  saveWatchProgress(payload: {
    profileId: string;
    mediaId: string;
    season?: number;
    episode?: number;
    positionSeconds: number;
    durationSeconds: number;
  }) {
    return this.request<WatchProgressDTO>('/api/sync/progress', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  getWatchlist(profileId: string) {
    return this.request<MediaItemDTO[]>(
      `/api/sync/watchlist?profileId=${encodeURIComponent(profileId)}`
    );
  }

  toggleWatchlist(profileId: string, mediaId: string) {
    return this.request<{ added: boolean }>('/api/sync/watchlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ profileId, mediaId }),
    });
  }

  // Admin
  getProviders() {
    return this.request<SourceProviderDTO[]>('/api/admin/providers');
  }

  createProvider(data: {
    name: string;
    adapterType: string;
    baseUrl?: string;
    priority?: number;
  }) {
    return this.request<SourceProviderDTO>('/api/admin/providers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  toggleProvider(id: string, enabled: boolean) {
    return this.request<SourceProviderDTO>(
      `/api/admin/providers/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ enabled }),
      }
    );
  }

  syncProvider(id: string) {
    return this.request<{ syncedItems: number; syncedSources: number }>(
      `/api/admin/providers/${encodeURIComponent(id)}/sync`,
      { method: 'POST' }
    );
  }

  toggleFeatured(mediaId: string, isFeatured: boolean) {
    return this.request<MediaItemDTO>(
      `/api/admin/media/${encodeURIComponent(mediaId)}/featured`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isFeatured }),
      }
    );
  }
}

import { CineFlowClient } from '@cineflow/api-client';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('cineflow_token');
}

export const apiClient = new CineFlowClient({
  baseUrl: API_BASE_URL,
  getToken: getStoredToken,
});

const DIRECT_IMAGE_HOSTS = ['phimimg.com', 'i.ytimg.com', 'img.youtube.com', 'archive.org'];

export function proxyImageUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('/') || url.startsWith('data:')) return url;
  try {
    const host = new URL(url).hostname;
    if (DIRECT_IMAGE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
      return url;
    }
  } catch {
    return url;
  }
  return `${API_BASE_URL}/api/proxy/image?url=${encodeURIComponent(url)}`;
}

export function proxyHlsUrl(url: string): string {
  if (url.startsWith('/')) return url;
  return `${API_BASE_URL}/api/proxy/hls?url=${encodeURIComponent(url)}`;
}

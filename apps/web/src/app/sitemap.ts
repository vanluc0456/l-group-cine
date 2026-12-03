import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: 'http://localhost:3000/', lastModified: now, changeFrequency: 'hourly', priority: 1 },
    { url: 'http://localhost:3000/kho-phim', lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: 'http://localhost:3000/browse', lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: 'http://localhost:3000/tv', lastModified: now, changeFrequency: 'daily', priority: 0.8 },
  ];
}

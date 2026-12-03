import type { AggregatedMediaInput, ISourceAdapter } from './types';

/**
 * Kho phim 4K / 1080p Open Movie & Public Domain hợp pháp tích hợp sẵn,
 * đảm bảo chạy ngay sau khi cài đặt mà không cần API key bên thứ ba.
 */
export const BUILTIN_4K_CATALOG: AggregatedMediaInput[] = [
  {
    tmdbId: 10378,
    mediaType: 'movie',
    title: 'Big Buck Bunny',
    originalTitle: 'Big Buck Bunny',
    overview:
      'Một chú thỏ khổng lồ hiền lành sống yên bình trong khu rừng bỗng bị ba gã gặm nhấm tinh nghịch quấy rối. Cuộc phản công hài hước và đầy bất ngờ bắt đầu.',
    posterUrl: 'https://peach.blender.org/wp-content/uploads/title_anouncement.jpg?x11217',
    backdropUrl: 'https://peach.blender.org/wp-content/uploads/bbb-splash.png',
    releaseYear: 2008,
    rating: 8.1,
    durationMinutes: 10,
    genres: ['Hoạt hình', 'Hài hước', 'Gia đình'],
    isFeatured: true,
    sources: [
      {
        serverLabel: 'Server 1 - 4K Adaptive HLS',
        quality: '4K',
        language: 'Original',
        streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        streamType: 'hls',
        introStartSec: 12,
        introEndSec: 42,
      },
      {
        serverLabel: 'Server 2 - 1080p MP4 Direct',
        quality: '1080p',
        language: 'Original',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        streamType: 'mp4',
        introStartSec: 12,
        introEndSec: 42,
      },
    ],
  },
  {
    tmdbId: 132758,
    mediaType: 'movie',
    title: 'Tears of Steel (4K Sci-Fi)',
    originalTitle: 'Tears of Steel',
    overview:
      'Trong tương lai hậu tận thế tại Amsterdam, một nhóm chiến binh và nhà khoa học tìm cách cứu nhân loại khỏi sự thống trị của robot bằng cỗ máy thời gian.',
    posterUrl: 'https://mango.blender.org/wp-content/uploads/2013/05/01_thom_celia.jpg',
    backdropUrl: 'https://mango.blender.org/wp-content/uploads/2012/09/tos-poster.jpg',
    releaseYear: 2012,
    rating: 8.4,
    durationMinutes: 12,
    genres: ['Khoa học viễn tưởng', 'Hành động'],
    isFeatured: true,
    sources: [
      {
        serverLabel: 'Server 1 - 4K HDR HLS',
        quality: '4K',
        language: 'Vietsub',
        streamUrl: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
        streamType: 'hls',
        introStartSec: 5,
        introEndSec: 30,
      },
      {
        serverLabel: 'Server 2 - 1080p MP4',
        quality: '1080p',
        language: 'Original',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        streamType: 'mp4',
      },
    ],
  },
  {
    tmdbId: 45745,
    mediaType: 'movie',
    title: 'Sintel — Hành Trình Tìm Rồng',
    originalTitle: 'Sintel',
    overview:
      'Cô gái trẻ Sintel lên đường băng qua những vùng đất khắc nghiệt để tìm lại chú rồng con Scales từng gắn bó với mình.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Sintel_poster.jpg/640px-Sintel_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Sintel_poster.jpg/1280px-Sintel_poster.jpg',
    releaseYear: 2010,
    rating: 8.6,
    durationMinutes: 15,
    genres: ['Hoạt hình', 'Phiêu lưu', 'Giả tưởng'],
    isFeatured: true,
    sources: [
      {
        serverLabel: 'Server 1 - 4K HLS',
        quality: '4K',
        language: 'Vietsub',
        streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
        streamType: 'hls',
        introStartSec: 8,
        introEndSec: 35,
      },
      {
        serverLabel: 'Server 2 - 1080p MP4',
        quality: '1080p',
        language: 'Original',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
        streamType: 'mp4',
      },
    ],
  },
  {
    tmdbId: 13275,
    mediaType: 'movie',
    title: 'Elephants Dream',
    originalTitle: 'Elephants Dream',
    overview:
      'Hai nhân vật Emo và Proog khám phá một cỗ máy khổng lồ kỳ bí nơi ranh giới giữa thực tại và tưởng tượng dần bị xoá nhoà.',
    posterUrl: 'https://orange.blender.org/wp-content/themes/orange/images/media/gallery/s1_proog.jpg',
    backdropUrl: 'https://orange.blender.org/wp-content/themes/orange/images/media/gallery/s1_emo.jpg',
    releaseYear: 2006,
    rating: 7.4,
    durationMinutes: 11,
    genres: ['Hoạt hình', 'Khoa học viễn tưởng'],
    isFeatured: false,
    sources: [
      {
        serverLabel: 'Server 1 - 1080p MP4',
        quality: '1080p',
        language: 'Original',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        streamType: 'mp4',
      },
    ],
  },
  {
    tmdbId: 355849,
    mediaType: 'movie',
    title: 'Cosmos Laundromat',
    originalTitle: 'Cosmos Laundromat',
    overview:
      'Trên một hòn đảo hoang vắng, chú cừu Franck gặp gỡ một người đàn ông bí ẩn trao cho chú cơ hội sống hàng nghìn kiếp đời khác nhau.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Cosmos_Laundromat_-_First_Cycle_poster.jpg/640px-Cosmos_Laundromat_-_First_Cycle_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Cosmos_Laundromat_-_First_Cycle_poster.jpg/1280px-Cosmos_Laundromat_-_First_Cycle_poster.jpg',
    releaseYear: 2015,
    rating: 8.3,
    durationMinutes: 12,
    genres: ['Hoạt hình', 'Tâm lý', 'Giả tưởng'],
    isFeatured: false,
    sources: [
      {
        serverLabel: 'Server 1 - 1080p MP4',
        quality: '1080p',
        language: 'Original',
        streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        streamType: 'mp4',
      },
    ],
  },
  {
    tmdbId: 990001,
    mediaType: 'tv',
    title: 'Blender Open Series — Tuyển Tập 4K',
    originalTitle: 'Blender Open Movie Anthology',
    overview:
      'Series tuyển tập các tác phẩm điện ảnh mã nguồn mở chất lượng 4K HDR dành cho kiểm thử âm thanh, hình ảnh trên Smart TV và thiết bị di động.',
    posterUrl: 'https://studio.blender.org/files/cache/b6/3f/b63f8b5b2a8c2e3a8b5d2e7c9f0d1a2b.jpg',
    backdropUrl: 'https://mango.blender.org/wp-content/uploads/2012/09/tos-poster.jpg',
    releaseYear: 2024,
    rating: 8.8,
    durationMinutes: 15,
    genres: ['Khoa học viễn tưởng', 'Hoạt hình', 'Tuyển tập'],
    isFeatured: false,
    sources: [
      {
        season: 1,
        episode: 1,
        serverLabel: 'Tập 1 - 4K HLS',
        quality: '4K',
        language: 'Original',
        streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        streamType: 'hls',
      },
      {
        season: 1,
        episode: 2,
        serverLabel: 'Tập 2 - 4K HLS',
        quality: '4K',
        language: 'Original',
        streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
        streamType: 'hls',
      },
      {
        season: 1,
        episode: 3,
        serverLabel: 'Tập 3 - 4K HLS',
        quality: '4K',
        language: 'Vietsub',
        streamUrl: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
        streamType: 'hls',
      },
    ],
  },
];

export class Builtin4KAdapter implements ISourceAdapter {
  readonly type = 'builtin_4k';

  async fetchCatalog(): Promise<AggregatedMediaInput[]> {
    return BUILTIN_4K_CATALOG;
  }
}

export class InternetArchiveAdapter implements ISourceAdapter {
  readonly type = 'internet_archive';

  private async resolvePlayableMp4(identifier: string): Promise<string | null> {
    try {
      const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(identifier)}/files`, {
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        result?: Array<{ name?: string; format?: string; size?: string }>;
      };
      const files = json.result ?? [];
      const mp4 =
        files.find((f) => f.name?.endsWith('.mp4') && f.format?.includes('MPEG4')) ||
        files.find((f) => f.name?.endsWith('.mp4'));
      if (!mp4?.name) return null;
      return `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(mp4.name)}`;
    } catch {
      return null;
    }
  }

  async fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]> {
    const collections = baseUrl
      ? [{ url: baseUrl, genre: 'Kinh điển' }]
      : [
          {
            url: 'https://archive.org/advancedsearch.php?q=collection%3Afeature_films+AND+mediatype%3Amovies&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=description&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=25&page=1&output=json',
            genre: 'Điện ảnh',
          },
          {
            url: 'https://archive.org/advancedsearch.php?q=collection%3Asci_fi_horror+AND+mediatype%3Amovies&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=description&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=20&page=1&output=json',
            genre: 'Khoa học viễn tưởng',
          },
          {
            url: 'https://archive.org/advancedsearch.php?q=collection%3Aanimationandcartoons+AND+mediatype%3Amovies&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=description&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=25&page=1&output=json',
            genre: 'Hoạt hình',
          },
          {
            url: 'https://archive.org/advancedsearch.php?q=collection%3Acomedy_films+AND+mediatype%3Amovies&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=description&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=20&page=1&output=json',
            genre: 'Hài hước',
          },
          {
            url: 'https://archive.org/advancedsearch.php?q=collection%3Afilm_noir+AND+mediatype%3Amovies&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=description&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=20&page=1&output=json',
            genre: 'Hình sự',
          },
          {
            url: 'https://archive.org/advancedsearch.php?q=collection%3Aclassic_tv+AND+mediatype%3Amovies&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=description&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=20&page=1&output=json',
            genre: 'Phim bộ',
          },
          {
            url: 'https://archive.org/advancedsearch.php?q=collection%3Adocumentary_films+AND+mediatype%3Amovies&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=description&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=20&page=1&output=json',
            genre: 'Tài liệu',
          },
          {
            url: 'https://archive.org/advancedsearch.php?q=collection%3Asilent_films+AND+mediatype%3Amovies&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=description&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=15&page=1&output=json',
            genre: 'Kinh điển',
          },
        ];

    const results: AggregatedMediaInput[] = [];
    const seenIds = new Set<string>();

    for (const col of collections) {
      try {
        const res = await fetch(col.url, { signal: AbortSignal.timeout(8000) });
        if (!res.ok) continue;
        const json = (await res.json()) as {
          response?: {
            docs?: Array<{
              identifier: string;
              title?: string;
              description?: string;
              year?: string | number;
            }>;
          };
        };

        const docs = (json.response?.docs ?? []).filter((d) => {
          if (!d.identifier || seenIds.has(d.identifier)) return false;
          seenIds.add(d.identifier);
          return true;
        });

        const resolved = await Promise.all(
          docs.map(async (doc, idx) => {
            const mp4Url = await this.resolvePlayableMp4(doc.identifier);
            if (!mp4Url) return null;

            const hashId =
              9000000 +
              doc.identifier
                .split('')
                .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 900000, idx + 1);
            const yearNum = doc.year ? Number(String(doc.year).slice(0, 4)) : undefined;

            return {
              tmdbId: hashId,
              mediaType: 'movie' as const,
              title: doc.title || doc.identifier,
              overview:
                typeof doc.description === 'string'
                  ? doc.description.replace(/<[^>]+>/g, '').slice(0, 400)
                  : 'Phim miễn phí từ kho lưu trữ công khai Internet Archive.',
              posterUrl: `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`,
              backdropUrl: `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`,
              releaseYear: Number.isFinite(yearNum) && yearNum! > 1900 ? yearNum : undefined,
              rating: 7.6,
              genres: [col.genre, 'Kinh điển'],
              sources: [
                {
                  serverLabel: 'Archive.org Direct MP4',
                  quality: '720p',
                  language: 'Original',
                  streamUrl: mp4Url,
                  streamType: 'mp4',
                },
              ],
            } satisfies AggregatedMediaInput;
          })
        );

        for (const item of resolved) {
          if (item) results.push(item);
        }
      } catch {
        // continue with other collections
      }
    }

    return results;
  }
}

export class CustomJsonAdapter implements ISourceAdapter {
  readonly type = 'custom_json';

  async fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]> {
    if (!baseUrl) {
      throw new Error('Custom JSON provider requires a baseUrl');
    }
    const res = await fetch(baseUrl, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) {
      throw new Error(`Custom provider HTTP ${res.status}`);
    }
    const data = (await res.json()) as { items?: AggregatedMediaInput[] } | AggregatedMediaInput[];
    const items = Array.isArray(data) ? data : data.items ?? [];
    return items.filter((item) => item && typeof item.tmdbId === 'number' && Array.isArray(item.sources));
  }
}

export class IptvM3uAdapter implements ISourceAdapter {
  readonly type = 'iptv_m3u';

  async fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]> {
    const playlistUrl = baseUrl || 'https://iptv-org.github.io/iptv/countries/vn.m3u';
    const res = await fetch(playlistUrl, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) {
      throw new Error(`IPTV M3U HTTP ${res.status}`);
    }
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    const channels: AggregatedMediaInput[] = [];
    const seen = new Set<string>();

    for (let i = 0; i < lines.length && channels.length < 250; i += 1) {
      const line = lines[i]?.trim();
      if (!line || !line.startsWith('#EXTINF:')) continue;

      const streamUrl = lines[i + 1]?.trim();
      if (!streamUrl || streamUrl.startsWith('#') || !streamUrl.startsWith('http')) continue;

      const commaIdx = line.lastIndexOf(',');
      const title = (commaIdx >= 0 ? line.slice(commaIdx + 1) : 'TV Channel').trim();
      if (!title || seen.has(title)) continue;
      seen.add(title);

      const logoMatch = line.match(/tvg-logo="([^"]+)"/);
      const groupMatch = line.match(/group-title="([^"]+)"/);
      const rawGroup = groupMatch?.[1]?.split(';')[0]?.trim();
      const group = rawGroup && rawGroup.toLowerCase() !== 'undefined' ? rawGroup : 'Truyền hình';

      const hashId =
        8000000 +
        title.split('').reduce((acc, ch) => (acc * 33 + ch.charCodeAt(0)) % 900000, channels.length + 1);

      const is4k = /4k|uhd/i.test(title);
      channels.push({
        tmdbId: hashId,
        mediaType: 'tv',
        title: `[Live TV] ${title}`,
        overview: `Kênh truyền hình trực tuyến miễn phí (${group}) từ nguồn công khai IPTV-org.`,
        posterUrl: logoMatch?.[1] || undefined,
        backdropUrl: logoMatch?.[1] || undefined,
        rating: 8.0,
        genres: ['Truyền hình trực tuyến', group],
        sources: [
          {
            season: 1,
            episode: 1,
            serverLabel: 'Live HLS Stream',
            quality: is4k ? '4K' : '1080p',
            language: 'Original',
            streamUrl,
            streamType: streamUrl.includes('.m3u8') ? 'hls' : 'mp4',
          },
        ],
      });
    }

    return channels;
  }
}

export class NasaVideoAdapter implements ISourceAdapter {
  readonly type = 'nasa_api';

  private async resolveMp4(nasaId: string): Promise<string | null> {
    try {
      const res = await fetch(`https://images-api.nasa.gov/asset/${encodeURIComponent(nasaId)}`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        collection?: { items?: Array<{ href?: string }> };
      };
      const items = json.collection?.items ?? [];
      const mp4 =
        items.find((i) => i.href?.endsWith('~large.mp4')) ||
        items.find((i) => i.href?.endsWith('~medium.mp4')) ||
        items.find((i) => i.href?.endsWith('.mp4'));
      return mp4?.href ?? null;
    } catch {
      return null;
    }
  }

  async fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]> {
    const endpoint =
      baseUrl || 'https://images-api.nasa.gov/search?media_type=video&q=4k%20earth%20space&page_size=24';
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`NASA API HTTP ${res.status}`);

    const json = (await res.json()) as {
      collection?: {
        items?: Array<{
          data?: Array<{
            nasa_id: string;
            title?: string;
            description?: string;
            date_created?: string;
          }>;
          links?: Array<{ href?: string }>;
        }>;
      };
    };

    const rawItems = (json.collection?.items ?? []).slice(0, 20);
    const resolved = await Promise.all(
      rawItems.map(async (entry, idx) => {
        const meta = entry.data?.[0];
        if (!meta?.nasa_id) return null;
        const mp4Url = await this.resolveMp4(meta.nasa_id);
        if (!mp4Url) return null;

        const hashId =
          7000000 +
          meta.nasa_id.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 900000, idx + 1);
        const yearNum = meta.date_created ? Number(meta.date_created.slice(0, 4)) : undefined;
        const thumb = entry.links?.[0]?.href;
        const is4k = /4k|uhd/i.test(meta.title || '');

        return {
          tmdbId: hashId,
          mediaType: 'movie' as const,
          title: meta.title || meta.nasa_id,
          overview: meta.description?.slice(0, 400) || 'Tư liệu vũ trụ 4K từ NASA.',
          posterUrl: thumb,
          backdropUrl: thumb,
          releaseYear: Number.isFinite(yearNum) ? yearNum : undefined,
          rating: 8.5,
          genres: ['Tài liệu', 'Vũ trụ 4K', 'Khoa học'],
          sources: [
            {
              serverLabel: is4k ? 'NASA 4K Direct MP4' : 'NASA HD Direct MP4',
              quality: is4k ? '4K' : '1080p',
              language: 'Original',
              streamUrl: mp4Url,
              streamType: 'mp4',
            },
          ],
        } satisfies AggregatedMediaInput;
      })
    );

    return resolved.filter((x): x is NonNullable<typeof x> => x !== null);
  }
}

export class WikimediaCommonsAdapter implements ISourceAdapter {
  readonly type = 'wikimedia_api';

  async fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]> {
    const endpoint =
      baseUrl ||
      'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=filetype:video%20film&gsrnamespace=6&gsrlimit=30&prop=imageinfo&iiprop=url|mime|size&format=json';
    const res = await fetch(endpoint, {
      headers: { 'User-Agent': 'LGroupCINE/1.0 (https://github.com/lgroup-cine)' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Wikimedia API HTTP ${res.status}`);

    const json = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            pageid: number;
            title?: string;
            imageinfo?: Array<{ url?: string; mime?: string; width?: number; height?: number }>;
          }
        >;
      };
    };

    const pages = Object.values(json.query?.pages ?? {});
    const items: AggregatedMediaInput[] = [];

    for (const p of pages) {
      const info = p.imageinfo?.[0];
      if (!info?.url || !info.mime) continue;
      if (!info.mime.includes('mp4') && !info.mime.includes('webm')) continue;

      const cleanTitle = (p.title || '')
        .replace(/^File:/i, '')
        .replace(/\.(webm|mp4|ogv)$/i, '')
        .replace(/_/g, ' ')
        .trim();
      if (!cleanTitle) continue;

      const is4k = (info.width ?? 0) >= 3840 || (info.height ?? 0) >= 2160;
      const quality = is4k ? '4K' : (info.height ?? 0) >= 1080 ? '1080p' : '720p';

      items.push({
        tmdbId: 6000000 + (p.pageid % 900000),
        mediaType: 'movie',
        title: cleanTitle,
        overview: 'Phim & tư liệu Public Domain từ kho mở Wikimedia Commons.',
        rating: 7.8,
        genres: ['Tài liệu', 'Public Domain', 'Kinh điển'],
        sources: [
          {
            serverLabel: `Wikimedia ${quality}`,
            quality,
            language: 'Original',
            streamUrl: info.url,
            streamType: 'mp4',
          },
        ],
      });
    }

    return items;
  }
}

export class YouTubeRssAdapter implements ISourceAdapter {
  readonly type = 'youtube_rss';

  private async resolveFeedUrl(input?: string | null): Promise<string> {
    if (!input) {
      return 'https://www.youtube.com/feeds/videos.xml?channel_id=UCrS7tv883mVqv07HKgVuwAA';
    }
    if (input.includes('feeds/videos.xml')) return input;
    if (input.startsWith('UC') && !input.includes('/')) {
      return `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(input)}`;
    }
    // Resolve @handle URL
    const res = await fetch(input, { signal: AbortSignal.timeout(6000) });
    const html = await res.text();
    const match =
      html.match(/"externalId":"(UC[a-zA-Z0-9_-]+)"/) ||
      html.match(/itemprop="identifier" content="(UC[a-zA-Z0-9_-]+)"/);
    if (!match?.[1]) {
      throw new Error(`Không tìm thấy channel_id từ ${input}`);
    }
    return `https://www.youtube.com/feeds/videos.xml?channel_id=${match[1]}`;
  }

  private extractTag(block: string, tag: string): string {
    const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
    return (m?.[1] || '')
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }

  async fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]> {
    const feedUrl = await this.resolveFeedUrl(baseUrl);
    const res = await fetch(feedUrl, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`YouTube RSS HTTP ${res.status}`);
    const xml = await res.text();

    const channelTitle = this.extractTag(xml, 'title') || 'YouTube Official';
    const isAnime = /anime|pops/i.test(channelTitle);
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
    const items: AggregatedMediaInput[] = [];

    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      const videoId = this.extractTag(entry, 'yt:videoId');
      const title = this.extractTag(entry, 'title');
      if (!videoId || !title) continue;

      const thumbMatch = entry.match(/<media:thumbnail[^>]+url="([^"]+)"/i);
      const desc = this.extractTag(entry, 'media:description');
      const published = this.extractTag(entry, 'published');
      const yearNum = published ? Number(published.slice(0, 4)) : undefined;

      const hashId =
        5000000 +
        videoId.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 900000, i + 1);

      items.push({
        tmdbId: hashId,
        mediaType: 'tv',
        title,
        overview: desc.slice(0, 400) || `Phim chính chủ từ kênh ${channelTitle}.`,
        posterUrl: thumbMatch?.[1] || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        backdropUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
        releaseYear: Number.isFinite(yearNum) ? yearNum : undefined,
        rating: 8.4,
        genres: isAnime
          ? ['Anime', 'Hoạt hình', 'Vietsub / Lồng tiếng']
          : ['Phim Việt Nam', 'Phim bộ', 'Chính chủ'],
        sources: [
          {
            season: 1,
            episode: 1,
            serverLabel: `${channelTitle} (1080p)`,
            quality: '1080p',
            language: 'Tiếng Việt',
            streamUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`,
            streamType: 'youtube',
          },
        ],
      });
    }

    return items;
  }
}

export class JellyfinAdapter implements ISourceAdapter {
  readonly type = 'jellyfin_api';

  async fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]> {
    if (!baseUrl) {
      throw new Error('Jellyfin adapter requires baseUrl (e.g. http://192.168.1.10:8096?api_key=...)');
    }
    const parsed = new URL(baseUrl);
    const apiKey = parsed.searchParams.get('api_key') || '';
    const origin = parsed.origin;
    const res = await fetch(
      `${origin}/Items?IncludeItemTypes=Movie,Series&Recursive=true&Fields=Overview,Genres,ProductionYear&Limit=50&api_key=${encodeURIComponent(apiKey)}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) throw new Error(`Jellyfin HTTP ${res.status}`);
    const json = (await res.json()) as {
      Items?: Array<{
        Id: string;
        Name: string;
        Type: string;
        Overview?: string;
        ProductionYear?: number;
        Genres?: string[];
      }>;
    };
    return (json.Items ?? []).map((item, idx) => ({
      tmdbId: 4000000 + idx + 1,
      mediaType: item.Type === 'Series' ? 'tv' : 'movie',
      title: item.Name,
      overview: item.Overview || 'Phim từ thư viện Jellyfin cá nhân.',
      posterUrl: `${origin}/Items/${item.Id}/Images/Primary`,
      backdropUrl: `${origin}/Items/${item.Id}/Images/Backdrop`,
      releaseYear: item.ProductionYear,
      rating: 8.5,
      genres: item.Genres?.length ? item.Genres : ['Cá nhân', '4K'],
      sources: [
        {
          serverLabel: 'Jellyfin Direct Stream',
          quality: '4K',
          language: 'Vietsub',
          streamUrl: `${origin}/Videos/${item.Id}/stream?static=true&api_key=${encodeURIComponent(apiKey)}`,
          streamType: 'mp4',
        },
      ],
    }));
  }
}

export class VsmovAdapter implements ISourceAdapter {
  readonly type = 'vsmov_api';

  private hashToId(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i += 1) {
      hash = (hash * 31 + input.charCodeAt(i)) | 0;
    }
    return 900000 + (Math.abs(hash) % 90000000);
  }

  private resolveImage(url?: unknown, pathImage?: string): string | undefined {
    if (typeof url !== 'string' || !url.trim()) return undefined;
    const clean = url.trim();
    if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
    if (!pathImage) return clean;
    const base = pathImage.endsWith('/') ? pathImage : `${pathImage}/`;
    return `${base}${clean.replace(/^\/+/, '')}`;
  }

  private parseDurationMinutes(timeStr?: string): number | undefined {
    if (!timeStr) return undefined;
    const m = timeStr.match(/(\d+)/);
    return m ? Number(m[1]) : undefined;
  }

  private parseEpisodeNumber(name?: string, fallbackIndex = 1): number {
    if (!name) return fallbackIndex;
    const m = name.match(/(\d+)/);
    return m ? Number(m[1]) : fallbackIndex;
  }

  async fetchCatalog(baseUrl?: string | null): Promise<AggregatedMediaInput[]> {
    const rawBase = (baseUrl || 'https://vsmov.com/api').trim().replace(/\/+$/, '');
    const apiBase = rawBase.includes('/danh-sach/') ? rawBase.split('/danh-sach/')[0] : rawBase;
    const isCustomList = rawBase.includes('/danh-sach/');

    const maxPages = isCustomList ? 3 : 5;
    const allListItems: Array<{
      _id?: string;
      slug?: string;
      name?: string;
      origin_name?: string;
      poster_url?: string;
      thumb_url?: string;
      year?: number;
    }> = [];
    let pathImage: string | undefined;

    for (let page = 1; page <= maxPages; page += 1) {
      const pageUrl = isCustomList
        ? `${rawBase}${rawBase.includes('?') ? '&' : '?'}page=${page}`
        : `${apiBase}/danh-sach/phim-moi-cap-nhat?page=${page}`;
      try {
        const listRes = await fetch(pageUrl, { signal: AbortSignal.timeout(10000) });
        if (!listRes.ok) break;
        const listJson = (await listRes.json()) as {
          pathImage?: string;
          items?: typeof allListItems;
        };
        if (!pathImage && listJson.pathImage) pathImage = listJson.pathImage;
        if (!listJson.items?.length) break;
        allListItems.push(...listJson.items);
      } catch {
        break;
      }
    }

    const seenSlugs = new Set<string>();
    const items = allListItems.filter((item) => {
      if (!item.slug || seenSlugs.has(item.slug)) return false;
      seenSlugs.add(item.slug);
      return true;
    });

    const results: AggregatedMediaInput[] = [];
    const batchSize = 10;

    for (let offset = 0; offset < items.length; offset += batchSize) {
      const batch = items.slice(offset, offset + batchSize);
      const detailSettled = await Promise.allSettled(
        batch.map(async (item) => {
          const detailRes = await fetch(`${apiBase}/phim/${encodeURIComponent(item.slug!)}`, {
            signal: AbortSignal.timeout(10000),
          });
          if (!detailRes.ok) return null;
          return (await detailRes.json()) as {
            status?: boolean;
            movie?: {
              _id?: string;
              slug?: string;
              name?: string;
              origin_name?: string;
              content?: string;
              type?: string;
              poster_url?: string;
              thumb_url?: string;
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
        }),
      );

      for (let i = 0; i < detailSettled.length; i += 1) {
        const entry = detailSettled[i];
        if (entry.status !== 'fulfilled' || !entry.value?.movie) continue;

        const { movie, episodes = [] } = entry.value;
        const listFallback = batch[i];
        const isMovie = movie.type === 'single';
        const rawTmdb = Number(movie.tmdb?.id);
        const tmdbId =
          Number.isFinite(rawTmdb) && rawTmdb > 0
            ? rawTmdb
            : this.hashToId(movie._id || movie.slug || listFallback.slug || `vsmov-${offset + i}`);

        const sources: AggregatedMediaInput['sources'] = [];
        for (const server of episodes) {
          const serverLabel = (server.server_name || 'VSMOV Server').replace(/\s+/g, ' ').trim();
          const serverData = server.server_data ?? [];
          for (let epIdx = 0; epIdx < serverData.length; epIdx += 1) {
            const ep = serverData[epIdx];
            const streamUrl = ep.link_m3u8?.trim() || ep.link_embed?.trim();
            if (!streamUrl) continue;
            const streamType = ep.link_m3u8?.trim() ? 'hls' : 'embed';
            sources.push({
              season: isMovie ? 0 : movie.tmdb?.season || 1,
              episode: isMovie ? 0 : this.parseEpisodeNumber(ep.name || ep.slug, epIdx + 1),
              serverLabel,
              quality: movie.quality || 'HD',
              language: movie.lang || 'Vietsub',
              streamUrl,
              streamType,
            });
          }
        }

        if (sources.length === 0) continue;

        const cleanOverview = movie.content
          ? movie.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
          : undefined;
        const ratingNum = Number(movie.tmdb?.vote_average);

        results.push({
          tmdbId,
          mediaType: isMovie ? 'movie' : 'tv',
          title: movie.name || listFallback.name || 'Chưa rõ tên',
          originalTitle: movie.origin_name || listFallback.origin_name,
          overview: cleanOverview,
          posterUrl: this.resolveImage(movie.poster_url || listFallback.poster_url, pathImage),
          backdropUrl: this.resolveImage(movie.thumb_url || listFallback.thumb_url, pathImage),
          releaseYear: movie.year || listFallback.year,
          rating: Number.isFinite(ratingNum) && ratingNum > 0 ? Number(ratingNum.toFixed(1)) : undefined,
          durationMinutes: this.parseDurationMinutes(movie.time),
          genres: (movie.category ?? []).map((c) => c.name).filter((n): n is string => Boolean(n)),
          isFeatured: results.length < 3,
          sources,
        });
      }
    }

    return results;
  }
}

export function getAdapter(adapterType: string): ISourceAdapter {
  switch (adapterType) {
    case 'builtin_4k':
      return new Builtin4KAdapter();
    case 'internet_archive':
      return new InternetArchiveAdapter();
    case 'custom_json':
      return new CustomJsonAdapter();
    case 'iptv_m3u':
      return new IptvM3uAdapter();
    case 'nasa_api':
      return new NasaVideoAdapter();
    case 'wikimedia_api':
      return new WikimediaCommonsAdapter();
    case 'youtube_rss':
      return new YouTubeRssAdapter();
    case 'jellyfin_api':
      return new JellyfinAdapter();
    case 'vsmov_api':
      return new VsmovAdapter();
    default:
      throw new Error(`Unsupported adapterType: ${adapterType}`);
  }
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { MediaItemDTO, WatchProgressDTO } from '@cineflow/shared-types';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import { HeroCarousel } from '@/components/HeroCarousel';
import { MovieCard } from '@/components/MovieCard';
import { PosterRow } from '@/components/PosterRow';

export default function HomePage() {
  const { activeProfile } = useAuth();
  const [data, setData] = useState<{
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
  } | null>(null);
  const [liveChannels, setLiveChannels] = useState<MediaItemDTO[]>([]);
  const [continueWatching, setContinueWatching] = useState<WatchProgressDTO[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .getHome()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Không kết nối được API'));

    apiClient
      .searchCatalog({ genre: 'Truyền hình trực tuyến', limit: 12 })
      .then((res) => setLiveChannels(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeProfile) {
      setContinueWatching([]);
      return;
    }
    apiClient
      .getContinueWatching(activeProfile.id)
      .then(setContinueWatching)
      .catch(() => setContinueWatching([]));
  }, [activeProfile]);

  if (error) {
    return (
      <div className="mx-auto mt-28 max-w-2xl rounded-2xl border border-red-500/30 bg-red-950/30 p-8 text-center">
        <h2 className="text-lg font-bold text-red-300">Chưa kết nối được Backend API</h2>
        <p className="mt-2 text-sm text-slate-300">{error}</p>
        <p className="mt-1 text-xs text-slate-400">Hãy chắc chắn API đang chạy ở cổng 4000 (`npm run dev`).</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-8">
        <div className="h-[320px] animate-pulse bg-white/5 sm:h-[440px] lg:h-[560px]" />
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-3 px-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4 sm:px-8">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-lg bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <HeroCarousel items={data.featured.length ? data.featured : data.trending.slice(0, 4)} />

      <div className="mx-auto max-w-[1440px] space-y-10 px-4 pt-6 sm:px-8">
        {/* Thanh pill lọc nhanh theo thể loại từ VSMOV API */}
        {((data.vsmovMenus?.genres?.length ?? 0) > 0 || data.genres.length > 0) && (
          <section className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <Link
              href="/kho-phim"
              className="shrink-0 rounded-md bg-[#00CC4C] px-3.5 py-1.5 text-xs font-extrabold text-black"
            >
              Toàn bộ kho phim (21.800+)
            </Link>
            {data.vsmovMenus?.genres?.length
              ? data.vsmovMenus.genres.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/kho-phim?mode=genre&slug=${encodeURIComponent(g.slug)}&title=${encodeURIComponent(g.name)}`}
                    className="shrink-0 rounded-md border border-white/10 bg-[#181C24] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00CC4C] hover:text-white"
                  >
                    {g.name}
                  </Link>
                ))
              : data.genres.map((g) => (
                  <Link
                    key={g}
                    href={`/browse?genre=${encodeURIComponent(g)}`}
                    className="shrink-0 rounded-md border border-white/10 bg-[#181C24] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00CC4C] hover:text-white"
                  >
                    {g}
                  </Link>
                ))}
          </section>
        )}

        {/* Tiếp tục xem */}
        {continueWatching.length > 0 && (
          <section>
            <h2 className="mb-4 text-lg font-extrabold text-white sm:text-xl">Tiếp tục xem</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-4">
              {continueWatching.map((item) =>
                item.media ? (
                  <MovieCard
                    key={item.id}
                    media={item.media}
                    progressPercent={
                      item.durationSeconds > 0
                        ? Math.round((item.positionSeconds / item.durationSeconds) * 100)
                        : 0
                    }
                  />
                ) : null
              )}
            </div>
          </section>
        )}

        {/* Phim Mới Cập Nhật (API Trang chủ VSMOV) */}
        {data.vsmov?.length > 0 && (
          <PosterRow
            title="Phim Mới Cập Nhật"
            href="/kho-phim?mode=home&title=Phim%20M%E1%BB%9Bi%20C%E1%BA%ADp%20Nh%E1%BA%ADt"
            items={data.vsmov}
          />
        )}

        {/* Phim Lẻ (API type=single) */}
        <PosterRow
          title="Phim Lẻ Tuyển Chọn"
          href="/kho-phim?mode=list&slug=phim-moi-cap-nhat&type=single&title=Phim%20L%E1%BA%BB"
          items={(data.movies?.length ? data.movies : data.trending).slice(0, 10)}
          ranked
        />

        {/* Phim Bộ (API type=series) */}
        {data.series.length > 0 && (
          <PosterRow
            title="Phim Bộ Đang Hot"
            href="/kho-phim?mode=list&slug=phim-moi-cap-nhat&type=series&title=Phim%20B%E1%BB%99"
            items={data.series}
          />
        )}

        {/* Hoạt Hình & Anime (API /danh-sach/hoat-hinh) */}
        {data.anime?.length > 0 && (
          <PosterRow
            title="Hoạt Hình & Anime"
            href="/kho-phim?mode=list&slug=hoat-hinh&title=Ho%E1%BA%A1t%20H%C3%ACnh"
            items={data.anime}
          />
        )}

        {/* Subteam (API /danh-sach/subteam) */}
        {data.vsmovSubteam && data.vsmovSubteam.length > 0 && (
          <PosterRow
            title="Subteam Độc Quyền"
            href="/kho-phim?mode=list&slug=subteam&title=Subteam"
            items={data.vsmovSubteam}
          />
        )}

        {/* Phim & Giải Trí Việt Nam */}
        {data.vietnam?.length > 0 && (
          <PosterRow
            title="Phim & Giải Trí Việt Nam"
            href="/browse?genre=Phim%20Vi%E1%BB%87t%20Nam"
            items={data.vietnam}
          />
        )}

        {/* Đề xuất hot (3:4 Poster + Hover Popover) */}
        <PosterRow
          title="Đề xuất hot"
          href="/browse"
          items={data.trending}
        />

        {/* Phim 4K Chất Lượng Cao (16:9 Spotlight cards) */}
        {data.ultraHd.length > 0 && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <Link href="/browse?quality=4K" className="text-lg font-extrabold text-white hover:text-[#00CC4C] sm:text-xl">
                Phim 4K Chất Lượng Cao &gt;
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-4">
              {data.ultraHd.map((m) => (
                <MovieCard key={m.id} media={m} />
              ))}
            </div>
          </section>
        )}

        {/* Truyền hình trực tuyến */}
        {liveChannels.length > 0 && (
          <PosterRow
            title="Truyền hình trực tuyến miễn phí"
            href="/browse?genre=Truyền%20hình%20trực%20tuyến"
            items={liveChannels}
          />
        )}
      </div>
    </div>
  );
}

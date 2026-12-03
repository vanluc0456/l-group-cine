'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Check, ChevronLeft, ChevronRight, Play, Star } from 'lucide-react';
import type { MediaItemDTO } from '@cineflow/shared-types';
import { apiClient, proxyImageUrl } from '@/lib/api';
import { useAuth } from '@/lib/authContext';

interface HeroCarouselProps {
  items: MediaItemDTO[];
}

export function HeroCarousel({ items }: HeroCarouselProps) {
  const { activeProfile } = useAuth();
  const [index, setIndex] = useState(0);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [items.length]);

  useEffect(() => {
    if (!activeProfile) return;
    apiClient
      .getWatchlist(activeProfile.id)
      .then((list) => setSavedIds(new Set(list.map((m) => m.id))))
      .catch(() => {});
  }, [activeProfile]);

  if (!items.length) return null;
  const current = items[index % items.length];
  const isSaved = savedIds.has(current.id);
  const has4K = current.sources?.some((s) => s.quality === '4K');

  const handleWatchlist = async () => {
    if (!activeProfile) return;
    const res = await apiClient.toggleWatchlist(activeProfile.id, current.id);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (res.added) next.add(current.id);
      else next.delete(current.id);
      return next;
    });
  };

  return (
    <section className="relative h-[400px] w-full overflow-hidden bg-[#0B0D12] sm:h-[460px] md:h-[500px] lg:h-[560px] 2xl:h-[640px]">
      {(current.backdropUrl || current.posterUrl) && (
        <img
          key={current.id}
          src={proxyImageUrl(current.backdropUrl || current.posterUrl)}
          alt={current.title}
          className="h-full w-full object-cover object-center opacity-80 transition-opacity duration-500"
        />
      )}

      {/* Lớp phủ chuyển sắc giống iQIYI */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D12] via-[#0B0D12]/65 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/20 to-transparent" />

      <div className="absolute inset-0 mx-auto flex max-w-[1440px] items-end px-4 pb-8 pt-28 sm:px-14 sm:pb-14 sm:pt-28 lg:px-16 lg:pb-16">
        <div className="max-w-xl space-y-2 sm:space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#00CC4C] px-2 py-0.5 text-xs font-extrabold text-black">
              Miễn phí • Không quảng cáo
            </span>
            {has4K && (
              <span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-extrabold text-black">
                4K UHD
              </span>
            )}
          </div>

          <h1 className="line-clamp-2 text-2xl font-black tracking-tight text-white drop-shadow sm:text-4xl lg:text-5xl">
            {current.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-200 sm:text-sm">
            {current.rating && (
              <span className="flex items-center gap-1 font-bold text-[#00CC4C]">
                <Star className="h-3.5 w-3.5 fill-current" />
                {current.rating.toFixed(1)}
              </span>
            )}
            {current.releaseYear && <span>• {current.releaseYear}</span>}
            {current.durationMinutes && <span>• {current.durationMinutes} phút</span>}
            <span>• {current.mediaType === 'tv' ? 'Phim Bộ' : 'Phim Lẻ'}</span>
          </div>

          <div className="hidden flex-wrap gap-1.5 sm:flex">
            {current.genres.slice(0, 4).map((g) => (
              <span
                key={g}
                className="rounded bg-white/15 px-2.5 py-0.5 text-xs text-slate-100 backdrop-blur-sm"
              >
                {g}
              </span>
            ))}
          </div>

          {current.overview && (
            <p className="line-clamp-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
              {current.overview}
            </p>
          )}

          {/* Nút tròn Play + Watchlist kiểu iQIYI */}
          <div className="flex items-center gap-3 pt-2">
            <Link
              href={`/watch/${current.id}`}
              aria-label={`Xem ${current.title}`}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#00CC4C] text-black shadow-lg transition hover:scale-105 hover:bg-[#00e655]"
            >
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </Link>

            {activeProfile ? (
              <button
                onClick={handleWatchlist}
                aria-label="Lưu vào tủ phim"
                title={isSaved ? 'Đã lưu trong tủ phim' : 'Lưu vào tủ phim'}
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition hover:scale-105 ${
                  isSaved
                    ? 'border-[#00CC4C] bg-[#00CC4C]/20 text-[#00CC4C]'
                    : 'border-white/30 bg-white/15 text-white backdrop-blur hover:bg-white/25'
                }`}
              >
                {isSaved ? <Check className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
              </button>
            ) : (
              <Link
                href={`/watch/${current.id}`}
                className="rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                Chi tiết & Chọn Server
              </Link>
            )}
          </div>
        </div>
      </div>

      {items.length > 1 && (
        <>
          <button
            onClick={() => setIndex((prev) => (prev - 1 + items.length) % items.length)}
            aria-label="Slide trước"
            className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white/80 hover:bg-black/80 hover:text-white sm:block"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={() => setIndex((prev) => (prev + 1) % items.length)}
            aria-label="Slide tiếp theo"
            className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white/80 hover:bg-black/80 hover:text-white sm:block"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="absolute bottom-5 right-6 flex items-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === index ? 'w-6 bg-[#00CC4C]' : 'w-1.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

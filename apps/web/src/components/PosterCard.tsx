'use client';

import Link from 'next/link';
import { Film, Play, Star } from 'lucide-react';
import { useState } from 'react';
import type { MediaItemDTO } from '@cineflow/shared-types';
import { proxyImageUrl } from '@/lib/api';

interface PosterCardProps {
  media: MediaItemDTO;
  rank?: number;
  fluid?: boolean;
}

const RANK_PALETTES = [
  'from-emerald-950/95 to-[#141821]',
  'from-rose-950/95 to-[#141821]',
  'from-amber-950/95 to-[#141821]',
  'from-indigo-950/95 to-[#141821]',
  'from-cyan-950/95 to-[#141821]',
];

export function PosterCard({ media, rank, fluid = false }: PosterCardProps) {
  const [imgError, setImgError] = useState(false);
  const has4K = media.sources?.some((s) => s.quality === '4K');
  const isLive = media.title.startsWith('[Live TV]');
  const rankGradient =
    typeof rank === 'number' ? RANK_PALETTES[(rank - 1) % RANK_PALETTES.length] : '';

  return (
    <div
      className={`group relative ${
        fluid
          ? 'w-full'
          : 'w-[128px] shrink-0 snap-start sm:w-[156px] md:w-[176px] lg:w-[195px] 2xl:w-[220px]'
      }`}
    >
      <Link href={`/watch/${media.id}`} className="block">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#141821] ring-1 ring-white/10 transition duration-200 group-hover:ring-[#00CC4C]">
          {(media.posterUrl || media.backdropUrl) && !imgError ? (
            <img
              src={proxyImageUrl(media.posterUrl || media.backdropUrl)}
              alt={media.title}
              onError={() => setImgError(true)}
              className={`h-full w-full transition duration-300 group-hover:scale-105 ${
                isLive ? 'bg-slate-950 object-contain p-4' : 'object-cover'
              }`}
              loading="lazy"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-3 text-center text-slate-400">
              <Film className="mb-1.5 h-8 w-8 text-slate-500" />
              <span className="line-clamp-2 text-xs font-semibold">{media.title}</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

          {/* Nhãn góc trên phải */}
          <span
            className={`absolute right-0 top-0 rounded-bl-lg px-2 py-0.5 text-[10px] font-extrabold ${
              isLive
                ? 'bg-rose-600 text-white'
                : has4K
                  ? 'bg-[#00CC4C] text-black'
                  : 'bg-emerald-700/90 text-white'
            }`}
          >
            {isLive ? 'LIVE' : has4K ? '4K UHD' : media.sources?.[0]?.language || 'Vietsub'}
          </span>

          {/* Điểm hoặc TOP N ở góc dưới trái */}
          {typeof rank === 'number' ? (
            <span className="absolute bottom-1.5 left-2 font-serif text-2xl font-black italic tracking-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              TOP {rank}
            </span>
          ) : media.rating ? (
            <span className="absolute bottom-2 left-2 flex items-center gap-1 text-xs font-bold text-[#00CC4C]">
              <Star className="h-3 w-3 fill-current" />
              {media.rating.toFixed(1)}
            </span>
          ) : null}
        </div>

        {/* Phần chân thẻ */}
        {typeof rank === 'number' ? (
          <div className={`mt-1.5 rounded-lg bg-gradient-to-b ${rankGradient} p-2.5 ring-1 ring-white/10`}>
            <h3 className="line-clamp-1 text-xs font-bold text-white">{media.title}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#00CC4C]">
              <Star className="h-3 w-3 fill-current" />
              {media.rating ? media.rating.toFixed(1) : '8.0'}
            </p>
          </div>
        ) : (
          <h3 className="mt-2 line-clamp-2 text-xs font-medium text-slate-200 transition group-hover:text-[#00CC4C] sm:text-sm">
            {media.title}
          </h3>
        )}
      </Link>

      {/* Desktop Hover Popover (ẩn trên mobile, chỉ hiện khi hover trên desktop) */}
      {typeof rank !== 'number' && (
        <div className="pointer-events-none absolute -top-4 left-1/2 z-30 hidden w-[290px] -translate-x-1/2 scale-95 overflow-hidden rounded-xl border border-white/15 bg-[#181C24] opacity-0 shadow-2xl transition duration-200 group-hover:pointer-events-auto group-hover:scale-100 group-hover:opacity-100 lg:block">
          <Link href={`/watch/${media.id}`} className="block">
            <div className="relative aspect-video w-full bg-slate-900">
              {(media.backdropUrl || media.posterUrl) && !imgError ? (
                <img
                  src={proxyImageUrl(media.backdropUrl || media.posterUrl)}
                  alt={media.title}
                  className="h-full w-full object-cover"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-[#181C24] via-transparent to-transparent" />
              <span className="absolute right-2 top-2 rounded bg-[#00CC4C] px-1.5 py-0.5 text-[10px] font-extrabold text-black">
                {has4K ? '4K UHD' : 'Miễn phí'}
              </span>
              <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#00CC4C] text-black shadow-lg">
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              </span>
            </div>

            <div className="space-y-1.5 p-3">
              <h4 className="line-clamp-1 text-sm font-bold text-white">{media.title}</h4>
              <div className="flex items-center gap-2 text-[11px] text-slate-300">
                {media.rating && (
                  <span className="font-bold text-[#00CC4C]">★ {media.rating.toFixed(1)}</span>
                )}
                {media.releaseYear && <span>| {media.releaseYear}</span>}
                {media.durationMinutes && <span>| {media.durationMinutes} phút</span>}
              </div>
              <div className="flex flex-wrap gap-1">
                {media.genres.slice(0, 2).map((g) => (
                  <span key={g} className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-200">
                    {g}
                  </span>
                ))}
              </div>
              {media.overview && (
                <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                  {media.overview}
                </p>
              )}
              <div className="pt-1 text-right text-[11px] font-bold text-[#00CC4C]">
                Xem ngay &gt;
              </div>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}

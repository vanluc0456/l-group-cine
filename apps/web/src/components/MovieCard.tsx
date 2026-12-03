'use client';

import Link from 'next/link';
import { Film, Play, Star } from 'lucide-react';
import { useState } from 'react';
import type { MediaItemDTO } from '@cineflow/shared-types';
import { proxyImageUrl } from '@/lib/api';

interface MovieCardProps {
  media: MediaItemDTO;
  progressPercent?: number;
}

export function MovieCard({ media, progressPercent }: MovieCardProps) {
  const has4K = media.sources?.some((s) => s.quality === '4K');
  const isLive = media.title.startsWith('[Live TV]');
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/watch/${media.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl bg-[#141821] ring-1 ring-white/10 transition duration-200 hover:-translate-y-1 hover:ring-[#E50914]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
        {(media.posterUrl || media.backdropUrl) && !imgError ? (
          <img
            src={proxyImageUrl(media.backdropUrl || media.posterUrl)}
            alt={media.title}
            onError={() => setImgError(true)}
            className={`h-full w-full transition duration-300 group-hover:scale-105 ${
              isLive ? 'bg-slate-950 object-contain p-4' : 'object-cover'
            }`}
            loading="lazy"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-3 text-center text-slate-400">
            <Film className="mb-1 h-7 w-7 text-slate-500" />
            <span className="line-clamp-1 text-xs font-semibold">{media.title}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          {has4K && (
            <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-black">
              4K UHD
            </span>
          )}
          {isLive ? (
            <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white">
              LIVE
            </span>
          ) : (
            <span className="rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
              {media.mediaType === 'tv' ? 'Phim bộ' : 'Phim lẻ'}
            </span>
          )}
        </div>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E50914] text-white shadow-lg">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>

        {typeof progressPercent === 'number' && progressPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div
              className="h-full bg-[#E50914]"
              style={{ width: `${Math.min(100, Math.max(4, progressPercent))}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <h3 className="line-clamp-1 text-sm font-semibold text-white group-hover:text-red-400">
            {media.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-slate-400">
            {media.genres.slice(0, 2).join(' • ') || 'Tổng hợp'}
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400">
          <span>{media.releaseYear || '—'}</span>
          {media.rating ? (
            <span className="flex items-center gap-1 text-amber-400">
              <Star className="h-3.5 w-3.5 fill-current" />
              {media.rating.toFixed(1)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

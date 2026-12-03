'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import type { MediaItemDTO } from '@cineflow/shared-types';
import { PosterCard } from './PosterCard';

interface PosterRowProps {
  title: string;
  href?: string;
  items: MediaItemDTO[];
  ranked?: boolean;
}

export function PosterRow({ title, href, items, ranked = false }: PosterRowProps) {
  const rowRef = useRef<HTMLDivElement | null>(null);

  if (!items.length) return null;

  const scrollBy = (dir: -1 | 1) => {
    rowRef.current?.scrollBy({ left: dir * 640, behavior: 'smooth' });
  };

  return (
    <section className="relative">
      <div className="mb-4 flex items-center justify-between">
        {href ? (
          <Link href={href} className="group flex items-center gap-1.5 text-lg font-extrabold text-white sm:text-xl">
            <span>{title}</span>
            <ChevronRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#00CC4C]" />
          </Link>
        ) : (
          <h2 className="text-lg font-extrabold text-white sm:text-xl">{title}</h2>
        )}

        <div className="flex items-center gap-2">
          {href && (
            <Link
              href={href}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-[#00CC4C] hover:text-[#00CC4C]"
            >
              Xem toàn bộ →
            </Link>
          )}
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              onClick={() => scrollBy(-1)}
              aria-label={`Cuộn trái ${title}`}
              className="rounded-full border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scrollBy(1)}
              aria-label={`Xem tiếp ${title}`}
              title="Xem tiếp các phim"
              className="rounded-full border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={rowRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 pt-1 sm:gap-3.5"
      >
        {items.map((media, idx) => (
          <PosterCard
            key={media.id}
            media={media}
            rank={ranked ? idx + 1 : undefined}
          />
        ))}
        {href && (
          <Link
            href={href}
            className="flex w-[142px] shrink-0 flex-col items-center justify-center rounded-lg border border-dashed border-white/20 bg-[#121620] p-4 text-center transition hover:border-[#00CC4C] hover:bg-[#161d2b] sm:w-[172px] lg:w-[195px] 2xl:w-[220px]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#00CC4C]/15 text-[#00CC4C]">
              <ChevronRight className="h-6 w-6" />
            </span>
            <span className="mt-3 text-sm font-extrabold text-white">Xem toàn bộ</span>
            <span className="mt-1 text-xs text-slate-400">Xem tiếp các phim khác</span>
          </Link>
        )}
      </div>
    </section>
  );
}

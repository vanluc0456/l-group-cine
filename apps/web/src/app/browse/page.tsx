'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { MediaItemDTO } from '@cineflow/shared-types';
import { apiClient } from '@/lib/api';
import { MovieCard } from '@/components/MovieCard';

function BrowseContent() {
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [genre, setGenre] = useState(searchParams.get('genre') || '');
  const [quality, setQuality] = useState(searchParams.get('quality') || '');
  const [provider, setProvider] = useState(searchParams.get('provider') || '');
  const [type, setType] = useState<'all' | 'movie' | 'tv'>(
    (searchParams.get('type') as 'all' | 'movie' | 'tv') || 'all'
  );
  const [items, setItems] = useState<MediaItemDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [genres, setGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const limit = 36;

  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setGenre(searchParams.get('genre') || '');
    setQuality(searchParams.get('quality') || '');
    setProvider(searchParams.get('provider') || '');
    setType((searchParams.get('type') as 'all' | 'movie' | 'tv') || 'all');
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    apiClient.getHome().then((res) => setGenres(res.genres)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    apiClient
      .searchCatalog({
        q: q || undefined,
        genre: genre || undefined,
        quality: quality || undefined,
        provider: provider || undefined,
        type,
        page,
        limit,
      })
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .finally(() => setLoading(false));
  }, [q, genre, quality, provider, type, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#141821] p-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm tên phim, mô tả..."
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#E50914] focus:outline-none sm:max-w-xs"
        />

        <div className="flex flex-wrap gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'all' | 'movie' | 'tv')}
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
          >
            <option value="all">Tất cả loại</option>
            <option value="movie">Phim lẻ</option>
            <option value="tv">Phim bộ</option>
          </select>

          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
          >
            <option value="">Mọi chất lượng</option>
            <option value="4K">Chỉ 4K UHD</option>
            <option value="1080P">1080p</option>
            <option value="720P">720p</option>
          </select>

          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
          >
            <option value="">Mọi thể loại</option>
            {!genres.includes('Truyền hình trực tuyến') && (
              <option value="Truyền hình trực tuyến">Truyền hình trực tuyến</option>
            )}
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[16/10] animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141821] p-10 text-center text-slate-400">
          Không tìm thấy phim phù hợp bộ lọc hiện tại.
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Hiển thị {items.length} / {total} kết quả</span>
            {total > limit && (
              <span>Trang {page} / {Math.ceil(total / limit)}</span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {items.map((m) => (
              <MovieCard key={m.id} media={m} />
            ))}
          </div>
          {total > limit && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-white/15 bg-[#141821] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                Trang trước
              </button>
              <button
                type="button"
                disabled={page >= Math.ceil(total / limit)}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-white/15 bg-[#141821] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                Trang sau
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400">Đang tải kho phim...</div>}>
      <BrowseContent />
    </Suspense>
  );
}

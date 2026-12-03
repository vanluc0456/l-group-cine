'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { MediaItemDTO } from '@cineflow/shared-types';
import { apiClient } from '@/lib/api';
import { PosterCard } from '@/components/PosterCard';
import { VoiceSearchButton } from '@/components/VoiceSearchButton';

function VsmovBrowseContent() {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode') || 'home';
  const slug = searchParams.get('slug') || '';
  const initialQ = searchParams.get('q') || '';
  const initialType = searchParams.get('type') || 'all';
  const titleParam = searchParams.get('title') || '';

  const [q, setQ] = useState(initialQ);
  const [type, setType] = useState(initialType);
  const [year, setYear] = useState(searchParams.get('year') || '');
  const [country, setCountry] = useState(searchParams.get('country') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState<'updated' | 'year_desc' | 'rating_desc'>('updated');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<MediaItemDTO[]>([]);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalItemsPerPage: 24,
    currentPage: 1,
    totalPages: 1,
  });
  const [menus, setMenus] = useState<{
    genres: Array<{ _id: string | number; name: string; slug: string }>;
    countries: Array<{ _id: string | number; name: string; slug: string }>;
    years: Array<{ _id: string | number; name: string; slug: string }>;
  }>({ genres: [], countries: [], years: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setType(searchParams.get('type') || 'all');
    setYear(searchParams.get('year') || '');
    setCountry(searchParams.get('country') || '');
    setCategory(searchParams.get('category') || '');
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    apiClient.getVsmovMenus().then(setMenus).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const activeMode = q.trim() ? 'search' : mode;
    apiClient
      .getVsmovCatalog({
        mode: activeMode,
        slug: slug || undefined,
        q: q.trim() || undefined,
        type: type !== 'all' ? type : undefined,
        year: year || undefined,
        country: country || undefined,
        category: category || undefined,
        sort,
        page,
        limit: 24,
      })
      .then((res) => {
        setItems(res.items);
        setPagination(res.pagination);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [mode, slug, q, type, year, country, category, sort, page]);

  const heading = titleParam || (q.trim() ? `Tìm kiếm: ${q}` : 'Kho phim L Cine');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#141821] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-white">{heading}</h1>
          <p className="text-xs text-slate-400">
            Tổng {pagination.totalItems.toLocaleString('vi-VN')} phim • Trang {pagination.currentPage} /{' '}
            {pagination.totalPages}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex w-full items-center gap-1.5 sm:w-auto">
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm trong 21.800+ phim..."
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#00CC4C] focus:outline-none sm:w-52"
            />
            <VoiceSearchButton
              onResult={(text) => {
                setQ(text);
                setPage(1);
              }}
              className="h-9 w-9 border border-white/15"
            />
          </div>

          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
          >
            <option value="all">Tất cả định dạng</option>
            <option value="single">Phim Lẻ</option>
            <option value="series">Phim Bộ</option>
            <option value="hoathinh">Hoạt Hình</option>
            <option value="tvshows">TV Shows</option>
          </select>

          {mode !== 'genre' && (
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
            >
              <option value="">Mọi thể loại</option>
              {menus.genres.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.name}
                </option>
              ))}
            </select>
          )}

          {mode !== 'country' && (
            <select
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
            >
              <option value="">Mọi quốc gia</option>
              {menus.countries.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          {mode !== 'year' && (
            <select
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
            >
              <option value="">Mọi năm</option>
              {menus.years.slice(0, 25).map((y) => (
                <option key={y.slug} value={y.slug}>
                  {y.name}
                </option>
              ))}
            </select>
          )}
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as 'updated' | 'year_desc' | 'rating_desc');
                setPage(1);
              }}
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
            >
              <option value="updated">Mới cập nhật</option>
              <option value="year_desc">Năm mới → cũ</option>
              <option value="rating_desc">Điểm cao nhất</option>
            </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141821] p-10 text-center text-slate-400">
          Không tìm thấy phim phù hợp bộ lọc hiện tại.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6">
            {items.map((m) => (
              <PosterCard key={m.id} media={m} fluid />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-white/15 bg-[#141821] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                Trang trước
              </button>
              <span className="text-xs text-slate-300">
                Trang {pagination.currentPage} / {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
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

export default function VsmovPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-24 pb-12 sm:px-8">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white/5" />}>
        <VsmovBrowseContent />
      </Suspense>
    </div>
  );
}

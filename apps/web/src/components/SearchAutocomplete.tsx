'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Film, Search, X } from 'lucide-react';
import type { MediaItemDTO } from '@cineflow/shared-types';
import { apiClient, proxyImageUrl } from '@/lib/api';
import { VoiceSearchButton } from './VoiceSearchButton';

interface SearchAutocompleteProps {
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
  inputClassName?: string;
  onNavigate?: () => void;
}

export function SearchAutocomplete({
  placeholder = 'Tìm tên phim, diễn viên...',
  autoFocus = false,
  className = '',
  inputClassName = '',
  onNavigate,
}: SearchAutocompleteProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<MediaItemDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const [vsmovRes, localRes] = await Promise.allSettled([
          apiClient.getVsmovCatalog({ mode: 'search', q: trimmed, limit: 6 }),
          apiClient.searchCatalog({ q: trimmed, limit: 4 }),
        ]);

        if (cancelled) return;

        const merged: MediaItemDTO[] = [];
        const seen = new Set<string>();

        const pushUnique = (items: MediaItemDTO[]) => {
          for (const item of items) {
            const key = `${item.id}:${item.title.toLowerCase()}`;
            if (!seen.has(key)) {
              seen.add(key);
              merged.push(item);
            }
          }
        };

        if (vsmovRes.status === 'fulfilled') pushUnique(vsmovRes.value.items);
        if (localRes.status === 'fulfilled') pushUnique(localRes.value.items);

        setSuggestions(merged.slice(0, 8));
        setActiveIndex(-1);
        setOpen(true);
      } catch {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const goSearchAll = (term: string) => {
    const q = term.trim();
    setOpen(false);
    onNavigate?.();
    router.push(
      q
        ? `/kho-phim?mode=search&q=${encodeURIComponent(q)}&title=${encodeURIComponent(`Tìm: ${q}`)}`
        : '/kho-phim',
    );
  };

  const goWatch = (item: MediaItemDTO) => {
    setOpen(false);
    onNavigate?.();
    router.push(`/watch/${encodeURIComponent(item.id)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      goWatch(suggestions[activeIndex]);
    } else {
      goSearchAll(query);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <input
            type="text"
            autoFocus={autoFocus}
            value={query}
            onFocus={() => {
              if (query.trim().length >= 2 && suggestions.length > 0) setOpen(true);
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.trim().length >= 2) setOpen(true);
              else setOpen(false);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`w-full rounded-lg border border-white/15 bg-white/10 py-2 pl-3.5 pr-16 text-sm text-white placeholder:text-slate-300 focus:border-[#00CC4C] focus:bg-black/70 focus:outline-none ${inputClassName}`}
          />
          {query.length > 0 && (
            <button
              type="button"
              aria-label="Xoá từ khoá"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                setOpen(false);
              }}
              className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Tìm kiếm"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>

        <VoiceSearchButton
          onResult={(text) => {
            setQuery(text);
            goSearchAll(text);
          }}
          className="h-9 w-9 shrink-0 rounded-lg"
        />
      </form>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-white/15 bg-[#11151E]/98 shadow-2xl backdrop-blur-xl">
          {loading ? (
            <div className="px-4 py-3 text-xs text-slate-400">Đang tìm gợi ý...</div>
          ) : suggestions.length === 0 ? (
            <button
              type="button"
              onClick={() => goSearchAll(query)}
              className="w-full px-4 py-3 text-left text-xs text-slate-300 hover:bg-white/5"
            >
              Không thấy gợi ý nhanh — bấm để tìm <strong className="text-[#00CC4C]">"{query.trim()}"</strong>
            </button>
          ) : (
            <div className="divide-y divide-white/5">
              {suggestions.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={`${item.id}-${idx}`}
                    type="button"
                    onClick={() => goWatch(item)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left transition ${
                      isActive ? 'bg-white/15' : 'hover:bg-white/10'
                    }`}
                  >
                    <div className="h-12 w-9 shrink-0 overflow-hidden rounded bg-slate-800">
                      {item.posterUrl || item.backdropUrl ? (
                        <img
                          src={proxyImageUrl(item.posterUrl || item.backdropUrl)}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-500">
                          <Film className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {item.releaseYear || '—'} • {item.mediaType === 'tv' ? 'Phim Bộ / TV' : 'Phim Lẻ'}
                        {item.sources?.[0]?.quality ? ` • ${item.sources[0].quality}` : ''}
                      </p>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => goSearchAll(query)}
                className="block w-full bg-white/5 px-4 py-2.5 text-center text-xs font-bold text-[#00CC4C] hover:bg-white/10"
              >
                Xem tất cả kết quả cho &ldquo;{query.trim()}&rdquo; →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

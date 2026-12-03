'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Film,
  Globe,
  Home,
  Layers,
  LogIn,
  LogOut,
  Play,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Star,
  Tv,
  User,
} from 'lucide-react';
import type { MediaItemDTO } from '@cineflow/shared-types';
import { apiClient, proxyImageUrl } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import { VoiceSearchButton } from '@/components/VoiceSearchButton';

type TvTab =
  | 'search'
  | 'home'
  | 'single'
  | 'series'
  | 'hoathinh'
  | 'subteam'
  | 'livetv'
  | 'genres'
  | 'countries'
  | 'settings';

const CURRENT_TV_VERSION = '1.2.0';

const TV_NAV: Array<{ key: TvTab; label: string; icon: typeof Home }> = [
  { key: 'search', label: 'Tìm kiếm', icon: Search },
  { key: 'home', label: 'Trang chủ', icon: Home },
  { key: 'single', label: 'Phim Lẻ', icon: Film },
  { key: 'series', label: 'Phim Bộ', icon: Tv },
  { key: 'hoathinh', label: 'Hoạt Hình', icon: Star },
  { key: 'subteam', label: 'Subteam', icon: Sparkles },
  { key: 'livetv', label: 'Truyền hình', icon: Tv },
  { key: 'genres', label: 'Thể loại', icon: Layers },
  { key: 'countries', label: 'Quốc gia', icon: Globe },
  { key: 'settings', label: 'Cài đặt', icon: Settings },
];

export default function TvPreviewPage() {
  const { user, activeProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TvTab>('home');
  const [homeData, setHomeData] = useState<{
    vsmov: MediaItemDTO[];
    movies: MediaItemDTO[];
    series: MediaItemDTO[];
    anime: MediaItemDTO[];
    vsmovSubteam: MediaItemDTO[];
    ultraHd: MediaItemDTO[];
    vietnam: MediaItemDTO[];
  }>({
    vsmov: [],
    movies: [],
    series: [],
    anime: [],
    vsmovSubteam: [],
    ultraHd: [],
    vietnam: [],
  });
  const [genres, setGenres] = useState<Array<{ name: string; slug: string }>>([]);
  const [countries, setCountries] = useState<Array<{ name: string; slug: string }>>([]);
  const [selectedGenre, setSelectedGenre] = useState('hanh-dong');
  const [selectedCountry, setSelectedCountry] = useState('han-quoc');
  const [sortOrder, setSortOrder] = useState<'updated' | 'year_desc' | 'rating_desc'>('updated');
  const [searchQ, setSearchQ] = useState('');
  const [tabItems, setTabItems] = useState<MediaItemDTO[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const [autoUpdate, setAutoUpdate] = useState(true);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<{
    version: string;
    releaseDate: string;
    changelog: string[];
    downloadUrl: string | null;
  } | null>(null);
  const [updateStatusMsg, setUpdateStatusMsg] = useState<string | null>(null);
  const [startupUpdate, setStartupUpdate] = useState<{
    version: string;
    changelog: string[];
    downloadUrl: string;
  } | null>(null);

  useEffect(() => {
    let shouldCheck = true;
    try {
      const saved = localStorage.getItem('lcine_tv_auto_update');
      if (saved !== null) {
        shouldCheck = saved === 'true';
        setAutoUpdate(shouldCheck);
      }
    } catch {
      // ignore
    }

    if (shouldCheck) {
      apiClient
        .getAppVersion()
        .then((info) => {
          if (info.version !== CURRENT_TV_VERSION && info.downloadUrl) {
            setStartupUpdate({
              version: info.version,
              changelog: info.changelog ?? [],
              downloadUrl: info.downloadUrl,
            });
          }
        })
        .catch(() => {});
    }

    apiClient
      .getHome()
      .then((res) => {
        setHomeData({
          vsmov: res.vsmov ?? [],
          movies: res.movies ?? [],
          series: res.series ?? [],
          anime: res.anime ?? [],
          vsmovSubteam: res.vsmovSubteam ?? [],
          ultraHd: res.ultraHd ?? [],
          vietnam: res.vietnam ?? [],
        });
        if (res.vsmovMenus?.genres?.length) {
          setGenres(res.vsmovMenus.genres);
          setSelectedGenre(res.vsmovMenus.genres[0].slug);
        }
        if (res.vsmovMenus?.countries?.length) {
          setCountries(res.vsmovMenus.countries);
          const vn = res.vsmovMenus.countries.find((c) => c.slug === 'viet-nam');
          setSelectedCountry(vn ? vn.slug : res.vsmovMenus.countries[0].slug);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab === 'home' || activeTab === 'settings') return;
    if (activeTab === 'search' && !searchQ.trim()) {
      setTabItems([]);
      return;
    }
    if (page === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    const applyResults = (items: MediaItemDTO[], pages: number) => {
      setTotalPages(pages);
      if (page === 1) {
        setTabItems(items);
      } else {
        setTabItems((prev) => {
          const seen = new Set(prev.map((m) => m.id));
          return [...prev, ...items.filter((m) => !seen.has(m.id))];
        });
      }
    };

    if (activeTab === 'livetv') {
      apiClient
        .searchCatalog({ genre: 'Truyền hình trực tuyến', page, limit: 48 })
        .then((res) => applyResults(res.items, Math.max(1, Math.ceil(res.total / 48))))
        .catch(() => {
          if (page === 1) setTabItems([]);
        })
        .finally(() => {
          setLoading(false);
          setLoadingMore(false);
        });
      return;
    }
    const params =
      activeTab === 'subteam'
        ? { mode: 'list', slug: 'subteam', page, limit: 48 }
        : activeTab === 'single'
          ? { mode: 'list', slug: 'phim-le', page, limit: 48 }
          : activeTab === 'series'
            ? { mode: 'list', slug: 'phim-bo', page, limit: 48 }
            : activeTab === 'hoathinh'
              ? { mode: 'list', slug: 'hoat-hinh', page, limit: 48 }
              : activeTab === 'genres'
                ? { mode: 'genre', slug: selectedGenre, page, limit: 48 }
                : activeTab === 'countries'
                  ? { mode: 'country', slug: selectedCountry, page, limit: 48 }
                  : { mode: 'search', q: searchQ.trim(), page, limit: 48 };

    apiClient
      .getVsmovCatalog({ ...params, sort: sortOrder })
      .then((res) => applyResults(res.items, res.pagination.totalPages))
      .catch(() => {
        if (page === 1) setTabItems([]);
      })
      .finally(() => {
        setLoading(false);
        setLoadingMore(false);
      });
  }, [activeTab, selectedGenre, selectedCountry, searchQ, sortOrder, page]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || loading || loadingMore || page >= totalPages) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setPage((p) => (p < totalPages ? p + 1 : p));
        }
      },
      { root: mainScrollRef.current, rootMargin: '250px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, loadingMore, page, totalPages, tabItems.length]);

  const handleToggleAutoUpdate = () => {
    const next = !autoUpdate;
    setAutoUpdate(next);
    try {
      localStorage.setItem('lcine_tv_auto_update', String(next));
    } catch {
      // ignore
    }
  };

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateStatusMsg(null);
    try {
      const info = await apiClient.getAppVersion();
      setUpdateInfo(info);
      if (info.version === CURRENT_TV_VERSION) {
        setUpdateStatusMsg(`Bạn đang dùng phiên bản mới nhất (v${CURRENT_TV_VERSION}).`);
      } else {
        setUpdateStatusMsg(`Đã có phiên bản mới v${info.version}!`);
      }
    } catch {
      setUpdateStatusMsg('Không thể kết nối máy chủ kiểm tra cập nhật.');
    } finally {
      setCheckingUpdate(false);
    }
  };

  const hero = homeData.vsmov[0] || homeData.movies[0] || homeData.ultraHd[0];

  const renderTvRow = (
    title: string,
    items: MediaItemDTO[],
    landscape = false,
    viewAllTab?: TvTab,
  ) => {
    if (!items.length) return null;
    return (
      <section key={title} className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white">{title}</h2>
          {viewAllTab && (
            <button
              type="button"
              onClick={() => {
                setActiveTab(viewAllTab);
                setPage(1);
              }}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-slate-200 hover:border-[#00CC4C] hover:text-[#00CC4C]"
            >
              Xem toàn bộ →
            </button>
          )}
        </div>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
          {items.map((m) => (
            <Link
              key={`${title}-${m.id}`}
              href={`/watch/${m.id}`}
              className={`group shrink-0 overflow-hidden rounded-2xl border-2 border-white/10 bg-[#121620] transition duration-200 hover:scale-[1.04] hover:border-[#00CC4C] focus:scale-[1.04] focus:border-[#00CC4C] focus:outline-none ${
                landscape
                  ? 'w-[220px] sm:w-[250px] xl:w-[290px] 2xl:w-[340px]'
                  : 'w-[145px] sm:w-[165px] xl:w-[190px] 2xl:w-[220px]'
              }`}
            >
              <div className={`relative w-full bg-slate-900 ${landscape ? 'aspect-video' : 'aspect-[3/4]'}`}>
                {(landscape ? m.backdropUrl || m.posterUrl : m.posterUrl || m.backdropUrl) && (
                  <img
                    src={proxyImageUrl(landscape ? m.backdropUrl || m.posterUrl : m.posterUrl || m.backdropUrl)}
                    alt={m.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                )}
                <span className="absolute right-2 top-2 rounded bg-[#00CC4C] px-1.5 py-0.5 text-[10px] font-black text-black">
                  {m.sources?.[0]?.quality === '4K' ? '4K' : m.sources?.[0]?.language || 'Vietsub'}
                </span>
                {m.rating && (
                  <span className="absolute bottom-2 left-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-bold text-[#00CC4C]">
                    ★ {m.rating.toFixed(1)}
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <p className="line-clamp-1 text-sm font-bold text-white group-hover:text-[#00CC4C]">{m.title}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                  {m.releaseYear || 'Mới'} {m.genres[0] ? `• ${m.genres[0]}` : ''}
                </p>
              </div>
            </Link>
          ))}
          {viewAllTab && (
            <button
              type="button"
              onClick={() => {
                setActiveTab(viewAllTab);
                setPage(1);
              }}
              className={`flex shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/20 bg-[#121620] p-4 text-center transition hover:border-[#00CC4C] ${
                landscape
                  ? 'w-[220px] sm:w-[250px] xl:w-[290px] 2xl:w-[340px]'
                  : 'w-[145px] sm:w-[165px] xl:w-[190px] 2xl:w-[220px]'
              }`}
            >
              <span className="text-base font-black text-[#00CC4C]">Xem toàn bộ →</span>
              <span className="mt-1 text-xs text-slate-400">Xem tiếp các phim khác</span>
            </button>
          )}
        </div>
      </section>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#090B10] text-white md:flex-row">
      {/* Thanh điều hướng co giãn: cuộn ngang trên Mobile, thanh dọc bên trái trên Tablet/TV */}
      <aside className="flex shrink-0 flex-col justify-between border-b border-white/10 bg-[#0D1017] p-3 md:w-56 md:border-b-0 md:border-r md:p-4 xl:w-64 2xl:w-72">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-3 flex items-center justify-between gap-3 px-1 md:mb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#00CC4C] bg-[#111622] text-base font-black md:h-12 md:w-12 md:text-lg">
                <span className="text-[#EF4444]">L</span>
                <span className="text-[#00CC4C]">▶</span>
              </span>
              <div className="min-w-0">
                <p className="text-lg font-black leading-none text-white md:text-xl">
                  <span className="text-[#EF4444]">L</span> <span className="text-[#00CC4C]">Cine</span>
                </p>
                <p className="mt-1 text-[10px] font-bold tracking-wider text-slate-300">ANDROID TV</p>
                <p className="mt-0.5 hidden whitespace-nowrap text-[10px] font-medium text-slate-400 md:block">
                  design by Văn Lực
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="rounded-lg border border-white/15 bg-[#141821] px-2.5 py-1.5 text-xs font-bold text-slate-200 md:hidden"
            >
              ← Web
            </Link>
          </div>

          <nav className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto pb-1 md:flex-col md:space-y-1.5 md:overflow-y-auto md:overflow-x-visible md:pb-0 md:pr-1">
            {TV_NAV.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.key);
                    setPage(1);
                  }}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-white md:w-full md:gap-3.5 md:px-3.5 md:py-3 md:text-base 2xl:text-lg ${
                    active
                      ? 'bg-[#00CC4C] text-black'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 md:h-5 md:w-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <Link
          href="/"
          className="mt-3 hidden rounded-xl border border-white/15 bg-[#141821] px-3 py-2 text-center text-xs font-bold text-slate-200 hover:border-[#00CC4C] hover:text-[#00CC4C] md:block"
        >
          ← Về giao diện Web
        </Link>
      </aside>

      {/* Vùng nội dung TV */}
      <main ref={mainScrollRef} className="flex-1 overflow-y-auto p-6">
        {startupUpdate && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#00CC4C]/50 bg-[#00CC4C]/10 px-5 py-3.5">
            <div>
              <p className="text-sm font-black text-white">
                Có bản cập nhật mới v{startupUpdate.version} (hiện tại v{CURRENT_TV_VERSION})
              </p>
              {startupUpdate.changelog[0] && (
                <p className="text-xs text-slate-300">{startupUpdate.changelog[0]}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStartupUpdate(null)}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-slate-200"
              >
                Để sau
              </button>
              <a
                href={startupUpdate.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-[#00CC4C] px-4 py-1.5 text-xs font-black text-black hover:bg-[#00e655]"
              >
                Cập nhật ngay (.APK)
              </a>
            </div>
          </div>
        )}
        {activeTab === 'home' ? (
          <div className="space-y-7">
            {hero && (
              <div className="relative h-[220px] overflow-hidden rounded-2xl bg-[#121620] sm:h-[270px] xl:h-[330px] 2xl:h-[400px]">
                {(hero.backdropUrl || hero.posterUrl) && (
                  <img
                    src={proxyImageUrl(hero.backdropUrl || hero.posterUrl)}
                    alt={hero.title}
                    className="h-full w-full object-cover opacity-75"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-[#090B10] via-[#090B10]/70 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-7">
                  <div className="mb-2 flex items-center gap-3">
                    <span className="rounded bg-[#00CC4C] px-2 py-0.5 text-[10px] font-black text-black">
                      ĐỀ XUẤT HÔM NAY
                    </span>
                    {hero.releaseYear && <span className="text-xs font-bold text-slate-200">{hero.releaseYear}</span>}
                    {hero.rating && <span className="text-xs font-extrabold text-[#00CC4C]">★ {hero.rating.toFixed(1)}</span>}
                  </div>
                  <h1 className="max-w-2xl text-3xl font-black text-white">{hero.title}</h1>
                  {hero.overview && (
                    <p className="mt-1.5 line-clamp-2 max-w-xl text-xs text-slate-300">{hero.overview}</p>
                  )}
                  <Link
                    href={`/watch/${hero.id}`}
                    className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-[#00CC4C] px-5 py-2.5 text-sm font-black text-black transition hover:bg-[#00e655]"
                  >
                    <Play className="h-4 w-4 fill-current" /> Xem Ngay
                  </Link>
                </div>
              </div>
            )}

            {renderTvRow('Phim Mới Cập Nhật', homeData.vsmov, false, 'single')}
            {renderTvRow('Phim Lẻ Tuyển Chọn', homeData.movies, false, 'single')}
            {renderTvRow('Phim Bộ Đang Hot', homeData.series, false, 'series')}
            {renderTvRow('Hoạt Hình & Anime', homeData.anime, false, 'hoathinh')}
            {renderTvRow('Subteam Độc Quyền', homeData.vsmovSubteam, false, 'subteam')}
            {renderTvRow('Phim 4K Chất Lượng Cao', homeData.ultraHd, true)}
            {renderTvRow('Phim & Giải Trí Việt Nam', homeData.vietnam, true, 'countries')}
          </div>
        ) : activeTab === 'settings' ? (
          <div className="mx-auto max-w-3xl space-y-6">
            <div>
              <h1 className="text-2xl font-black text-white">Cài đặt L Cine TV</h1>
              <p className="mt-1 text-xs text-slate-400">Quản lý tài khoản đăng nhập và cập nhật phần mềm tự động.</p>
            </div>

            {/* Mục Tài khoản & Đăng nhập */}
            <section className="rounded-2xl border border-white/10 bg-[#121620] p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#00CC4C]/15 text-[#00CC4C]">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-white">Tài khoản &amp; Hồ sơ</h2>
                    {user ? (
                      <p className="text-xs text-slate-300">
                        Đang đăng nhập: <span className="font-bold text-[#00CC4C]">{user.email}</span>
                        {activeProfile ? ` (${activeProfile.name})` : ''}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400">Đăng nhập để đồng bộ lịch sử xem và tủ phim giữa TV &amp; Web.</p>
                    )}
                  </div>
                </div>

                {user ? (
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-300 hover:bg-red-500/20"
                  >
                    <LogOut className="h-4 w-4" /> Đăng xuất
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#00CC4C] px-5 py-2.5 text-xs font-black text-black hover:bg-[#00e655]"
                  >
                    <LogIn className="h-4 w-4" /> Đăng nhập ngay
                  </Link>
                )}
              </div>
            </section>

            {/* Mục Cập nhật phần mềm & Tự động Update */}
            <section className="space-y-4 rounded-2xl border border-white/10 bg-[#121620] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white">Cập nhật phần mềm (Auto-Update)</h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Phiên bản hiện tại: <span className="font-bold text-white">v{CURRENT_TV_VERSION}</span> • Thiết kế bởi Văn Lực
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCheckUpdate}
                  disabled={checkingUpdate}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00CC4C] px-4 py-2.5 text-xs font-black text-black hover:bg-[#00e655] disabled:opacity-60"
                >
                  <RefreshCw className={`h-4 w-4 ${checkingUpdate ? 'animate-spin' : ''}`} />
                  {checkingUpdate ? 'Đang kiểm tra...' : 'Kiểm tra cập nhật'}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0D1017] px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-white">Tự động cập nhật khi có bản mới</p>
                  <p className="text-xs text-slate-400">Tự động tải và áp dụng bản vá OTA khi khởi động L Cine TV</p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAutoUpdate}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-black transition ${
                    autoUpdate ? 'bg-[#00CC4C] text-black' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {autoUpdate ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                </button>
              </div>

              {updateStatusMsg && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#00CC4C]/30 bg-[#00CC4C]/10 p-3.5 text-xs text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00CC4C]" />
                  <div className="space-y-1">
                    <p className="font-bold">{updateStatusMsg}</p>
                    {updateInfo?.changelog?.length ? (
                      <ul className="list-disc space-y-0.5 pl-4 text-slate-300">
                        {updateInfo.changelog.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    ) : null}
                    {updateInfo?.downloadUrl ? (
                      <a
                        href={updateInfo.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block rounded-lg bg-[#00CC4C] px-3.5 py-1.5 text-xs font-black text-black hover:bg-[#00e655]"
                      >
                        Tải bản cập nhật (.APK)
                      </a>
                    ) : null}
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="space-y-5">
            {activeTab !== 'livetv' && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">Sắp xếp:</span>
                {(
                  [
                    { key: 'updated', label: 'Mới cập nhật' },
                    { key: 'year_desc', label: 'Năm mới → cũ' },
                    { key: 'rating_desc', label: 'Điểm cao nhất' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setSortOrder(opt.key);
                      setPage(1);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      sortOrder === opt.key
                        ? 'bg-[#00CC4C] text-black'
                        : 'border border-white/10 bg-[#141821] text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
            {activeTab === 'genres' && genres.length > 0 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {genres.map((g) => (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => {
                      setSelectedGenre(g.slug);
                      setPage(1);
                    }}
                    className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold ${
                      selectedGenre === g.slug
                        ? 'bg-[#00CC4C] text-black'
                        : 'border border-white/10 bg-[#141821] text-slate-200'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'countries' && countries.length > 0 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {countries.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      setSelectedCountry(c.slug);
                      setPage(1);
                    }}
                    className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold ${
                      selectedCountry === c.slug
                        ? 'bg-[#00CC4C] text-black'
                        : 'border border-white/10 bg-[#141821] text-slate-200'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'search' && (
              <div className="flex max-w-lg items-center gap-2">
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => {
                    setSearchQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Nhập hoặc nói tên phim cần tìm..."
                  className="w-full rounded-xl border border-white/15 bg-[#141821] px-4 py-2.5 text-sm text-white focus:border-[#00CC4C] focus:outline-none"
                />
                <VoiceSearchButton
                  onResult={(text) => {
                    setSearchQ(text);
                    setPage(1);
                  }}
                  className="h-10 w-10 border border-white/15"
                />
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-white/5" />
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                  {tabItems.map((m) => (
                    <Link
                      key={m.id}
                      href={`/watch/${m.id}`}
                      className="group overflow-hidden rounded-2xl border-2 border-white/10 bg-[#121620] transition hover:scale-[1.03] hover:border-[#00CC4C]"
                    >
                      <div className={`relative bg-slate-900 ${activeTab === 'livetv' ? 'aspect-[16/10]' : 'aspect-[3/4]'}`}>
                        {(m.posterUrl || m.backdropUrl) && (
                          <img
                            src={proxyImageUrl(m.posterUrl || m.backdropUrl)}
                            alt={m.title}
                            className={`h-full w-full ${activeTab === 'livetv' ? 'bg-slate-950 object-contain p-4' : 'object-cover'}`}
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="line-clamp-1 text-xs font-bold text-white">{m.title}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <div ref={loadMoreRef} className="flex flex-wrap items-center justify-center gap-3 pt-4">
                  {page < totalPages && (
                    <button
                      type="button"
                      disabled={loadingMore}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-xl bg-[#00CC4C] px-6 py-2.5 text-xs font-black text-black hover:bg-[#00e655] disabled:opacity-60"
                    >
                      {loadingMore ? 'Đang tải thêm phim...' : `Xem thêm phim (${tabItems.length} đang hiện)`}
                    </button>
                  )}
                  {tabItems.length > 12 && (
                    <button
                      type="button"
                      onClick={() => mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                      className="rounded-xl border border-white/15 bg-[#141821] px-4 py-2.5 text-xs font-bold text-white hover:border-[#00CC4C]"
                    >
                      ↑ Lên đầu trang
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

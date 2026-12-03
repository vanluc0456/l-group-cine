'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bookmark,
  ChevronDown,
  Clock,
  LogOut,
  Search,
  ShieldCheck,
  Tv,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import { BrandLogo } from './BrandLogo';
import { VoiceSearchButton } from './VoiceSearchButton';

interface VsmovMenuOption {
  _id: string | number;
  name: string;
  slug: string;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, activeProfile, setActiveProfile, logout } = useAuth();
  const [search, setSearch] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<'genre' | 'country' | 'year' | 'more' | null>(null);
  const [menus, setMenus] = useState<{
    genres: VsmovMenuOption[];
    countries: VsmovMenuOption[];
    years: VsmovMenuOption[];
  }>({ genres: [], countries: [], years: [] });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    apiClient
      .getVsmovMenus()
      .then(setMenus)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(
      q
        ? `/vsmov?mode=search&q=${encodeURIComponent(q)}&title=${encodeURIComponent(`Tìm: ${q}`)}`
        : '/vsmov',
    );
  };

  const isHome = pathname === '/';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled || !isHome
          ? 'border-b border-white/10 bg-[#0B0D12]/95 backdrop-blur-md'
          : 'bg-gradient-to-b from-black/85 via-black/45 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <BrandLogo />

        <div className="flex shrink-0 items-center gap-3">
          <form onSubmit={handleSearch} className="relative hidden items-center gap-1.5 sm:flex">
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên phim, diễn viên..."
                className="w-56 rounded-lg border border-white/15 bg-white/10 py-2 pl-3.5 pr-9 text-sm text-white placeholder:text-slate-300 focus:border-[#00CC4C] focus:bg-black/60 focus:outline-none lg:w-72"
              />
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
                setSearch(text);
                router.push(
                  `/vsmov?mode=search&q=${encodeURIComponent(text)}&title=${encodeURIComponent(`Tìm: ${text}`)}`,
                );
              }}
              className="h-9 w-9 rounded-lg"
            />
          </form>

          <button
            type="button"
            aria-label="Mở tìm kiếm"
            onClick={() => setMobileSearchOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-slate-200 sm:hidden"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href="/watchlist"
            className="hidden shrink-0 flex-col items-center whitespace-nowrap text-xs text-slate-300 hover:text-white md:flex"
          >
            <Clock className="mb-0.5 h-4 w-4" />
            <span>Lịch sử</span>
          </Link>

          <Link
            href="/watchlist"
            className="hidden shrink-0 flex-col items-center whitespace-nowrap text-xs text-slate-300 hover:text-white sm:flex"
          >
            <Bookmark className="mb-0.5 h-4 w-4" />
            <span>Tủ phim</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              {user.profiles.length > 1 && (
                <select
                  aria-label="Chọn hồ sơ"
                  value={activeProfile?.id || ''}
                  onChange={(e) => {
                    const p = user.profiles.find((item) => item.id === e.target.value);
                    if (p) setActiveProfile(p);
                  }}
                  className="rounded-lg border border-white/15 bg-[#141821] px-2.5 py-1.5 text-xs font-medium text-white focus:outline-none"
                >
                  {user.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.isKids ? `👶 ${p.name}` : p.name}
                    </option>
                  ))}
                </select>
              )}
              <button
                onClick={logout}
                title="Đăng xuất"
                className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/20"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden lg:inline">Thoát</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-lg bg-[#00CC4C] px-4 py-2 text-sm font-bold text-black transition hover:bg-[#00e655]"
            >
              <User className="h-4 w-4" />
              Đăng nhập
            </Link>
          )}
        </div>
      </div>

      {/* Thanh tìm kiếm mở rộng riêng cho Mobile */}
      {mobileSearchOpen && (
        <form
          onSubmit={(e) => {
            handleSearch(e);
            setMobileSearchOpen(false);
          }}
          className="flex items-center gap-2 border-t border-white/10 bg-[#0B0D12]/95 px-4 py-2 sm:hidden"
        >
          <input
            type="text"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên phim, diễn viên..."
            className="flex-1 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#00CC4C] focus:outline-none"
          />
          <VoiceSearchButton
            onResult={(text) => {
              setSearch(text);
              setMobileSearchOpen(false);
              router.push(
                `/vsmov?mode=search&q=${encodeURIComponent(text)}&title=${encodeURIComponent(`Tìm: ${text}`)}`,
              );
            }}
            className="h-9 w-9 rounded-lg"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#00CC4C] px-3 py-2 text-xs font-bold text-black"
          >
            Tìm
          </button>
        </form>
      )}

      {/* Hàng 2: Thanh menu danh mục chữ to rõ ràng, không đè ô tìm kiếm */}
      <div className="border-t border-white/10 bg-[#0B0D12]/80">
        <nav className="no-scrollbar mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto whitespace-nowrap px-4 py-2 text-[15px] font-semibold sm:px-6 lg:overflow-visible">
          <Link
            href="/"
            className={`shrink-0 rounded-lg px-3 py-1.5 transition ${pathname === '/' ? 'bg-white/10 font-bold text-[#00CC4C]' : 'text-slate-200 hover:bg-white/5 hover:text-white'}`}
          >
            Trang chủ
          </Link>
          <Link
            href="/vsmov?mode=list&slug=phim-le&title=Phim%20L%E1%BA%BB"
            className="shrink-0 rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/5 hover:text-white"
          >
            Phim Lẻ
          </Link>
          <Link
            href="/vsmov?mode=list&slug=phim-bo&title=Phim%20B%E1%BB%99"
            className="shrink-0 rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/5 hover:text-white"
          >
            Phim Bộ
          </Link>
          <Link
            href="/vsmov?mode=list&slug=hoat-hinh&title=Ho%E1%BA%A1t%20H%C3%ACnh"
            className="shrink-0 rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/5 hover:text-white"
          >
            Hoạt Hình
          </Link>

          {/* Menu Thể loại */}
          <div
            className="relative hidden lg:block"
            onMouseEnter={() => setOpenMenu('genre')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={openMenu === 'genre'}
              onClick={() => setOpenMenu((v) => (v === 'genre' ? null : 'genre'))}
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00CC4C]"
            >
              Thể loại <ChevronDown className="h-4 w-4" />
            </button>
            {openMenu === 'genre' && menus.genres.length > 0 && (
              <div className="absolute left-0 top-full mt-1 grid w-[520px] grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#141821]/95 p-3 shadow-2xl backdrop-blur max-h-96 overflow-y-auto">
                {menus.genres.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/vsmov?mode=genre&slug=${encodeURIComponent(g.slug)}&title=${encodeURIComponent(g.name)}`}
                    onClick={() => setOpenMenu(null)}
                    className="truncate rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-[#00CC4C]"
                  >
                    {g.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Menu Quốc gia */}
          <div
            className="relative hidden lg:block"
            onMouseEnter={() => setOpenMenu('country')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={openMenu === 'country'}
              onClick={() => setOpenMenu((v) => (v === 'country' ? null : 'country'))}
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00CC4C]"
            >
              Quốc gia <ChevronDown className="h-4 w-4" />
            </button>
            {openMenu === 'country' && menus.countries.length > 0 && (
              <div className="absolute left-0 top-full mt-1 grid w-[520px] grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#141821]/95 p-3 shadow-2xl backdrop-blur max-h-96 overflow-y-auto">
                {menus.countries.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/vsmov?mode=country&slug=${encodeURIComponent(c.slug)}&title=${encodeURIComponent(c.name)}`}
                    onClick={() => setOpenMenu(null)}
                    className="truncate rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-[#00CC4C]"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/vsmov?mode=list&slug=subteam&title=Subteam"
            className="shrink-0 rounded-lg px-3 py-1.5 font-bold text-[#00CC4C] transition hover:bg-white/5 hover:text-emerald-300"
          >
            Subteam
          </Link>
          <Link
            href="/browse?genre=Truyền%20hình%20trực%20tuyến"
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/5 hover:text-[#00CC4C]"
          >
            <Tv className="h-4 w-4 text-[#00CC4C]" />
            <span>Truyền hình</span>
          </Link>
          <Link
            href="/tv"
            className="shrink-0 rounded-lg px-3 py-1.5 text-amber-400 transition hover:bg-white/5 hover:text-amber-300"
          >
            Giao diện TV
          </Link>

          <div
            className="relative hidden lg:block"
            onMouseEnter={() => setOpenMenu('more')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={openMenu === 'more'}
              onClick={() => setOpenMenu((v) => (v === 'more' ? null : 'more'))}
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00CC4C]"
            >
              Khác <ChevronDown className="h-4 w-4" />
            </button>
            {openMenu === 'more' && (
              <div className="absolute right-0 top-full mt-1 w-56 rounded-xl border border-white/10 bg-[#141821]/95 p-2 shadow-2xl backdrop-blur">
                <Link
                  href="/vsmov?mode=list&slug=phim-moi-cap-nhat&type=tvshows&title=TV%20Shows"
                  onClick={() => setOpenMenu(null)}
                  className="block rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                >
                  TV Shows
                </Link>
                <Link
                  href="/vsmov?mode=year&slug=2025&title=N%C4%83m%202025"
                  onClick={() => setOpenMenu(null)}
                  className="block rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                >
                  Phim theo Năm
                </Link>
                <Link
                  href="/browse?quality=4K"
                  onClick={() => setOpenMenu(null)}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-amber-400 hover:bg-white/10"
                >
                  Phim 4K UHD
                </Link>
                <Link
                  href="/browse"
                  onClick={() => setOpenMenu(null)}
                  className="block rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                >
                  Kho nội bộ (DB)
                </Link>
                {user?.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-emerald-400 hover:bg-white/10"
                  >
                    <ShieldCheck className="h-4 w-4" /> Quản trị nguồn
                  </Link>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

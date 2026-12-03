'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, Compass, Home, Tv, User } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  // Ẩn thanh bottom bar khi đang ở giao diện TV
  if (pathname.startsWith('/tv')) return null;

  const items = [
    {
      href: '/',
      label: 'Trang chủ',
      icon: Home,
      active: pathname === '/',
    },
    {
      href: '/kho-phim',
      label: 'Kho phim',
      icon: Compass,
      active: pathname.startsWith('/kho-phim'),
    },
    {
      href: '/browse?genre=Truy%E1%BB%81n%20h%C3%ACnh%20tr%E1%BB%B1c%20tuy%E1%BA%BFn',
      label: 'Truyền hình',
      icon: Tv,
      active: pathname.startsWith('/browse'),
    },
    {
      href: '/watchlist',
      label: 'Tủ phim',
      icon: Bookmark,
      active: pathname.startsWith('/watchlist'),
    },
    {
      href: user ? '/watchlist' : '/login',
      label: user ? 'Hồ sơ' : 'Tài khoản',
      icon: User,
      active: pathname.startsWith('/login'),
    },
  ];

  return (
    <nav
      aria-label="Điều hướng di động"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#0B0D12]/95 backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
                item.active ? 'text-[#00CC4C]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

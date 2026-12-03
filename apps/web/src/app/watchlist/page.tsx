'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Clock, Plus } from 'lucide-react';
import type { MediaItemDTO, WatchProgressDTO } from '@cineflow/shared-types';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import { MovieCard } from '@/components/MovieCard';

export default function WatchlistPage() {
  const { user, activeProfile, setActiveProfile, loginWithToken } = useAuth();
  const [watchlist, setWatchlist] = useState<MediaItemDTO[]>([]);
  const [history, setHistory] = useState<WatchProgressDTO[]>([]);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileKids, setNewProfileKids] = useState(false);

  useEffect(() => {
    if (!activeProfile) return;
    apiClient.getWatchlist(activeProfile.id).then(setWatchlist).catch(() => {});
    apiClient.getContinueWatching(activeProfile.id).then(setHistory).catch(() => {});
  }, [activeProfile]);

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim() || !user) return;
    const created = await apiClient.createProfile(newProfileName.trim(), newProfileKids);
    const token = window.localStorage.getItem('cineflow_token') || '';
    loginWithToken(token, { ...user, profiles: [...user.profiles, created] });
    setActiveProfile(created);
    setNewProfileName('');
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[#141821] p-8 text-center">
        <Bookmark className="mx-auto h-10 w-10 text-[#E50914]" />
        <h1 className="mt-3 text-xl font-bold text-white">Tủ phim cá nhân</h1>
        <p className="mt-2 text-sm text-slate-400">
          Đăng nhập để lưu phim yêu thích, tạo hồ sơ riêng và đồng bộ lịch sử xem giữa Điện thoại, Web và Tivi.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-xl bg-[#E50914] px-6 py-2.5 text-sm font-bold text-white hover:bg-red-700"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-white/10 bg-[#141821] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-white">Hồ sơ đang xem: {activeProfile?.name}</h1>
            <p className="text-xs text-slate-400">Mỗi hồ sơ có lịch sử xem và danh sách yêu thích riêng biệt.</p>
          </div>
          <form onSubmit={handleCreateProfile} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Tên hồ sơ mới..."
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              className="rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-sm text-white"
            />
            <label className="flex items-center gap-1.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={newProfileKids}
                onChange={(e) => setNewProfileKids(e.target.checked)}
              />
              Trẻ em
            </label>
            <button
              type="submit"
              className="flex items-center gap-1 rounded-xl bg-[#E50914] px-3 py-1.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm hồ sơ
            </button>
          </form>
        </div>
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
          <Bookmark className="h-5 w-5 text-[#E50914]" />
          Phim đã lưu ({watchlist.length})
        </h2>
        {watchlist.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#141821] p-8 text-center text-sm text-slate-400">
            Bạn chưa lưu phim nào. Bấm nút <strong>Yêu thích</strong> ở trang xem phim để thêm vào đây.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {watchlist.map((m) => (
              <MovieCard key={m.id} media={m} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
          <Clock className="h-5 w-5 text-amber-400" />
          Lịch sử đã xem ({history.length})
        </h2>
        {history.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#141821] p-8 text-center text-sm text-slate-400">
            Chưa có lịch sử xem gần đây.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {history.map((item) =>
              item.media ? (
                <MovieCard
                  key={item.id}
                  media={item.media}
                  progressPercent={
                    item.durationSeconds > 0
                      ? Math.round((item.positionSeconds / item.durationSeconds) * 100)
                      : 0
                  }
                />
              ) : null
            )}
          </div>
        )}
      </section>
    </div>
  );
}

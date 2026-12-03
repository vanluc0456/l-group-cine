'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, Plus, ShieldAlert } from 'lucide-react';
import type { SourceProviderDTO } from '@cineflow/shared-types';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/authContext';

export default function AdminPage() {
  const { user } = useAuth();
  const [providers, setProviders] = useState<SourceProviderDTO[]>([]);
  const [name, setName] = useState('');
  const [adapterType, setAdapterType] = useState<
    | 'custom_json'
    | 'internet_archive'
    | 'iptv_m3u'
    | 'nasa_api'
    | 'wikimedia_api'
    | 'youtube_rss'
    | 'jellyfin_api'
    | 'vsmov_api'
  >('custom_json');
  const [baseUrl, setBaseUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const loadProviders = () => {
    apiClient
      .getProviders()
      .then(setProviders)
      .catch((err) => setStatusMsg(err instanceof Error ? err.message : 'Lỗi tải danh sách nguồn'));
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadProviders();
    }
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-amber-500/30 bg-amber-950/20 p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-400" />
        <h1 className="mt-3 text-xl font-bold text-white">Khu vực Quản trị viên</h1>
        <p className="mt-2 text-sm text-slate-300">
          Vui lòng đăng nhập bằng tài khoản Admin (`admin@cineflow.app` / `admin123`) để quản lý nguồn phim.
        </p>
      </div>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      await apiClient.createProvider({ name, adapterType, baseUrl: baseUrl || undefined });
      setName('');
      setBaseUrl('');
      setStatusMsg('Đã thêm nguồn phim mới!');
      loadProviders();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Không thêm được nguồn');
    }
  };

  const handleSync = async (id: string) => {
    setSyncingId(id);
    setStatusMsg(null);
    try {
      const res = await apiClient.syncProvider(id);
      setStatusMsg(`Đồng bộ xong: ${res.syncedItems} phim, ${res.syncedSources} luồng phát (đã chống trùng theo TMDB ID).`);
      loadProviders();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Đồng bộ thất bại');
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Quản lý Nguồn Phim & Đồng bộ</h1>
        <p className="mt-1 text-sm text-slate-400">
          Tất cả nguồn khi đồng bộ sẽ tự động gộp trùng lặp theo TMDB ID.
        </p>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200">
          {statusMsg}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-white/10 bg-[#141821] p-5 sm:grid-cols-4"
      >
        <input
          type="text"
          required
          placeholder="Tên nguồn (VD: Server 4K Riêng)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
        />
        <select
          value={adapterType}
          onChange={(e) =>
            setAdapterType(
              e.target.value as
                | 'custom_json'
                | 'internet_archive'
                | 'iptv_m3u'
                | 'nasa_api'
                | 'wikimedia_api'
                | 'youtube_rss'
                | 'jellyfin_api'
                | 'vsmov_api'
            )
          }
          className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
        >
          <option value="vsmov_api">VSMOV API (Phim tổng hợp)</option>
          <option value="custom_json">Custom JSON API</option>
          <option value="youtube_rss">YouTube Official (@handle / RSS)</option>
          <option value="jellyfin_api">Jellyfin Personal Server</option>
          <option value="iptv_m3u">IPTV / M3U Playlist</option>
          <option value="internet_archive">Internet Archive</option>
          <option value="nasa_api">NASA 4K Video API</option>
          <option value="wikimedia_api">Wikimedia Commons Video</option>
        </select>
        <input
          type="url"
          placeholder="Endpoint URL (nếu có)"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
        />
        <button
          type="submit"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
        >
          <Plus className="h-4 w-4" />
          Thêm nguồn
        </button>
      </form>

      <div className="space-y-3">
        {providers.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#141821] p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white">{p.name}</h3>
                <span className="rounded bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                  {p.adapterType}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {p._count?.sources ?? 0} luồng phát • Lần đồng bộ cuối:{' '}
                {p.lastSyncedAt ? new Date(p.lastSyncedAt).toLocaleString('vi-VN') : 'Chưa đồng bộ'}
              </p>
            </div>

            <button
              onClick={() => handleSync(p.id)}
              disabled={syncingId === p.id}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${syncingId === p.id ? 'animate-spin' : ''}`} />
              {syncingId === p.id ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

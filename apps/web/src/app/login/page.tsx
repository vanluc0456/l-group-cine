'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QrCode } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/authContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, loginWithToken } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [qrSessionId, setQrSessionId] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = isRegister
        ? await apiClient.register(email, password, name)
        : await apiClient.login(email, password);
      loginWithToken(res.token, res.user);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    }
  };

  const quickLogin = async (demoEmail: string, demoPass: string) => {
    setError(null);
    try {
      const res = await apiClient.login(demoEmail, demoPass);
      loginWithToken(res.token, res.user);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    }
  };

  const handleConfirmQr = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await apiClient.confirmQrSession(qrSessionId.trim());
      setMessage('Đã xác nhận đăng nhập cho Tivi thành công!');
      setQrSessionId('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mã QR không hợp lệ');
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6 pt-6">
      {!user ? (
        <div className="rounded-2xl border border-white/10 bg-[#141821] p-6 shadow-xl">
          <h1 className="text-2xl font-bold text-white">
            {isRegister ? 'Tạo tài khoản L Cine' : 'Đăng nhập L Cine'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Đồng bộ lịch sử xem phim giữa Điện thoại, Web và Tivi.
          </p>

          {error && (
            <div className="mt-4 rounded-xl bg-red-500/15 p-3 text-sm text-red-300">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {isRegister && (
              <input
                type="text"
                placeholder="Tên hiển thị"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
              />
            )}
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
            />
            <input
              type="password"
              required
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#E50914] py-2.5 text-sm font-bold text-white hover:bg-red-700"
            >
              {isRegister ? 'Đăng ký' : 'Đăng nhập'}
            </button>
          </form>

          <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
            <button
              onClick={() => quickLogin('demo@cineflow.app', 'demo123')}
              className="w-full rounded-xl bg-white/10 py-2 text-xs font-semibold text-slate-200 hover:bg-white/15"
            >
              Dùng thử nhanh (Tài khoản Người xem)
            </button>
            <button
              onClick={() => quickLogin('admin@cineflow.app', 'admin123')}
              className="w-full rounded-xl bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              Đăng nhập nhanh Admin (Quản lý nguồn)
            </button>
          </div>

          <button
            onClick={() => setIsRegister((v) => !v)}
            className="mt-4 w-full text-center text-xs text-slate-400 hover:text-white"
          >
            {isRegister ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký miễn phí'}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-[#141821] p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <QrCode className="h-5 w-5 text-[#E50914]" />
            Xác nhận đăng nhập cho Smart TV
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Nhập mã phiên hiển thị trên màn hình TV để đăng nhập TV mà không cần gõ mật khẩu.
          </p>
          {message && <div className="mt-3 rounded-xl bg-emerald-500/20 p-3 text-xs text-emerald-300">{message}</div>}
          {error && <div className="mt-3 rounded-xl bg-red-500/20 p-3 text-xs text-red-300">{error}</div>}
          <form onSubmit={handleConfirmQr} className="mt-4 flex gap-2">
            <input
              type="text"
              required
              placeholder="Dán Session ID trên TV..."
              value={qrSessionId}
              onChange={(e) => setQrSessionId(e.target.value)}
              className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white"
            >
              Xác nhận
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

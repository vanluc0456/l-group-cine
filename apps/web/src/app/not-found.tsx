import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <h1 className="text-4xl font-extrabold text-white">404</h1>
      <p className="mt-2 text-slate-400">Không tìm thấy trang bạn yêu cầu.</p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
      >
        Về trang chủ
      </Link>
    </div>
  );
}

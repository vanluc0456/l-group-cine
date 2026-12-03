import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/authContext';
import { Navbar } from '@/components/Navbar';
import { MainWrapper } from '@/components/MainWrapper';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { Footer } from '@/components/Footer';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800', '900'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Rạp Phim 4K — Xem Phim Online Miễn Phí Chất Lượng Cao',
  description: 'Kho phim lẻ, phim bộ, hoạt hình, truyền hình trực tuyến miễn phí giao diện thuần Việt.',
  openGraph: {
    title: 'Rạp Phim 4K — Xem Phim Online Miễn Phí',
    description: 'Xem phim lẻ, phim bộ, hoạt hình và truyền hình trực tuyến Việt Nam chất lượng cao.',
    locale: 'vi_VN',
    type: 'website',
    siteName: 'Rạp Phim 4K',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rạp Phim 4K — Xem Phim Online Miễn Phí',
    description: 'Kho phim lẻ, phim bộ, hoạt hình và truyền hình trực tuyến miễn phí.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={beVietnamPro.className}>
      <body className="min-h-screen overflow-x-hidden bg-[#090B10] text-slate-100 antialiased selection:bg-[#00CC4C] selection:text-black">
        <AuthProvider>
          <Navbar />
          <MainWrapper>{children}</MainWrapper>
          <Footer />
          <MobileBottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}

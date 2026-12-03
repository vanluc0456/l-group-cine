import Link from 'next/link';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#07090D] text-slate-400">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div className="space-y-3">
          <BrandLogo size="sm" />
          <p className="text-xs leading-relaxed text-slate-400">
            Kho phim trực tuyến miễn phí dành cho người Việt: phim lẻ, phim bộ, hoạt hình, subteam và truyền hình trực tuyến chất lượng cao.
          </p>
        </div>

        <div className="space-y-2 text-xs">
          <h3 className="font-bold text-white">Danh mục chính</h3>
          <ul className="space-y-1.5">
            <li>
              <Link href="/kho-phim?mode=list&slug=phim-moi-cap-nhat&type=single&title=Phim%20L%E1%BA%BB" className="hover:text-[#00CC4C]">
                Phim Lẻ Tuyển Chọn
              </Link>
            </li>
            <li>
              <Link href="/kho-phim?mode=list&slug=phim-moi-cap-nhat&type=series&title=Phim%20B%E1%BB%99" className="hover:text-[#00CC4C]">
                Phim Bộ Đang Hot
              </Link>
            </li>
            <li>
              <Link href="/kho-phim?mode=list&slug=phim-moi-cap-nhat&type=hoathinh&title=Ho%E1%BA%A1t%20H%C3%ACnh" className="hover:text-[#00CC4C]">
                Hoạt Hình &amp; Anime
              </Link>
            </li>
            <li>
              <Link href="/kho-phim?mode=list&slug=subteam&title=Subteam" className="hover:text-[#00CC4C]">
                Subteam Độc Quyền
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2 text-xs">
          <h3 className="font-bold text-white">Thể loại phổ biến</h3>
          <ul className="space-y-1.5">
            <li>
              <Link href="/kho-phim?mode=genre&slug=hanh-dong&title=H%C3%A0nh%20%C4%90%E1%BB%99ng" className="hover:text-[#00CC4C]">
                Phim Hành Động
              </Link>
            </li>
            <li>
              <Link href="/kho-phim?mode=genre&slug=tinh-cam&title=T%C3%ACnh%20C%E1%BA%A3m" className="hover:text-[#00CC4C]">
                Phim Tình Cảm
              </Link>
            </li>
            <li>
              <Link href="/kho-phim?mode=genre&slug=co-trang&title=C%E1%BB%95%20Trang" className="hover:text-[#00CC4C]">
                Phim Cổ Trang
              </Link>
            </li>
            <li>
              <Link href="/kho-phim?mode=genre&slug=kinh-di&title=Kinh%20D%E1%BB%8B" className="hover:text-[#00CC4C]">
                Phim Kinh Dị
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2 text-xs">
          <h3 className="font-bold text-white">Kênh &amp; Tiện ích</h3>
          <ul className="space-y-1.5">
            <li>
              <Link href="/browse?quality=4K" className="hover:text-[#00CC4C]">
                Phim 4K Chất Lượng Cao
              </Link>
            </li>
            <li>
              <Link href="/browse?genre=Truyền%20hình%20trực%20tuyến" className="hover:text-[#00CC4C]">
                Truyền Hình Trực Tuyến
              </Link>
            </li>
            <li>
              <Link href="/watchlist" className="hover:text-[#00CC4C]">
                Tủ Phim &amp; Lịch Sử Xem
              </Link>
            </li>
            <li>
              <Link href="/kho-phim" className="hover:text-[#00CC4C]">
                Duyệt Kho 21.800+ Phim
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-4 text-center text-[11px] text-slate-500">
        Rạp Phim 4K — Design by Văn Lực • Trải nghiệm xem phim thuần Việt, không quảng cáo.
      </div>
    </footer>
  );
}

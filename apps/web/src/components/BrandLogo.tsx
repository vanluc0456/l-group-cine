import Link from 'next/link';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 36 : 44;

  return (
    <Link
      href="/"
      className="group inline-flex shrink-0 items-center gap-3 whitespace-nowrap select-none"
      aria-label="L Cine - Trang chủ"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-200 group-hover:scale-105"
      >
        <rect x="2" y="2" width="36" height="36" rx="10" fill="#111622" stroke="#00CC4C" strokeWidth="2.2" />
        {/* Film sprocket notches */}
        <rect x="6" y="7" width="3" height="3" rx="0.8" fill="#00CC4C" fillOpacity="0.45" />
        <rect x="6" y="30" width="3" height="3" rx="0.8" fill="#00CC4C" fillOpacity="0.45" />
        <rect x="31" y="7" width="3" height="3" rx="0.8" fill="#00CC4C" fillOpacity="0.45" />
        <rect x="31" y="30" width="3" height="3" rx="0.8" fill="#00CC4C" fillOpacity="0.45" />
        {/* Red L + Emerald Play mark */}
        <path
          d="M12.5 11.5V27.5H20.5"
          stroke="#EF4444"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 13.5L29.5 18.5L21 23.5V13.5Z"
          fill="#00CC4C"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-black tracking-tight text-white ${
            size === 'sm' ? 'text-lg' : 'text-xl sm:text-2xl'
          }`}
        >
          <span className="text-[#EF4444]">L</span> <span className="text-[#00CC4C]">Cine</span>
        </span>
        <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Rạp Phim Việt
        </span>
      </span>
    </Link>
  );
}

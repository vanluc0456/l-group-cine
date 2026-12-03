import Link from 'next/link';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 36 : 44;

  return (
    <Link
      href="/"
      className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap select-none sm:gap-3"
      aria-label="Rạp Phim 4K - Trang chủ"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_4px_12px_rgba(0,204,76,0.28)] transition-transform duration-200 group-hover:scale-105"
      >
        <defs>
          <linearGradient id="rp4k-bg" x1="2" y1="2" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#161D2E" />
            <stop offset="1" stopColor="#090C14" />
          </linearGradient>
          <linearGradient id="rp4k-stroke" x1="2" y1="2" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00CC4C" />
            <stop offset="1" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="rp4k-play" x1="16" y1="15" x2="31" y2="31" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00E655" />
            <stop offset="1" stopColor="#00A83E" />
          </linearGradient>
        </defs>

        {/* Outer rounded cinema badge */}
        <rect x="2" y="2" width="40" height="40" rx="11" fill="url(#rp4k-bg)" stroke="url(#rp4k-stroke)" strokeWidth="2.2" />

        {/* Clapperboard top bar */}
        <path d="M4 11.5C4 6.8 6.8 4 11.5 4H32.5C37.2 4 40 6.8 40 11.5V13.5H4V11.5Z" fill="#1E293B" />
        <path d="M10 4L14.5 13.5H10.5L6 4H10Z" fill="#00CC4C" fillOpacity="0.85" />
        <path d="M19.5 4L24 13.5H20L15.5 4H19.5Z" fill="#F59E0B" fillOpacity="0.9" />
        <path d="M29 4L33.5 13.5H29.5L25 4H29Z" fill="#00CC4C" fillOpacity="0.85" />

        {/* Center glowing Play triangle */}
        <path
          d="M17.5 18.8C17.5 17.6 18.8 16.9 19.8 17.5L29.2 23.2C30.2 23.8 30.2 25.2 29.2 25.8L19.8 31.5C18.8 32.1 17.5 31.4 17.5 30.2V18.8Z"
          fill="url(#rp4k-play)"
        />

        {/* Mini 4K pill at bottom right */}
        <rect x="25.5" y="28.5" width="14.5" height="9.5" rx="3" fill="#F59E0B" />
        <text
          x="32.75"
          y="35.3"
          textAnchor="middle"
          fill="#090B10"
          fontSize="6.5"
          fontWeight="900"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          4K
        </text>
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`flex items-center gap-1.5 font-black tracking-tight text-white ${
            size === 'sm' ? 'text-base sm:text-lg' : 'text-lg sm:text-2xl'
          }`}
        >
          <span>Rạp Phim</span>
          <span className="rounded-md bg-gradient-to-r from-amber-400 to-amber-500 px-1.5 py-0.5 text-[11px] font-black tracking-wide text-black sm:text-xs">
            4K
          </span>
        </span>
        <span className="mt-1 text-[10px] font-semibold tracking-wider text-emerald-400/90">
          Design by Văn Lực
        </span>
      </span>
    </Link>
  );
}

import Link from 'next/link';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 34 : 42;

  return (
    <Link
      href="/"
      className="group inline-flex shrink-0 items-center gap-3 whitespace-nowrap select-none"
      aria-label="Rạp Phim 4K - Design by Văn Lực"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_6px_18px_rgba(255,46,76,0.32)] transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <linearGradient id="cine-shell" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1A1F2E" />
            <stop offset="1" stopColor="#090B10" />
          </linearGradient>
          <linearGradient id="cine-rim" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF3B5C" stopOpacity="0.85" />
            <stop offset="0.5" stopColor="#FF8A00" stopOpacity="0.65" />
            <stop offset="1" stopColor="#00CC4C" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="cine-prism-1" x1="15" y1="12" x2="36" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF2E54" />
            <stop offset="1" stopColor="#FF8A00" />
          </linearGradient>
          <linearGradient id="cine-prism-2" x1="15" y1="22" x2="35" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00E655" />
            <stop offset="1" stopColor="#00B4D8" />
          </linearGradient>
        </defs>

        {/* Sleek dark cinema squircle */}
        <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#cine-shell)" stroke="url(#cine-rim)" strokeWidth="1.75" />

        {/* Subtle projector glow */}
        <circle cx="24" cy="24" r="14" fill="#FF2E54" fillOpacity="0.08" />

        {/* Dual-layered studio Play Prism (anamorphic light refraction look) */}
        <path
          d="M17 13.8C17 12.6 18.3 11.9 19.3 12.5L34.2 21.7C35.2 22.3 35.2 23.7 34.2 24.3L19.3 33.5C18.3 34.1 17 33.4 17 32.2V13.8Z"
          fill="url(#cine-prism-1)"
        />
        <path
          d="M17 22.2L29.6 25.2L19.3 33.5C18.3 34.1 17 33.4 17 32.2V22.2Z"
          fill="url(#cine-prism-2)"
          fillOpacity="0.88"
        />
        {/* Crisp inner light highlight */}
        <path
          d="M19 15.8L30.5 23L19 30.2V15.8Z"
          fill="white"
          fillOpacity="0.16"
        />
      </svg>

      <span className="flex flex-col justify-center leading-none">
        <span
          className={`flex items-baseline gap-1.5 font-black tracking-tight ${
            size === 'sm' ? 'text-[17px]' : 'text-xl sm:text-[23px]'
          }`}
        >
          <span className="text-white">RẠP PHIM</span>
          <span className="bg-gradient-to-r from-[#FF3B5C] via-[#FF8A00] to-[#00E655] bg-clip-text text-transparent">
            4K
          </span>
        </span>
        <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-slate-400">
          Design by Văn Lực
        </span>
      </span>
    </Link>
  );
}

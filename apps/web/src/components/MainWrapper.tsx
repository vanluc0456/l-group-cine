'use client';

import { usePathname } from 'next/navigation';

export function MainWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === '/';

  if (isHome) {
    return <main className="min-h-screen pb-16">{children}</main>;
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-32 sm:px-6">
      {children}
    </main>
  );
}

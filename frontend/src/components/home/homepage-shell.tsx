'use client';

import { usePathname } from 'next/navigation';

/**
 * Keep the cinematic palette local to the homepage, including its shared chrome.
 * `data-cinematic-surface` opts the page in to the cinematic rules of cinematic.css.
 */
export function HomepageShell({ children }: { children: React.ReactNode }) {
  const isHomepage = usePathname() === '/';
  return (
    <div
      data-cinematic-surface=""
      className={isHomepage ? 'homepage-cinematic homepage-shell bg-bg text-ink' : 'cinematic-interior bg-bg text-ink'}
    >
      {children}
    </div>
  );
}

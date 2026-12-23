'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useCompare } from '@/lib/compare';
import { useFavorites } from '@/lib/favorites';

const iconLink =
  'focus-ring relative flex h-11 w-11 shrink-0 items-center justify-center rounded-btn border border-line text-ink transition-colors hover:border-line-hover';
const countBadge =
  'absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[0.6875rem] font-semibold text-bg';

/** Saved cars in the header; hidden until the browser state is read and while empty. */
export function FavoritesLink() {
  const t = useTranslations('nav');
  const { slugs, ready } = useFavorites();
  if (!ready || slugs.length === 0) return null;
  return (
    <Link href="/favorites" aria-label={`${t('favorites')} (${slugs.length})`} className={iconLink}>
      <svg viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden className="h-[18px] w-[18px] fill-transparent stroke-current">
        <path d="M12 21c-4.8-3.6-8-6.7-8-10.2C4 8 6 6 8.5 6c1.4 0 2.7.7 3.5 1.8C12.8 6.7 14.1 6 15.5 6 18 6 20 8 20 10.8c0 3.5-3.2 6.6-8 10.2z" />
      </svg>
      <span aria-hidden className={countBadge}>
        {slugs.length}
      </span>
    </Link>
  );
}

/** Compared cars in the header; same visibility rule as the favorites link. */
export function CompareLink() {
  const t = useTranslations('compare');
  const { slugs, ready } = useCompare();
  if (!ready || slugs.length === 0) return null;
  return (
    <Link href="/compare" aria-label={`${t('open')} (${slugs.length})`} className={iconLink}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className="h-[18px] w-[18px]">
        <path d="M7 4v16M7 4 4 8m3-4 3 4M17 20V4m0 16 3-4m-3 4-3-4" />
      </svg>
      <span aria-hidden className={countBadge}>
        {slugs.length}
      </span>
    </Link>
  );
}

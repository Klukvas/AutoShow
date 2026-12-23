'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { MAX_COMPARE, useCompare } from '@/lib/compare';

/**
 * How many cars wait for comparison (of the shared limit), with the way to the compare
 * page and a clear button. Hidden when empty and on the compare page itself; on a car
 * page it sits above that page's mobile call bar.
 */
export function CompareTray() {
  const t = useTranslations('compare');
  const pathname = usePathname();
  const { slugs, ready, clear } = useCompare();
  if (!ready || slugs.length === 0 || pathname === '/compare') return null;
  const isCarPage = pathname.startsWith('/cars/');

  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4',
        isCarPage ? 'bottom-[calc(88px+env(safe-area-inset-bottom))] lg:bottom-4' : 'bottom-[max(1rem,env(safe-area-inset-bottom))]',
      )}
    >
      <div
        role="region"
        aria-label={t('title')}
        className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-3 rounded-card border border-line-strong bg-surface px-4 py-2.5 shadow-panel"
      >
        <span className="text-sub font-semibold text-ink" aria-live="polite">
          {t('trayCount', { count: slugs.length, max: MAX_COMPARE })}
        </span>
        <Link
          href="/compare"
          className="focus-ring inline-flex min-h-10 items-center rounded-btn bg-lot-gold px-4 text-sub font-semibold text-surface hover:bg-lot-gold/90"
        >
          {t('open')}
        </Link>
        <button
          type="button"
          onClick={clear}
          className="focus-ring inline-flex min-h-10 items-center rounded-btn px-2 text-sub font-semibold text-ink-2 hover:text-ink"
        >
          {t('clear')}
        </button>
      </div>
    </div>
  );
}

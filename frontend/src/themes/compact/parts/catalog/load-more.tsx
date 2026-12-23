'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { MAX_PAGES, buildNextStack, nextFanOut, readCursorStack } from '@/lib/catalog-cursor';
import { cn } from '@/lib/cn';
import { quietButton } from '../ui/styles';

/**
 * Cursor pagination that appends pages: `cursor` is the page being added and `stack`
 * the trail before it (always written, even empty, which switches the page into
 * accumulation). The button is not rendered when the next click would exceed the
 * MAX_PAGES request budget, so no shown page can drop out of the list. Pending is
 * `aria-disabled`, not `disabled`, so keyboard focus stays on the button. Scrolling to
 * the new batch belongs to CatalogNewBatchScroller, which outlives this button.
 */
export function LoadMore({ nextCursor }: { nextCursor: string }) {
  const t = useTranslations('catalog');
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  // Every repeated `stack` param, as the server reads them.
  const stackParams = searchParams.getAll('stack');
  const stack = readCursorStack({ stack: stackParams.length > 0 ? stackParams : undefined });
  const current = searchParams.get('cursor') ?? undefined;

  if (nextFanOut(stack, current) > MAX_PAGES) return null;

  const loadMore = () => {
    if (isPending) return;
    const next = new URLSearchParams(searchParams.toString());
    next.set('cursor', nextCursor);
    next.set('stack', buildNextStack(stack, current).join(','));
    startTransition(() => router.push(`/cars?${next.toString()}`, { scroll: false }));
  };

  return (
    <button
      type="button"
      onClick={loadMore}
      aria-disabled={isPending}
      className={cn(quietButton, 'min-w-[220px]', isPending && 'pointer-events-none opacity-60')}
    >
      {isPending ? t('loading') : t('loadMore')}
    </button>
  );
}

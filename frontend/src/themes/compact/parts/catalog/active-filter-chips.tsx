'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { underlinedLink } from '../ui/styles';
import { activeFilters, catalogHrefWithout } from './active-filters';
import { chipLabel, type ChipDirectories } from './chip-labels';

const chipClass =
  'focus-ring group inline-flex min-h-11 max-w-full items-center gap-2 rounded-chip border border-line-strong bg-surface px-3 text-sub text-ink transition-colors hover:border-lot-gold';

/**
 * Every value the URL filters by, each removable on its own, so nothing narrows the
 * results unseen (search text, options and tags from links, model sets, legacy keys).
 */
export function ActiveFilterChips({ directories }: { directories: ChipDirectories }) {
  const params = useSearchParams();
  const locale = useLocale();
  const tCatalog = useTranslations('catalog');
  const tCompact = useTranslations('compact.catalog');
  const filters = activeFilters(params);
  if (filters.length === 0) return null;
  const text = {
    directories,
    locale,
    catalog: (key: string) => tCatalog(key),
    hasCatalog: (key: string) => tCatalog.has(key),
    compact: (key: string, values?: Record<string, string>) => tCompact(key, values),
  };

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2" aria-label={tCompact('activeFilters')} role="group">
      {filters.map((filter, index) => {
        const label = chipLabel(filter, text);
        return (
          <Link
            key={`${filter.key}=${filter.value}#${index}`}
            href={catalogHrefWithout(params, filter)}
            scroll={false}
            aria-label={tCompact('removeFilter', { filter: label })}
            className={chipClass}
          >
            <span className="min-w-0 truncate">{label}</span>
            <span aria-hidden className="text-ink-2 group-hover:text-lot-gold">
              ×
            </span>
          </Link>
        );
      })}
      <Link href="/cars" className={cn(underlinedLink, 'ml-1 inline-flex min-h-11 items-center text-sub')}>
        {tCompact('resetAll')}
      </Link>
    </div>
  );
}

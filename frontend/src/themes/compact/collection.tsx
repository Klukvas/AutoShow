import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { CollectionProps } from '../contract';
import { InventoryCard } from './inventory-card';
import { CatalogBreadcrumbs } from './parts/catalog/breadcrumbs';
import { outlineButton, pageContainer, pageTitle } from './parts/ui/styles';

const PRIORITY_CARDS = 3;
const GRID_SIZES = '(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw';

/** A curated selection: its story, its cars, and the way into the full filters. */
export function Collection({ model }: CollectionProps) {
  const tc = useTranslations('compact.catalog');
  const { preset, items, t } = model;
  const allFilters = (
    <Link href={model.catalogHref} className={outlineButton}>
      {t('collectionAllFilters')}
    </Link>
  );

  return (
    <div className={cn(pageContainer, 'pb-20 pt-8 md:pt-10')}>
      <CatalogBreadcrumbs current={preset.titleUk} />
      <header className="compact-frame mb-10 mt-6 flex flex-col gap-4 border-b border-line pb-8">
        <p className="text-sub font-semibold uppercase tracking-[0.12em] text-lot-gold">{tc('collectionEyebrow')}</p>
        <h1 className={pageTitle}>
          {preset.emoji && (
            <span aria-hidden className="mr-3">
              {preset.emoji}
            </span>
          )}
          {preset.titleUk}
        </h1>
        {preset.descriptionUk && <p className="max-w-[60ch] text-[1.0625rem] leading-relaxed text-ink-2">{preset.descriptionUk}</p>}
      </header>
      {items.length === 0 ? (
        <div className="compact-frame flex flex-col items-start gap-5 rounded-card border border-line bg-surface px-6 py-10">
          <p className="text-body-md text-ink-2">{t('empty')}</p>
          {allFilters}
        </div>
      ) : (
        <>
          <ul className="grid list-none gap-x-6 gap-y-10 p-0 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((listing, idx) => (
              <li key={listing.id} className="min-w-0">
                <InventoryCard
                  listing={listing}
                  priority={idx < PRIORITY_CARDS}
                  sizes={GRID_SIZES}
                  baseCurrency={model.baseCurrency}
                />
              </li>
            ))}
          </ul>
          <div className="mt-12 flex justify-center border-t border-line pt-10">{allFilters}</div>
        </>
      )}
    </div>
  );
}

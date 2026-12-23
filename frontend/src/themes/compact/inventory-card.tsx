import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { catalogLabel } from '@/lib/catalog-label';
import { formatMoney, formatMileage, formatYear } from '@/lib/format';
import type { InventoryCardProps } from '../contract';
import { CarPhoto, orderedImages } from './parts/card/car-photo';
import { SavedCarToggles } from './parts/card/saved-car-toggles';

const DEFAULT_SIZES = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';

/**
 * Compact card of the Quiz theme: photo, name and price on one line, then
 * year · mileage · fuel. The whole card is one link (its title stretched over it); the
 * save and compare toggles sit above that link.
 */
export function InventoryCard({ listing, priority, sizes = DEFAULT_SIZES, baseCurrency }: InventoryCardProps) {
  const t = useTranslations('listing');
  const locale = useLocale();
  const price = formatMoney(
    baseCurrency ? listing.price.normalized : listing.price.amount,
    baseCurrency ?? listing.price.currency,
  );
  const facts = [
    formatYear(listing.year),
    formatMileage(listing.mileageKm, locale),
    catalogLabel(listing.fuelType, locale),
  ].filter(Boolean);
  const isUnavailable = listing.status !== 'published';

  return (
    <article className="group relative flex h-full min-w-0 flex-col">
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
        <CarPhoto media={orderedImages(listing.media)[0]} alt={listing.title} sizes={sizes} priority={priority} />
        {isUnavailable && (
          <span className="absolute left-2 top-2 z-10 rounded-chip bg-ink px-2.5 py-1 text-[0.75rem] font-semibold text-bg">
            {t(listing.status === 'reserved' ? 'statusReserved' : 'statusSold')}
          </span>
        )}
        <SavedCarToggles slug={listing.slug} title={listing.title} className="absolute right-2 top-2" />
      </div>
      <div className="flex flex-1 flex-col gap-1 pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="min-w-0 text-[1.0625rem] font-semibold leading-snug text-ink">
            <Link
              href={`/cars/${listing.slug}`}
              className="focus-ring rounded-chip after:absolute after:inset-0 after:content-[''] hover:underline hover:decoration-lot-gold hover:underline-offset-4"
            >
              {listing.title}
            </Link>
          </h3>
          <p className="tabular shrink-0 text-[1.0625rem] font-semibold text-ink">{price}</p>
        </div>
        <p className="text-sub text-ink-2">{facts.join(' · ')}</p>
        {listing.price.priceDrop && (
          <p className="text-sub font-semibold text-ok">
            {t('priceDropped')} ↓{listing.price.priceDrop.dropPct}%
          </p>
        )}
      </div>
    </article>
  );
}

import { useTranslations } from 'next-intl';
import { ListingCard } from '@/components/listing/listing-card';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Currency, PublicListing } from '@/lib/api/types';

interface SimilarCarsProps {
  /** The listing model's `similar`: already filtered and capped. */
  items: readonly PublicListing[];
  baseCurrency?: Currency;
}

/** "Схожі авто": renders nothing when the catalog has no siblings. */
export function SimilarCars({ items, baseCurrency }: SimilarCarsProps) {
  const t = useTranslations('listing');
  if (items.length === 0) return null;

  return (
    <section className="mt-12">
      <SectionHeading title={t('similarTitle')} />
      <div className="mt-6 grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <ListingCard key={item.id} listing={item} baseCurrency={baseCurrency} />
        ))}
      </div>
    </section>
  );
}

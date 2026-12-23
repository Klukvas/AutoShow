import { useTranslations } from 'next-intl';
import type { ListingModel } from '@/lib/storefront/listing-model';
import { InventoryCard } from '../../inventory-card';
import { sectionTitle } from '../ui/styles';

/** Other cars like this one, in the theme's own card. */
export function SimilarCars({ model }: { model: ListingModel }) {
  const t = useTranslations('listing');
  if (model.similar.length === 0) return null;
  return (
    <section aria-labelledby="compact-similar-title" className="mt-16 border-t border-line pt-10">
      <h2 id="compact-similar-title" className={sectionTitle}>
        {t('similarTitle')}
      </h2>
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {model.similar.map((car) => (
          <li key={car.id} className="min-w-0">
            <InventoryCard listing={car} baseCurrency={model.baseCurrency} />
          </li>
        ))}
      </ul>
    </section>
  );
}

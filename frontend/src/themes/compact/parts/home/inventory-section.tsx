import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { InventoryCardComponent } from '../../../contract';
import type { Currency, PublicListing } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { SectionHeader } from '../ui/section-header';
import { pageContainer, underlinedLink } from '../ui/styles';

type InventorySectionProps = Readonly<{
  inventory: readonly PublicListing[];
  featured: PublicListing | null;
  baseCurrency: Currency | undefined;
  InventoryCard: InventoryCardComponent;
}>;

const MOBILE_CARDS = 3;
const roundDown = (count: number, columns: number) => (count < columns ? count : count - (count % columns));

/**
 * Which cards each layout shows, so no row is left with a hole: three on phones (the
 * catalogue is one link away), a multiple of two in two columns, of three in three.
 */
function cardVisibility(count: number) {
  const tabletCount = roundDown(count, 2);
  const desktopCount = roundDown(count, 3);
  return (index: number) =>
    cn(
      index < MOBILE_CARDS ? 'block' : 'hidden',
      index < tabletCount ? 'sm:block' : 'sm:hidden',
      index < desktopCount ? 'lg:block' : 'lg:hidden',
    );
}

/**
 * "Meet our cars": the current inventory. The featured car of the hero moves to the
 * end, so the first card is not the car the visitor has just seen.
 */
export function InventorySection({ inventory, featured, baseCurrency, InventoryCard }: InventorySectionProps) {
  const t = useTranslations('compact.home');
  if (inventory.length === 0) return null;
  const others = inventory.filter((listing) => listing.id !== featured?.id);
  const ordered = others.length === inventory.length || !featured ? inventory : [...others, featured];
  const visibility = cardVisibility(ordered.length);

  return (
    <section aria-labelledby="compact-inventory-title" className={cn(pageContainer, 'pt-12 md:pt-16')}>
      <SectionHeader
        title={t('inventoryTitle')}
        titleId="compact-inventory-title"
        action={
          <Link href="/cars" className={cn(underlinedLink, 'text-body-md font-medium')}>
            {t('fullCatalog')} <span aria-hidden>↗</span>
          </Link>
        }
      />
      <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map((listing, index) => (
          <div key={listing.id} className={cn('min-w-0', visibility(index))}>
            <InventoryCard listing={listing} priority={index < 3} baseCurrency={baseCurrency} />
          </div>
        ))}
      </div>
    </section>
  );
}

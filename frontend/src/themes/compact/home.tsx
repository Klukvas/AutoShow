import type { HomeProps } from '../contract';
import { CollectionsList } from './parts/home/collections-list';
import { Hero } from './parts/home/hero';
import { InventorySection } from './parts/home/inventory-section';
import { PackagesList } from './parts/home/packages-list';
import { ReviewsList } from './parts/home/reviews-list';
import { SellSection } from './parts/home/sell-section';

/**
 * Quiz home: the split hero with the finder, the inventory, collections, reviews (only
 * where the installation enables them), placement packages and the seller's journey.
 */
export function Home({ model, InventoryCard }: HomeProps) {
  const { installation, branding, hero, inventory, collections, reviews, packages } = model;
  return (
    <>
      <Hero model={model} />
      <InventorySection
        inventory={inventory}
        featured={hero}
        baseCurrency={branding?.defaultCurrency}
        InventoryCard={InventoryCard}
      />
      <CollectionsList collections={collections} />
      {installation.features.reviews && <ReviewsList reviews={reviews} />}
      <PackagesList packages={packages} />
      <SellSection packages={packages} />
    </>
  );
}

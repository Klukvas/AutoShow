import { LEAD_FORM_ID } from '@/lib/storefront-behavior/events';
import type { ListingProps } from '../contract';
import { LeadForm } from './parts/lead/lead-form';
import { CreditCalculator } from './parts/listing/credit-calculator';
import { Gallery } from './parts/listing/gallery';
import { ListingDetails } from './parts/listing/listing-details';
import { ListingHeader } from './parts/listing/listing-header';
import { MobileCallBar } from './parts/listing/mobile-call-bar';
import { PricePanel } from './parts/listing/price-panel';
import { SimilarCars } from './parts/listing/similar-cars';
import { pageContainer } from './parts/ui/styles';

/**
 * One car: photos and the facts on the left, price and contact pinned on the right
 * from desktop up. Credit and lead forms appear only while the car still takes leads.
 */
export function Listing({ model }: ListingProps) {
  const { listing, acceptsLeads } = model;
  return (
    <div className={`${pageContainer} pb-28 pt-6 md:pt-10 lg:pb-20`}>
      <ListingHeader model={model} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
        <div className="flex min-w-0 flex-col gap-12">
          <Gallery media={listing.media} title={listing.title} />
          <div className="lg:hidden">
            <PricePanel model={model} />
          </div>
          <ListingDetails listing={listing} />
          {acceptsLeads && (
            <CreditCalculator listingId={listing.id} priceAmount={listing.price.amount} currency={listing.price.currency} />
          )}
          {acceptsLeads && (
            <section id={LEAD_FORM_ID} className="scroll-mt-24">
              <LeadForm listingId={listing.id} variant="callback" />
            </section>
          )}
        </div>
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <PricePanel model={model} />
          </div>
        </aside>
      </div>
      <SimilarCars model={model} />
      <MobileCallBar model={model} />
    </div>
  );
}

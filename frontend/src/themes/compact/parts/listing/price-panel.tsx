import { useTranslations } from 'next-intl';
import { DemoNotice } from '@/components/installation/demo-notice';
import type { ListingModel } from '@/lib/storefront/listing-model';
import { cn } from '@/lib/cn';
import { hoursLines } from '@/lib/working-hours';
import { LeadCta } from '../lead/lead-cta';
import { outlineButton, quietButton, signatureButton } from '../ui/styles';
import { sellerContact } from './seller-contact';

/**
 * Price and how to reach the seller. A consignment car routes the call to its owner
 * and hides the showroom hours; a car that takes no leads keeps only the call.
 */
export function PricePanel({ model }: { model: ListingModel }) {
  const t = useTranslations('listing');
  const { listing, branding, price, priceNote, acceptsLeads } = model;
  const contact = sellerContact(listing, branding);
  const sellerLine = contact.isPrivateSeller
    ? t('sellerPrivate', { name: listing.seller.name ?? t('sellerPrivateFallback') })
    : t('sellerDealer', { name: branding?.displayName ?? 'AutoFlow' });
  const hours = contact.isPrivateSeller ? [] : hoursLines(branding?.workingHours);

  return (
    <div className="border-t-2 border-ink pt-5">
      <p className="tabular font-heading text-[2.25rem] font-semibold leading-none text-ink">{price}</p>
      {priceNote && <p className="mt-2 text-body-md text-ink-2">{priceNote}</p>}
      {listing.price.priceDrop && (
        <p className="mt-1 text-sub font-semibold text-ok">
          {t('priceDropped')} ↓{listing.price.priceDrop.dropPct}%
        </p>
      )}
      <p className="mt-3 text-body-md font-semibold text-ink-2">{sellerLine}</p>
      <div className="mt-3">
        <DemoNotice variant="listing" />
      </div>
      <div className="mt-5 flex flex-col gap-2.5">
        {acceptsLeads && (
          <>
            <LeadCta type="callback" className={cn(signatureButton, 'min-h-12 w-full')}>
              {t('messageCta')}
            </LeadCta>
            <LeadCta type="test_drive" className={cn(outlineButton, 'min-h-12 w-full')}>
              {t('testDriveCta')}
            </LeadCta>
          </>
        )}
        {contact.phoneHref && (
          <a href={contact.phoneHref} className={cn(quietButton, 'min-h-12 w-full')}>
            {t('callCta')}
            <span className="tabular font-normal text-ink-2">{contact.phone}</span>
          </a>
        )}
      </div>
      {hours.length > 0 && (
        <ul className="mt-5 space-y-1 border-t border-line pt-4 text-sub text-ink-2">
          {hours.map((line) => (
            <li key={line} className="tabular">
              {line}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

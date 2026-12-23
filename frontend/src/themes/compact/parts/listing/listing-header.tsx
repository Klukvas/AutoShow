import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { ListingModel } from '@/lib/storefront/listing-model';
import { cn } from '@/lib/cn';
import { SavedCarToggles } from '../card/saved-car-toggles';
import { pageTitle } from '../ui/styles';
import { ShareAction } from './share-action';

const BADGE_TONE = {
  available: 'border-ok/40 bg-ok-bg text-ok',
  reserved: 'border-warn-strong text-warn-strong',
  sold: 'border-danger-line bg-danger-bg text-danger',
} as const;

/** Breadcrumbs, the page's one h1, availability, the short facts line and the car's save, compare and share actions. */
export function ListingHeader({ model }: { model: ListingModel }) {
  const t = useTranslations('listing');
  const tCompact = useTranslations('compact.listing');
  const { listing, breadcrumbs, availability, availabilityLabel, subLine } = model;
  return (
    <div className="min-w-0">
      <nav aria-label={tCompact('breadcrumbLabel')} className="text-sub text-ink-2">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {breadcrumbs.map((crumb, index) => (
            <li key={crumb.label} className="flex min-w-0 items-center gap-2">
              {index > 0 && <span aria-hidden>/</span>}
              {crumb.href ? (
                <Link href={crumb.href} className="focus-ring rounded-chip hover:text-ink hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-ink">
                  {crumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <h1 className={cn(pageTitle, 'mt-4')}>{listing.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-body-md text-ink-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-chip border px-2.5 py-0.5 text-sub font-semibold',
            BADGE_TONE[availability],
          )}
        >
          <span aria-hidden>●</span>
          {availabilityLabel}
        </span>
        <span>{subLine}</span>
        <span className="text-sub">{t('viewsCount', { count: listing.viewsCount })}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-start gap-2">
        <SavedCarToggles slug={listing.slug} title={listing.title} variant="labelled" />
        <ShareAction title={listing.title} />
      </div>
    </div>
  );
}

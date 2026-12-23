import { useLocale, useTranslations } from 'next-intl';
import type { PublicListing } from '@/lib/api/types';
import { catalogLabel } from '@/lib/catalog-label';
import { formatEngineVolume, formatMileage, formatPowerHp, formatYear } from '@/lib/format';

const OPTION_CATEGORIES = ['comfort', 'safety', 'multimedia', 'interior', 'exterior', 'other'] as const;
const detailTitle = 'font-heading text-[1.5rem] font-semibold text-ink';

/** Specifications, labels, equipment and the dealer's description, each under a rule. */
export function ListingDetails({ listing }: { listing: PublicListing }) {
  const t = useTranslations('listing');
  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="compact-specs-title">
        <h2 id="compact-specs-title" className={detailTitle}>
          {t('specsTitle')}
        </h2>
        <SpecList listing={listing} />
      </section>
      {listing.tags.length > 0 && (
        <section aria-labelledby="compact-tags-title">
          <h2 id="compact-tags-title" className={detailTitle}>
            {t('tagsTitle')}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {listing.tags.map((tag) => (
              <li key={tag.slug} className="rounded-chip border border-line-strong px-2.5 py-1 text-sub font-semibold text-ink-2">
                {tag.nameUk}
              </li>
            ))}
          </ul>
        </section>
      )}
      {listing.options.length > 0 && <OptionGroups options={listing.options} />}
      {listing.description && (
        <section aria-labelledby="compact-description-title">
          <h2 id="compact-description-title" className={detailTitle}>
            {t('descriptionTitle')}
          </h2>
          <p className="mt-4 max-w-[680px] whitespace-pre-wrap text-[1.0625rem] leading-[1.75] text-ink-2">
            {listing.description}
          </p>
        </section>
      )}
    </div>
  );
}

function SpecList({ listing }: { listing: PublicListing }) {
  const t = useTranslations('listing');
  const locale = useLocale();
  const engine = [
    listing.engineVolumeL ? formatEngineVolume(listing.engineVolumeL, locale) : null,
    catalogLabel(listing.fuelType, locale).toLowerCase() || null,
  ]
    .filter(Boolean)
    .join(', ');
  const rows = [
    { term: t('specYear'), value: formatYear(listing.year) },
    { term: t('specMileage'), value: formatMileage(listing.mileageKm, locale) },
    { term: t('specEngine'), value: engine },
    { term: t('specPower'), value: listing.powerHp ? formatPowerHp(listing.powerHp, locale) : '' },
    { term: t('specGearbox'), value: catalogLabel(listing.transmission, locale) },
    { term: t('specDrive'), value: catalogLabel(listing.driveType, locale) },
    { term: t('specBody'), value: catalogLabel(listing.bodyType, locale) },
    { term: t('specColor'), value: catalogLabel(listing.color, locale) },
    { term: t('specOwners'), value: String(listing.ownersCount) },
    { term: t('specVin'), value: listing.vin ?? '' },
  ].filter((row) => row.value);
  return (
    <dl className="mt-4 grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
      {rows.map((row) => (
        <div key={row.term} className="flex min-w-0 items-baseline justify-between gap-4 border-b border-line py-3">
          <dt className="text-body-md text-ink-2">{row.term}</dt>
          <dd className="tabular min-w-0 text-right text-body-md font-semibold text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function OptionGroups({ options }: { options: PublicListing['options'] }) {
  const t = useTranslations('listing');
  const categoryOf = (category: string) =>
    (OPTION_CATEGORIES as readonly string[]).includes(category) ? category : 'other';
  const groups = OPTION_CATEGORIES.map((category) => ({
    category,
    items: options.filter((option) => categoryOf(option.category) === category),
  })).filter((group) => group.items.length > 0);
  return (
    <section aria-labelledby="compact-options-title">
      <h2 id="compact-options-title" className={detailTitle}>
        {t('optionsTitle')}
      </h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        {groups.map(({ category, items }) => (
          <div key={category} className="min-w-0">
            <h3 className="text-sub font-semibold uppercase tracking-[0.12em] text-ink-2">
              {t(`optionCategories.${category}`)}
            </h3>
            <ul className="mt-2 space-y-1.5 text-body-md text-ink">
              {items.map((option) => (
                <li key={option.slug} className="flex gap-2">
                  <span aria-hidden className="text-lot-gold">
                    —
                  </span>
                  {option.nameUk}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

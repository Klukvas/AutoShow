import { useTranslations } from 'next-intl';
import type { PublicPlacementPackage } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/format';
import { PackagePickLink } from '../lead/package-pick-link';
import { SectionHeader } from '../ui/section-header';
import { pageContainer } from '../ui/styles';

/**
 * Paid placement for owners who sell by themselves. Not rendered without published
 * packages; a pick preselects the package in the sell form below.
 */
export function PackagesList({ packages }: { packages: readonly PublicPlacementPackage[] }) {
  const t = useTranslations('home.packages');
  const tChannel = useTranslations('placementChannels');
  if (packages.length === 0) return null;
  return (
    <section id="packages" aria-labelledby="compact-packages-title" className={cn(pageContainer, 'pt-16 md:pt-20')}>
      <SectionHeader title={t('title')} titleId="compact-packages-title" />
      <p className="mt-2 max-w-[620px] text-body-md text-ink-2">{t('subtitle')}</p>
      <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => (
          <li
            key={pkg.id}
            className={cn('flex min-w-0 flex-col gap-4 border-t-2 pt-5', pkg.isFeatured ? 'border-lot-gold' : 'border-ink')}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-heading text-[1.375rem] font-semibold text-ink">{pkg.title}</h3>
              {pkg.isFeatured && (
                <span className="shrink-0 rounded-chip border border-lot-gold px-2 py-0.5 text-[0.75rem] font-semibold text-lot-gold">
                  {t('featured')}
                </span>
              )}
            </div>
            <p className="tabular text-[1.5rem] font-semibold text-ink">{formatMoney(pkg.priceUah, 'UAH')}</p>
            {pkg.description && <p className="text-body-md text-ink-2">{pkg.description}</p>}
            {pkg.channels.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {pkg.channels.map((channel) => (
                  <li key={channel} className="rounded-chip border border-line px-2 py-0.5 text-sub text-ink-2">
                    {tChannel(channel)}
                  </li>
                ))}
              </ul>
            )}
            {pkg.features.length > 0 && (
              <ul className="space-y-1.5 text-body-md text-ink-2">
                {pkg.features.map((feature, index) => (
                  <li key={`${index}:${feature}`} className="flex gap-2">
                    <span aria-hidden className="text-lot-gold">
                      —
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            )}
            <PackagePickLink packageId={pkg.id} label={t('pick')} ariaLabel={t('pickLabel', { title: pkg.title })} />
          </li>
        ))}
      </ul>
    </section>
  );
}

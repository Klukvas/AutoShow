import Link from 'next/link';
import type { AboutModel } from '@/lib/storefront/about-model';
import { cn } from '@/lib/cn';
import { SectionHeader } from '../ui/section-header';
import { outlineButton, pageContainer, signatureButton } from '../ui/styles';

type AboutSectionProps = { model: AboutModel };

/** How the dealer works: the principles as a numbered, ruled list. */
export function PrinciplesSection({ model }: AboutSectionProps) {
  const { t, principles } = model;
  return (
    <section aria-labelledby="compact-about-how" className={cn(pageContainer, 'pt-14 md:pt-20')}>
      <SectionHeader title={t('howTitle')} titleId="compact-about-how" />
      <ol className="mt-6 grid border-t border-line md:grid-cols-2">
        {principles.map((principle, index) => (
          <li key={principle.key} className="flex min-w-0 gap-5 border-b border-line py-6 md:pr-8">
            <span
              aria-hidden
              className="tabular font-heading text-[1.75rem] font-semibold leading-none text-lot-gold"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-[1.375rem] font-semibold text-ink">
                {principle.title}
              </h3>
              <p className="mt-2 text-body-md text-ink-2">{principle.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Address and opening hours; the caller renders it only when one of them exists. */
export function ShowroomSection({ model }: AboutSectionProps) {
  const { t, branding, hours } = model;
  return (
    <section
      aria-labelledby="compact-about-showroom"
      className={cn(pageContainer, 'pt-14 md:pt-20')}
    >
      <SectionHeader title={t('showroom')} titleId="compact-about-showroom" />
      <div className="mt-6 grid gap-8 border-t border-line pt-6 md:grid-cols-2">
        {branding?.address && (
          <div className="min-w-0">
            <h3 className="text-sub font-semibold uppercase tracking-[0.12em] text-ink-2">
              {t('addressTitle')}
            </h3>
            <p className="mt-3 font-heading text-[1.375rem] font-semibold text-ink">
              {branding.address}
            </p>
          </div>
        )}
        {hours.length > 0 && (
          <div className="min-w-0">
            <h3 className="text-sub font-semibold uppercase tracking-[0.12em] text-ink-2">
              {t('hours')}
            </h3>
            <ul className="mt-3 space-y-1.5">
              {hours.map((line) => (
                <li key={line} className="tabular text-body-md text-ink">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/** The way on: the catalogue first, the contacts second. */
export function AboutCta({ model }: AboutSectionProps) {
  const { t } = model;
  return (
    <section
      aria-labelledby="compact-about-cta"
      className="mt-16 border-y border-line bg-surface-2 md:mt-20"
    >
      <div
        className={cn(
          pageContainer,
          'flex flex-col items-start gap-6 py-12 md:flex-row md:items-center md:justify-between',
        )}
      >
        <div className="min-w-0">
          <h2
            id="compact-about-cta"
            className="font-heading text-[1.75rem] font-semibold text-ink md:text-[2.125rem]"
          >
            {t('ctaTitle')}
          </h2>
          <p className="mt-2 max-w-[520px] text-body-md text-ink-2">{t('ctaBody')}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/cars" className={signatureButton}>
            {t('ctaPrimary')}
          </Link>
          <Link href="/contacts" className={outlineButton}>
            {t('ctaSecondary')}
          </Link>
        </div>
      </div>
    </section>
  );
}

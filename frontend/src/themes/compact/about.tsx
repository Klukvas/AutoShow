import type { AboutProps } from '../contract';
import { cn } from '@/lib/cn';
import { SectionHeader } from './parts/ui/section-header';
import { AboutCta, PrinciplesSection, ShowroomSection } from './parts/pages/about-sections';
import { pageContainer, pageTitle } from './parts/ui/styles';

/**
 * The dealer's story: headline and introduction, who they are, how they work (the
 * principles as a numbered, ruled list), the showroom when its data exists, and the
 * way on to the catalogue or the contacts.
 */
export function About({ model }: AboutProps) {
  const { t, branding, headline, hours } = model;
  const hasShowroom = Boolean(branding?.address) || hours.length > 0;
  return (
    <>
      <section className="border-b border-line">
        <div className={cn(pageContainer, 'py-12 md:py-20')}>
          <p className="text-sub font-semibold uppercase tracking-[0.12em] text-lot-gold">
            {t('title')}
          </p>
          <h1 className={cn(pageTitle, 'mt-4 max-w-[900px]')}>{headline}</h1>
          <p className="mt-5 max-w-[640px] text-[1.0625rem] leading-relaxed text-ink-2">
            {t('lead')}
          </p>
        </div>
      </section>

      <section
        aria-labelledby="compact-about-who"
        className={cn(
          pageContainer,
          'grid gap-8 pt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-16',
        )}
      >
        <SectionHeader title={t('whoTitle')} titleId="compact-about-who" />
        <p className="max-w-[680px] text-[1.0625rem] leading-relaxed text-ink-2">{t('whoBody')}</p>
      </section>

      <PrinciplesSection model={model} />
      {hasShowroom && <ShowroomSection model={model} />}
      <AboutCta model={model} />
    </>
  );
}

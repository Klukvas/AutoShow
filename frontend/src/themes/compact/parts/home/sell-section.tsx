import { useTranslations } from 'next-intl';
import { SellCarCopy } from '@/components/installation/demo-notice';
import type { PublicPlacementPackage } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { SELL_FORM_ID } from '@/lib/storefront-behavior/events';
import { SellForm } from '../lead/sell-form';
import { pageContainer, sectionTitle } from '../ui/styles';

/**
 * The seller's journey, at `/#sell` (the header and the tariffs link here): three steps
 * and the consignment form. The demo installation replaces the first step's promise.
 */
export function SellSection({ packages }: { packages: PublicPlacementPackage[] }) {
  const t = useTranslations('sell');
  const steps = [
    { title: t('step1Title'), body: <SellCarCopy step>{t('step1Body')}</SellCarCopy> },
    { title: t('step2Title'), body: t('step2Body') },
    { title: t('step3Title'), body: t('step3Body') },
  ];
  return (
    <section id="sell" aria-labelledby="compact-sell-title" className="mt-16 border-t border-line bg-surface-2 md:mt-20">
      <div className={cn(pageContainer, 'grid gap-10 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16')}>
        <div className="min-w-0">
          <p className="text-sub font-semibold uppercase tracking-[0.12em] text-lot-gold">{t('eyebrow')}</p>
          <h2 id="compact-sell-title" className={cn(sectionTitle, 'mt-3')}>
            {t('title')}
          </h2>
          <p className="mt-3 max-w-[460px] text-body-md text-ink-2">{t('subtitle')}</p>
          <ol className="mt-8 space-y-5">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4 border-t border-line pt-4">
                <span aria-hidden className="tabular font-heading text-[1.5rem] font-semibold leading-none text-lot-gold">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-body-md font-semibold text-ink">{step.title}</h3>
                  <p className="mt-0.5 text-body-md text-ink-2">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div id={SELL_FORM_ID} className="min-w-0 scroll-mt-24 rounded-card border border-line bg-surface p-5 md:p-8">
          <h3 className="font-heading text-[1.5rem] font-semibold text-ink">{t('formTitle')}</h3>
          <SellCarCopy>
            <p className="mb-5 mt-1 text-body-md text-ink-2">{t('formSubtitle')}</p>
          </SellCarCopy>
          <div className="mt-4">
            <SellForm packages={packages} />
          </div>
        </div>
      </div>
    </section>
  );
}

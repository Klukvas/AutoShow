'use client';

import { useTranslations } from 'next-intl';
import { DemoForm, DemoSuccess } from '@/components/installation/demo-notice';
import { useDemoDisclaimer } from '@/components/installation/demo-provider';
import type { Currency } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/format';
import { useCreditCalculator } from '@/lib/storefront-behavior/use-credit-calculator';
import { Field, Honeypot } from '../ui/field';
import { outlineButton, signatureButton } from '../ui/styles';
import { SubmissionNotice, SubmissionSuccess } from '../ui/submission-notice';

type CreditCalculatorProps = Readonly<{ listingId: string; priceAmount: string; currency: Currency }>;

const choiceButton = 'focus-ring min-h-11 rounded-btn border px-4 text-sub font-semibold transition-colors';
const choiceTone = (isActive: boolean) =>
  isActive ? 'border-lot-gold bg-lot-gold text-surface' : 'border-line-input text-ink-2 hover:border-line-hover';

/** Down payment and term as one-tap choices, the monthly estimate, then a short credit request. */
export function CreditCalculator({ listingId, priceAmount, currency }: CreditCalculatorProps) {
  const t = useTranslations('credit');
  const calculator = useCreditCalculator({ listingId, priceAmount });
  const { downPaymentSteps, terms, downShare, setDownShare, term, setTerm, downPayment, monthly } = calculator;
  return (
    <section aria-labelledby="compact-credit-title" className="border-t-2 border-ink pt-5">
      <h2 id="compact-credit-title" className="font-heading text-[1.5rem] font-semibold text-ink">
        {t('title')}
      </h2>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <ChoiceGroup label={t('downPayment')} note={formatMoney(String(downPayment), currency)}>
          {downPaymentSteps.map((share) => (
            <button key={share} type="button" onClick={() => setDownShare(share)} aria-pressed={downShare === share} className={cn(choiceButton, choiceTone(downShare === share))}>
              {Math.round(share * 100)}%
            </button>
          ))}
        </ChoiceGroup>
        <ChoiceGroup label={t('term')}>
          {terms.map((months) => (
            <button key={months} type="button" onClick={() => setTerm(months)} aria-pressed={term === months} className={cn(choiceButton, choiceTone(term === months))}>
              {t('months', { count: months })}
            </button>
          ))}
        </ChoiceGroup>
      </div>
      <div className="mt-5 bg-surface-2 p-4">
        <p className="text-sub text-ink-2">{t('monthlyLabel')}</p>
        <p className="tabular mt-1 font-heading text-[1.75rem] font-semibold text-ink">
          ≈ {formatMoney(monthly.toFixed(0), currency)}
          <span className="font-body text-sub font-semibold text-ink-2"> / {t('perMonth')}</span>
        </p>
        <p className="mt-1 text-[0.75rem] leading-snug text-ink-2">{t('disclaimer')}</p>
      </div>
      <CreditRequest calculator={calculator} />
    </section>
  );
}

function ChoiceGroup({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-label font-semibold uppercase tracking-[0.12em] text-ink-2">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
      {note && <p className="tabular mt-2 text-sub text-ink-2">{note}</p>}
    </div>
  );
}

function CreditRequest({ calculator }: { calculator: ReturnType<typeof useCreditCalculator> }) {
  const t = useTranslations('credit');
  const isDemo = useDemoDisclaimer();
  const { isFormOpen, openForm, status, isSending, nameError, phoneError, submit, formRef } = calculator;
  if (status === 'success') {
    return (
      <div role="status" className="mt-5">
        <SubmissionSuccess>
          {isDemo ? <DemoSuccess /> : <p className="text-body-md font-semibold text-ok">{t('success')}</p>}
        </SubmissionSuccess>
      </div>
    );
  }
  if (!isFormOpen) {
    return (
      <button type="button" onClick={openForm} className={cn(outlineButton, 'mt-5 min-h-12 w-full')}>
        {t('cta')}
      </button>
    );
  }
  const FormElement = isDemo ? DemoForm : 'form';
  return (
    <FormElement ref={formRef} onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="name" label={t('name')} required error={nameError} autoComplete="name" />
        <Field name="phone" label={t('phone')} required type="tel" inputMode="tel" error={phoneError} autoComplete="tel" placeholder="+38 (0__) ___-__-__" />
      </div>
      <Honeypot id="credit-website" />
      <SubmissionNotice
        status={status}
        showsRate={false}
        messages={{ rate: t('errorRate'), inProgress: t('errorInProgress'), generic: t('errorGeneric') }}
      />
      <button type="submit" disabled={isSending} className={cn(signatureButton, 'min-h-12 w-full disabled:opacity-60')}>
        {isSending ? t('sending') : t('submitRequest')}
      </button>
    </FormElement>
  );
}

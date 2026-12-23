'use client';

import { useTranslations } from 'next-intl';
import { DemoForm, DemoSuccess } from '@/components/installation/demo-notice';
import { useDemoDisclaimer } from '@/components/installation/demo-provider';
import { Button } from '@/components/ui/button';
import { HoneypotField, LeadField } from '@/components/lead/field';
import { useCreditCalculator } from '@/lib/storefront-behavior/use-credit-calculator';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { Currency } from '@/lib/api/types';

interface CreditCalculatorProps {
  listingId: string;
  priceAmount: string;
  currency: Currency;
}

/** Handoff-consistent card: sliders → monthly payment → "buy on credit" lead. */
export function CreditCalculator({ listingId, priceAmount, currency }: CreditCalculatorProps) {
  const t = useTranslations('credit');
  const demo = useDemoDisclaimer();
  const {
    downPaymentSteps,
    terms,
    downShare,
    setDownShare,
    term,
    setTerm,
    downPayment,
    monthly,
    isFormOpen,
    openForm,
    status,
    isSending,
    nameError,
    phoneError,
    submit,
    formRef,
  } = useCreditCalculator({ listingId, priceAmount });

  const Form = demo ? DemoForm : 'form';
  return (
    <div className="rounded-card border border-line bg-surface p-6">
      <h2 className="font-heading text-section font-medium text-ink">{t('title')}</h2>

      <div className="mt-4 flex flex-col gap-4">
        <div>
          <span className="mb-1.5 block text-label font-medium uppercase text-ink-2">
            {t('downPayment')}
          </span>
          <div className="flex flex-wrap gap-2">
            {downPaymentSteps.map((share) => (
              <button
                key={share}
                type="button"
                onClick={() => setDownShare(share)}
                aria-pressed={downShare === share}
                className={cn(
                  'focus-ring h-10 rounded-btn border px-4 text-sub font-medium transition-colors',
                  downShare === share
                    ? 'border-ink bg-ink text-surface'
                    : 'border-line-input text-ink-2 hover:border-ink-3',
                )}
              >
                {Math.round(share * 100)}%
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-sub text-ink-3">{formatMoney(String(downPayment), currency)}</p>
        </div>

        <div>
          <span className="mb-1.5 block text-label font-medium uppercase text-ink-2">
            {t('term')}
          </span>
          <div className="flex flex-wrap gap-2">
            {terms.map((months) => (
              <button
                key={months}
                type="button"
                onClick={() => setTerm(months)}
                aria-pressed={term === months}
                className={cn(
                  'focus-ring h-10 rounded-btn border px-3.5 text-sub font-medium transition-colors',
                  term === months
                    ? 'border-ink bg-ink text-surface'
                    : 'border-line-input text-ink-2 hover:border-ink-3',
                )}
              >
                {t('months', { count: months })}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-input bg-bg p-4">
          <p className="text-sub text-ink-2">{t('monthlyLabel')}</p>
          <p className="tabular mt-0.5 font-heading text-price-md font-medium text-ink">
            ≈ {formatMoney(monthly.toFixed(0), currency)}
            <span className="text-sub font-medium text-ink-3"> / {t('perMonth')}</span>
          </p>
          <p className="mt-1 text-[0.71875rem] leading-snug text-ink-3">{t('disclaimer')}</p>
        </div>
      </div>

      {status === 'success' ? (
        <div className="mt-4 flex items-start gap-3 rounded-input bg-ok-bg p-4">
          <span aria-hidden className="text-ok">
            ✓
          </span>
          {demo ? <DemoSuccess /> : <p className="text-body-md font-medium text-ok">{t('success')}</p>}
        </div>
      ) : isFormOpen ? (
        <Form ref={formRef} onSubmit={submit} noValidate className="mt-4 flex flex-col gap-3.5">
          <LeadField
            name="name"
            label={t('name')}
            required
            error={nameError}
            autoComplete="name"
          />
          <LeadField
            name="phone"
            label={t('phone')}
            required
            type="tel"
            error={phoneError}
            autoComplete="tel"
            placeholder="+38 (0__) ___-__-__"
          />
          <HoneypotField id="credit-website" />
          {/* Failed request: values above stay untouched and the submit button
              below remains enabled, so the visitor can retry in place. The
              429 case already renders its own message under the phone field. */}
          {status === 'error-generic' && !phoneError && !nameError && (
            <p
              role="alert"
              className="rounded-input border border-danger-line bg-danger-bg px-4 py-3 text-sub font-medium text-danger"
            >
              {t('errorGeneric')}
            </p>
          )}
          {status === 'error-in-progress' && (
            <p
              role="status"
              className="rounded-input border border-line bg-bg px-4 py-3 text-sub font-medium text-ink-2"
            >
              {t('errorInProgress')}
            </p>
          )}
          <Button type="submit" variant="primary" size="lg" disabled={isSending}>
            {isSending ? t('sending') : t('submitRequest')}
          </Button>
        </Form>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="mt-4 w-full"
          onClick={openForm}
        >
          {t('cta')}
        </Button>
      )}
    </div>
  );
}

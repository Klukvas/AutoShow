'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { DemoForm, DemoSuccess } from '@/components/installation/demo-notice';
import { useDemoDisclaimer } from '@/components/installation/demo-provider';
import type { PublicPlacementPackage } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/format';
import { useSellCarForm } from '@/lib/storefront-behavior/use-sell-car-form';
import { Field, Honeypot } from '../ui/field';
import { fieldControl, fieldLabel, signatureButton } from '../ui/styles';
import { SubmissionNotice, SubmissionSuccess } from '../ui/submission-notice';

/**
 * "Sell your car through us": a `sell_request` lead with the visitor's car. With
 * placement packages published the visitor may pick one; a tariff's pick link
 * preselects it through the shared pick event (see `useSellCarForm`).
 */
export function SellForm({ packages }: { packages: PublicPlacementPackage[] }) {
  const t = useTranslations('sell');
  const isDemo = useDemoDisclaimer();
  const form = useSellCarForm(packages);

  if (form.status === 'success') {
    return (
      <SubmissionSuccess>
        {isDemo ? (
          <DemoSuccess />
        ) : (
          <p role="status" className="text-body-md font-semibold text-ok">
            {t('success')}
          </p>
        )}
      </SubmissionSuccess>
    );
  }

  const FormElement = isDemo ? DemoForm : 'form';
  return (
    <FormElement ref={form.formRef} onSubmit={form.submit} noValidate className="flex flex-col gap-4">
      {packages.length > 0 && (
        <PackageChoice packages={packages} value={form.packageId} onChange={form.setPackageId} />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="carMake" label={t('carMake')} required error={form.errors.carMake} placeholder="Toyota" />
        <Field name="carModel" label={t('carModel')} placeholder="Camry" />
        <Field name="carYear" label={t('carYear')} inputMode="numeric" placeholder="2019" />
        <Field name="carMileageKm" label={t('carMileage')} inputMode="numeric" placeholder="85 000" />
        <Field name="name" label={t('name')} required error={form.errors.name} autoComplete="name" />
        <Field
          name="phone"
          label={t('phone')}
          type="tel"
          required
          error={form.errors.phone}
          autoComplete="tel"
          placeholder="+38 (0__) ___-__-__"
        />
      </div>
      <Field name="message" label={t('comment')} multiline />
      <Honeypot id="sell-website" />
      <SubmissionNotice
        status={form.status}
        messages={{ rate: t('errorRate'), inProgress: t('errorInProgress'), generic: t('errorGeneric') }}
      />
      <div>
        <button
          type="submit"
          disabled={form.isSending}
          className={cn(signatureButton, 'min-h-12 w-full sm:w-auto sm:min-w-[220px]')}
        >
          {form.isSending ? t('sending') : t('submit')}
        </button>
      </div>
    </FormElement>
  );
}

function PackageChoice({
  packages,
  value,
  onChange,
}: {
  packages: PublicPlacementPackage[];
  value: string;
  onChange: (packageId: string) => void;
}) {
  const t = useTranslations('sell');
  const id = useId();
  const isDemo = useDemoDisclaimer();
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {t('intent')}
      </label>
      <select
        id={id}
        name="packageId"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(fieldControl, 'h-12 border-line-input focus:border-ink')}
      >
        <option value="">{t('intentConsignment')}</option>
        {packages.map((pkg) => (
          <option key={pkg.id} value={pkg.id}>
            {t('intentPackage', { title: pkg.title, price: formatMoney(pkg.priceUah, 'UAH') })}
          </option>
        ))}
      </select>
      {!isDemo && value && <p className="mt-1.5 text-sub text-ink-2">{t('packageNote')}</p>}
    </div>
  );
}

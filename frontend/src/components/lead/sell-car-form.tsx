'use client';

import { useTranslations } from 'next-intl';
import { DemoForm, DemoSuccess } from '@/components/installation/demo-notice';
import { useDemoDisclaimer } from '@/components/installation/demo-provider';
import { Button } from '@/components/ui/button';
import { HoneypotField, LeadField } from '@/components/lead/field';
import { PackageSelect } from '@/components/lead/package-select';
import { useSellCarForm } from '@/lib/storefront-behavior/use-sell-car-form';
import type { PublicPlacementPackage } from '@/lib/api/types';

/**
 * Consignment intake: "sell your car through us". Submits a `sell_request`
 * lead with the visitor's car details — lands in the same admin inbox as
 * buyer inquiries. With placement packages published, the visitor can pick
 * paid placement instead; a tariff card's "Обрати" preselects it.
 */
export function SellCarForm({ packages }: { packages?: PublicPlacementPackage[] }) {
  const t = useTranslations('sell');
  const demo = useDemoDisclaimer();
  const { status, isSending: sending, errors, packageId, setPackageId, submit, formRef } =
    useSellCarForm(packages);
  const packageList = packages ?? [];

  if (status === 'success') {
    return (
      <div className="flex items-start gap-3 rounded-input bg-ok-bg p-4">
        <span aria-hidden className="text-ok">
          ✓
        </span>
        {demo ? <DemoSuccess /> : <p className="text-body-md font-medium text-ok">{t('success')}</p>}
      </div>
    );
  }

  const Form = demo ? DemoForm : 'form';
  return (
    <Form ref={formRef} onSubmit={submit} noValidate>
      {packageList.length > 0 && (
        <div className="mb-4">
          <PackageSelect packages={packageList} value={packageId} onChange={setPackageId} />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <LeadField name="carMake" label={t('carMake')} required error={errors.carMake} placeholder="Toyota" />
        <LeadField name="carModel" label={t('carModel')} placeholder="Camry" />
        <LeadField name="carYear" label={t('carYear')} inputMode="numeric" placeholder="2019" />
        <LeadField name="carMileageKm" label={t('carMileage')} inputMode="numeric" placeholder="85 000" />
        <LeadField name="name" label={t('name')} required error={errors.name} autoComplete="name" />
        <LeadField
          name="phone"
          label={t('phone')}
          required
          type="tel"
          error={errors.phone}
          autoComplete="tel"
          placeholder="+38 (0__) ___-__-__"
        />
      </div>
      <div className="mt-4">
        <LeadField name="message" label={t('comment')} as="textarea" />
      </div>
      <HoneypotField id="sell-website" />

      {status === 'error-rate' && (
        <p className="mt-4 rounded-input border border-ratelimit-line bg-ratelimit-bg px-4 py-3 text-sub font-medium text-ratelimit">
          {t('errorRate')}
        </p>
      )}
      {status === 'error-in-progress' && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-input border border-line bg-bg px-4 py-3"
        >
          <span aria-hidden>⏳</span>
          <p className="text-sub font-medium text-ink-2">{t('errorInProgress')}</p>
        </div>
      )}
      {status === 'error-generic' && (
        <p className="mt-4 rounded-input border border-danger-line bg-danger-bg px-4 py-3 text-sub font-medium text-danger">
          {t('errorGeneric')}
        </p>
      )}

      <div className="mt-5">
        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto" disabled={sending}>
          {sending ? t('sending') : t('submit')}
        </Button>
      </div>
    </Form>
  );
}

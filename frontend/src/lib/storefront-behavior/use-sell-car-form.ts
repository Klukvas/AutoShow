'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { PublicPlacementPackage } from '@/lib/api/types';
import { PACKAGE_PICK_EVENT } from './events';
import { validateSellFields } from './lead-validation';
import { useLeadSubmission } from './use-lead-submission';

// Stable default: a fresh [] per render would re-subscribe the pick listener every time.
const NO_PACKAGES: PublicPlacementPackage[] = [];

const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim();

/**
 * Consignment intake behaviour: "sell your car through us" submits a `sell_request` lead
 * with the car details. With placement packages published the visitor can pick paid
 * placement instead; a tariff card's pick event preselects it.
 */
export function useSellCarForm(packages: PublicPlacementPackage[] = NO_PACKAGES) {
  const t = useTranslations('sell');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; carMake?: string }>({});
  const [packageId, setPackageId] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const { status, setStatus, send, isSending } = useLeadSubmission();

  useEffect(() => {
    const onPick = (event: Event) => {
      const picked = (event as CustomEvent<string>).detail;
      if (packages.some((pkg) => pkg.id === picked)) {
        setPackageId(picked);
        // A pick after a sent request starts a new one rather than hiding behind the thanks.
        setStatus((current) => (current === 'success' ? 'idle' : current));
      }
    };
    window.addEventListener(PACKAGE_PICK_EVENT, onPick);
    return () => window.removeEventListener(PACKAGE_PICK_EVENT, onPick);
  }, [packages, setStatus]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const form = new FormData(event.currentTarget);
    const name = text(form, 'name');
    const phone = text(form, 'phone');
    const carMake = text(form, 'carMake');

    const fieldErrors = validateSellFields({ name, phone, carMake });
    setErrors(
      Object.fromEntries(Object.entries(fieldErrors).map(([field, key]) => [field, t(key)])),
    );
    if (Object.keys(fieldErrors).length > 0) return;

    const year = Number(text(form, 'carYear'));
    const mileage = Number(String(form.get('carMileageKm') ?? '').replace(/\D/g, ''));

    void send({
      type: 'sell_request',
      name,
      phone,
      carMake,
      carModel: text(form, 'carModel') || undefined,
      carYear: Number.isInteger(year) && year >= 1950 ? year : undefined,
      carMileageKm: Number.isInteger(mileage) && mileage > 0 ? mileage : undefined,
      packageId: packageId || undefined,
      message: text(form, 'message') || undefined,
      sourceUrl: window.location.href,
      website: String(form.get('website') ?? ''),
    }).then((accepted) => {
      if (accepted) {
        formRef.current?.reset();
        setPackageId('');
      }
    });
  };

  return { status, isSending, errors, packageId, setPackageId, submit, formRef };
}

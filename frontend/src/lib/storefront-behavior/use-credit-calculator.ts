'use client';

import { useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { isValidPhone } from './lead-validation';
import {
  CREDIT_TERMS,
  DEFAULT_DOWN_SHARE,
  DEFAULT_TERM,
  DOWN_PAYMENT_STEPS,
  estimateCredit,
} from './credit-math';
import { useLeadSubmission } from './use-lead-submission';

// The credit card only treats 429 as throttling; a 403 is a plain failure here.
const CREDIT_RATE_LIMIT_STATUSES = [429];

/**
 * "Buy on credit" behaviour: down-payment and term choices, the monthly estimate, and a
 * `credit` lead with the chosen terms. `phoneError` carries both a validation message and
 * the throttling message, because the card shows either under the phone field; the name
 * has its own.
 */
export function useCreditCalculator({ listingId, priceAmount }: { listingId: string; priceAmount: string }) {
  const t = useTranslations('credit');
  const tLead = useTranslations('lead');
  const price = Number(priceAmount);
  const [downShare, setDownShare] = useState<number>(DEFAULT_DOWN_SHARE);
  const [term, setTerm] = useState<number>(DEFAULT_TERM);
  const [isFormOpen, setFormOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ name?: string; phone?: string }>({});
  const formRef = useRef<HTMLFormElement>(null);
  const { status, setStatus, send, isSending } = useLeadSubmission({
    rateLimitStatuses: CREDIT_RATE_LIMIT_STATUSES,
  });

  const { downPayment, monthly } = useMemo(
    () => estimateCredit(price, downShare, term),
    [price, downShare, term],
  );

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const phone = String(form.get('phone') ?? '').trim();
    // One message per field: a missing name must not mark a valid phone as wrong.
    const fieldErrors = {
      ...(name ? {} : { name: tLead('errorName') }),
      ...(isValidPhone(phone) ? {} : { phone: tLead('errorPhone') }),
    };
    setValidationErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      // A stale throttling message must not sit under a field that now has its own error.
      if (status === 'error-rate') setStatus('idle');
      return;
    }
    void send({
      type: 'credit',
      name,
      phone,
      listingId,
      creditDownPayment: downPayment,
      creditTermMonths: term,
      sourceUrl: window.location.href,
      website: String(form.get('website') ?? ''),
    }).then((accepted) => {
      if (accepted) formRef.current?.reset();
    });
  };

  return {
    downPaymentSteps: DOWN_PAYMENT_STEPS,
    terms: CREDIT_TERMS,
    downShare,
    setDownShare,
    term,
    setTerm,
    downPayment,
    monthly,
    isFormOpen,
    openForm: () => setFormOpen(true),
    status,
    isSending,
    nameError: validationErrors.name,
    phoneError: validationErrors.phone ?? (status === 'error-rate' ? t('errorRate') : undefined),
    submit,
    formRef,
  };
}

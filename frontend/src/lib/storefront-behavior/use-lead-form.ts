'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { CreateLeadBody } from '@/lib/api/types';
import { LEAD_TYPE_EVENT } from './events';
import {
  composeMessage,
  messageMaxLength,
  utmFromSearch,
  validateLeadFields,
  type LeadFieldErrors,
} from './lead-validation';
import { radioIndexAfterKey } from './radio-navigation';
import { useLeadSubmission } from './use-lead-submission';

export type LeadType = CreateLeadBody['type'];
export const LEAD_FORM_TYPES: readonly LeadType[] = ['callback', 'message', 'test_drive'];

type Options = {
  listingId?: string;
  variant?: LeadType;
  /** Context the manager needs but the visitor shouldn't retype (e.g. the compared cars). */
  messagePrefix?: string;
};

const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim();

/**
 * Buyer lead form behaviour: type selection (also preselected by a DOM event from the
 * contact-panel CTAs), validation, hidden listing/URL/UTM binding, idempotent submission
 * and retry. Themes render the fields; the form element needs the honeypot input named
 * `website`, which bots fill and the backend silently drops.
 */
export function useLeadForm({ listingId, variant = 'callback', messagePrefix }: Options) {
  const t = useTranslations('lead');
  const [leadType, setLeadType] = useState<LeadType>(variant);
  const [errors, setErrors] = useState<Partial<Record<keyof LeadFieldErrors, string>>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const { status, send, isSending } = useLeadSubmission();

  useEffect(() => {
    const onType = (event: Event) => {
      const detail = (event as CustomEvent<LeadType>).detail;
      if (LEAD_FORM_TYPES.includes(detail)) setLeadType(detail);
    };
    window.addEventListener(LEAD_TYPE_EVENT, onType);
    return () => window.removeEventListener(LEAD_TYPE_EVENT, onType);
  }, []);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSending) return;
    const form = new FormData(event.currentTarget);
    const fieldErrors = validateLeadFields({
      name: text(form, 'name'),
      phone: text(form, 'phone'),
      email: text(form, 'email'),
    });
    setErrors(
      Object.fromEntries(Object.entries(fieldErrors).map(([field, key]) => [field, t(key)])),
    );
    if (Object.keys(fieldErrors).length > 0) return;

    void send({
      type: leadType,
      name: text(form, 'name'),
      phone: text(form, 'phone'),
      email: text(form, 'email') || undefined,
      message: composeMessage(messagePrefix, String(form.get('message') ?? '')),
      listingId,
      sourceUrl: window.location.href,
      utm: utmFromSearch(window.location.search),
      website: String(form.get('website') ?? ''),
    }).then((accepted) => {
      if (accepted) formRef.current?.reset();
    });
  };

  /**
   * Keyboard for the type radiogroup (arrows, Home, End): selects and focuses the next
   * radio. Pair with `tabIndex={selected ? 0 : -1}` on each radio (roving focus).
   */
  const onTypeKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const next = radioIndexAfterKey(
      event.key,
      LEAD_FORM_TYPES.indexOf(leadType),
      LEAD_FORM_TYPES.length,
    );
    if (next === undefined) return;
    event.preventDefault();
    setLeadType(LEAD_FORM_TYPES[next]);
    event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
  };

  return {
    onTypeKeyDown,
    leadType,
    setLeadType,
    leadTypes: LEAD_FORM_TYPES,
    status,
    isSending,
    errors,
    submit,
    formRef,
    /** `maxLength` of the message textarea, so prefix + text fit the server cap. */
    messageMaxLength: messageMaxLength(messagePrefix),
  };
}

'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { DemoFormId, DemoNotice, DemoSuccess } from '@/components/installation/demo-notice';
import { useDemoDisclaimer } from '@/components/installation/demo-provider';
import { Button } from '@/components/ui/button';
import { LEAD_TYPE_EVENT, type LeadType } from '@/components/lead/lead-cta';
import { cn } from '@/lib/cn';
import { ApiClientError } from '@/lib/api/client';
import { createIdempotencyKey, publicApi } from '@/lib/api/public';
import type { CreateLeadBody } from '@/lib/api/types';

interface LeadFormProps {
  listingId?: string;
  variant?: LeadType;
  /** Context the manager needs but the visitor shouldn't retype (e.g. the
   *  compared cars); prepended to whatever the visitor writes. */
  messagePrefix?: string;
}

type Status =
  | 'idle'
  | 'sending'
  | 'success'
  | 'error-rate'
  | 'error-in-progress'
  | 'error-generic';

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
}

const LEAD_TYPES: LeadType[] = ['callback', 'message', 'test_drive'];

/** Digits-only length check — accepts +38 (067) 123-45-67 style input. */
function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Server-side cap on `message` (CreateLeadDto). */
const MESSAGE_MAX = 5_000;
const PREFIX_SEPARATOR = '\n\n';

function composeMessage(prefix: string | undefined, text: string): string | undefined {
  return (
    [prefix?.trim(), text.replace(/\r\n/g, '\n').trim()].filter(Boolean).join(PREFIX_SEPARATOR) ||
    undefined
  );
}

/** utm_* params captured from the current URL at submit time. */
function collectUtm(): Record<string, string> | undefined {
  const params = new URLSearchParams(window.location.search);
  const entries = [...params.entries()].filter(([key]) => key.startsWith('utm_'));
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

/**
 * Lead form per handoff: type segment (call / message / test drive), labelled
 * fields with inline errors, hidden listing/URL/UTM binding, and explicit
 * success / error / rate-limit states. The honeypot input is visually hidden
 * but present in the DOM — bots fill it and the backend silently drops the
 * lead. Submit is guarded against double-fire by the synchronous
 * status === 'sending' check (set before the request is dispatched).
 */
export function LeadForm({ listingId, variant = 'callback', messagePrefix }: LeadFormProps) {
  const t = useTranslations('lead');
  const demo = useDemoDisclaimer();
  const [leadType, setLeadType] = useState<LeadType>(variant);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<FieldErrors>({});
  // Capture the form element via ref — `e.target` is a synthetic React event
  // that may be nulled out by the time the async submit promise resolves.
  const formRef = useRef<HTMLFormElement>(null);
  // One key per form draft, minted on mount (not on click). It survives
  // validation fixes and retries after a timeout/error, so the server can turn
  // a repeated request into the same lead. A successful submission clears it;
  // the next mount (the success card replaces the form) starts a new draft.
  const idempotencyKeyRef = useRef<string | null>(null);
  if (idempotencyKeyRef.current === null) {
    idempotencyKeyRef.current = createIdempotencyKey();
  }

  // Contact-panel CTAs preselect the type (e.g. "Тест-драйв") via a DOM event.
  useEffect(() => {
    const onType = (event: Event) => {
      const detail = (event as CustomEvent<LeadType>).detail;
      if (LEAD_TYPES.includes(detail)) setLeadType(detail);
    };
    window.addEventListener(LEAD_TYPE_EVENT, onType);
    return () => window.removeEventListener(LEAD_TYPE_EVENT, onType);
  }, []);

  const validate = (form: FormData): FieldErrors => {
    const name = String(form.get('name') ?? '').trim();
    const phone = String(form.get('phone') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    return {
      ...(name ? {} : { name: t('errorName') }),
      ...(isValidPhone(phone) ? {} : { phone: t('errorPhone') }),
      ...(email && !isValidEmail(email) ? { email: t('errorEmail') } : {}),
    };
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const form = new FormData(e.currentTarget);
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body: CreateLeadBody = {
      type: leadType,
      name: String(form.get('name') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim(),
      email: String(form.get('email') ?? '').trim() || undefined,
      message: composeMessage(messagePrefix, String(form.get('message') ?? '')),
      listingId,
      sourceUrl: window.location.href,
      utm: collectUtm(),
      website: String(form.get('website') ?? ''),
    };
    setStatus('sending');
    // Read the draft key at submit time (it is stable for the mount). On a
    // retry the ref still holds the same value, so the server deduplicates.
    const idempotencyKey = idempotencyKeyRef.current ?? createIdempotencyKey();
    idempotencyKeyRef.current = idempotencyKey;
    publicApi
      .submitLead(body, { idempotencyKey })
      .then(() => {
        // Accepted — the next draft (new mount) needs a new key. Reset the form
        // while it is still mounted; the success branch replaces it.
        idempotencyKeyRef.current = null;
        formRef.current?.reset();
        setStatus('success');
      })
      .catch((err) => {
        if (err instanceof ApiClientError && err.status === 409) {
          // Another request with this draft key is still in flight. The key is
          // kept, so pressing submit again returns the lead it is creating
          // instead of making a second one. No auto-retry: a 409 loop would
          // hammer the server while the first request is still working.
          setStatus('error-in-progress');
        } else if (err instanceof ApiClientError && (err.status === 403 || err.status === 429)) {
          setStatus('error-rate');
        } else {
          setStatus('error-generic');
        }
      });
  };

  if (status === 'success') {
    return (
      <div className="rounded-card border border-line bg-surface p-6">
        <h2 className="font-heading text-section font-medium text-ink">{t('title')}</h2>
        <div className="mt-4 flex items-start gap-3 rounded-input bg-ok-bg p-4">
          <span aria-hidden className="text-ok">
            ✓
          </span>
          {demo ? <DemoSuccess /> : <p className="text-body-md font-medium text-ok">{t('success')}</p>}
        </div>
      </div>
    );
  }

  const sending = status === 'sending';

  const renderForm = (noticeId?: string) => (
    <form
      aria-describedby={noticeId}
      ref={formRef}
      onSubmit={submit}
      noValidate
      className="rounded-card border border-line bg-surface p-6"
    >
      <h2 className="font-heading text-section font-medium text-ink">{t('title')}</h2>
      {noticeId ? (
        <DemoNotice variant="form" id={noticeId} />
      ) : (
        <p className="mt-1 text-body-md text-ink-2">{t('subtitle')}</p>
      )}

      {/* Lead type segment */}
      <div
        role="radiogroup"
        aria-label={t('typeLabel')}
        className="mt-5 flex flex-wrap gap-2 rounded-input bg-bg p-1"
      >
        {LEAD_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={leadType === type}
            onClick={() => setLeadType(type)}
            className={cn(
              'focus-ring h-10 flex-auto whitespace-nowrap rounded-btn px-3 text-sub font-medium transition-colors',
              leadType === type ? 'bg-surface text-ink shadow-none' : 'text-ink-2 hover:text-ink',
            )}
          >
            {t(`types.${type}`)}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        <Field name="name" label={t('name')} required error={errors.name} autoComplete="name" />
        <Field
          name="phone"
          label={t('phone')}
          required
          type="tel"
          error={errors.phone}
          autoComplete="tel"
          placeholder="+38 (0__) ___-__-__"
        />
        <Field
          name="email"
          label={t('email')}
          type="email"
          error={errors.email}
          autoComplete="email"
        />
        <Field
          name="message"
          label={t('message')}
          as="textarea"
          maxLength={
            MESSAGE_MAX - (messagePrefix ? messagePrefix.length + PREFIX_SEPARATOR.length : 0)
          }
        />

        {/* Honeypot — wrapped in role=presentation + aria-hidden so SRs that
            navigate form elements skip it. Bots that scrape the DOM still see
            it and fill it; the backend silently drops the lead. */}
        <div role="presentation" aria-hidden="true" className="pointer-events-none">
          <label className="sr-only" htmlFor="lead-website">
            Leave this field empty
          </label>
          <input
            id="lead-website"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="absolute -left-[9999px] h-px w-px opacity-0"
          />
        </div>
      </div>

      {status === 'error-rate' && (
        <div className="mt-5 flex items-start gap-2.5 rounded-input border border-ratelimit-line bg-ratelimit-bg px-4 py-3">
          <span aria-hidden>⏱</span>
          <p className="text-sub font-medium text-ratelimit">{t('errorRate')}</p>
        </div>
      )}
      {status === 'error-in-progress' && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-input border border-line bg-bg px-4 py-3"
        >
          <span aria-hidden>⏳</span>
          <p className="text-sub font-medium text-ink-2">{t('errorInProgress')}</p>
        </div>
      )}
      {status === 'error-generic' && (
        <div className="mt-5 rounded-input border border-danger-line bg-danger-bg px-4 py-3 text-sub font-medium text-danger">
          {t('errorGeneric')}
        </div>
      )}

      <div className="mt-6">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full sm:w-auto"
          disabled={sending}
        >
          {sending ? t('sending') : t('submit')}
        </Button>
      </div>
    </form>
  );

  return demo ? <DemoFormId>{renderForm}</DemoFormId> : renderForm();
}

interface FieldProps {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  as?: 'input' | 'textarea';
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
}

function Field({
  name,
  label,
  type = 'text',
  required,
  as = 'input',
  error,
  autoComplete,
  placeholder,
  maxLength,
}: FieldProps) {
  // useId keeps error ids unique even if two LeadForm instances ever share a DOM.
  const uid = useId();
  const errorId = error ? `${uid}-error` : undefined;
  const base = cn(
    'focus-ring block w-full rounded-input border bg-surface px-3.5 text-body-md text-ink outline-none transition-colors placeholder:text-ink-3',
    error ? 'border-danger' : 'border-line-input focus:border-ink-3',
  );
  return (
    <div>
      <label className="block">
        <span className="mb-1.5 block text-label font-medium uppercase text-ink-2">
          {label}
          {required && (
            <span aria-hidden className="text-danger">
              {' '}
              *
            </span>
          )}
        </span>
        {as === 'textarea' ? (
          <textarea
            name={name}
            rows={3}
            maxLength={maxLength}
            aria-invalid={Boolean(error)}
            aria-describedby={errorId}
            className={cn(base, 'resize-none py-2.5')}
          />
        ) : (
          <input
            name={name}
            type={type}
            aria-invalid={Boolean(error)}
            aria-describedby={errorId}
            autoComplete={autoComplete}
            placeholder={placeholder}
            className={cn(base, 'h-11')}
          />
        )}
      </label>
      {error && (
        <p id={errorId} className="mt-1 text-sub font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

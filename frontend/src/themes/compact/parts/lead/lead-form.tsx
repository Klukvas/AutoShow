'use client';

import { useTranslations } from 'next-intl';
import { DemoForm, DemoSuccess } from '@/components/installation/demo-notice';
import { useDemoDisclaimer } from '@/components/installation/demo-provider';
import { cn } from '@/lib/cn';
import { useLeadForm, type LeadType } from '@/lib/storefront-behavior/use-lead-form';
import { Field, Honeypot } from '../ui/field';
import { signatureButton } from '../ui/styles';
import { SubmissionNotice, SubmissionSuccess } from '../ui/submission-notice';

type LeadFormProps = Readonly<{
  listingId?: string;
  variant?: LeadType;
  /** Context for the manager the visitor should not retype (e.g. the compared cars). */
  messagePrefix?: string;
  /** Heading level of the form title inside its page. */
  headingLevel?: 'h2' | 'h3';
}>;

/**
 * Buyer lead form: type choice (call, message, test drive), labelled fields with inline
 * errors and the explicit sending, success and failure states. Validation, the hidden
 * listing/URL/UTM binding, idempotency and retry come from the shared `useLeadForm`.
 */
export function LeadForm({ listingId, variant, messagePrefix, headingLevel = 'h2' }: LeadFormProps) {
  const t = useTranslations('lead');
  const isDemo = useDemoDisclaimer();
  const form = useLeadForm({ listingId, variant, messagePrefix });
  const heading = (
    <FormHeading level={headingLevel} title={t('title')} subtitle={isDemo ? undefined : t('subtitle')} />
  );
  if (form.status === 'success') return <LeadSuccess heading={heading} isDemo={isDemo} message={t('success')} />;

  const FormElement = isDemo ? DemoForm : 'form';
  return (
    <FormElement
      ref={form.formRef}
      onSubmit={form.submit}
      noValidate
      className="flex flex-col gap-5 border-t border-ink pt-6"
    >
      {heading}
      <LeadTypeChoice form={form} label={t('typeLabel')} typeLabel={(type) => t(`types.${type}`)} />
      <LeadFields form={form} />
      <Honeypot id={listingId ? `lead-website-${listingId}` : 'lead-website'} />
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

function FormHeading({ level, title, subtitle }: { level: 'h2' | 'h3'; title: string; subtitle?: string }) {
  const Heading = level;
  return (
    <div>
      <Heading className="font-heading text-[1.5rem] font-semibold text-ink">{title}</Heading>
      {subtitle && <p className="mt-1 text-body-md text-ink-2">{subtitle}</p>}
    </div>
  );
}

function LeadSuccess({ heading, isDemo, message }: { heading: React.ReactNode; isDemo: boolean; message: string }) {
  return (
    <div className="border-t border-ink pt-6">
      {heading}
      <div className="mt-4">
        <SubmissionSuccess>
          {isDemo ? (
            <DemoSuccess />
          ) : (
            <p role="status" className="text-body-md font-semibold text-ok">
              {message}
            </p>
          )}
        </SubmissionSuccess>
      </div>
    </div>
  );
}

function LeadFields({ form }: { form: LeadFormState }) {
  const t = useTranslations('lead');
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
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
      <Field name="email" label={t('email')} type="email" error={form.errors.email} autoComplete="email" />
      <Field name="message" label={t('message')} multiline maxLength={form.messageMaxLength} />
    </>
  );
}

type LeadFormState = ReturnType<typeof useLeadForm>;

/** Roving-focus radio group: arrows, Home and End move the choice (shared key logic). */
function LeadTypeChoice({
  form,
  label,
  typeLabel,
}: {
  form: LeadFormState;
  label: string;
  typeLabel: (type: LeadType) => string;
}) {
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={form.onTypeKeyDown} className="flex flex-wrap gap-2">
      {form.leadTypes.map((type) => {
        const isSelected = form.leadType === type;
        return (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => form.setLeadType(type)}
            className={cn(
              'focus-ring min-h-11 rounded-btn border px-4 text-sub font-semibold transition-colors',
              isSelected
                ? 'border-lot-gold bg-lot-gold/[0.08] text-lot-gold'
                : 'border-line-input text-ink-2 hover:border-line-hover hover:text-ink',
            )}
          >
            {typeLabel(type)}
          </button>
        );
      })}
    </div>
  );
}

'use client';

import type { LeadSubmissionStatus } from '@/lib/storefront-behavior/lead-submission';

type SubmissionNoticeProps = Readonly<{
  status: LeadSubmissionStatus;
  messages: Readonly<{ rate: string; inProgress: string; generic: string }>;
  /** False when the form already shows the throttling message under a field. */
  showsRate?: boolean;
}>;

/**
 * What went wrong with the last submit. The fields keep their values and the submit
 * button stays enabled, so the visitor can retry in place; the draft's idempotency key
 * is kept by the shared submission hook, so a retry never creates a second lead.
 */
export function SubmissionNotice({ status, messages, showsRate = true }: SubmissionNoticeProps) {
  if (status === 'error-rate' && showsRate) {
    return (
      <p
        role="alert"
        className="rounded-input border border-ratelimit-line bg-ratelimit-bg px-4 py-3 text-sub font-semibold text-ratelimit"
      >
        {messages.rate}
      </p>
    );
  }
  if (status === 'error-in-progress') {
    return (
      <p
        role="status"
        className="rounded-input border border-line bg-surface-2 px-4 py-3 text-sub font-semibold text-ink-2"
      >
        {messages.inProgress}
      </p>
    );
  }
  if (status === 'error-generic') {
    return (
      <p
        role="alert"
        className="rounded-input border border-danger-line bg-danger-bg px-4 py-3 text-sub font-semibold text-danger"
      >
        {messages.generic}
      </p>
    );
  }
  return null;
}

/** The accepted state: announced politely, in the success colour. */
export function SubmissionSuccess({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-input border border-line bg-ok-bg p-4">
      <span aria-hidden className="text-ok">
        ✓
      </span>
      {children}
    </div>
  );
}

import { ApiClientError } from '@/lib/api/client';
import type { CreateLeadBody } from '@/lib/api/types';

/** Where a lead form is in its life; every theme renders these same states. */
export type LeadSubmissionStatus =
  | 'idle'
  | 'sending'
  | 'success'
  | 'error-rate'
  | 'error-in-progress'
  | 'error-generic';

export type LeadFailureStatus = Extract<
  LeadSubmissionStatus,
  'error-rate' | 'error-in-progress' | 'error-generic'
>;

/** Statuses of the API that mean "slow down" (the backend throttles or blocks the visitor). */
export const DEFAULT_RATE_LIMIT_STATUSES: readonly number[] = [403, 429];

/**
 * 409 means another request with this draft key is still in flight: the key is kept, so
 * pressing submit again returns the lead that request is creating. Never retried here —
 * a 409 loop would hammer the server while the first request is still working.
 */
export function failureStatusOf(
  error: unknown,
  rateLimitStatuses: readonly number[] = DEFAULT_RATE_LIMIT_STATUSES,
): LeadFailureStatus {
  if (error instanceof ApiClientError) {
    if (error.status === 409) return 'error-in-progress';
    if (rateLimitStatuses.includes(error.status)) return 'error-rate';
  }
  return 'error-generic';
}

export type SubmitLead = (
  body: CreateLeadBody,
  opts: { idempotencyKey: string },
) => Promise<unknown>;

export type LeadOutcome = 'accepted' | LeadFailureStatus;

/** Sends one lead; resolves with what happened instead of throwing. */
export async function sendLead(
  submitLead: SubmitLead,
  body: CreateLeadBody,
  idempotencyKey: string,
  rateLimitStatuses?: readonly number[],
): Promise<LeadOutcome> {
  try {
    await submitLead(body, { idempotencyKey });
    return 'accepted';
  } catch (error) {
    return failureStatusOf(error, rateLimitStatuses);
  }
}

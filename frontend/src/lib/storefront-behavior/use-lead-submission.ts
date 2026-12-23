'use client';

import { useCallback, useRef, useState } from 'react';
import { createIdempotencyKey, publicApi } from '@/lib/api/public';
import type { CreateLeadBody } from '@/lib/api/types';
import { sendLead, type LeadSubmissionStatus } from './lead-submission';

type Options = { rateLimitStatuses?: readonly number[] };

/**
 * The part every public lead form shares: one idempotency key per form draft, minted on
 * mount (not on click) so it survives validation fixes and retries after a timeout or an
 * error, and replaced only once the lead is accepted. Submit is guarded against
 * double-fire by a ref set before the request is dispatched.
 */
export function useLeadSubmission({ rateLimitStatuses }: Options = {}) {
  const [status, setStatus] = useState<LeadSubmissionStatus>('idle');
  const idempotencyKeyRef = useRef<string | null>(null);
  const isSendingRef = useRef(false);
  if (idempotencyKeyRef.current === null) {
    idempotencyKeyRef.current = createIdempotencyKey();
  }

  /** Resolves true when the lead was accepted. */
  const send = useCallback(
    async (body: CreateLeadBody): Promise<boolean> => {
      if (isSendingRef.current) return false;
      isSendingRef.current = true;
      setStatus('sending');
      const key = idempotencyKeyRef.current ?? createIdempotencyKey();
      idempotencyKeyRef.current = key;
      const outcome = await sendLead(
        (leadBody, opts) => publicApi.submitLead(leadBody, opts),
        body,
        key,
        rateLimitStatuses,
      );
      isSendingRef.current = false;
      if (outcome === 'accepted') {
        // Accepted: the next draft needs a new key.
        idempotencyKeyRef.current = null;
        setStatus('success');
        return true;
      }
      setStatus(outcome);
      return false;
    },
    [rateLimitStatuses],
  );

  return { status, setStatus, send, isSending: status === 'sending' };
}

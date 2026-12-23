import { describe, expect, it, vi } from 'vitest';
import { ApiClientError } from '@/lib/api/client';
import type { CreateLeadBody } from '@/lib/api/types';
import { failureStatusOf, sendLead } from './lead-submission';

const body: CreateLeadBody = { type: 'callback', name: 'A', phone: '0671234567' };
const apiError = (status: number) => new ApiClientError(status, { statusCode: status, error: 'x', message: 'x' });
const failing = (status: number) =>
  vi.fn().mockRejectedValue(apiError(status));

describe('failureStatusOf', () => {
  it('reads 409 as a request still in flight, 403 and 429 as throttling, the rest as generic', () => {
    expect(failureStatusOf(apiError(409))).toBe('error-in-progress');
    expect(failureStatusOf(apiError(429))).toBe('error-rate');
    expect(failureStatusOf(apiError(403))).toBe('error-rate');
    expect(failureStatusOf(apiError(500))).toBe('error-generic');
    expect(failureStatusOf(new TypeError('network'))).toBe('error-generic');
  });

  it('lets a form choose which statuses mean throttling (the credit card: 429 only)', () => {
    expect(failureStatusOf(apiError(403), [429])).toBe('error-generic');
  });
});

describe('sendLead', () => {
  it('sends the body with its draft key and reports acceptance', async () => {
    const submit = vi.fn().mockResolvedValue({ id: '1' });
    await expect(sendLead(submit, body, 'key-1')).resolves.toBe('accepted');
    expect(submit).toHaveBeenCalledWith(body, { idempotencyKey: 'key-1' });
  });

  it('reuses the same key on a retry after a failure, so the server deduplicates', async () => {
    const submit = failing(500);
    await expect(sendLead(submit, body, 'key-1')).resolves.toBe('error-generic');
    await sendLead(submit, body, 'key-1');
    expect(submit.mock.calls.map(([, opts]) => opts.idempotencyKey)).toEqual(['key-1', 'key-1']);
  });

  it('never throws', async () => {
    await expect(sendLead(failing(409), body, 'k')).resolves.toBe('error-in-progress');
    await expect(sendLead(failing(429), body, 'k')).resolves.toBe('error-rate');
  });
});

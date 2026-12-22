import { describe, expect, it } from 'vitest';
import { clientMessages } from './client-messages';

describe('clientMessages', () => {
  const messages = Object.freeze({ demo: { order: 'flux-lab.dev' }, meta: { title: 'Dealer' } });

  it.each([false, undefined])('omits demo when the flag is %s', (flag) => {
    expect(clientMessages(messages, flag)).toStrictEqual({ meta: messages.meta });
  });

  it('includes demo when explicitly enabled', () => {
    expect(clientMessages(messages, true)).toStrictEqual(messages);
  });
});

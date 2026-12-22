import type { AbstractIntlMessages } from 'next-intl';

export function clientMessages(messages: AbstractIntlMessages, demoDisclaimer?: boolean) {
  if (demoDisclaimer === true) return messages;

  // Keep the shared server catalog intact for other requests.
  const catalog = { ...messages };
  delete catalog.demo;
  return catalog;
}

/** Digits-only length check: accepts +38 (067) 123-45-67 style input. */
export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Server-side cap on `message` (CreateLeadDto). */
export const MESSAGE_MAX = 5_000;
export const PREFIX_SEPARATOR = '\n\n';

/** What a visitor may still type once the context prefix has taken its share. */
export function messageMaxLength(prefix: string | undefined): number {
  return MESSAGE_MAX - (prefix ? prefix.length + PREFIX_SEPARATOR.length : 0);
}

export function composeMessage(prefix: string | undefined, text: string): string | undefined {
  return (
    [prefix?.trim(), text.replace(/\r\n/g, '\n').trim()].filter(Boolean).join(PREFIX_SEPARATOR) ||
    undefined
  );
}

/** utm_* params of a query string, or undefined when there are none. */
export function utmFromSearch(search: string): Record<string, string> | undefined {
  const entries = [...new URLSearchParams(search).entries()].filter(([key]) =>
    key.startsWith('utm_'),
  );
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export type LeadFieldErrorKey = 'errorName' | 'errorPhone' | 'errorEmail';
export type LeadFieldErrors = Partial<Record<'name' | 'phone' | 'email', LeadFieldErrorKey>>;

/** Buyer lead form: name and phone required, email optional but well-formed. */
export function validateLeadFields(values: {
  name: string;
  phone: string;
  email: string;
}): LeadFieldErrors {
  return {
    ...(values.name ? {} : { name: 'errorName' as const }),
    ...(isValidPhone(values.phone) ? {} : { phone: 'errorPhone' as const }),
    ...(values.email && !isValidEmail(values.email) ? { email: 'errorEmail' as const } : {}),
  };
}

export type SellFieldErrors = Partial<
  Record<'name' | 'phone' | 'carMake', 'errorRequired' | 'errorPhone'>
>;

export function validateSellFields(values: {
  name: string;
  phone: string;
  carMake: string;
}): SellFieldErrors {
  return {
    ...(values.name ? {} : { name: 'errorRequired' as const }),
    ...(isValidPhone(values.phone) ? {} : { phone: 'errorPhone' as const }),
    ...(values.carMake ? {} : { carMake: 'errorRequired' as const }),
  };
}

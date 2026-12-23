/** The storefront's sections, in header order; `labelKey` is under `compact.nav`. */
export const NAV_LINKS = [
  { href: '/cars', labelKey: 'cars' },
  { href: '/about', labelKey: 'howWeWork' },
  { href: '/#sell', labelKey: 'sell' },
  { href: '/contacts', labelKey: 'contacts' },
] as const;

export const CONTACT_CTA_HREF = '/contacts#lead';

/** A link is current on its own page and below it; the in-page sell anchor never is. */
export function isCurrentSection(pathname: string, href: string): boolean {
  if (href.includes('#')) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** `tel:` target of a phone number as the dealer typed it, or null without digits. */
export function phoneHref(phone: string | null | undefined): string | null {
  const dialable = phone?.replace(/[^+\d]/g, '') ?? '';
  return /\d/.test(dialable) ? `tel:${dialable}` : null;
}

/**
 * The dealer's logo address, only when it is an absolute http(s) URL. Anything else
 * (a relative path, `javascript:`, `data:`, a typo) falls back to the text wordmark.
 * `@/lib/storefront/http-url` does the same but is outside what themes may import.
 */
export function safeLogoUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

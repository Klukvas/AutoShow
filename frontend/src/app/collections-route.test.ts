import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (relative: string) =>
  readFileSync(fileURLToPath(new URL(relative, import.meta.url)), 'utf8');

describe('/collections/[key] route', () => {
  // The locale is read from a cookie (i18n/request.ts), so the page can never be static.
  // With generateStaticParams, a `next build` made while the API was down produced an ISR
  // route whose every runtime render threw DYNAMIC_SERVER_USAGE (HTTP 500).
  it('does not declare static params', () => {
    expect(read('./(public)/collections/[key]/page.tsx')).not.toMatch(
      /export\s+(async\s+)?function\s+generateStaticParams/,
    );
    expect(read('../i18n/request.ts')).toMatch(/cookies\(\)/);
  });
});

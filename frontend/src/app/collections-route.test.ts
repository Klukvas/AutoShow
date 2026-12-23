import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (relative: string) =>
  readFileSync(fileURLToPath(new URL(relative, import.meta.url)), 'utf8');

const withoutComments = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

describe('/collections/[key] route', () => {
  // The locale is read from a cookie (i18n/request.ts), so the page can never be static.
  // With generateStaticParams, a `next build` made while the API was down produced an ISR
  // route whose every runtime render threw DYNAMIC_SERVER_USAGE (HTTP 500).
  // The page module itself pulls in next-intl and the theme, so the guard reads the source:
  // any mention of the identifier in code covers function, const and re-export forms.
  it('does not declare static params', () => {
    const page = withoutComments(read('./(public)/collections/[key]/page.tsx'));
    expect(page).not.toMatch(/\bgenerateStaticParams\b/);
    expect(read('../i18n/request.ts')).toMatch(/cookies\(\)/);
  });
});

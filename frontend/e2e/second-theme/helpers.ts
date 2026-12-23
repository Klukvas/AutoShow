import { expect, type Page } from '@playwright/test';

/**
 * The compact ("Quiz") storefront runs as a production build against the synthetic
 * fixture API of e2e/platform-cinematic/fixture-api.cjs, never a real backend:
 *
 *   PORT=3153 FIXTURE_MULTI_IMAGE=true node e2e/platform-cinematic/fixture-api.cjs
 *   STOREFRONT_THEME=compact BACKEND_INTERNAL_URL=http://localhost:3153/api \
 *     NEXT_PUBLIC_MEDIA_HOSTS=http://localhost:3153 npx next build
 *   BACKEND_INTERNAL_URL=http://localhost:3153/api npx next start -p 3152
 *   E2E_STOREFRONT_THEME=compact E2E_BASE_URL=http://localhost:3152 \
 *     npx playwright test e2e/second-theme.spec.ts
 *
 * Start the fixture API before the build so the collection pages are prerendered.
 * A production build leaves `/api` to the reverse proxy, so the browser's API calls
 * are forwarded to the fixture by `proxyApiToFixture`.
 */
export const FIXTURE_API = process.env.E2E_FIXTURE_API ?? 'http://localhost:3153';
export const IS_COMPACT_RUN = process.env.E2E_STOREFRONT_THEME === 'compact';

export const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

export const COLOUR_MODES = ['light', 'dark'] as const;
export type ColourMode = (typeof COLOUR_MODES)[number];

export const PUBLIC_ROUTES = [
  '/',
  '/cars',
  '/cars?q=__empty',
  '/cars/bmw-5-series-fixture',
  '/collections/family',
  '/about',
  '/contacts',
  '/favorites',
  '/compare',
] as const;

/** Plays the production reverse proxy: the page's `/api/*` calls reach the fixture. */
export async function proxyApiToFixture(page: Page) {
  await page.route('**/api/**', async (route) => {
    const { pathname, search } = new URL(route.request().url());
    const response = await route.fetch({ url: `${FIXTURE_API}${pathname}${search}` });
    await route.fulfill({ response });
  });
}

/** Stores the visitor's colour choice before any page script reads it. */
export async function presetColourMode(page: Page, mode: ColourMode) {
  await page.addInitScript((value) => window.localStorage.setItem('af-theme', value), mode);
}

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'page is wider than the viewport').toBeLessThanOrEqual(0);
}

export async function expectSingleHeading(page: Page) {
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toBeVisible();
}

/** Leads the synthetic API has accepted so far (it keeps them in memory). */
export async function fixtureLeadCount(page: Page): Promise<number> {
  const response = await page.request.get(`${FIXTURE_API}/fixture/leads`);
  expect(response.ok()).toBe(true);
  const leads: unknown = await response.json();
  return Array.isArray(leads) ? leads.length : 0;
}

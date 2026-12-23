import { expect, test } from '@playwright/test';

/**
 * Regression: on a production build, a query-only navigation on /cars (here: removing the
 * search chip) used to hang intermittently because a route-level loading.tsx made Next alias
 * the prefetch entry of the first page load. The bug is intermittent (about 30% of tries on
 * the fixture), so the check repeats on fresh pages. Works on both storefront themes.
 *
 * Production builds only: `next dev` never aliases prefetch entries, so the test would pass
 * trivially. The suite is skipped unless E2E_BASE_URL points at a `next start` build.
 *
 *   PORT=3263 FIXTURE_MULTI_IMAGE=true node e2e/platform-cinematic/fixture-api.cjs
 *   [STOREFRONT_THEME=compact] BACKEND_INTERNAL_URL=http://localhost:3263/api \
 *     NEXT_PUBLIC_MEDIA_HOSTS=http://localhost:3263 npx next build
 *   BACKEND_INTERNAL_URL=http://localhost:3263/api npx next start -p 3262
 *   E2E_BASE_URL=http://localhost:3262 npx playwright test e2e/catalog-query-navigation.spec.ts
 */
const ATTEMPTS = 15;
const NAVIGATION_TIMEOUT_MS = 5_000;

test.skip(!process.env.E2E_BASE_URL, 'needs a next start build (set E2E_BASE_URL); next dev never aliases prefetch entries');
test.setTimeout(30_000);

for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
  test(`removing the search chip commits a soft navigation (attempt ${attempt})`, async ({ page }) => {
    await page.goto('/cars?q=bmw&condition=used');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      (window as unknown as { __marker: boolean }).__marker = true;
    });

    // Car cards link to /cars/<slug> and also mention bmw, so only the chip controls are matched.
    const removeSearchChip = page.locator(
      'button[aria-label*="bmw" i]:visible, a[aria-label*="bmw" i]:not([href^="/cars/"]):visible',
    );
    await removeSearchChip.first().click();

    await page.waitForURL(
      (url) => !url.searchParams.has('q') && url.searchParams.get('condition') === 'used',
      { timeout: NAVIGATION_TIMEOUT_MS, waitUntil: 'commit' },
    );
    await expect(removeSearchChip).toHaveCount(0, { timeout: NAVIGATION_TIMEOUT_MS });
    const survivedSoftNavigation = await page.evaluate(
      () => (window as unknown as { __marker?: boolean }).__marker === true,
    );
    expect(survivedSoftNavigation, 'the page was reloaded instead of navigated softly').toBe(true);
  });
}

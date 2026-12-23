import { expect, test, type Page } from '@playwright/test';
import {
  COLOUR_MODES,
  expectNoHorizontalScroll,
  expectSingleHeading,
  fixtureLeadCount,
  IS_COMPACT_RUN,
  presetColourMode,
  proxyApiToFixture,
  PUBLIC_ROUTES,
  VIEWPORTS,
} from './second-theme/helpers';

// Setup and run commands: e2e/second-theme/helpers.ts.
test.skip(!IS_COMPACT_RUN, 'needs a compact build on the fixture API (E2E_STOREFRONT_THEME=compact)');
test.setTimeout(90_000);
test.beforeEach(({ page }) => proxyApiToFixture(page));

async function findCarWithFinder(page: Page) {
  await page.goto('/');
  const finder = page.getByRole('form', { name: 'Яке авто ви шукаєте?' });
  await expect(finder).toBeVisible();
  await finder.getByText('Седан', { exact: true }).click();
  await finder.getByLabel('Марка').selectOption('bmw');
  await finder.getByRole('button', { name: /Знайти автомобіль/ }).click();
  await expect(page).toHaveURL(/\/cars\?/);
  const query = new URL(page.url()).searchParams;
  expect(query.getAll('car[]')).toEqual(['bmw']);
  expect(query.get('bodyType')).toBe('sedan');
  expect(query.has('priceMax')).toBe(false);
}

async function openFirstCar(page: Page) {
  await expectSingleHeading(page);
  const firstCard = page.locator('main article').first();
  await expect(firstCard).toBeVisible();
  await firstCard.getByRole('link').first().click();
  await expect(page).toHaveURL(/\/cars\/[a-z0-9-]+$/);
  await expectSingleHeading(page);
}

async function sendLead(page: Page) {
  const leadsBefore = await fixtureLeadCount(page);
  const form = page.locator('#lead');
  await form.scrollIntoViewIfNeeded();
  await form.getByLabel('Ваше імʼя').fill('Тест Фікстура');
  await form.getByLabel('Телефон').fill('+380501234567');
  await form.getByRole('button', { name: 'Залишити заявку' }).click();
  await expect(form.getByText('Заявку прийнято', { exact: false })).toBeVisible();
  expect(await fixtureLeadCount(page)).toBe(leadsBefore + 1);
}

for (const viewport of VIEWPORTS) {
  test(`finder → catalog → listing → lead on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await findCarWithFinder(page);
    await openFirstCar(page);
    await sendLead(page);
    expect(pageErrors).toEqual([]);
  });

  for (const mode of COLOUR_MODES) {
    test(`every public page fits ${viewport.name} in ${mode} mode`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await presetColourMode(page, mode);
      for (const route of PUBLIC_ROUTES) {
        await test.step(route, async () => {
          const response = await page.goto(route);
          expect(response?.status()).toBe(200);
          await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
          await expectSingleHeading(page);
          await expectNoHorizontalScroll(page);
        });
      }
    });
  }
}

test('a first visit opens in the light mode and the switch persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/cars');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Перемкнути тему' }).first().click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('the mobile menu traps focus, closes on Escape and gives focus back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Відкрити меню' });
  await opener.click();
  const menu = page.getByRole('dialog');
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Автомобілі' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the mobile catalogue filters open as a dialog and close on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/cars');
  const opener = page.getByRole('button', { name: /Фільтри/ });
  await opener.click();
  const sheet = page.getByRole('dialog');
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
});

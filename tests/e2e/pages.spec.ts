import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Every page of the site, relative to the /INSIDE/ base URL. */
const PAGES = [
  { path: './', canonical: 'https://lukamontessori-rgb.github.io/INSIDE/' },
  { path: 'privacy/', canonical: 'https://lukamontessori-rgb.github.io/INSIDE/privacy/' },
  { path: 'explore/demo-gearbox/', canonical: 'https://lukamontessori-rgb.github.io/INSIDE/explore/demo-gearbox/' },
];

for (const { path, canonical } of PAGES) {
  test.describe(`page ${path}`, () => {
    for (const colorScheme of ['dark', 'light'] as const) {
      test(`has zero axe violations in ${colorScheme} mode (Part 14.5)`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(results.violations).toEqual([]);
      });
    }

    test('loads every resource with no failures or CSP violations', async ({ page }) => {
      const failed: string[] = [];
      const cspErrors: string[] = [];
      page.on('response', (res) => {
        if (res.status() >= 400) failed.push(`${res.status()} ${res.url()}`);
      });
      page.on('requestfailed', (req) => failed.push(`failed ${req.url()}`));
      page.on('console', (msg) => {
        if (/content security policy/i.test(msg.text())) cspErrors.push(msg.text());
      });

      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);

      expect(failed).toEqual([]);
      expect(cspErrors).toEqual([]);
      const fontLoaded = await page.evaluate(() =>
        [...document.fonts].some((f) => f.family.startsWith('Inter') && f.status === 'loaded'),
      );
      expect(fontLoaded).toBe(true);
    });

    test('page basics from Part 14.2, 15.1 and 16.7', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[http-equiv="content-security-policy"]')).toHaveCount(1);
      await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
        'content',
        'strict-origin-when-cross-origin',
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
    });
  });
}

test('"Skip to content" is the first focusable element and moves focus to main', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit only tabs to links with the Option key by default');
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('internal links work under the /INSIDE/ base path', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Privacy' }).click();
  await expect(page).toHaveURL(/\/INSIDE\/privacy\/$/);
  await expect(page.locator('h1')).toHaveText('Privacy');
  await page.getByRole('link', { name: 'INSIDE', exact: true }).click();
  await expect(page).toHaveURL(/\/INSIDE\/$/);
});

test('the privacy page says the host logs IP addresses (Part 16.6)', async ({ page }) => {
  await page.goto('privacy/');
  await expect(page.getByText('GitHub logs and stores your IP address')).toBeVisible();
});

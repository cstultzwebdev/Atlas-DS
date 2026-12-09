import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('core journeys', () => {
  // A first visit to / opens the intro cover, which makes the page underneath inert.
  // These journeys are about the app, so start as a returning visitor.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('atlas:intro-seen', '1'));
  });

  test('home → explore → position detail', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.getByRole('link', { name: 'Start exploring' }).click();
    await expect(page).toHaveURL(/\/explore$/);
    await expect(page).toHaveTitle(/Explore/);

    const firstCard = page.getByRole('main').getByRole('listitem').first().getByRole('link');
    const title = await firstCard.textContent();
    await firstCard.click();
    await expect(page.getByRole('heading', { level: 1, name: title ?? '' })).toBeVisible();
  });

  test('search filters results and is saved in the URL', async ({ page }) => {
    await page.goto('/explore');
    await page.getByRole('searchbox', { name: 'Search positions' }).fill('staredown');
    await expect(page).toHaveURL(/q=staredown/);
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1);
  });

  test('unknown position shows a not-found state', async ({ page }) => {
    await page.goto('/explore/does-not-exist');
    await expect(page.getByText('Position not found')).toBeVisible();
  });

  test('case study renders live token stats', async ({ page }) => {
    await page.goto('/case-study');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Contrast checks passing')).toBeVisible();
  });

  test('theme toggle switches and persists', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('accessibility', () => {
  for (const path of [
    '/',
    '/explore',
    '/explore/distance-closed-guard',
    '/quiz',
    '/train',
    '/train?tab=path',
    '/case-study',
  ]) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${path} has no axe violations (${theme})`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('atlas-theme', t), theme);
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
          // The case study embeds Figma's own viewer: its markup is Figma's, not ours.
          .exclude('iframe[src*="figma.com"]')
          .analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }
});

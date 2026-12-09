#!/usr/bin/env node
/**
 * Capture case-study screenshots of real stories from a running Storybook.
 *
 *   npm run storybook          # in one terminal (http://localhost:6006)
 *   npm run screenshots        # in another → docs/screenshots/*.png (2x, light + dark)
 *
 * Shots are taken with Playwright's Chromium, so MSW mocks and fonts behave like a real browser.
 * Edit SHOTS to add or remove stories. Set STORYBOOK_URL to point at another host.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright';

const BASE = process.env.STORYBOOK_URL ?? 'http://localhost:6006';
const OUT = path.resolve('docs/screenshots');
const PAD = 32;

/** [file name, story id, themes, viewport width, mode] — mode 'element' crops to the component, 'page' keeps the viewport. */
const SHOTS = [
  ['buttons', 'ui-button--all-variants', ['light', 'dark'], 1100, 'element'],
  ['alerts', 'ui-alert--all-tones', ['light', 'dark'], 800, 'element'],
  ['chat', 'ui-chat--conversation', ['light', 'dark'], 700, 'element'],
  ['video-player', 'ui-videoplayer--with-chapters', ['light', 'dark'], 900, 'element'],
  ['calendar', 'ui-calendar--default', ['light', 'dark'], 600, 'element'],
  ['table', 'ui-table--sortable', ['light', 'dark'], 1100, 'element'],
  ['file-upload', 'ui-fileupload--with-list', ['light'], 800, 'element'],
  ['stepper', 'ui-stepper--default', ['light'], 1100, 'element'],
  ['pagination', 'ui-pagination--default', ['light'], 900, 'element'],
  ['breadcrumb', 'ui-breadcrumb--default', ['light'], 800, 'element'],
  ['chips', 'ui-chip--filter-group', ['light', 'dark'], 800, 'element'],
  ['list', 'ui-list--selectable', ['light'], 700, 'element'],
  ['progress-circle', 'ui-progresscircle--sizes', ['light'], 600, 'element'],
  ['state-loading', 'features-entries-entryexplorer--loading', ['light'], 1200, 'page'],
  ['state-empty', 'features-entries-entryexplorer--empty', ['light'], 1200, 'page'],
  ['state-error', 'features-entries-entryexplorer--server-error', ['light'], 1200, 'page'],
  ['state-success', 'features-entries-entryexplorer--default', ['light', 'dark'], 1200, 'page'],
  ['tokens-semantic-colors', 'foundations--semantic-colors', ['light', 'dark'], 1200, 'full'],
  ['tokens-contrast', 'foundations--contrast', ['light'], 1200, 'full'],
  ['tools-used', 'features-case-study-toolsused--default', ['light', 'dark'], 1280, 'full'],
];

/** Storybook's own UI with an addon panel open: shows the Figma link and the a11y checks next to the story. */
const UI_SHOTS = [
  ['storybook-design-panel', 'ui-button--all-variants', /design/i],
  ['storybook-a11y-panel', 'ui-chat--conversation', /accessibility/i],
];

const settle = async (page) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(400);
};

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const done = [];

  for (const [name, id, themes, width, mode] of SHOTS) {
    for (const theme of themes) {
      const ctx = await browser.newContext({
        viewport: { width, height: mode === 'element' ? 1400 : 800 },
        deviceScaleFactor: 2,
      });
      const page = await ctx.newPage();
      const global = theme === 'dark' ? '&globals=theme:Dark' : '';
      await page.goto(`${BASE}/iframe.html?id=${id}&viewMode=story${global}`);
      await page.locator('#storybook-root > *').first().waitFor();
      await settle(page);
      const file = path.join(OUT, `${name}-${theme}.png`);
      if (mode === 'element') {
        const box = await page.locator('#storybook-root').evaluate((root) => {
          // Union of the visible children, so popups and lists are included.
          const rects = [...root.querySelectorAll('*')]
            .map((n) => n.getBoundingClientRect())
            .filter((r) => r.width > 1 && r.height > 1);
          const x = Math.min(...rects.map((r) => r.left));
          const y = Math.min(...rects.map((r) => r.top));
          return {
            x,
            y,
            width: Math.max(...rects.map((r) => r.right)) - x,
            height: Math.max(...rects.map((r) => r.bottom)) - y,
          };
        });
        await page.screenshot({
          path: file,
          animations: 'disabled',
          clip: {
            x: Math.max(0, box.x - PAD),
            y: Math.max(0, box.y - PAD),
            width: box.width + PAD * 2,
            height: box.height + PAD * 2,
          },
        });
      } else {
        await page.screenshot({ path: file, animations: 'disabled', fullPage: mode === 'full' });
      }
      done.push(path.relative(process.cwd(), file));
      await ctx.close();
    }
  }

  for (const [name, id, tab] of UI_SHOTS) {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/?path=/story/${id}`);
    await page
      .frameLocator('#storybook-preview-iframe')
      .locator('#storybook-root > *')
      .first()
      .waitFor();
    await page.getByRole('tab', { name: tab }).first().click();
    await page.waitForTimeout(2500); // Figma embed / axe run
    const file = path.join(OUT, `${name}.png`);
    await page.screenshot({ path: file });
    done.push(path.relative(process.cwd(), file));
    await ctx.close();
  }

  await browser.close();
  console.log(`✔ ${done.length} screenshots in ${path.relative(process.cwd(), OUT)}/`);
}

main().catch((err) => {
  console.error(`✖ ${err.message}\n  Is Storybook running? Start it with: npm run storybook`);
  process.exit(1);
});

import { test, expect, type Page } from '@playwright/test';

/**
 * Ways to Give: saving a channel QR on a phone shows NO "Open GCash / BPI /
 * BDO" button — that button (spec 004) is off for now (spec 008). If it is
 * turned back on, replace these checks with the link checks it needs.
 *
 * Render-only: the QR image request is answered locally and the OS share
 * sheet is stubbed, so nothing leaves the browser.
 */

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

// 1×1 transparent PNG, served for any QR image fetch.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

/** Stubs the share sheet (recording each call) and keeps the QR fetch local. */
const prepare = async (page: Page) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __shared: number };
    w.__shared = 0;
    Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
    Object.defineProperty(navigator, 'share', {
      value: async () => {
        w.__shared += 1;
      },
      configurable: true,
    });
  });
  await page.route('**/*.blob.vercel-storage.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: PNG })
  );
};

const CHANNELS = ['GCash', 'BPI', 'BDO'];

for (const [device, userAgent, viewport] of [
  ['iPhone', IPHONE_UA, { width: 390, height: 844 }],
  ['Android', ANDROID_UA, { width: 412, height: 915 }],
] as const) {
  test.describe(`Ways to Give — no Open app button on ${device}`, () => {
    test.use({ userAgent, viewport, hasTouch: true });

    test('saving each QR shows no Open button', async ({ page }) => {
      await prepare(page);
      await page.goto('/give/ways-to-give');

      for (const [i, name] of CHANNELS.entries()) {
        const card = page
          .locator('.giving-channel-card', { has: page.getByRole('heading', { name, exact: true }) })
          .first();
        await card.scrollIntoViewIfNeeded();
        await card.getByRole('button', { name: /download qr/i }).click();

        // The save really happened (share sheet called), and still no button.
        await expect.poll(() => page.evaluate(() => (window as unknown as { __shared: number }).__shared)).toBe(i + 1);
        await expect(card.getByRole('button', { name: /download qr/i })).toBeEnabled();
        await expect(page.getByRole('link', { name: /^open (gcash|bpi|bdo)$/i })).toHaveCount(0);
        await expect(page.locator('.gcs-open-app')).toHaveCount(0);
      }
    });
  });
}

import { test, expect, type Page } from '@playwright/test';

/**
 * Ways to Give: "Open GCash" after saving the GCash QR (spec 004, FR-010/FR-012).
 *
 * iPhone must never navigate to a custom scheme (`gcash://`): when the browser
 * can't hand it to an app, iOS shows "cannot open the page because it has an
 * invalid address". The button is a plain https universal link instead.
 *
 * Render-only: the QR image request is answered locally and the OS share
 * sheet is stubbed, so nothing leaves the browser.
 */

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

const GCASH_UNIVERSAL_LINK = `https://www.gcash.com/getting-started?redirect=${encodeURIComponent(
  'gcash://com.mynt.gcash/app/006300000100'
)}`;

// 1×1 transparent PNG, served for any QR image fetch.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

/** Stubs the share sheet, keeps the QR fetch local, and records every navigation attempt. */
const prepare = async (page: Page) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
    Object.defineProperty(navigator, 'share', { value: async () => undefined, configurable: true });
  });
  await page.route('**/*.blob.vercel-storage.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: PNG })
  );
  // Anything leaving for gcash.com / the stores is recorded and stopped here.
  const leftFor: string[] = [];
  await page.context().route(/gcash\.com|apps\.apple\.com|play\.google\.com/, (route) => {
    leftFor.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>stub</p>' });
  });
  return leftFor;
};

const saveGCashQr = async (page: Page) => {
  await page.goto('/give/ways-to-give');
  const card = page.locator('.giving-channel-card', { has: page.getByRole('heading', { name: 'GCash', exact: true }) }).first();
  await card.scrollIntoViewIfNeeded();
  await card.getByRole('button', { name: /download qr/i }).click();
  const open = card.getByRole('link', { name: /open gcash/i });
  await expect(open).toBeVisible();
  return open;
};

test.describe('Ways to Give — Open GCash on iPhone', () => {
  test.use({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844 }, hasTouch: true });

  test('links to the GCash universal link, never a gcash:// scheme', async ({ page, context }) => {
    const leftFor = await prepare(page);
    const consoleUrls: string[] = [];
    page.on('framenavigated', (f) => consoleUrls.push(f.url()));

    const open = await saveGCashQr(page);
    await expect(open).toHaveAttribute('href', GCASH_UNIVERSAL_LINK);
    await expect(open).toHaveAttribute('target', '_blank');

    const [popup] = await Promise.all([context.waitForEvent('page'), open.click()]);
    await popup.waitForLoadState();

    // The new tab went to the universal link; the giving page stayed put and
    // nothing ever tried a custom scheme (the source of the "invalid address" alert).
    expect(popup.url()).toBe(GCASH_UNIVERSAL_LINK);
    expect(page.url()).toContain('/give/ways-to-give');
    expect(leftFor).toEqual([GCASH_UNIVERSAL_LINK]);
    expect([...consoleUrls, ...leftFor].some((u) => u.startsWith('gcash:') || u.startsWith('itms-apps:'))).toBe(false);
  });
});

test.describe('Ways to Give — Open GCash on Android', () => {
  test.use({ userAgent: ANDROID_UA, viewport: { width: 412, height: 915 }, hasTouch: true });

  test('keeps the intent URL with the Play Store fallback', async ({ page }) => {
    await prepare(page);
    const open = await saveGCashQr(page);
    const href = await open.getAttribute('href');
    expect(href).toMatch(/^intent:\/\/com\.mynt\.gcash\/app\/006300000100#Intent;scheme=gcash;package=com\.globe\.gcash\.android;/);
    expect(href).toContain(`S.browser_fallback_url=${encodeURIComponent('https://play.google.com/store/apps/details?id=com.globe.gcash.android')}`);
  });
});

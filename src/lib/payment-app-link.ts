/**
 * Payment app links (GCash, BPI, BDO)
 *
 * Builds the link behind the ways-to-give "Open <app>" button (issue #323,
 * Option C; spec 004). Goal: open the app itself when it's installed, and the
 * app's store page when it isn't. None of these apps publishes a link that
 * pre-fills a recipient, so the giver still scans the QR they just saved.
 *
 * Opening an installed app from a web page needs a link the app itself
 * registers. GCash publishes both kinds in
 * https://www.gcash.com/.well-known/apple-app-site-association: its scheme
 * (`gcash://com.mynt.gcash/app/<screen>`, `deepLink`) and the https pages iOS
 * hands to the app (`iosUniversalLink`). BPI and BDO publish neither, so on
 * iPhone the store page is the best a website can do — an installed app
 * shows "Open" there.
 *
 *   • Android: every app gets an `intent://` URL that names the package and
 *     carries the Play Store page as `S.browser_fallback_url`. Chrome opens the
 *     app if it's installed and takes the link, and goes to the Play Store
 *     otherwise — the browser does the fallback, no timers. Apps without a
 *     deep link try their `https` handler (see `getPaymentAppTarget`).
 *   • iPhone/iPad: never a custom scheme. When the app can't take it (or the
 *     browser won't pass it on), iOS shows "cannot open the page because it
 *     has an invalid address", and a page can neither detect nor hide that.
 *     A universal link has no such failure: iOS opens the installed app, and
 *     otherwise the browser just loads the app's web page.
 */

import type { MobilePlatform } from '@/lib/mobile-platform';

export interface PaymentApp {
  /** Play Store package id, e.g. `com.globe.gcash.android`. */
  androidPackage: string;
  /** Numeric App Store id (the digits after `id` in an apps.apple.com URL). */
  iosAppStoreId: string;
  /**
   * A link the app registers itself (`scheme://host/path`), used on Android
   * to open the installed app directly. Leave unset when the app publishes
   * none — Android then tries the app's https handler.
   */
  deepLink?: string;
  /**
   * iOS: an https URL the app claims in its own apple-app-site-association.
   * Opens the installed app; loads the web page when it isn't installed.
   * Leave unset when the app publishes none — iPhone then opens the App Store.
   */
  iosUniversalLink?: string;
}

/** What the button renders: a real link (works without JS) plus how to open it. */
export interface PaymentAppTarget {
  href: string;
  /**
   * Store pages open in a new tab so the giving page — and its receipt-upload
   * form — is still there when the giver comes back. Intent URLs stay in the
   * same tab: Chrome hands them off without navigating the page away.
   */
  newTab: boolean;
}

export const playStoreUrl = (androidPackage: string): string =>
  `https://play.google.com/store/apps/details?id=${androidPackage}`;

// The `/ph/` storefront: the church's givers, and the apps are PH-only.
export const appStoreUrl = (iosAppStoreId: string): string =>
  `https://apps.apple.com/ph/app/id${iosAppStoreId}`;

/**
 * Wraps a deep link (`gcash://com.mynt.gcash/app/…`) in an Android intent URL:
 * `intent://com.mynt.gcash/app/…#Intent;scheme=gcash;package=…;S.browser_fallback_url=…;end`.
 * Returns null for a link that has no `scheme://` to split on.
 */
export const androidIntentUrl = (androidPackage: string, deepLink: string): string | null => {
  const match = /^([a-z][a-z0-9+.-]*):\/\/(.*)$/i.exec(deepLink);
  if (!match) return null;
  const [, scheme, rest] = match;
  return (
    `intent://${rest}#Intent;scheme=${scheme};package=${androidPackage};` +
    `S.browser_fallback_url=${encodeURIComponent(playStoreUrl(androidPackage))};end`
  );
};

/** Picks the link for this device; `null` where no app store applies. */
export const getPaymentAppTarget = (
  app: PaymentApp,
  platform: MobilePlatform | null
): PaymentAppTarget | null => {
  if (platform === 'android') {
    // Always an intent: Chrome falls back to the Play Store on its own, so
    // trying the app first never leaves the giver worse off. Without a deep
    // link, `https://` asks for the app's own web-link handler (`intent://
    // #Intent;scheme=https;package=…`) — it opens the app only if the app takes
    // plain web links, and otherwise lands on the Play Store page.
    const intent = androidIntentUrl(app.androidPackage, app.deepLink ?? 'https://');
    return intent
      ? { href: intent, newTab: false }
      : { href: playStoreUrl(app.androidPackage), newTab: true };
  }

  if (platform === 'ios') {
    // A plain tap on an https link: the only way iOS opens another app from a
    // page without risking the "invalid address" alert. New tab, so the giving
    // page is still here if the browser loads the web page instead.
    return { href: app.iosUniversalLink ?? appStoreUrl(app.iosAppStoreId), newTab: true };
  }

  return null;
};

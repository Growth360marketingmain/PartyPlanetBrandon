/**
 * Google Ads consent + tag loading.
 *
 * Consent model: the site's existing cookie preferences (pp-cookie-prefs-v1,
 * managed on /cookies) own the marketing choice. This module:
 *  - resolves the visitor's region via same-origin /cdn-cgi/trace;
 *  - treats a stored marketing choice as the visitor's decision;
 *  - outside consent regions, an absent choice defaults to permitted
 *    (the /cookies page and the banner remain the opt-out);
 *  - inside consent regions, an absent choice stays denied until the
 *    consent banner is answered.
 *
 * The Google tag loads with Advanced Consent Mode: it always loads, and the
 * consent signals set here decide what Google may measure.
 */

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const GOOGLE_ADS_ID = "AW-710313033";
/** Purchase conversion action: "[34e8] Google for WooCommerce purchase action". */
export const PURCHASE_SEND_TO = "AW-710313033/aGgZCISMsYoaEMmI2tIC";

const PP_PREFS_KEY = "pp-cookie-prefs-v1";
const NOTICE_VERSION = "cookie-banner-2026-10";

const CONSENT_COUNTRIES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE", "IS", "LI", "NO", "GB", "CH", "CA",
];

let consentRegion: Promise<boolean> | undefined;

export function isConsentRequiredRegion(): Promise<boolean> {
  return (consentRegion ??= lookupConsentRegion());
}

async function lookupConsentRegion(): Promise<boolean> {
  try {
    const res = await fetch("/cdn-cgi/trace", { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return true;
    const country = (await res.text()).match(/^loc=([A-Z0-9]{2})$/m)?.[1];
    if (!country || country === "XX" || country === "T1") return true;
    return CONSENT_COUNTRIES.includes(country);
  } catch {
    return true;
  }
}

/** The stored marketing choice from the site's cookie preferences, or null when none was recorded. */
export function readMarketingChoice(): boolean | null {
  try {
    const raw = window.localStorage.getItem(PP_PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { marketing?: boolean };
    return typeof parsed.marketing === "boolean" ? parsed.marketing : null;
  } catch {
    return null;
  }
}

/** Whether this visitor has recorded any cookie preference at all. */
export function hasStoredChoice(): boolean {
  try {
    return window.localStorage.getItem(PP_PREFS_KEY) !== null;
  } catch {
    return false;
  }
}

/** Explicit stored advertising acceptance (used for any future customer matching). */
export async function hasAdConsent(): Promise<boolean> {
  return readMarketingChoice() === true;
}

/** Current effective advertising-tracking permission. */
export async function canTrackAds(): Promise<boolean> {
  const stored = readMarketingChoice();
  if (stored !== null) return stored;
  const required = await isConsentRequiredRegion();
  const latest = readMarketingChoice();
  if (latest !== null) return latest;
  return !required;
}

/** Push the current decision to Google's consent signals. */
export function updateConsent(decision: "granted" | "denied") {
  if (decision === "denied") window.gtag?.("set", "user_data", null);
  window.gtag?.("consent", "update", {
    ad_storage: decision,
    ad_user_data: decision,
    ad_personalization: decision,
  });
}

/**
 * Persist a banner/settings decision into the site's cookie preferences and
 * update Google's signals. Keeps the marketing/analytics choice in one place
 * (pp-cookie-prefs-v1) and records acceptance evidence.
 */
export function recordConsentChoice(granted: boolean) {
  try {
    let prefs: Record<string, unknown> = {};
    const raw = window.localStorage.getItem(PP_PREFS_KEY);
    if (raw) prefs = JSON.parse(raw) as Record<string, unknown>;
    prefs.essential = true;
    prefs.marketing = granted;
    prefs.consentMeta = { notice: NOTICE_VERSION, at: new Date().toISOString() };
    window.localStorage.setItem(PP_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore storage failures */
  }
  updateConsent(granted ? "granted" : "denied");
}

/**
 * Load the Google tag (Advanced Consent Mode: always loads; consent signals
 * govern measurement). Call once from a client effect in the app root.
 */
export async function loadGoogleAds() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || ((...args: unknown[]) => window.dataLayer.push(args));
  if (document.querySelector("script[data-google-ads]")) return;

  const allowed = await canTrackAds();
  updateConsent(allowed ? "granted" : "denied");

  window.gtag("set", "developer_id.dZjgwMW", true);
  window.gtag("js", new Date());
  window.gtag("config", GOOGLE_ADS_ID);

  const script = document.createElement("script");
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
  script.async = true;
  script.dataset.googleAds = "";
  document.head.appendChild(script);
}

/** Report the site's purchase conversion (real value + order id for de-dup). */
export async function sendPurchaseConversion(value: number, transactionId: string) {
  if (!transactionId) return;
  window.gtag?.("event", "conversion", {
    send_to: PURCHASE_SEND_TO,
    value,
    currency: "USD",
    transaction_id: transactionId,
  });
}

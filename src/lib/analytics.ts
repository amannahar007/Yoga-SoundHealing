export const COOKIE_CONSENT_STORAGE_KEY = "ojaswani_cookie_consent";
export const CONSENT_CHANGE_EVENT = "ojaswani-cookie-consent-change";

export type CookieConsentChoice = "accepted" | "rejected";

export type AnalyticsEventName =
  | "whatsapp_click"
  | "register_start"
  | "register_submit"
  | "pricing_view";

export type AnalyticsParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function getCookieConsent(): CookieConsentChoice | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (raw === "accepted" || raw === "rejected") {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export function setCookieConsent(choice: CookieConsentChoice): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice);
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
  window.dispatchEvent(new CustomEvent<CookieConsentChoice>(CONSENT_CHANGE_EVENT, { detail: choice }));
}

export function hasAnalyticsConsent(): boolean {
  return getCookieConsent() === "accepted";
}

export function trackEvent(name: AnalyticsEventName, params?: AnalyticsParams): boolean {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) {
    return false;
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", name, params ?? {});
  }
  if (typeof window.fbq === "function") {
    window.fbq("trackCustom", name, params ?? {});
  }
  return true;
}

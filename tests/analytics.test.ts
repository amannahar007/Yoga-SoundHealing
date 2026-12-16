import { afterEach, describe, expect, it, vi } from "vitest";
import {
  COOKIE_CONSENT_STORAGE_KEY,
  getCookieConsent,
  hasAnalyticsConsent,
  setCookieConsent,
  trackEvent,
} from "../src/lib/analytics";

function installMockWindow(initialConsent?: string) {
  const storage = new Map<string, string>();
  if (initialConsent !== undefined) {
    storage.set(COOKIE_CONSENT_STORAGE_KEY, initialConsent);
  }

  const gtag = vi.fn();
  const fbq = vi.fn();
  const dispatchEvent = vi.fn();

  const mockWindow = {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
    },
    gtag,
    fbq,
    dispatchEvent,
  };

  vi.stubGlobal("window", mockWindow);
  if (typeof globalThis.CustomEvent === "undefined") {
    vi.stubGlobal(
      "CustomEvent",
      class MockCustomEvent<T> {
        type: string;
        detail: T | undefined;
        constructor(type: string, init?: { detail?: T }) {
          this.type = type;
          this.detail = init?.detail;
        }
      }
    );
  }

  return { gtag, fbq, storage, dispatchEvent };
}

describe("Analytics consent gate", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("blocks analytics events before consent is chosen or when rejected", () => {
    const { gtag, fbq } = installMockWindow();
    expect(getCookieConsent()).toBeNull();
    expect(hasAnalyticsConsent()).toBe(false);
    expect(trackEvent("pricing_view")).toBe(false);
    expect(gtag).not.toHaveBeenCalled();
    expect(fbq).not.toHaveBeenCalled();

    setCookieConsent("rejected");
    expect(getCookieConsent()).toBe("rejected");
    expect(hasAnalyticsConsent()).toBe(false);
    expect(trackEvent("whatsapp_click", { location: "hero" })).toBe(false);
    expect(gtag).not.toHaveBeenCalled();
    expect(fbq).not.toHaveBeenCalled();
  });

  it("fires GA4 and Meta Pixel events only after explicit acceptance", () => {
    const { gtag, fbq, storage } = installMockWindow();
    setCookieConsent("accepted");

    expect(storage.get(COOKIE_CONSENT_STORAGE_KEY)).toBe("accepted");
    expect(hasAnalyticsConsent()).toBe(true);
    expect(
      trackEvent("register_submit", { class_id: "yoga-women", mode: "Offline" })
    ).toBe(true);

    expect(gtag).toHaveBeenCalledWith("event", "register_submit", {
      class_id: "yoga-women",
      mode: "Offline",
    });
    expect(fbq).toHaveBeenCalledWith("trackCustom", "register_submit", {
      class_id: "yoga-women",
      mode: "Offline",
    });
  });
});

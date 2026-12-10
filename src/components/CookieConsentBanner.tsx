"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  type CookieConsentChoice,
  getCookieConsent,
  setCookieConsent,
} from "@/lib/analytics";

export function CookieConsentBanner() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<CookieConsentChoice | "loading">("loading");

  useEffect(() => {
    const existing = getCookieConsent();
    if (existing) {
      setChoice(existing);
      return;
    }
    const timer = window.setTimeout(() => {
      setChoice("pending" as unknown as CookieConsentChoice);
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  if (choice === "loading" || choice === "accepted" || choice === "rejected") {
    return null;
  }

  function handleDecision(decision: CookieConsentChoice) {
    setCookieConsent(decision);
    setChoice(decision);
  }

  const isJoinPage = pathname?.startsWith("/join");
  const bottomPositionClass = isJoinPage
    ? "bottom-4"
    : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-4";

  return (
    <aside
      role="dialog"
      aria-label="Cookie consent"
      data-testid="cookie-consent-banner"
      className={`fixed left-4 right-4 z-40 rounded-[3px] border hairline bg-[var(--cream-light)] p-4 shadow-sm md:right-auto md:max-w-md ${bottomPositionClass}`}
    >
      <p className="text-xs leading-relaxed text-[var(--green)]">
        We use essential browser storage for security and optional analytics cookies only with your
        consent. Read our{" "}
        <Link
          href="/privacy"
          className="underline decoration-[var(--accent-rule)] underline-offset-4"
        >
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleDecision("rejected")}
          className="inline-flex items-center justify-center rounded-[3px] border border-[var(--green)] bg-[var(--cream)] px-3 py-2 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)] transition-colors hover:bg-[var(--green)] hover:text-[var(--cream-light)]"
        >
          Reject
        </button>
        <button
          type="button"
          onClick={() => handleDecision("accepted")}
          className="inline-flex items-center justify-center rounded-[3px] border border-[var(--green)] bg-[var(--cream)] px-3 py-2 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)] transition-colors hover:bg-[var(--green)] hover:text-[var(--cream-light)]"
        >
          Accept
        </button>
      </div>
    </aside>
  );
}

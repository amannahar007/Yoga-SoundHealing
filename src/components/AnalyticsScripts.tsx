"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import {
  CONSENT_CHANGE_EVENT,
  type CookieConsentChoice,
  getCookieConsent,
} from "@/lib/analytics";

function sanitizeGaId(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  return /^G-[A-Za-z0-9]+$/.test(trimmed) ? trimmed : "";
}

function sanitizePixelId(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  return /^\d+$/.test(trimmed) ? trimmed : "";
}

export function AnalyticsScripts() {
  const [consented, setConsented] = useState(false);

  const gaId = sanitizeGaId(process.env.NEXT_PUBLIC_GA_ID);
  const pixelId = sanitizePixelId(process.env.NEXT_PUBLIC_META_PIXEL_ID);

  useEffect(() => {
    setConsented(getCookieConsent() === "accepted");

    function handleConsentChange(event: Event) {
      const detail = (event as CustomEvent<CookieConsentChoice>).detail;
      if (detail === "accepted" || detail === "rejected") {
        setConsented(detail === "accepted");
      } else {
        setConsented(getCookieConsent() === "accepted");
      }
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === "ojaswani_cookie_consent") {
        setConsented(event.newValue === "accepted");
      }
    }

    window.addEventListener(CONSENT_CHANGE_EVENT, handleConsentChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, handleConsentChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  if (!consented) {
    return null;
  }

  return (
    <>
      {gaId ? (
        <>
          <Script
            id="ga4-loader"
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} window.gtag = gtag; gtag('js', new Date()); gtag('config', '${gaId}', { anonymize_ip: true });`}
          </Script>
        </>
      ) : null}

      {pixelId ? (
        <Script id="meta-pixel-init" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init', '${pixelId}');fbq('track', 'PageView');`}
        </Script>
      ) : null}
    </>
  );
}

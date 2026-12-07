import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost, Source_Sans_3 } from "next/font/google";
import type { ReactNode } from "react";
import { siteContent } from "@content/site";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getGoldCssValue, getPublicSiteUrl } from "@/lib/site-config";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-heading",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-ui",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const publicUrl = getPublicSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title: {
    default: `${siteContent.brand.name} | ${siteContent.location.city}`,
    template: `%s | ${siteContent.brand.name}`,
  },
  description:
    "Yoga for women, men and kids, online and offline classes, sound healing and Zumba in Rajkot.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteContent.brand.name,
    title: `${siteContent.brand.name} | ${siteContent.location.city}`,
    description:
      "Yoga for women, men and kids, online and offline classes, sound healing and Zumba in Rajkot.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: siteContent.brand.logoAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteContent.brand.name} | ${siteContent.location.city}`,
    description:
      "Yoga for women, men and kids, online and offline classes, sound healing and Zumba in Rajkot.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0C3124",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const goldAccent = getGoldCssValue();
  const hasSampledGold = /^#[0-9A-Fa-f]{6}$/.test(siteContent.brand.goldAccentHex.trim());

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jost.variable} ${sourceSans.variable}`}
      style={
        hasSampledGold
          ? ({ ["--gold" as string]: goldAccent } as React.CSSProperties)
          : undefined
      }
    >
      <body className="flex min-h-screen flex-col bg-[var(--cream)] text-[var(--green)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[3px] focus:bg-[var(--green)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--cream-light)]"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="page-enter flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}

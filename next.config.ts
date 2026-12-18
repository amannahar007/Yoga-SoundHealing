import type { NextConfig } from "next";
import { legacyClassRedirects } from "./content/services";
import { siteContent } from "./content/site";

const isLocalHttpOrigin =
  (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("http://localhost") ||
  (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("http://127.0.0.1");

const cspDirectives = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://checkout.razorpay.com https://www.googletagmanager.com https://connect.facebook.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.google-analytics.com https://www.facebook.com",
  "font-src 'self'",
  "frame-src https://challenges.cloudflare.com https://checkout.razorpay.com https://api.razorpay.com",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://challenges.cloudflare.com https://checkout.razorpay.com https://api.razorpay.com https://lumberjack.razorpay.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.facebook.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isLocalHttpOrigin ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: cspDirectives },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 85],
    minimumCacheTTL: 2678400,
  },
  async redirects() {
    const redirectsList: Array<{
      source: string;
      destination: string;
      permanent: boolean;
      has?: Array<{ type: "host"; value: string }>;
    }> = legacyClassRedirects.map((item) => ({
      source: item.source,
      destination: item.destination,
      permanent: true,
    }));

    const canonical = siteContent.domain.canonicalHost.trim();
    if (canonical) {
      const altHost = canonical.startsWith("www.") ? canonical.slice(4) : `www.${canonical}`;
      redirectsList.push({
        source: "/:path*",
        has: [{ type: "host", value: altHost }],
        destination: `https://${canonical}/:path*`,
        permanent: true,
      });
    }
    return redirectsList;
  },
  async headers() {
    const noStoreHeader = [
      { key: "Cache-Control", value: "no-store, private, max-age=0" },
      { key: "CDN-Cache-Control", value: "no-store" },
    ];
    const staticAssetCacheHeaders = [
      {
        key: "Cache-Control",
        value: "public, max-age=604800, stale-while-revalidate=2592000",
      },
      {
        key: "CDN-Cache-Control",
        value: "public, max-age=2592000",
      },
    ];
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      { source: "/products/:path*", headers: staticAssetCacheHeaders },
      { source: "/founder/:path*", headers: staticAssetCacheHeaders },
      { source: "/brand/:path*", headers: staticAssetCacheHeaders },
      { source: "/favicon.ico", headers: staticAssetCacheHeaders },
      { source: "/favicon-32x32.png", headers: staticAssetCacheHeaders },
      { source: "/apple-touch-icon.png", headers: staticAssetCacheHeaders },
      { source: "/icon-192.png", headers: staticAssetCacheHeaders },
      { source: "/icon-512.png", headers: staticAssetCacheHeaders },
      { source: "/og-image.png", headers: staticAssetCacheHeaders },
      { source: "/healthz", headers: noStoreHeader },
      { source: "/join", headers: noStoreHeader },
      { source: "/login", headers: noStoreHeader },
      { source: "/signup", headers: noStoreHeader },
      { source: "/account", headers: noStoreHeader },
      { source: "/account/:path*", headers: noStoreHeader },
      { source: "/checkout", headers: noStoreHeader },
      { source: "/checkout/:path*", headers: noStoreHeader },
      { source: "/admin", headers: noStoreHeader },
      { source: "/admin/:path*", headers: noStoreHeader },
      { source: "/auth/:path*", headers: noStoreHeader },
      { source: "/api/:path*", headers: noStoreHeader },
    ];
  },
};

export default nextConfig;

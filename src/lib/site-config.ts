import { siteContent } from "@content/site";

export function getPublicSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, "");
  }
  const configured = siteContent.domain.siteUrl.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

export function resolveRequestOrigin(request: Request): string {
  const configuredDomain = siteContent.domain.siteUrl.trim();
  if (configuredDomain && /^https?:\/\//i.test(configuredDomain)) {
    return configuredDomain.replace(/\/+$/, "");
  }

  const fallback = getPublicSiteUrl();

  try {
    const parsed = new URL(request.url);
    const isLocalHost =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    const isVercelPreview =
      process.env.VERCEL_ENV === "preview" &&
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".vercel.app");

    if (
      (isLocalHost && fallback.includes("localhost")) ||
      isVercelPreview
    ) {
      return parsed.origin.replace(/\/+$/, "");
    }
  } catch {
    // Ignore malformed request URLs and fall back safely.
  }

  return fallback;
}

export function getGoldCssValue(): string {
  const hex = siteContent.brand.goldAccentHex.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
    return hex;
  }
  return "#C3BDA3";
}

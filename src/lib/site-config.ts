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

export function getGoldCssValue(): string {
  const hex = siteContent.brand.goldAccentHex.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
    return hex;
  }
  return "#C3BDA3";
}

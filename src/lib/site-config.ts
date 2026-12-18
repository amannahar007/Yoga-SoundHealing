import { siteContent } from "@content/site";

function normalizeHttpUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (trimmed && /^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/\/+$/, "");
  }
  return null;
}

export function isNetlifyPreviewContext(): boolean {
  const ctx = process.env.CONTEXT?.trim();
  return ctx === "deploy-preview" || ctx === "branch-deploy";
}

export function getPublicSiteUrl(): string {
  if (isNetlifyPreviewContext()) {
    const previewUrl =
      normalizeHttpUrl(process.env.DEPLOY_PRIME_URL) ??
      normalizeHttpUrl(process.env.DEPLOY_URL);
    if (previewUrl) {
      return previewUrl;
    }
  }

  const envUrl = normalizeHttpUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (envUrl) {
    return envUrl;
  }

  const configured = normalizeHttpUrl(siteContent.domain.siteUrl);
  if (configured) {
    return configured;
  }

  const netlifyUrl =
    normalizeHttpUrl(process.env.URL) ??
    normalizeHttpUrl(process.env.DEPLOY_PRIME_URL);
  if (netlifyUrl) {
    return netlifyUrl;
  }

  return "http://localhost:3000";
}

export function resolveRequestOrigin(request: Request): string {
  const configuredDomain = normalizeHttpUrl(siteContent.domain.siteUrl);
  if (configuredDomain) {
    return configuredDomain;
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
    const isNetlifyPreview =
      isNetlifyPreviewContext() &&
      parsed.protocol === "https:" &&
      (parsed.hostname.endsWith(".netlify.app") ||
        parsed.hostname.endsWith(".netlify.live"));
    const trustedOrigins = [
      normalizeHttpUrl(process.env.URL),
      normalizeHttpUrl(process.env.DEPLOY_PRIME_URL),
      normalizeHttpUrl(process.env.DEPLOY_URL),
      normalizeHttpUrl(process.env.NEXT_PUBLIC_SITE_URL),
    ].filter((value): value is string => value !== null);
    const parsedOrigin = parsed.origin.replace(/\/+$/, "");
    const matchesTrustedOrigin =
      parsed.protocol === "https:" && trustedOrigins.includes(parsedOrigin);

    if (
      (isLocalHost && fallback.includes("localhost")) ||
      isVercelPreview ||
      isNetlifyPreview ||
      matchesTrustedOrigin
    ) {
      return parsedOrigin;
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

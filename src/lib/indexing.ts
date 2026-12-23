import { siteContent } from "@content/site";
import { getPublicSiteUrl, isNetlifyPreviewContext } from "./site-config";

export function isPendingContentEnabled(): boolean {
  return process.env.ALLOW_PENDING_CONTENT === "1";
}

export function extractHostName(rawHostOrUrl: string | null | undefined): string {
  if (!rawHostOrUrl) {
    return "";
  }
  const firstEntry = rawHostOrUrl.split(",")[0]?.trim() ?? "";
  if (!firstEntry) {
    return "";
  }

  let candidate = firstEntry;
  if (/^https?:\/\//i.test(candidate)) {
    try {
      return new URL(candidate).hostname.toLowerCase();
    } catch {
      return "";
    }
  }

  // Strip port suffix from "example.com:3000"
  const colonIdx = candidate.indexOf(":");
  if (colonIdx !== -1 && !candidate.startsWith("[")) {
    candidate = candidate.slice(0, colonIdx);
  }
  return candidate.toLowerCase();
}

export function isStagingOrPreviewHost(rawHostOrUrl?: string | null): boolean {
  const host = extractHostName(rawHostOrUrl ?? getPublicSiteUrl());
  if (!host) {
    return false;
  }
  return (
    host.endsWith(".netlify.app") ||
    host.endsWith(".netlify.live") ||
    host.endsWith(".vercel.app") ||
    host.endsWith(".workers.dev") ||
    host.endsWith(".pages.dev")
  );
}

export function shouldNoIndexSite(rawHostOrUrl?: string | null): boolean {
  if (isPendingContentEnabled() || isNetlifyPreviewContext()) {
    return true;
  }
  return isStagingOrPreviewHost(rawHostOrUrl);
}

export function getPostLaunchNetlifyRedirectUrl(params: {
  host: string | null | undefined;
  pathname: string;
  search?: string;
}): string | null {
  if (isPendingContentEnabled() || isNetlifyPreviewContext()) {
    return null;
  }

  const canonicalHost = extractHostName(siteContent.domain.canonicalHost);
  if (!canonicalHost || isStagingOrPreviewHost(canonicalHost)) {
    return null;
  }

  const requestHost = extractHostName(params.host);
  if (!requestHost || !requestHost.endsWith(".netlify.app") || requestHost === canonicalHost) {
    return null;
  }

  const suffix = params.search ?? "";
  return `https://${canonicalHost}${params.pathname}${suffix}`;
}

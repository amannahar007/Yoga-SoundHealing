export interface MiddlewareCookie {
  name: string;
  value: string;
}

const PROTECTED_PREFIXES = ["/account", "/checkout", "/admin"] as const;
const DEFAULT_REFRESH_WINDOW_MS = 120_000;
const AUTH_COOKIE_PATTERN = /^(sb-[a-z0-9_-]+-auth-token)(?:\.(\d+))?$/i;

export function requiresProtectedAuth(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function hasSupabaseSessionCookie(cookies: readonly MiddlewareCookie[]): boolean {
  return cookies.some(
    (cookie) => AUTH_COOKIE_PATTERN.test(cookie.name) && cookie.value.trim().length > 0
  );
}

function decodeBase64UrlUtf8(input: string): string | null {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(padLength);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function reassembleSupabaseSessionCookies(
  cookies: readonly MiddlewareCookie[]
): string | null {
  const groups = new Map<string, Array<{ index: number; value: string }>>();

  for (const cookie of cookies) {
    const match = AUTH_COOKIE_PATTERN.exec(cookie.name);
    if (!match || !cookie.value) {
      continue;
    }
    const baseName = match[1];
    const index = match[2] === undefined ? -1 : Number.parseInt(match[2], 10);
    const bucket = groups.get(baseName) ?? [];
    bucket.push({ index, value: cookie.value });
    groups.set(baseName, bucket);
  }

  for (const bucket of groups.values()) {
    const exact = bucket.find((entry) => entry.index === -1);
    if (exact && exact.value.trim().length > 0) {
      return exact.value;
    }
    const ordered = bucket
      .filter((entry) => entry.index >= 0)
      .sort((a, b) => a.index - b.index)
      .map((entry) => entry.value)
      .join("");
    if (ordered.trim().length > 0) {
      return ordered;
    }
  }

  return null;
}

function parseJwtExpSeconds(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) {
    return null;
  }
  const decoded = decodeBase64UrlUtf8(parts[1]);
  if (!decoded) {
    return null;
  }
  try {
    const payload = JSON.parse(decoded) as { exp?: unknown };
    return typeof payload.exp === "number" && Number.isFinite(payload.exp) ? payload.exp : null;
  } catch {
    return null;
  }
}

export function extractSessionExpSeconds(cookies: readonly MiddlewareCookie[]): number | null {
  const raw = reassembleSupabaseSessionCookies(cookies);
  if (!raw) {
    return null;
  }

  let candidate = raw.trim();
  if (candidate.includes("%")) {
    try {
      candidate = decodeURIComponent(candidate);
    } catch {
      return null;
    }
  }

  if (candidate.startsWith("base64-")) {
    const decoded = decodeBase64UrlUtf8(candidate.slice("base64-".length));
    if (!decoded) {
      return null;
    }
    candidate = decoded;
  }

  try {
    const parsed = JSON.parse(candidate) as
      | { expires_at?: unknown; access_token?: unknown }
      | unknown[];

    if (Array.isArray(parsed)) {
      return typeof parsed[0] === "string" ? parseJwtExpSeconds(parsed[0]) : null;
    }

    if (parsed && typeof parsed === "object") {
      if (typeof parsed.expires_at === "number" && Number.isFinite(parsed.expires_at)) {
        return parsed.expires_at;
      }
      if (typeof parsed.access_token === "string") {
        return parseJwtExpSeconds(parsed.access_token);
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isJwtExpiringSoon(
  cookies: readonly MiddlewareCookie[],
  nowMs: number = Date.now(),
  refreshWindowMs: number = DEFAULT_REFRESH_WINDOW_MS
): boolean {
  const expSeconds = extractSessionExpSeconds(cookies);
  if (expSeconds === null) {
    return true;
  }
  return expSeconds * 1000 <= nowMs + refreshWindowMs;
}

export function shouldRefreshSessionInMiddleware(
  pathname: string,
  cookies: readonly MiddlewareCookie[],
  nowMs: number = Date.now(),
  refreshWindowMs: number = DEFAULT_REFRESH_WINDOW_MS
): boolean {
  if (!hasSupabaseSessionCookie(cookies)) {
    return false;
  }
  if (requiresProtectedAuth(pathname)) {
    return true;
  }
  return isJwtExpiringSoon(cookies, nowMs, refreshWindowMs);
}

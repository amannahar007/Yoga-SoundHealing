/**
 * Resolve the client IP for rate limiting and Turnstile.
 *
 * Never trust the FIRST x-forwarded-for entry: a client can send its own
 * header and proxies (including Cloudflare) append to it. Prefer headers the
 * platform sets itself, then the LAST (proxy-observed) forwarded entry.
 */
export function getClientIp(request: Request): string {
  const h = request.headers;
  const platformIp =
    h.get("cf-connecting-ip") ??
    h.get("x-nf-client-connection-ip") ??
    h.get("x-real-ip");
  const direct = platformIp?.trim();
  if (direct && direct.length <= 64) return direct;

  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const last = parts[parts.length - 1];
    if (last && last.length <= 64) return last;
  }
  return "unknown";
}

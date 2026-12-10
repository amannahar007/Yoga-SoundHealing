export function sanitizeNextPath(
  raw: string | null | undefined,
  fallback = "/account"
): string {
  if (!raw) return fallback;
  let candidate = raw.trim();
  if (!candidate) return fallback;

  try {
    // Handle single-encoded paths cleanly if accidentally passed encoded
    if (candidate.startsWith("%2F") || candidate.startsWith("%2f")) {
      candidate = decodeURIComponent(candidate);
    }
  } catch {
    return fallback;
  }

  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.startsWith("/\\") ||
    candidate.includes("\\") ||
    candidate.includes("@") ||
    /[\u0000-\u001F\u007F]/.test(candidate)
  ) {
    return fallback;
  }

  const lower = candidate.toLowerCase();
  if (
    lower === "/login" ||
    lower.startsWith("/login?") ||
    lower === "/signup" ||
    lower.startsWith("/signup?")
  ) {
    return fallback;
  }

  return candidate;
}

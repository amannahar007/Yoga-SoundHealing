const SENSITIVE_KEYS = new Set([
  "email",
  "phone",
  "fullName",
  "full_name",
  "name",
  "token",
  "turnstileToken",
  "authorization",
  "cookie",
  "password",
  "secret",
  "key",
]);

function scrubText(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted-email]")
    .replace(/\+[1-9][0-9]{7,14}/g, "[redacted-phone]")
    .replace(/\b[6-9][0-9]{9}\b/g, "[redacted-phone]");
}

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[truncated]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return scrubText(value);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (value instanceof Error) {
    return {
      name: value.name,
      message: scrubText(value.message),
    };
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(k)) {
        out[k] = "[redacted]";
      } else {
        out[k] = sanitizeValue(v, depth + 1);
      }
    }
    return out;
  }
  return String(value);
}

export function logInfo(event: string, meta?: Record<string, unknown>): void {
  const payload = {
    level: "info",
    event,
    ...(meta ? (sanitizeValue(meta) as Record<string, unknown>) : {}),
    ts: new Date().toISOString(),
  };
  console.info(JSON.stringify(payload));
}

export function logWarn(event: string, meta?: Record<string, unknown>): void {
  const payload = {
    level: "warn",
    event,
    ...(meta ? (sanitizeValue(meta) as Record<string, unknown>) : {}),
    ts: new Date().toISOString(),
  };
  console.warn(JSON.stringify(payload));
}

export function logError(event: string, err?: unknown, meta?: Record<string, unknown>): void {
  const payload = {
    level: "error",
    event,
    error: err ? sanitizeValue(err) : undefined,
    ...(meta ? (sanitizeValue(meta) as Record<string, unknown>) : {}),
    ts: new Date().toISOString(),
  };
  console.error(JSON.stringify(payload));
}

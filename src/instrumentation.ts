import * as Sentry from "@sentry/nextjs";

export function scrubSentryEvent(event: Sentry.ErrorEvent): Sentry.ErrorEvent {
  const next: Sentry.ErrorEvent = { ...event };
  if (next.user) {
    delete next.user;
  }
  if (next.request) {
    const req = { ...next.request };
    delete req.data;
    delete req.cookies;
    if (req.headers && typeof req.headers === "object") {
      const safeHeaders = { ...req.headers };
      delete safeHeaders.cookie;
      delete safeHeaders.authorization;
      delete safeHeaders["x-forwarded-for"];
      req.headers = safeHeaders;
    }
    next.request = req;
  }
  if (next.extra) {
    next.extra = {};
  }
  return next;
}

export async function register() {
  const dsn = process.env.SENTRY_DSN?.trim();
  if (!dsn) return;

  if (process.env.NEXT_RUNTIME === "nodejs" || process.env.NEXT_RUNTIME === "edge") {
    Sentry.init({
      dsn,
      tracesSampleRate: 0.1,
      sendDefaultPii: false,
      beforeSend(event) {
        return scrubSentryEvent(event);
      },
    });
  }
}

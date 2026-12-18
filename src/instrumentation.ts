import * as Sentry from "@sentry/nextjs";
import { logError, logInfo } from "@/lib/logger";

let processTelemetryRegistered = false;

function getMemoryUsageMb() {
  const mem = process.memoryUsage();
  const toMb = (bytes: number) => Math.round((bytes / (1024 * 1024)) * 10) / 10;
  return {
    rssMb: toMb(mem.rss),
    heapUsedMb: toMb(mem.heapUsed),
    heapTotalMb: toMb(mem.heapTotal),
    externalMb: toMb(mem.external),
    uptimeSec: Math.round(process.uptime()),
  };
}

function registerNodeTelemetry() {
  if (processTelemetryRegistered || process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }
  processTelemetryRegistered = true;

  logInfo("server_startup", {
    node: process.version,
    arch: process.arch,
    platform: process.platform,
    pid: process.pid,
    port: process.env.PORT ? Number(process.env.PORT) || 3000 : 3000,
    ...getMemoryUsageMb(),
  });

  process.on("unhandledRejection", (reason) => {
    logError("process_unhandled_rejection", reason);
  });

  process.on("uncaughtExceptionMonitor", (error, origin) => {
    logError("process_uncaught_exception", error, { origin });
  });

  if (process.env.NODE_ENV === "production") {
    const timer = setInterval(() => {
      logInfo("process_memory_telemetry", getMemoryUsageMb());
    }, 15 * 60 * 1000);
    timer.unref();
  }
}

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
  registerNodeTelemetry();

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

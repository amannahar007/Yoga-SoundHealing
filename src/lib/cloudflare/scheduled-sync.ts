export interface ScheduledControllerLike {
  cron?: string;
  scheduledTime?: number;
}

export interface ScheduledExecutionContextLike {
  waitUntil(promise: Promise<unknown>): void;
}

export interface ScheduledEnvLike {
  CRON_SECRET?: string;
  [key: string]: unknown;
}

export type WorkerFetchLike = (
  request: Request,
  env: ScheduledEnvLike,
  ctx: ScheduledExecutionContextLike
) => Promise<Response>;

export interface ScheduledSyncOutcome {
  ok: boolean;
  skipped?: boolean;
  status?: number;
  error?: string;
}

const INTERNAL_SYNC_URL = "https://internal.local/api/cron/sync-sheets";

/**
 * Invoke the existing /api/cron/sync-sheets route internally inside the
 * Cloudflare Worker isolate on every cron tick so Sheets sync runs automatically
 * without leaving the Worker or duplicating route/secret logic.
 */
export async function runScheduledSheetsSync(
  fetchHandler: WorkerFetchLike,
  controller: ScheduledControllerLike,
  env: ScheduledEnvLike,
  ctx: ScheduledExecutionContextLike
): Promise<ScheduledSyncOutcome> {
  const secret = typeof env.CRON_SECRET === "string" ? env.CRON_SECRET.trim() : "";
  const cronLabel = controller.cron ?? "unknown";

  if (!secret) {
    console.warn(
      JSON.stringify({
        level: "warn",
        event: "cf_scheduled_sync_skipped_missing_secret",
        cron: cronLabel,
      })
    );
    return { ok: false, skipped: true, error: "missing_cron_secret" };
  }

  const request = new Request(INTERNAL_SYNC_URL, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${secret}`,
      "User-Agent": "cloudflare-scheduled-sync",
    },
  });

  try {
    const response = await fetchHandler(request, env, ctx);
    if (!response.ok) {
      console.error(
        JSON.stringify({
          level: "error",
          event: "cf_scheduled_sync_http_error",
          cron: cronLabel,
          status: response.status,
        })
      );
      return { ok: false, status: response.status };
    }

    let summary: Record<string, unknown> = {};
    try {
      const parsed = (await response.json()) as Record<string, unknown>;
      summary = {
        configured: parsed.configured,
        processed: parsed.processed,
        synced: parsed.synced,
        failed: parsed.failed,
      };
    } catch {
      summary = {};
    }

    console.info(
      JSON.stringify({
        level: "info",
        event: "cf_scheduled_sync_ok",
        cron: cronLabel,
        status: response.status,
        ...summary,
      })
    );
    return { ok: true, status: response.status };
  } catch (err) {
    console.error(
      JSON.stringify({
        level: "error",
        event: "cf_scheduled_sync_exception",
        cron: cronLabel,
        error: err instanceof Error ? err.message : "unknown_error",
      })
    );
    return { ok: false, error: "exception" };
  }
}

export function scheduleSheetsSync(
  fetchHandler: WorkerFetchLike,
  controller: ScheduledControllerLike,
  env: ScheduledEnvLike,
  ctx: ScheduledExecutionContextLike
): Promise<ScheduledSyncOutcome> {
  const work = runScheduledSheetsSync(fetchHandler, controller, env, ctx);
  ctx.waitUntil(work);
  return work;
}

import { describe, expect, it, vi } from "vitest";
import {
  runScheduledSheetsSync,
  scheduleSheetsSync,
  type ScheduledExecutionContextLike,
} from "@/lib/cloudflare/scheduled-sync";

function makeCtx() {
  const tasks: Promise<unknown>[] = [];
  const ctx: ScheduledExecutionContextLike = {
    waitUntil(promise) {
      tasks.push(promise);
    },
  };
  return { ctx, tasks };
}

describe("Cloudflare scheduled Sheets sync", () => {
  it("skips cleanly without calling fetch when CRON_SECRET is missing", async () => {
    const fetchHandler = vi.fn();
    const { ctx } = makeCtx();
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    try {
      const outcome = await runScheduledSheetsSync(
        fetchHandler,
        { cron: "*/5 * * * *" },
        {},
        ctx
      );

      expect(outcome).toEqual({
        ok: false,
        skipped: true,
        error: "missing_cron_secret",
      });
      expect(fetchHandler).not.toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("dispatches internal GET /api/cron/sync-sheets with bearer CRON_SECRET and calls waitUntil", async () => {
    const testSecret = "unit-test-secret-value";
    let capturedRequest: Request | null = null;
    const fetchHandler = vi.fn(async (request: Request) => {
      capturedRequest = request;
      return new Response(
        JSON.stringify({ ok: true, configured: true, processed: 2, synced: 2, failed: 0 }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });
    const { ctx, tasks } = makeCtx();
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});

    try {
      const outcome = await scheduleSheetsSync(
        fetchHandler,
        { cron: "*/5 * * * *" },
        { CRON_SECRET: `  ${testSecret}  ` },
        ctx
      );

      expect(outcome).toEqual({ ok: true, status: 200 });
      expect(tasks).toHaveLength(1);
      expect(fetchHandler).toHaveBeenCalledTimes(1);
      expect(capturedRequest).not.toBeNull();
      expect(capturedRequest!.method).toBe("GET");
      expect(capturedRequest!.url).toBe("https://internal.local/api/cron/sync-sheets");
      expect(capturedRequest!.headers.get("authorization")).toBe(`Bearer ${testSecret}`);
      // Logs must never leak the secret value
      const logged = infoSpy.mock.calls.flat().join(" ");
      expect(logged).not.toContain(testSecret);
    } finally {
      infoSpy.mockRestore();
    }
  });

  it("reports non-OK responses without throwing", async () => {
    const fetchHandler = vi.fn(async () => new Response("Unauthorized", { status: 401 }));
    const { ctx } = makeCtx();
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      const outcome = await runScheduledSheetsSync(
        fetchHandler,
        { cron: "*/5 * * * *" },
        { CRON_SECRET: "wrong-secret" },
        ctx
      );

      expect(outcome).toEqual({ ok: false, status: 401 });
      const logged = errSpy.mock.calls.flat().join(" ");
      expect(logged).not.toContain("wrong-secret");
    } finally {
      errSpy.mockRestore();
    }
  });

  it("catches fetch handler exceptions safely without leaking secrets", async () => {
    const fetchHandler = vi.fn(async () => {
      throw new Error("Sheets timeout");
    });
    const { ctx } = makeCtx();
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      const outcome = await runScheduledSheetsSync(
        fetchHandler,
        { cron: "*/5 * * * *" },
        { CRON_SECRET: "secret-should-not-leak" },
        ctx
      );

      expect(outcome).toEqual({ ok: false, error: "exception" });
      const logged = errSpy.mock.calls.flat().join(" ");
      expect(logged).not.toContain("secret-should-not-leak");
    } finally {
      errSpy.mockRestore();
    }
  });
});

/**
 * Read-only live deployment and data-flow diagnostic helper.
 * Verifies public routes, indexing safety headers/robots/sitemap, health checks,
 * and optional Supabase unsynced-row SLA (5-minute cron window) without printing PII or secrets.
 *
 * Usage:
 *   npx tsx scripts/verify-live-flow.ts --url=https://ojaswanisoundhealing.netlify.app
 *   npx tsx scripts/verify-live-flow.ts --url=https://ojaswanisoundhealing.netlify.app --check-supabase --trigger-sync
 */
import dotenv from "dotenv";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { auditHtmlContent } from "./launch-check";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

function getArgValue(prefix: string): string | null {
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : null;
}

async function main() {
  const rawUrl =
    getArgValue("--url=") ||
    process.env.LAUNCH_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
    console.error(
      "Usage: npx tsx scripts/verify-live-flow.ts --url=https://your-site.example [--check-supabase] [--trigger-sync]"
    );
    process.exit(1);
  }

  const baseUrl = rawUrl.replace(/\/+$/, "");
  const host = new URL(baseUrl).hostname.toLowerCase();
  const isStagingHost =
    host.endsWith(".netlify.app") ||
    host.endsWith(".workers.dev") ||
    host.endsWith(".pages.dev");
  let failures = 0;

  function record(pass: boolean, label: string, detail: string) {
    console.log(`${pass ? "[PASS]" : "[FAIL]"} ${label} (${detail})`);
    if (!pass) failures += 1;
  }

  // 1. Public & legal route availability + clean HTML check
  for (const route of [
    "/",
    "/about",
    "/services",
    "/courses",
    "/pricing",
    "/faq",
    "/contact",
    "/join",
    "/privacy",
    "/terms",
  ]) {
    const res = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
    const body = await res.text();
    const hygiene = auditHtmlContent(body);
    record(
      res.status === 200 && hygiene.length === 0,
      `Route ${route}`,
      hygiene.length ? `HTTP ${res.status}, issues: ${hygiene.join(", ")}` : `HTTP ${res.status}`
    );

    if (route === "/" && isStagingHost) {
      const xRobots = (res.headers.get("x-robots-tag") ?? "").toLowerCase();
      record(
        xRobots.includes("noindex"),
        "Staging X-Robots-Tag noindex present on /",
        xRobots || "header missing"
      );
    }
  }

  // 2. Robots.txt and sitemap.xml checks
  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  const robotsText = await robotsRes.text();
  if (isStagingHost) {
    record(
      robotsRes.status === 200 && robotsText.includes("Disallow: /"),
      "/robots.txt blocks indexing on staging host",
      `HTTP ${robotsRes.status}`
    );
  } else {
    record(
      robotsRes.status === 200 && robotsText.includes("Sitemap:"),
      "/robots.txt declares sitemap on custom domain",
      `HTTP ${robotsRes.status}`
    );
  }

  const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
  const sitemapText = await sitemapRes.text();
  const hasOriginUrls = sitemapText.includes(`<loc>${baseUrl}`);
  const leaksZumba = sitemapText.toLowerCase().includes("zumba");
  record(
    sitemapRes.status === 200 && hasOriginUrls && !leaksZumba,
    "/sitemap.xml origin match & disabled routes omitted",
    `HTTP ${sitemapRes.status}, originMatch=${hasOriginUrls}, leaksZumba=${leaksZumba}`
  );

  // 3. Health endpoints
  for (const healthPath of ["/api/health", "/healthz"]) {
    const hRes = await fetch(`${baseUrl}${healthPath}`);
    record(hRes.status === 200, `Health endpoint ${healthPath}`, `HTTP ${hRes.status}`);
  }

  // 4. Optional live Supabase unsynced-row SLA check (no PII logged)
  if (process.argv.includes("--check-supabase")) {
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const sbKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_SECRET_KEY?.trim();

    if (!sbUrl || !sbKey) {
      record(false, "Supabase service credentials configured", "Missing env vars");
    } else {
      const supabase = createClient(sbUrl, sbKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      const { count: totalCount, error: totalErr } = await supabase
        .from("members")
        .select("id", { count: "exact", head: true });
      const { count: staleUnsynced, error: unsyncedErr } = await supabase
        .from("members")
        .select("id", { count: "exact", head: true })
        .is("sheet_synced_at", null)
        .lt("created_at", fiveMinAgo);

      record(
        !totalErr && !unsyncedErr && (staleUnsynced ?? 0) === 0,
        "Supabase members reachable & no unsynced rows > 5 min old",
        totalErr || unsyncedErr
          ? `error=${totalErr?.message ?? unsyncedErr?.message}`
          : `totalRows=${totalCount ?? 0}, staleUnsynced=${staleUnsynced ?? 0}`
      );
    }
  }

  // 5. Optional Netlify/Next cron endpoint probe
  if (process.argv.includes("--trigger-sync")) {
    const cronSecret = process.env.CRON_SECRET?.trim();
    if (!cronSecret) {
      record(false, "Cron sync trigger", "CRON_SECRET missing in local env");
    } else {
      const syncRes = await fetch(`${baseUrl}/api/cron/sync-sheets`, {
        method: "GET",
        headers: { authorization: `Bearer ${cronSecret}` },
      });
      const syncBody = await syncRes.text();
      record(syncRes.status === 200, "/api/cron/sync-sheets response", `HTTP ${syncRes.status} ${syncBody}`);
    }
  }

  if (failures > 0) {
    process.exit(1);
  }
  console.log("\n[verify-live-flow] All requested checks passed.");
}

main().catch((err) => {
  console.error("[verify-live-flow] Unexpected error:", err instanceof Error ? err.message : err);
  process.exit(1);
});

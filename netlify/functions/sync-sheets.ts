import type { Config } from "@netlify/functions";

export const config: Config = {
  schedule: "*/5 * * * *",
};

function resolveCronTargetUrl(): string | null {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
  ];
  for (const raw of candidates) {
    const trimmed = raw?.trim();
    if (trimmed && /^https?:\/\//i.test(trimmed)) {
      return `${trimmed.replace(/\/+$/, "")}/api/cron/sync-sheets`;
    }
  }
  return null;
}

export default async function syncSheetsScheduled(): Promise<Response> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    console.error("[netlify-sync-sheets] CRON_SECRET is not configured.");
    return new Response(
      JSON.stringify({ ok: false, error: "CRON_SECRET missing" }),
      { status: 500, headers: { "content-type": "application/json" } }
    );
  }

  const targetUrl = resolveCronTargetUrl();
  if (!targetUrl) {
    console.error("[netlify-sync-sheets] Site URL env var is not configured.");
    return new Response(
      JSON.stringify({ ok: false, error: "Site URL missing" }),
      { status: 500, headers: { "content-type": "application/json" } }
    );
  }

  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      headers: {
        authorization: `Bearer ${cronSecret}`,
      },
      signal: AbortSignal.timeout(25_000),
    });

    const bodyText = await res.text();
    if (!res.ok) {
      console.error("[netlify-sync-sheets] Sync endpoint returned error status.", {
        status: res.status,
      });
      return new Response(
        JSON.stringify({ ok: false, status: res.status }),
        { status: res.status, headers: { "content-type": "application/json" } }
      );
    }

    return new Response(bodyText, {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown fetch error";
    console.error("[netlify-sync-sheets] Request failed.", { message });
    return new Response(
      JSON.stringify({ ok: false, error: "Upstream request failed" }),
      { status: 502, headers: { "content-type": "application/json" } }
    );
  }
}

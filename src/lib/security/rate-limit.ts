import { createHash } from "node:crypto";
import { logWarn } from "@/lib/logger";
import { fetchWithTimeout } from "@/lib/security/fetch-timeout";
import { getSupabaseServiceClient } from "@/lib/supabase/service";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: string;
}

export function hashRateLimitKey(namespace: string, identifier: string): string {
  const digest = createHash("sha256")
    .update(`${namespace}:${identifier.trim().toLowerCase()}`)
    .digest("hex");
  return `${namespace}:${digest}`;
}

async function consumeUpstashLimit(
  hashedKey: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const pipeline = [
    ["INCR", hashedKey],
    ["EXPIRE", hashedKey, String(windowSeconds), "NX"],
    ["TTL", hashedKey],
  ];

  const response = await fetchWithTimeout(`${url.replace(/\/+$/, "")}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(pipeline),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Upstash pipeline error: HTTP ${response.status}`);
  }

  const results = (await response.json()) as Array<{ result: number }>;
  const hits = Number(results[0]?.result ?? 1);
  const ttl = Math.max(1, Number(results[2]?.result ?? windowSeconds));

  return {
    allowed: hits <= limit,
    remaining: Math.max(0, limit - hits),
    resetAt: new Date(Date.now() + ttl * 1000).toISOString(),
  };
}

async function consumePostgresLimit(
  hashedKey: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const service = getSupabaseServiceClient();
  const { data, error } = await service.rpc("consume_rate_limit", {
    p_key: hashedKey,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    throw new Error(error?.message ?? "Failed to execute consume_rate_limit");
  }

  const row = data[0] as { allowed: boolean; remaining: number; reset_at: string };
  return {
    allowed: Boolean(row.allowed),
    remaining: Number(row.remaining ?? 0),
    resetAt: String(row.reset_at),
  };
}

export async function enforceRateLimit(
  namespace: string,
  identifier: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const hashedKey = hashRateLimitKey(namespace, identifier);

  try {
    const upstash = await consumeUpstashLimit(hashedKey, limit, windowSeconds);
    if (upstash) return upstash;
  } catch (err) {
    logWarn("rate_limit_upstash_fallback", {
      namespace,
      reason: err instanceof Error ? err.message : "unknown",
    });
  }

  return consumePostgresLimit(hashedKey, limit, windowSeconds);
}

import { describe, expect, it } from "vitest";
import {
  extractSessionExpSeconds,
  hasSupabaseSessionCookie,
  isJwtExpiringSoon,
  requiresProtectedAuth,
  shouldRefreshSessionInMiddleware,
} from "../src/lib/supabase/middleware-helpers";

function toBase64Url(value: string): string {
  return Buffer.from(value, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function makeFakeJwt(expSeconds: number): string {
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = toBase64Url(JSON.stringify({ sub: "user-123", exp: expSeconds }));
  return `${header}.${payload}.sig`;
}

describe("middleware session helpers", () => {
  it("identifies protected routes accurately", () => {
    expect(requiresProtectedAuth("/account")).toBe(true);
    expect(requiresProtectedAuth("/account/orders")).toBe(true);
    expect(requiresProtectedAuth("/checkout")).toBe(true);
    expect(requiresProtectedAuth("/admin")).toBe(true);
    expect(requiresProtectedAuth("/")).toBe(false);
    expect(requiresProtectedAuth("/services")).toBe(false);
    expect(requiresProtectedAuth("/shop/digital-products")).toBe(false);
    expect(requiresProtectedAuth("/accountability")).toBe(false);
  });

  it("ignores PKCE code-verifier cookies and detects real auth-token cookies", () => {
    expect(
      hasSupabaseSessionCookie([{ name: "sb-proj-auth-token-code-verifier", value: "abc" }])
    ).toBe(false);
    expect(hasSupabaseSessionCookie([{ name: "sb-proj-auth-token", value: "" }])).toBe(false);
    expect(hasSupabaseSessionCookie([{ name: "sb-proj-auth-token", value: "xyz" }])).toBe(true);
    expect(
      hasSupabaseSessionCookie([{ name: "sb-proj-auth-token.0", value: "chunk0" }])
    ).toBe(true);
  });

  it("decodes base64-encoded session cookies and reassembles chunks", () => {
    const exp = 1_900_000_000;
    const raw = `base64-${toBase64Url(
      JSON.stringify({
        access_token: makeFakeJwt(exp),
        expires_at: exp,
      })
    )}`;
    const mid = Math.floor(raw.length / 2);

    const parsedExp = extractSessionExpSeconds([
      { name: "sb-hzjhljojqpgxxhcnxerq-auth-token.1", value: raw.slice(mid) },
      { name: "sb-hzjhljojqpgxxhcnxerq-auth-token.0", value: raw.slice(0, mid) },
    ]);

    expect(parsedExp).toBe(exp);
  });

  it("skips middleware refresh on public routes when token is valid and not near expiry", () => {
    const nowMs = 1_700_000_000_000;
    const expSoon = Math.floor(nowMs / 1000) + 60;
    const expFresh = Math.floor(nowMs / 1000) + 1800;

    const freshCookie = [
      {
        name: "sb-proj-auth-token",
        value: `base64-${toBase64Url(JSON.stringify({ access_token: makeFakeJwt(expFresh) }))}`,
      },
    ];
    const soonCookie = [
      {
        name: "sb-proj-auth-token",
        value: `base64-${toBase64Url(JSON.stringify({ access_token: makeFakeJwt(expSoon) }))}`,
      },
    ];

    expect(shouldRefreshSessionInMiddleware("/", [], nowMs)).toBe(false);
    expect(shouldRefreshSessionInMiddleware("/account", [], nowMs)).toBe(false);

    expect(isJwtExpiringSoon(freshCookie, nowMs)).toBe(false);
    expect(shouldRefreshSessionInMiddleware("/services", freshCookie, nowMs)).toBe(false);
    expect(shouldRefreshSessionInMiddleware("/account", freshCookie, nowMs)).toBe(true);

    expect(isJwtExpiringSoon(soonCookie, nowMs)).toBe(true);
    expect(shouldRefreshSessionInMiddleware("/services", soonCookie, nowMs)).toBe(true);
  });
});

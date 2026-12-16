import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { sanitizeNextPath } from "../src/lib/security/redirect";
import { resolveRequestOrigin } from "../src/lib/site-config";
import {
  applyPersistentCookieOptions,
  LONG_SESSION_MAX_AGE,
} from "../src/lib/supabase/cookies";

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

describe("Auth persistence, redirect sanitization, and signOut safety", () => {
  it("sanitizes next paths and blocks open redirects and login loops", () => {
    expect(sanitizeNextPath("/account")).toBe("/account");
    expect(sanitizeNextPath("/courses/self-healing-course?tab=1")).toBe(
      "/courses/self-healing-course?tab=1"
    );
    expect(sanitizeNextPath(null)).toBe("/account");
    expect(sanitizeNextPath("")).toBe("/account");
    expect(sanitizeNextPath("https://evil.example")).toBe("/account");
    expect(sanitizeNextPath("//evil.example")).toBe("/account");
    expect(sanitizeNextPath("/\\evil.example")).toBe("/account");
    expect(sanitizeNextPath("javascript:alert(1)")).toBe("/account");
    expect(sanitizeNextPath("/login?next=/account")).toBe("/account");
    expect(sanitizeNextPath("/signup")).toBe("/account");
    expect(sanitizeNextPath("%2Fadmin", "/account")).toBe("/admin");
  });

  it("enforces 400-day persistent cookie options on active sessions while preserving maxAge=0 deletions", () => {
    const active = applyPersistentCookieOptions("token-value", {}, true);
    expect(active.maxAge).toBe(LONG_SESSION_MAX_AGE);
    expect(active.maxAge).toBe(34560000);
    expect(active.path).toBe("/");
    expect(active.sameSite).toBe("lax");
    expect(active.secure).toBe(true);

    const deletedByValue = applyPersistentCookieOptions("", { maxAge: 3600 }, true);
    expect(deletedByValue.maxAge).toBe(0);

    const deletedByAge = applyPersistentCookieOptions("stale", { maxAge: 0 }, false);
    expect(deletedByAge.maxAge).toBe(0);
    expect(deletedByAge.secure).toBe(false);
  });

  it("calls supabase.auth.signOut only in the explicit user logout path", () => {
    const srcFiles = collectSourceFiles(path.join(process.cwd(), "src"));
    const matches = srcFiles.filter((file) =>
      readFileSync(file, "utf8").includes(".auth.signOut(")
    );
    expect(matches.map((m) => path.basename(m))).toEqual(["AuthProvider.tsx"]);
  });

  it("keeps callback origins constrained to trusted local or preview hosts", () => {
    const localReq = new Request("http://127.0.0.1:3000/api/auth/send-otp", { method: "POST" });
    expect(resolveRequestOrigin(localReq)).toBe("http://127.0.0.1:3000");

    const spoofedReq = new Request("https://evil.example/api/auth/send-otp", { method: "POST" });
    expect(resolveRequestOrigin(spoofedReq)).toBe("http://localhost:3000");
  });
});

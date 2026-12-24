import { describe, expect, it } from "vitest";
import { getClientIp } from "@/lib/security/client-ip";
import { safeEqual } from "@/lib/security/safe-compare";
import { escapeLikePattern } from "@/lib/security/sql-like";
import { jsonLdString } from "@/lib/seo";

const req = (headers: Record<string, string>) =>
  new Request("https://example.com/api/join", { headers });

describe("getClientIp", () => {
  it("prefers the platform header over a spoofed x-forwarded-for", () => {
    const ip = getClientIp(
      req({ "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "1.2.3.4, 203.0.113.9" })
    );
    expect(ip).toBe("203.0.113.9");
  });

  it("does not trust the first x-forwarded-for entry", () => {
    expect(getClientIp(req({ "x-forwarded-for": "6.6.6.6, 198.51.100.7" }))).toBe("198.51.100.7");
  });

  it("falls back to unknown and ignores oversized values", () => {
    expect(getClientIp(req({}))).toBe("unknown");
    expect(getClientIp(req({ "x-real-ip": "a".repeat(200) }))).toBe("unknown");
  });
});

describe("escapeLikePattern", () => {
  it("neutralises LIKE wildcards in emails", () => {
    expect(escapeLikePattern("a_b%c@x.com")).toBe("a\\_b\\%c@x.com");
    expect(escapeLikePattern("back\\slash")).toBe("back\\\\slash");
    expect(escapeLikePattern("plain@x.com")).toBe("plain@x.com");
  });
});

describe("safeEqual", () => {
  it("compares correctly regardless of length", () => {
    expect(safeEqual("Bearer abc", "Bearer abc")).toBe(true);
    expect(safeEqual("Bearer abc", "Bearer abd")).toBe(false);
    expect(safeEqual("short", "a much longer value")).toBe(false);
    expect(safeEqual("", "Bearer x")).toBe(false);
  });
});

describe("jsonLdString", () => {
  it("cannot close the script tag", () => {
    const out = jsonLdString({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});

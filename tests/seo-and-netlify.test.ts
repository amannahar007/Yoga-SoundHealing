import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockHeaderGet } = vi.hoisted(() => ({
  mockHeaderGet: vi.fn<(name: string) => string | null>(() => null),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => ({
    get: mockHeaderGet,
  })),
}));

import {
  getEnabledClasses,
  getEnabledCourses,
  getEnabledServices,
  serviceCategories,
  shopCategories,
  shopProducts,
  siteContent,
} from "../content/site";
import robots from "../src/app/robots";
import { auditHtmlContent } from "../scripts/launch-check";
import {
  extractHostName,
  getPostLaunchNetlifyRedirectUrl,
  shouldNoIndexSite,
} from "../src/lib/indexing";
import { buildBreadcrumbJsonLd, buildSeoDescription, buildSeoTitle } from "../src/lib/seo";
import { getPublicSiteUrl, resolveRequestOrigin } from "../src/lib/site-config";

const ENV_KEYS = [
  "ALLOW_PENDING_CONTENT",
  "CONTEXT",
  "URL",
  "DEPLOY_PRIME_URL",
  "DEPLOY_URL",
  "NEXT_PUBLIC_SITE_URL",
  "VERCEL_ENV",
] as const;

describe("Netlify URL config and indexing safety", () => {
  const savedEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const value = savedEnv[key];
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    vi.restoreAllMocks();
  });

  it("resolves Netlify production and deploy-preview origins cleanly while rejecting spoofed hosts", () => {
    process.env.CONTEXT = "production";
    process.env.URL = "https://ojaswanisoundhealing.netlify.app";
    expect(getPublicSiteUrl()).toBe("https://ojaswanisoundhealing.netlify.app");

    const trustedProdReq = new Request(
      "https://ojaswanisoundhealing.netlify.app/api/auth/send-otp",
      { method: "POST" }
    );
    expect(resolveRequestOrigin(trustedProdReq)).toBe(
      "https://ojaswanisoundhealing.netlify.app"
    );

    const spoofedReq = new Request("https://evil.example/api/auth/send-otp", {
      method: "POST",
    });
    expect(resolveRequestOrigin(spoofedReq)).toBe(
      "https://ojaswanisoundhealing.netlify.app"
    );

    process.env.CONTEXT = "deploy-preview";
    process.env.DEPLOY_PRIME_URL =
      "https://deploy-preview-4--ojaswanisoundhealing.netlify.app";
    process.env.NEXT_PUBLIC_SITE_URL = "https://ojaswanisoundhealing.netlify.app";
    expect(getPublicSiteUrl()).toBe(
      "https://deploy-preview-4--ojaswanisoundhealing.netlify.app"
    );
  });

  it("forces noindex when ALLOW_PENDING_CONTENT=1, preview context, or staging host, and disables on custom domain launch", () => {
    process.env.ALLOW_PENDING_CONTENT = "1";
    expect(shouldNoIndexSite("ojaswaniyoga.com")).toBe(true);
    delete process.env.ALLOW_PENDING_CONTENT;

    expect(shouldNoIndexSite("ojaswanisoundhealing.netlify.app")).toBe(true);
    expect(shouldNoIndexSite("yoga.ojaswani.workers.dev")).toBe(true);
    expect(shouldNoIndexSite("yoga.amannahar6375.workers.dev")).toBe(true);
    expect(shouldNoIndexSite("ojaswanisoundhealing.pages.dev")).toBe(true);
    expect(shouldNoIndexSite("deploy-preview-1--ojaswanisoundhealing.netlify.app:443")).toBe(
      true
    );

    process.env.NEXT_PUBLIC_SITE_URL = "https://yoga.ojaswani.workers.dev";
    expect(getPublicSiteUrl()).toBe("https://yoga.ojaswani.workers.dev");
    delete process.env.NEXT_PUBLIC_SITE_URL;

    process.env.CONTEXT = "deploy-preview";
    expect(shouldNoIndexSite("ojaswaniyoga.com")).toBe(true);

    process.env.CONTEXT = "production";
    expect(shouldNoIndexSite("ojaswaniyoga.com")).toBe(false);
    expect(extractHostName("https://www.OjaswaniYoga.com:443/path")).toBe("www.ojaswaniyoga.com");
  });

  it("returns 301 canonical redirect target for .netlify.app after launch only when canonicalHost is configured and not pending", () => {
    const spy = vi
      .spyOn(siteContent.domain, "canonicalHost", "get")
      .mockReturnValue("ojaswaniyoga.com");

    process.env.ALLOW_PENDING_CONTENT = "1";
    expect(
      getPostLaunchNetlifyRedirectUrl({
        host: "ojaswanisoundhealing.netlify.app",
        pathname: "/services",
        search: "?mode=online",
      })
    ).toBeNull();

    delete process.env.ALLOW_PENDING_CONTENT;
    process.env.CONTEXT = "deploy-preview";
    expect(
      getPostLaunchNetlifyRedirectUrl({
        host: "deploy-preview-2--ojaswanisoundhealing.netlify.app",
        pathname: "/services",
        search: "",
      })
    ).toBeNull();

    process.env.CONTEXT = "production";
    expect(
      getPostLaunchNetlifyRedirectUrl({
        host: "ojaswanisoundhealing.netlify.app",
        pathname: "/services",
        search: "?mode=online",
      })
    ).toBe("https://ojaswaniyoga.com/services?mode=online");

    expect(
      getPostLaunchNetlifyRedirectUrl({
        host: "ojaswaniyoga.com",
        pathname: "/services",
        search: "",
      })
    ).toBeNull();

    spy.mockRestore();
  });

  it("switches robots() from Disallow all to Allow + sitemap automatically when pending flag clears on a custom domain", async () => {
    process.env.ALLOW_PENDING_CONTENT = "1";
    mockHeaderGet.mockImplementation((name) =>
      name === "host" ? "ojaswaniyoga.com" : null
    );
    const pendingRobots = await robots();
    expect(pendingRobots.rules).toEqual([{ userAgent: "*", disallow: "/" }]);
    expect(pendingRobots.sitemap).toBeUndefined();

    delete process.env.ALLOW_PENDING_CONTENT;
    mockHeaderGet.mockImplementation((name) =>
      name === "host" ? "ojaswanisoundhealing.netlify.app" : null
    );
    const netlifyRobots = await robots();
    expect(netlifyRobots.rules).toEqual([{ userAgent: "*", disallow: "/" }]);

    process.env.NEXT_PUBLIC_SITE_URL = "https://ojaswaniyoga.com";
    mockHeaderGet.mockImplementation((name) =>
      name === "host" ? "ojaswaniyoga.com" : null
    );
    const launchedRobots = await robots();
    expect(launchedRobots.rules).toEqual([
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/account",
          "/account/",
          "/checkout",
          "/checkout/",
          "/login",
          "/signup",
          "/api/",
          "/auth/",
        ],
      },
    ]);
    expect(launchedRobots.sitemap).toBe("https://ojaswaniyoga.com/sitemap.xml");
  });
});

describe("Technical SEO metadata and JSON-LD builders", () => {
  it("keeps dynamic titles (50 to 60 chars) and descriptions (140 to 160 chars) cleanly formatted across all catalog items", () => {
    const entries: Array<{ route: string; title: string; desc: string }> = [
      ...serviceCategories.map((c) => ({
        route: `/services/${c.id}`,
        title: `${c.title} in ${siteContent.location.city}`,
        desc: `${c.summary} Online and offline sessions in ${siteContent.location.city}, Gujarat with ${siteContent.founder.name}.`,
      })),
      ...getEnabledServices().map((s) => ({
        route: `/services/${s.categoryId}/${s.slug}`,
        title: `${s.title} in ${siteContent.location.city}`,
        desc: `${s.summary} Available ${s.modes.join(" and ").toLowerCase()} in ${siteContent.location.city}.`,
      })),
      ...getEnabledCourses().map((c) => ({
        route: `/courses/${c.slug}`,
        title: c.title,
        desc: `${c.summary} Offered in ${siteContent.location.city} and online with ${siteContent.founder.name}.`,
      })),
      ...shopCategories.map((c) => ({
        route: `/shop/${c.id}`,
        title: `${c.title} Store`,
        desc: `${c.summary} Browse curated wellness goods and enquire on WhatsApp with ${siteContent.brand.name} in ${siteContent.location.city}.`,
      })),
      ...shopProducts
        .filter((p) => p.enabled)
        .map((p) => ({
          route: `/shop/${p.categoryId}/${p.slug}`,
          title: `${p.name} Shop`,
          desc:
            p.description?.trim() ||
            `${p.name} from ${siteContent.brand.name} in ${siteContent.location.city}. Enquire on WhatsApp or by form for availability.`,
        })),
      ...getEnabledClasses().map((c) => ({
        route: `/classes/${c.id}`,
        title: `${c.title} in ${siteContent.location.city}`,
        desc: `${c.summary} Available ${c.modes.join(" and ").toLowerCase()} in ${siteContent.location.city}.`,
      })),
    ];

    for (const entry of entries) {
      const { resolvedTitle } = buildSeoTitle(entry.title);
      const description = buildSeoDescription(entry.desc);

      expect(
        resolvedTitle.length,
        `${entry.route} title out of range: "${resolvedTitle}" (${resolvedTitle.length})`
      ).toBeGreaterThanOrEqual(50);
      expect(
        resolvedTitle.length,
        `${entry.route} title too long: "${resolvedTitle}" (${resolvedTitle.length})`
      ).toBeLessThanOrEqual(60);

      expect(
        description.length,
        `${entry.route} desc too short: "${description}" (${description.length})`
      ).toBeGreaterThanOrEqual(140);
      expect(
        description.length,
        `${entry.route} desc too long: "${description}" (${description.length})`
      ).toBeLessThanOrEqual(160);

      expect(auditHtmlContent(`${resolvedTitle} ${description}`)).toEqual([]);
    }
  });

  it("builds valid BreadcrumbList schema with canonical site URLs", () => {
    const ld = buildBreadcrumbJsonLd("https://ojaswaniyoga.com", [
      { name: "Home", path: "/" },
      { name: "Courses", path: "/courses" },
    ]);
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://ojaswaniyoga.com" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Courses",
        item: "https://ojaswaniyoga.com/courses",
      },
    ]);
  });
});

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  getEnabledCourses,
  getEnabledServices,
  shopCategories,
  siteContent,
} from "../content/site";

interface GateCheck {
  name: string;
  passed: boolean;
  detail: string;
}

const REQUIRED_PUBLIC_FILES = [
  "public/favicon.ico",
  "public/favicon-32x32.png",
  "public/apple-touch-icon.png",
  "public/icon-192.png",
  "public/icon-512.png",
  "public/site.webmanifest",
  "public/og-image.png",
  "public/brand/logo-full-1x.png",
  "public/brand/logo-full-2x.png",
  "public/brand/logo-full-3x.png",
  "public/brand/logo-compact-1x.png",
  "public/brand/logo-compact-2x.png",
  "public/brand/logo-compact-3x.png",
  "public/brand/lotus-mark.png",
];

const BANNED_HTML_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "lorem ipsum", regex: /\blorem\b/i },
  { label: "TODO marker", regex: /\bTODO\b/ },
  { label: "placeholder text", regex: /\bplaceholder\b/i },
  { label: "coming soon text", regex: /\bcoming\s+soon\b/i },
  { label: "em dash", regex: /\u2014/ },
  { label: "en dash", regex: /\u2013/ },
  { label: "spaced dash punctuation", regex: /\s-\s/ },
  { label: "made with reference", regex: /made\s+with/i },
  { label: "powered by reference", regex: /powered\s+by/i },
  { label: "generator meta tag", regex: /<meta[^>]+name=["']generator["']/i },
  {
    label: "emoji codepoint",
    regex: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u,
  },
];

export function auditHtmlContent(html: string): string[] {
  const failures: string[] = [];
  for (const rule of BANNED_HTML_PATTERNS) {
    if (rule.regex.test(html)) {
      failures.push(rule.label);
    }
  }
  return failures;
}

async function checkRemoteUrl(baseUrl: string): Promise<GateCheck[]> {
  const results: GateCheck[] = [];
  const normalizedBase = baseUrl.replace(/\/+$/, "");

  results.push({
    name: "HTTPS enforced on target URL",
    passed: normalizedBase.startsWith("https://"),
    detail: normalizedBase,
  });

  const routes = [
    "/",
    "/about",
    "/services",
    ...getEnabledServices().slice(0, 6).map((item) => `/services/${item.categoryId}/${item.slug}`),
    "/courses",
    ...getEnabledCourses().map((item) => `/courses/${item.slug}`),
    "/shop",
    ...shopCategories.slice(0, 3).map((item) => `/shop/${item.id}`),
    "/pricing",
    "/faq",
    "/contact",
    "/join",
    "/privacy",
    "/terms",
    "/shipping-returns",
    "/refund-policy",
  ];
  for (const route of routes) {
    try {
      const res = await fetch(`${normalizedBase}${route}`, { redirect: "manual" });
      const body = await res.text();
      const statusOk = res.status === 200;
      const htmlFailures = auditHtmlContent(body);

      results.push({
        name: `Route ${route} returns 200 and clean HTML`,
        passed: statusOk && htmlFailures.length === 0,
        detail: statusOk
          ? htmlFailures.length === 0
            ? "HTTP 200, clean"
            : `HTTP 200, failed HTML checks: ${htmlFailures.join(", ")}`
          : `HTTP ${res.status}`,
      });

      if (route === "/" || route === "/contact") {
        const hasIg = body.includes(siteContent.brand.instagramUrl);
        const hasLi = body.includes(siteContent.brand.linkedinUrl);
        results.push({
          name: `Route ${route} includes exact Instagram and LinkedIn links`,
          passed: hasIg && hasLi,
          detail: `instagram=${hasIg}, linkedin=${hasLi}`,
        });
      }

      if (route === "/" || route === "/join") {
        const hasPrivacy = body.includes('href="/privacy"');
        const hasTerms = body.includes('href="/terms"');
        results.push({
          name: `Route ${route} links to /privacy and /terms`,
          passed: hasPrivacy && hasTerms,
          detail: `privacy=${hasPrivacy}, terms=${hasTerms}`,
        });
      }
    } catch (err) {
      results.push({
        name: `Route ${route} reachable`,
        passed: false,
        detail: err instanceof Error ? err.message : "Fetch error",
      });
    }
  }

  for (const seoRoute of ["/sitemap.xml", "/robots.txt"]) {
    try {
      const res = await fetch(`${normalizedBase}${seoRoute}`);
      results.push({
        name: `${seoRoute} reachable`,
        passed: res.status === 200,
        detail: `HTTP ${res.status}`,
      });
    } catch (err) {
      results.push({
        name: `${seoRoute} reachable`,
        passed: false,
        detail: err instanceof Error ? err.message : "Fetch error",
      });
    }
  }

  // Canonical host redirect check (www <-> apex)
  try {
    const u = new URL(normalizedBase);
    const altHost = u.hostname.startsWith("www.")
      ? u.hostname.slice(4)
      : `www.${u.hostname}`;
    const altUrl = `${u.protocol}//${altHost}/`;
    const altRes = await fetch(altUrl, { redirect: "manual" });
    const location = altRes.headers.get("location") ?? "";
    const redirected =
      (altRes.status === 301 || altRes.status === 308) &&
      location.startsWith(normalizedBase);
    results.push({
      name: `Alternate host (${altHost}) permanently redirects to canonical host`,
      passed: redirected,
      detail: `HTTP ${altRes.status} -> ${location || "none"}`,
    });
  } catch (err) {
    results.push({
      name: "Canonical www/non-www redirect check",
      passed: false,
      detail: err instanceof Error ? err.message : "Check error",
    });
  }

  return results;
}

async function main() {
  const root = process.cwd();
  const checks: GateCheck[] = [];

  // 1. Brand files present
  const missingFiles = REQUIRED_PUBLIC_FILES.filter(
    (rel) => !existsSync(path.join(root, rel))
  );
  checks.push({
    name: "Favicon, manifest, OG, and brand logo assets present",
    passed: missingFiles.length === 0,
    detail: missingFiles.length === 0 ? "All present" : `Missing: ${missingFiles.join(", ")}`,
  });

  // 2. Custom domain and content completeness
  const hasDomain =
    siteContent.domain.siteUrl.startsWith("https://") &&
    siteContent.domain.canonicalHost.trim().length > 0;
  checks.push({
    name: "Custom HTTPS domain and canonical host configured in content/site.ts",
    passed: hasDomain,
    detail: hasDomain ? siteContent.domain.siteUrl : "Empty in content/site.ts",
  });

  // 3. Real load test and staging signoff recorded
  const loadTestDoc = readFileSync(path.join(root, "LOAD_TEST.md"), "utf8");
  const loadTestRecorded = !loadTestDoc.includes("Status**: Not yet executed");
  checks.push({
    name: "Staging load test measured results recorded in LOAD_TEST.md",
    passed: loadTestRecorded,
    detail: loadTestRecorded ? "Recorded" : "Pending execution against staging",
  });

  const checklistDoc = readFileSync(path.join(root, "LAUNCH_CHECKLIST.md"), "utf8");
  const stagingE2eVerified = checklistDoc.includes("[x] Signup end-to-end verified on staging");
  checks.push({
    name: "Staging end-to-end signup -> DB -> sheet with verified email checked off",
    passed: stagingE2eVerified,
    detail: stagingE2eVerified ? "Verified" : "Pending real staging test",
  });

  const lighthouseVerified = checklistDoc.includes(
    "[x] Lighthouse mobile >= 90 across Performance, Accessibility, Best Practices, SEO"
  );
  checks.push({
    name: "Lighthouse mobile scores >= 90 verified",
    passed: lighthouseVerified,
    detail: lighthouseVerified ? "Verified" : "Pending live run",
  });

  // 4. Optional live HTTP checks when LAUNCH_URL or configured domain exists
  const targetUrl = process.env.LAUNCH_URL?.trim() || siteContent.domain.siteUrl.trim();
  if (targetUrl) {
    const remoteChecks = await checkRemoteUrl(targetUrl);
    checks.push(...remoteChecks);
  } else {
    checks.push({
      name: "Live HTTP route, redirect, sitemap, and robots verification",
      passed: false,
      detail: "Set LAUNCH_URL or siteContent.domain.siteUrl to verify deployed URLs.",
    });
  }

  let failedCount = 0;
  for (const check of checks) {
    const tag = check.passed ? "[PASS]" : "[FAIL]";
    console.log(`${tag} ${check.name} (${check.detail})`);
    if (!check.passed) failedCount += 1;
  }

  if (failedCount > 0) {
    console.error(`\n[launch-check] Failed ${failedCount} launch gate item(s).`);
    process.exit(1);
  }

  console.log("\n[launch-check] Every launch gate check passed.");
}

// Run CLI only when invoked directly
const invokedPath = process.argv[1] ?? "";
if (invokedPath.endsWith("launch-check.ts")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

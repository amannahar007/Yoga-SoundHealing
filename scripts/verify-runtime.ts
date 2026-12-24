import { spawn } from "node:child_process";
import {
  getEnabledCourses,
  getEnabledServices,
  serviceCategories,
  shopCategories,
  shopProducts,
} from "../content/site";
import { auditHtmlContent } from "./launch-check";

async function waitForHealth(url: string, timeoutMs = 15000): Promise<void> {
  const start = Date.now();
  let lastError: unknown = null;
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return;
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      lastError = err;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}: ${String(lastError)}`);
}

async function main() {
  const nextBin = require.resolve("next/dist/bin/next");
  const child = spawn(process.execPath, [nextBin, "start", "-H", "127.0.0.1", "-p", "3100"], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout?.on("data", (d) => process.stdout.write(`[next] ${d}`));
  child.stderr?.on("data", (d) => process.stderr.write(`[next-err] ${d}`));

  const base = "http://127.0.0.1:3100";
  let failed = false;

  try {
    await waitForHealth(`${base}/api/health`);

    const routes = [
      "/",
      "/about",
      "/services",
      ...serviceCategories.map((c) => `/services/${c.id}`),
      ...getEnabledServices().slice(0, 4).map((s) => `/services/${s.categoryId}/${s.slug}`),
      "/courses",
      ...getEnabledCourses().map((c) => `/courses/${c.slug}`),
      "/shop",
      ...shopCategories.map((c) => `/shop/${c.id}`),
      ...shopProducts.filter((p) => p.enabled).slice(0, 4).map((p) => `/shop/${p.categoryId}/${p.slug}`),
      "/pricing",
      "/faq",
      "/contact",
      "/join",
      "/login",
      "/signup",
      "/privacy",
      "/terms",
      "/shipping-returns",
      "/refund-policy",
      "/sitemap.xml",
      "/robots.txt",
    ];

    for (const route of routes) {
      const res = await fetch(`${base}${route}`);
      const body = await res.text();
      const htmlFailures =
        route.endsWith(".xml") || route.endsWith(".txt") ? [] : auditHtmlContent(body);
      const xPoweredBy = res.headers.get("x-powered-by");
      const csp = Boolean(res.headers.get("content-security-policy"));
      const hsts = Boolean(res.headers.get("strict-transport-security"));
      const xcto = res.headers.get("x-content-type-options");
      const cc = res.headers.get("cache-control");

      console.log(
        JSON.stringify({
          route,
          status: res.status,
          xPoweredBy,
          csp,
          hsts,
          xcto,
          cacheControl: cc,
          htmlFailures,
        })
      );

      if (
        res.status !== 200 ||
        xPoweredBy !== null ||
        !csp ||
        !hsts ||
        xcto !== "nosniff" ||
        htmlFailures.length > 0
      ) {
        failed = true;
      }

      if (route === "/" || route === "/contact") {
        if (
          !body.includes("https://www.instagram.com/ojaswani.yoga_soundhealing") ||
          !body.includes("https://www.linkedin.com/in/ojaswani-sharma-135646454")
        ) {
          console.error(`Missing required social URLs on ${route}`);
          failed = true;
        }
      }

      if (route === "/" || route === "/join") {
        if (!body.includes('href="/privacy"') || !body.includes('href="/terms"')) {
          console.error(`Missing /privacy or /terms link on ${route}`);
          failed = true;
        }
      }

      if (
        (route === "/join" || route === "/login" || route === "/signup") &&
        (!cc || !cc.includes("no-store"))
      ) {
        console.error(`Expected no-store Cache-Control on ${route}, got: ${cc}`);
        failed = true;
      }
    }

    for (const protectedPath of ["/account", "/account/orders", "/account/downloads", "/checkout", "/admin"]) {
      const protectedRes = await fetch(`${base}${protectedPath}`, { redirect: "manual" });
      const loc = protectedRes.headers.get("location") ?? "";
      console.log(
        JSON.stringify({
          route: `${protectedPath} unauth`,
          status: protectedRes.status,
          location: loc,
        })
      );
      if (
        (protectedRes.status !== 307 && protectedRes.status !== 302) ||
        !loc.includes("/login?next=")
      ) {
        console.error(`Expected login redirect on ${protectedPath}, got ${protectedRes.status} -> ${loc}`);
        failed = true;
      }
    }

    const notFoundRes = await fetch(`${base}/nonexistent-route-check`);
    console.log(JSON.stringify({ route: "/404", status: notFoundRes.status }));
    if (notFoundRes.status !== 404) failed = true;

    const disabledClassRes = await fetch(`${base}/classes/zumba`);
    console.log(JSON.stringify({ route: "/classes/zumba disabled", status: disabledClassRes.status }));
    if (disabledClassRes.status !== 404) failed = true;

    const disabledServiceRes = await fetch(`${base}/services/fitness-movement/zumba-classes`);
    console.log(
      JSON.stringify({
        route: "/services/fitness-movement/zumba-classes disabled",
        status: disabledServiceRes.status,
      })
    );
    if (disabledServiceRes.status !== 404) failed = true;

    const classesRedirect = await fetch(`${base}/classes`, { redirect: "manual" });
    const classesLoc = classesRedirect.headers.get("location") ?? "";
    console.log(
      JSON.stringify({ route: "/classes redirect", status: classesRedirect.status, location: classesLoc })
    );
    if (classesRedirect.status !== 308 || !classesLoc.endsWith("/services")) {
      failed = true;
    }

    const badJoinRes = await fetch(`${base}/api/join`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fullName: "Asha",
        email: "asha@example.com",
        phone: "5123456789",
        consent: false,
        turnstileToken: "t",
      }),
    });
    console.log(
      JSON.stringify({
        route: "/api/join invalid",
        status: badJoinRes.status,
        cacheControl: badJoinRes.headers.get("cache-control"),
      })
    );
    if (
      badJoinRes.status !== 400 ||
      !(badJoinRes.headers.get("cache-control") ?? "").includes("no-store")
    ) {
      failed = true;
    }

    const badEnquiryRes = await fetch(`${base}/api/enquiries`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: "corporate",
        fullName: "Raj",
        email: "raj@example.com",
        phone: "12345",
        consent: false,
      }),
    });
    console.log(
      JSON.stringify({
        route: "/api/enquiries invalid",
        status: badEnquiryRes.status,
        cacheControl: badEnquiryRes.headers.get("cache-control"),
      })
    );
    if (
      badEnquiryRes.status !== 400 ||
      !(badEnquiryRes.headers.get("cache-control") ?? "").includes("no-store")
    ) {
      failed = true;
    }

    const cronUnauth = await fetch(`${base}/api/cron/sync-sheets`);
    console.log(JSON.stringify({ route: "/api/cron/sync-sheets unauth", status: cronUnauth.status }));
    if (cronUnauth.status !== 401) failed = true;

    const adminExportUnauth = await fetch(`${base}/api/admin/export`);
    console.log(
      JSON.stringify({ route: "/api/admin/export unauth", status: adminExportUnauth.status })
    );
    if (adminExportUnauth.status !== 403) failed = true;

    const adminPatchUnauth = await fetch(`${base}/api/admin/members/test-id`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "Contacted" }),
    });
    console.log(
      JSON.stringify({ route: "/api/admin/members/test-id unauth", status: adminPatchUnauth.status })
    );
    if (adminPatchUnauth.status !== 403) failed = true;

    const paymentCreateUnauth = await fetch(`${base}/api/payments/create-order`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: [{ targetType: "course", targetId: "self-healing-course", quantity: 1 }] }),
    });
    console.log(
      JSON.stringify({ route: "/api/payments/create-order guard", status: paymentCreateUnauth.status })
    );
    if (paymentCreateUnauth.status !== 401 && paymentCreateUnauth.status !== 503) failed = true;

    const webhookBad = await fetch(`${base}/api/payments/webhook`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-razorpay-signature": "invalid" },
      body: "{}",
    });
    console.log(
      JSON.stringify({ route: "/api/payments/webhook guard", status: webhookBad.status })
    );
    if (webhookBad.status !== 400 && webhookBad.status !== 503) failed = true;

    const downloadUnauth = await fetch(`${base}/api/account/downloads/test-id`);
    console.log(
      JSON.stringify({ route: "/api/account/downloads guard", status: downloadUnauth.status })
    );
    if (downloadUnauth.status !== 401) failed = true;

    const reviewPostUnauth = await fetch(`${base}/api/reviews`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ targetType: "course", targetId: "self-healing-course", rating: 5, body: "Great calm sessions" }),
    });
    console.log(
      JSON.stringify({ route: "/api/reviews POST unauth", status: reviewPostUnauth.status })
    );
    if (reviewPostUnauth.status !== 401) failed = true;

    const adminEnquiryUnauth = await fetch(`${base}/api/admin/enquiries/test-id`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "contacted" }),
    });
    console.log(
      JSON.stringify({ route: "/api/admin/enquiries unauth", status: adminEnquiryUnauth.status })
    );
    if (adminEnquiryUnauth.status !== 403) failed = true;

    const adminReviewUnauth = await fetch(`${base}/api/admin/reviews/test-id`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "approved" }),
    });
    console.log(
      JSON.stringify({ route: "/api/admin/reviews unauth", status: adminReviewUnauth.status })
    );
    if (adminReviewUnauth.status !== 403) failed = true;

    const healthzRes = await fetch(`${base}/healthz`);
    const healthzBody = await healthzRes.text();
    const healthzCdnCc = healthzRes.headers.get("cdn-cache-control") ?? "";
    console.log(
      JSON.stringify({
        route: "/healthz",
        status: healthzRes.status,
        body: healthzBody,
        cdnCacheControl: healthzCdnCc,
      })
    );
    if (
      healthzRes.status !== 200 ||
      healthzBody !== "ok" ||
      !(healthzRes.headers.get("cache-control") ?? "").includes("no-store") ||
      !healthzCdnCc.includes("no-store")
    ) {
      failed = true;
    }

    const missingImgRes = await fetch(`${base}/products/does-not-exist-check.webp`);
    const postMissingHealthz = await fetch(`${base}/healthz`);
    console.log(
      JSON.stringify({
        route: "missing-image-404",
        status: missingImgRes.status,
        healthzAfter: postMissingHealthz.status,
      })
    );
    if (missingImgRes.status !== 404 || postMissingHealthz.status !== 200) {
      failed = true;
    }

    const staticAssetRes = await fetch(`${base}/products/categories/digital-products.webp`);
    console.log(
      JSON.stringify({
        route: "/products/categories/digital-products.webp",
        status: staticAssetRes.status,
        cacheControl: staticAssetRes.headers.get("cache-control"),
        cdnCacheControl: staticAssetRes.headers.get("cdn-cache-control"),
      })
    );
    if (
      staticAssetRes.status !== 200 ||
      !(staticAssetRes.headers.get("cache-control") ?? "").includes("max-age=604800") ||
      !(staticAssetRes.headers.get("cdn-cache-control") ?? "").includes("max-age=2592000")
    ) {
      failed = true;
    }
  } finally {
    child.kill();
  }

  if (failed) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

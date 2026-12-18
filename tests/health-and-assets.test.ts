import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { founderContent, shopCategories, shopProducts, siteContent } from "../content/site";
import { GET as healthzGet } from "../src/app/healthz/route";

describe("/healthz and public asset integrity", () => {
  it("returns 200 ok with no-store CDN headers from GET /healthz", async () => {
    const res = healthzGet();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/plain");
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(res.headers.get("cdn-cache-control")).toContain("no-store");
    expect(await res.text()).toBe("ok");
  });

  it("ensures every founder and shop image exists locally and stays under 200 KB", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    const paths = new Set<string>();

    if (founderContent.photo) {
      paths.add(founderContent.photo.src);
    }
    for (const item of siteContent.media.gallery) {
      paths.add(item.src);
    }
    for (const cat of shopCategories) {
      if (cat.image) {
        paths.add(cat.image.src);
      }
    }
    for (const prod of shopProducts) {
      for (const img of prod.images) {
        paths.add(img.src);
      }
    }

    expect(paths.size).toBeGreaterThan(40);

    for (const src of paths) {
      expect(src).toMatch(/^\/[a-z0-9/._-]+\.webp$/);
      const fullPath = path.join(publicDir, src.replace(/^\//, ""));
      expect(existsSync(fullPath), `Missing image file: ${src}`).toBe(true);
      const bytes = statSync(fullPath).size;
      expect(bytes, `Image exceeds 200 KB: ${src} (${bytes} bytes)`).toBeLessThanOrEqual(
        200 * 1024
      );
    }
  });
});

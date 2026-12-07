import type { MetadataRoute } from "next";
import { getPublicSiteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicSiteUrl();
  const routes = ["/", "/about", "/classes", "/contact", "/join", "/privacy", "/terms"];

  return routes.map((route) => ({
    url: `${baseUrl}${route === "/" ? "" : route}`,
    changeFrequency: route === "/" || route === "/classes" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/classes" || route === "/join" ? 0.9 : 0.7,
  }));
}

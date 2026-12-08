import type { MetadataRoute } from "next";
import { getEnabledClasses } from "@content/site";
import { getPublicSiteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicSiteUrl();
  const staticRoutes = [
    "/",
    "/about",
    "/classes",
    "/pricing",
    "/faq",
    "/contact",
    "/join",
    "/privacy",
    "/terms",
  ];

  const classRoutes = getEnabledClasses().map((c) => `/classes/${c.id}`);
  const allRoutes = [...staticRoutes, ...classRoutes];

  return allRoutes.map((route) => ({
    url: `${baseUrl}${route === "/" ? "" : route}`,
    changeFrequency:
      route === "/" || route.startsWith("/classes") || route === "/pricing"
        ? "weekly"
        : "monthly",
    priority:
      route === "/"
        ? 1
        : route.startsWith("/classes") || route === "/join" || route === "/pricing"
          ? 0.9
          : 0.7,
  }));
}

import type { MetadataRoute } from "next";
import {
  getEnabledCourses,
  getEnabledServices,
  serviceCategories,
  shopCategories,
  shopProducts,
} from "@content/site";
import { getPublicSiteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicSiteUrl();
  const staticRoutes = [
    "/",
    "/about",
    "/services",
    "/courses",
    "/shop",
    "/pricing",
    "/faq",
    "/contact",
    "/join",
    "/privacy",
    "/terms",
    "/shipping-returns",
    "/refund-policy",
  ];

  const serviceCategoryRoutes = serviceCategories.map((c) => `/services/${c.id}`);
  const serviceDetailRoutes = getEnabledServices().map(
    (s) => `/services/${s.categoryId}/${s.slug}`
  );
  const courseRoutes = getEnabledCourses().map((c) => `/courses/${c.slug}`);
  const shopCategoryRoutes = shopCategories.map((c) => `/shop/${c.id}`);
  const shopProductRoutes = shopProducts
    .filter((p) => p.enabled)
    .map((p) => `/shop/${p.categoryId}/${p.slug}`);

  const allRoutes = [
    ...staticRoutes,
    ...serviceCategoryRoutes,
    ...serviceDetailRoutes,
    ...courseRoutes,
    ...shopCategoryRoutes,
    ...shopProductRoutes,
  ];

  return allRoutes.map((route) => ({
    url: `${baseUrl}${route === "/" ? "" : route}`,
    changeFrequency:
      route === "/" ||
      route.startsWith("/services") ||
      route.startsWith("/courses")
        ? "weekly"
        : "monthly",
    priority:
      route === "/"
        ? 1
        : route === "/services" || route === "/courses" || route === "/join"
          ? 0.9
          : 0.7,
  }));
}

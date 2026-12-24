import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { extractHostName, shouldNoIndexSite } from "@/lib/indexing";
import { getPublicSiteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const headerList = await headers();
  const requestHost = extractHostName(
    headerList.get("x-forwarded-host") ?? headerList.get("host")
  );

  if (shouldNoIndexSite(requestHost || getPublicSiteUrl())) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  const baseUrl = getPublicSiteUrl();

  return {
    rules: [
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
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

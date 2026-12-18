import type { Metadata } from "next";
import Link from "next/link";
import { shopCategories, siteContent } from "@content/site";
import { ShopCategoryCard } from "@/components/ShopCategoryCard";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Yoga Props & Wellness Store",
  description:
    "Browse yoga mats and props, OJASWANI own-collection apparel, singing bowls, meditation journals, gift hampers, and digital guides from our Rajkot studio.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: `Yoga Props & Wellness Store | ${siteContent.brand.name}`,
    description:
      "Browse yoga mats and props, OJASWANI own-collection apparel, singing bowls, meditation journals, gift hampers, and digital guides from our Rajkot studio.",
    url: "/shop",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function ShopPage() {
  const waHref = buildWhatsAppUrl({
    message: `Hi, I would like to enquire about items in the ${siteContent.brand.name} shop.`,
  });
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="flex flex-col justify-between gap-6 border-b hairline pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Wellness Store
          </p>
          <h1 className="mt-3 text-4xl font-medium sm:text-5xl">OJASWANI Shop</h1>
          <p className="mt-4 text-base text-[var(--green-muted)]">
            Browse yoga props, OJASWANI clothing (our own collection), sound instruments,
            meditation essentials, curated hampers, and digital guides. Enquire directly on WhatsApp
            for pricing and availability.
          </p>
        </div>

        {waHref ? (
          <TrackedWhatsAppLink href={waHref} location="shop_header" className="btn-primary gap-2">
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp Shop Enquiry</span>
          </TrackedWhatsAppLink>
        ) : null}
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shopCategories.map((cat) => (
          <ShopCategoryCard key={cat.id} category={cat} variant="shop" />
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-6 text-sm text-[var(--green-muted)]">
        <p>Questions about store items, custom gift hampers, or delivery from Rajkot?</p>
        <div className="flex flex-wrap gap-4 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
          <Link
            href="/shipping-returns"
            className="underline decoration-[var(--accent-rule)] underline-offset-4"
          >
            Shipping &amp; Returns
          </Link>
          <Link
            href="/courses"
            className="underline decoration-[var(--accent-rule)] underline-offset-4"
          >
            Training Courses
          </Link>
          <Link
            href="/contact"
            className="underline decoration-[var(--accent-rule)] underline-offset-4"
          >
            Contact Studio
          </Link>
        </div>
      </div>
    </div>
  );
}

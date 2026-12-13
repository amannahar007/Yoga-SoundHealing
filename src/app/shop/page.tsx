import type { Metadata } from "next";
import Link from "next/link";
import { shopCategories, siteContent } from "@content/site";
import { CategoryIcon } from "@/components/CategoryIcon";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Yoga essentials, OJASWANI own-collection apparel, sound healing instruments, meditation wellness goods, gift hampers, and digital guides.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: `Shop | ${siteContent.brand.name}`,
    description:
      "Mindful movement essentials, sound healing instruments, own-collection apparel, and digital guides.",
    url: "/shop",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function ShopPage() {
  const waHref = buildWhatsAppUrl({
    message: `Hi, I would like to enquire about items in the ${siteContent.brand.name} shop.`,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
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
          <Link
            key={cat.id}
            href={`/shop/${cat.id}`}
            className="card-elevated flex flex-col justify-between p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border hairline bg-[var(--cream-soft)]">
                  <CategoryIcon name={cat.id} className="h-5 w-5 text-[var(--green)]" />
                </span>
                {cat.badge ? (
                  <span className="rounded-full border hairline bg-[var(--cream)] px-3 py-0.5 font-ui text-[11px] uppercase tracking-[0.12em] text-[var(--green)]">
                    {cat.badge}
                  </span>
                ) : null}
              </div>
              <h2 className="mt-4 text-2xl font-medium">{cat.title}</h2>
              <p className="mt-2 text-sm text-[var(--green-muted)]">{cat.summary}</p>
            </div>
            <p className="mt-6 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4">
              Explore {cat.title}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

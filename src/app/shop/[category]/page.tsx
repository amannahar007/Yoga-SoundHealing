import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProductsByCategory,
  getShopCategory,
  shopCategories,
  siteContent,
} from "@content/site";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SafeImage } from "@/components/SafeImage";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { calculateSavingsInr, formatInr } from "@/lib/format";
import { buildSeoDescription, buildSeoTitle } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return shopCategories.map((cat) => ({ category: cat.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = getShopCategory(category);
  if (!cat) return { title: "Shop Category Not Found" };

  const { titleConfig, resolvedTitle } = buildSeoTitle(`${cat.title} Store`);
  const description = buildSeoDescription(
    `${cat.summary} Browse curated wellness goods and enquire on WhatsApp with ${siteContent.brand.name} in ${siteContent.location.city}.`
  );

  return {
    title: titleConfig,
    description,
    alternates: { canonical: `/shop/${cat.id}` },
    openGraph: {
      title: resolvedTitle,
      description,
      url: `/shop/${cat.id}`,
      type: "website",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
    },
  };
}

export default async function ShopCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getShopCategory(category);
  if (!cat) {
    notFound();
  }

  const products = getProductsByCategory(cat.id);
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${siteUrl}/shop` },
      {
        "@type": "ListItem",
        position: 3,
        name: cat.title,
        item: `${siteUrl}/shop/${cat.id}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]"
      >
        <Link href="/" className="hover:underline underline-offset-4">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:underline underline-offset-4">
          Shop
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--green)]">{cat.title}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <CategoryIcon name={cat.id} className="h-7 w-7 text-[var(--green)]" />
        <h1 className="text-4xl font-medium sm:text-5xl">{cat.title}</h1>
        {cat.badge ? (
          <span className="rounded-full border hairline bg-[var(--cream-light)] px-3.5 py-1 font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
            {cat.badge}
          </span>
        ) : null}
      </div>

      <p className="mt-4 max-w-2xl text-base text-[var(--green-muted)]">{cat.summary}</p>

      {cat.id === "ojaswani-clothing" ? (
        <div className="mt-6 card-elevated px-5 py-4 text-sm text-[var(--green)]">
          Own collection: OJASWANI Clothing is our in-house apparel range designed for steady
          yoga movement, breathability, and meditation comfort.
        </div>
      ) : null}

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const saving = calculateSavingsInr(product.priceInr, product.compareAtInr);
          const waHref = buildWhatsAppUrl({
            message: `Hi, I would like to enquire about ${product.name} (${cat.title}).`,
          });

          return (
            <article
              key={product.id}
              className="card-elevated flex flex-col justify-between p-6"
            >
              <div>
                <Link href={`/shop/${cat.id}/${product.slug}`} className="block">
                  {product.images.length > 0 ? (
                    <div className="overflow-hidden rounded-xl border hairline bg-[var(--cream)]">
                      <SafeImage
                        src={product.images[0].src}
                        alt={product.images[0].alt}
                        width={product.images[0].width}
                        height={product.images[0].height}
                        loading="lazy"
                        quality={75}
                        fallbackIcon={cat.id}
                        sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] flex-col justify-between rounded-xl border hairline bg-[var(--cream-soft)] p-5">
                      <div className="flex items-center justify-between gap-2">
                        <CategoryIcon name={cat.id} className="h-6 w-6 text-[var(--green)]" />
                        <span className="font-ui text-[11px] uppercase tracking-[0.14em] text-[var(--green-muted)]">
                          {product.kind === "digital" ? "Digital Guide" : cat.badge ?? cat.title}
                        </span>
                      </div>
                      <p className="font-heading text-2xl font-medium text-[var(--green)]">
                        {product.name}
                      </p>
                    </div>
                  )}
                </Link>

                <h2 className="mt-5 text-2xl font-medium">
                  <Link
                    href={`/shop/${cat.id}/${product.slug}`}
                    className="hover:underline underline-offset-4"
                  >
                    {product.name}
                  </Link>
                </h2>

                {product.description ? (
                  <p className="mt-2 text-sm text-[var(--green-muted)]">{product.description}</p>
                ) : null}

                {typeof product.priceInr === "number" ? (
                  <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                    <span className="font-heading text-2xl font-medium text-[var(--green)]">
                      {formatInr(product.priceInr)}
                    </span>
                    {typeof product.compareAtInr === "number" &&
                    product.compareAtInr > product.priceInr ? (
                      <s className="text-sm text-[var(--green-muted)]">
                        {formatInr(product.compareAtInr)}
                      </s>
                    ) : null}
                    {saving ? (
                      <span className="rounded-full border hairline bg-[var(--cream)] px-3 py-0.5 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)]">
                        Save {formatInr(saving)}
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-4 font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                    Price on WhatsApp
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                {waHref ? (
                  <TrackedWhatsAppLink
                    href={waHref}
                    location="shop_category_card"
                    classId={product.id}
                    className="btn-primary w-full gap-2"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>WhatsApp Enquiry</span>
                  </TrackedWhatsAppLink>
                ) : null}
                <Link href={`/shop/${cat.id}/${product.slug}`} className="btn-secondary w-full">
                  View Details
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

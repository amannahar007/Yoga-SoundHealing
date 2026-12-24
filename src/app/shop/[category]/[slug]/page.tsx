import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getShopCategory,
  getShopProduct,
  isCatalogItemDirectPurchaseEnabled,
  shopProducts,
  siteContent,
} from "@content/site";
import { BuyNowButton } from "@/components/BuyNowButton";
import { CategoryIcon } from "@/components/CategoryIcon";
import { EnquiryForm } from "@/components/EnquiryForm";
import { SafeImage } from "@/components/SafeImage";
import { ApprovedReviewsBlock } from "@/components/TargetReviewsSection";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { VerifiedReviewPrompt } from "@/components/VerifiedReviewPrompt";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { calculateSavingsInr, formatInr } from "@/lib/format";
import { buildSeoDescription, buildSeoTitle } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { getApprovedReviewsSummary } from "@/lib/supabase/reviews";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return shopProducts
    .filter((p) => p.enabled)
    .map((p) => ({ category: p.categoryId, slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const cat = getShopCategory(category);
  const product = getShopProduct(category, slug);
  if (!cat || !product) return { title: "Product Not Found" };

  const { titleConfig, resolvedTitle } = buildSeoTitle(`${product.name} Shop`);
  const description = buildSeoDescription(
    product.description?.trim() ||
      `${product.name} in ${cat.title} from ${siteContent.brand.name} in ${siteContent.location.city}. Enquire on WhatsApp or by form for availability.`
  );

  return {
    title: titleConfig,
    description,
    alternates: { canonical: `/shop/${cat.id}/${product.slug}` },
    openGraph: {
      title: resolvedTitle,
      description,
      url: `/shop/${cat.id}/${product.slug}`,
      type: "website",
      images: [
        product.images[0]
          ? {
              url: product.images[0].src,
              width: product.images[0].width,
              height: product.images[0].height,
              alt: product.images[0].alt,
            }
          : { url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt },
      ],
    },
  };
}

export default async function ShopProductPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const cat = getShopCategory(category);
  const product = getShopProduct(category, slug);

  if (!cat || !product) {
    notFound();
  }

  const saving = calculateSavingsInr(product.priceInr, product.compareAtInr);
  const directPurchaseReady = isCatalogItemDirectPurchaseEnabled({
    kind: product.kind,
    buyEnabled: product.buyEnabled,
    priceInr: product.priceInr,
    digitalStoragePath: product.digitalStoragePath,
  });
  const waHref = buildWhatsAppUrl({
    message: `Hi, I would like to enquire about ${product.name} (${cat.title}).`,
  });
  const reviewsSummary = await getApprovedReviewsSummary("product", product.id);
  const siteUrl = getPublicSiteUrl();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${siteUrl}/shop` },
      { "@type": "ListItem", position: 3, name: cat.title, item: `${siteUrl}/shop/${cat.id}` },
      {
        "@type": "ListItem",
        position: 4,
        name: product.name,
        item: `${siteUrl}/shop/${cat.id}/${product.slug}`,
      },
    ],
  };

  const productJsonLd =
    typeof product.priceInr === "number"
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          category: cat.title,
          description:
            product.description?.trim() ||
            `${product.name} offered by ${siteContent.brand.name} in ${siteContent.location.city}.`,
          brand: {
            "@type": "Brand",
            name: siteContent.brand.name,
          },
          offers: {
            "@type": "Offer",
            price: product.priceInr,
            priceCurrency: "INR",
            availability: directPurchaseReady
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
            url: `${siteUrl}/shop/${cat.id}/${product.slug}`,
          },
          ...(reviewsSummary.count > 0
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: reviewsSummary.averageRating,
                  reviewCount: reviewsSummary.count,
                },
              }
            : {}),
        }
      : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {productJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      ) : null}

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
        <Link href={`/shop/${cat.id}`} className="hover:underline underline-offset-4">
          {cat.title}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--green)]">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-8 md:grid-cols-12">
        <div className="space-y-6 md:col-span-6">
          {product.images.length > 0 ? (
            <div className="space-y-4">
              {product.images.map((img, imgIndex) => (
                <div
                  key={img.src}
                  className="overflow-hidden rounded-2xl border hairline bg-[var(--cream-light)] shadow-[var(--shadow-card)]"
                >
                  <SafeImage
                    src={img.src}
                    alt={img.alt}
                    width={img.width}
                    height={img.height}
                    loading={imgIndex === 0 ? "eager" : "lazy"}
                    quality={75}
                    fallbackIcon={cat.id}
                    sizes="(min-width:768px) 50vw, 100vw"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="card-elevated flex aspect-square flex-col justify-between p-8">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border hairline bg-[var(--cream-soft)]">
                  <CategoryIcon name={cat.id} className="h-6 w-6 text-[var(--green)]" />
                </span>
                {cat.badge ? (
                  <span className="rounded-full border hairline bg-[var(--cream)] px-3.5 py-1 font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
                    {cat.badge}
                  </span>
                ) : null}
              </div>
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
                  {cat.title}
                </p>
                <p className="mt-2 font-heading text-3xl font-medium text-[var(--green)] sm:text-4xl">
                  {product.name}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-6">
          <div className="card-elevated p-6 sm:p-8">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
              {cat.title}
            </p>
            <h1 className="mt-2 text-3xl font-medium sm:text-4xl">{product.name}</h1>

            {typeof product.priceInr === "number" ? (
              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y hairline py-4">
                <span className="font-heading text-3xl font-medium text-[var(--green)]">
                  {formatInr(product.priceInr)}
                </span>
                {typeof product.compareAtInr === "number" &&
                product.compareAtInr > product.priceInr ? (
                  <s className="text-base text-[var(--green-muted)]">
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
              <div className="mt-5 border-y hairline py-4">
                <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                  Price &amp; Availability
                </p>
                <p className="mt-1 text-base font-medium text-[var(--green)]">Price on WhatsApp</p>
              </div>
            )}

            {product.description ? (
              <p className="mt-5 text-sm leading-relaxed text-[var(--green)]">
                {product.description}
              </p>
            ) : null}

            {cat.id === "ojaswani-clothing" ? (
              <p className="mt-4 text-sm leading-relaxed text-[var(--green-muted)]">
                Own collection: designed under {siteContent.brand.name} for yoga movement and calm
                practice. Contact us on WhatsApp for available sizes and current stock.
              </p>
            ) : null}

            {product.kind === "digital" ? (
              <p className="mt-4 text-sm leading-relaxed text-[var(--green-muted)]">
                Format: digital resource. Ask on WhatsApp or via the form below for editions,
                formats, and purchase availability.
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-3">
              {directPurchaseReady && typeof product.priceInr === "number" ? (
                <BuyNowButton
                  targetType="product"
                  targetId={product.id}
                  label={`Buy Now (${formatInr(product.priceInr)})`}
                />
              ) : null}
              {waHref ? (
                <TrackedWhatsAppLink
                  href={waHref}
                  location="shop_product_detail"
                  classId={product.id}
                  className={directPurchaseReady ? "btn-secondary w-full gap-2" : "btn-primary w-full gap-2"}
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp Enquiry</span>
                </TrackedWhatsAppLink>
              ) : null}
              <a href="#enquire" className="btn-secondary w-full">
                Enquire by Form
              </a>
            </div>
          </div>
        </div>
      </div>

      <ApprovedReviewsBlock title="Product Reviews" summary={reviewsSummary} />
      <VerifiedReviewPrompt targetType="product" targetId={product.id} targetTitle={product.name} />

      {/* Product enquiry section */}
      <section id="enquire" className="mt-14 border-t hairline pt-12">
        <EnquiryForm
          kind="product"
          targetType="product"
          targetId={product.id}
          targetTitle={product.name}
          heading={`Enquire About ${product.name}`}
          description="Request pricing, sizing, availability, or dispatch details from our team in Rajkot."
          submitLabel="Submit Product Enquiry"
        />
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getEnabledServices,
  getServiceBySlug,
  serviceCategories,
  siteContent,
} from "@content/site";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ApprovedReviewsBlock } from "@/components/TargetReviewsSection";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { VerifiedReviewPrompt } from "@/components/VerifiedReviewPrompt";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { formatInr } from "@/lib/format";
import { buildSeoDescription, buildSeoTitle } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { getApprovedReviewsSummary } from "@/lib/supabase/reviews";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { jsonLdString } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return getEnabledServices().map((item) => ({
    category: item.categoryId,
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const item = getServiceBySlug(category, slug);
  if (!item) return { title: "Service Not Found" };

  const { titleConfig, resolvedTitle } = buildSeoTitle(
    `${item.title} in ${siteContent.location.city}`
  );
  const description = buildSeoDescription(
    `${item.summary} Available ${item.modes.join(" and ").toLowerCase()} in ${siteContent.location.city}.`
  );

  return {
    title: titleConfig,
    description,
    alternates: { canonical: `/services/${category}/${slug}` },
    openGraph: {
      title: resolvedTitle,
      description,
      url: `/services/${category}/${slug}`,
      type: "website",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const item = getServiceBySlug(category, slug);
  const categoryObj = serviceCategories.find((c) => c.id === category);

  if (!item || !categoryObj) {
    notFound();
  }

  const joinTarget = item.legacyClassIds?.[0] ?? item.slug;
  const whatsappUrl = buildWhatsAppUrl({
    message: `Hi, I would like to book or ask about ${item.title} (${item.modes.join("/")}).`,
  });
  const reviewsSummary = await getApprovedReviewsSummary("service", item.slug);
  const siteUrl = getPublicSiteUrl();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Services", item: `${siteUrl}/services` },
      {
        "@type": "ListItem",
        position: 3,
        name: categoryObj.title,
        item: `${siteUrl}/services/${categoryObj.id}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: item.title,
        item: `${siteUrl}/services/${categoryObj.id}/${item.slug}`,
      },
    ],
  };

  const serviceJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${item.title} in ${siteContent.location.city}`,
    description: item.summary,
    serviceType: categoryObj.title,
    areaServed: [
      { "@type": "City", name: siteContent.location.city },
      { "@type": "State", name: siteContent.location.state },
      "Online",
    ],
    provider: {
      "@type": "LocalBusiness",
      name: siteContent.brand.name,
      url: siteUrl,
    },
  };
  if (reviewsSummary.count > 0) {
    serviceJsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: reviewsSummary.averageRating,
      reviewCount: reviewsSummary.count,
    };
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(serviceJsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]"
      >
        <Link href="/" className="hover:underline underline-offset-4">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/services" className="hover:underline underline-offset-4">
          Services
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/services/${categoryObj.id}`} className="hover:underline underline-offset-4">
          {categoryObj.title}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--green)]">{item.title}</span>
      </nav>

      <h1 className="mt-4 text-4xl font-medium sm:text-5xl">
        {item.title} in {siteContent.location.city}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-[var(--green-muted)]">{item.summary}</p>

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="grid gap-8 md:grid-cols-12">
        <div className="space-y-8 md:col-span-7">
          {item.image && item.image.aspect !== "portrait" ? (
            <div className="overflow-hidden rounded-2xl border hairline bg-[var(--cream-light)] p-2 shadow-[var(--shadow-card)]">
              <div className="overflow-hidden rounded-xl bg-[var(--cream-soft)] aspect-[16/9]">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(max-width: 768px) 100vw, 560px"
                  quality={75}
                  style={
                    item.image.objectPosition
                      ? { objectPosition: item.image.objectPosition }
                      : undefined
                  }
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ) : null}

          <section>
            <h2 className="text-2xl font-medium">Who It Is For</h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--green)]">{item.whoItIsFor}</p>
          </section>

          <section className="border-t hairline pt-6">
            <h2 className="text-2xl font-medium">What to Expect</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[var(--green)]">
              {item.whatToExpect.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          {item.schedule.length > 0 ? (
            <section className="border-t hairline pt-6">
              <h2 className="text-2xl font-medium">Schedule</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {item.schedule.map((slot, index) => (
                  <li
                    key={`${item.slug}-${index}`}
                    className="flex justify-between gap-4 border-b hairline pb-2"
                  >
                    <span>
                      {slot.days} ({slot.mode})
                    </span>
                    <span>{slot.time}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6 md:col-span-5">
          {item.image && item.image.aspect === "portrait" ? (
            <div className="overflow-hidden rounded-2xl border hairline bg-[var(--cream-light)] p-2 shadow-[var(--shadow-card)]">
              <div className="overflow-hidden rounded-xl bg-[var(--cream-soft)] aspect-[3/4]">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(max-width: 768px) 100vw, 380px"
                  quality={75}
                  style={
                    item.image.objectPosition
                      ? { objectPosition: item.image.objectPosition }
                      : undefined
                  }
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ) : null}

          <div className="card-elevated p-6 sm:p-7">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
              Session Details
            </p>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b hairline pb-2">
                <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                  Modes
                </dt>
                <dd>{item.modes.join(", ")}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b hairline pb-2">
                <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                  Location
                </dt>
                <dd>{siteContent.location.city}</dd>
              </div>
              {item.duration ? (
                <div className="flex justify-between gap-4 border-b hairline pb-2">
                  <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                    Duration
                  </dt>
                  <dd>{item.duration}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4 pb-1">
                <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                  Fees
                </dt>
                <dd>
                  {typeof item.priceInr === "number"
                    ? formatInr(item.priceInr)
                    : "Fees shared on WhatsApp"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3">
              <Link href={`/join?class=${joinTarget}`} className="btn-primary w-full">
                Register / Book {item.title}
              </Link>
              {whatsappUrl ? (
                <TrackedWhatsAppLink
                  href={whatsappUrl}
                  location="service_detail"
                  classId={item.slug}
                  className="btn-secondary w-full gap-2"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </TrackedWhatsAppLink>
              ) : null}
            </div>
          </div>
        </aside>
      </div>

      <ApprovedReviewsBlock title="Session Reviews" summary={reviewsSummary} />
      <VerifiedReviewPrompt targetType="service" targetId={item.slug} targetTitle={item.title} />

      <section id="enquire" className="mt-14 border-t hairline pt-12">
        <EnquiryForm
          kind={item.enquiryKind}
          targetType="service"
          targetId={item.slug}
          targetTitle={item.title}
          allowedModes={item.modes}
          heading={
            item.enquiryKind === "corporate"
              ? `Request a Corporate Proposal for ${item.title}`
              : item.enquiryKind === "retreat"
                ? `Register Retreat Interest: ${item.title}`
                : `Request Booking for ${item.title}`
          }
          description="Submit your preferred format and timing, or register directly from the button above."
          submitLabel={
            item.enquiryKind === "corporate"
              ? "Send Corporate Enquiry"
              : item.enquiryKind === "retreat"
                ? "Submit Retreat Interest"
                : "Submit Booking Request"
          }
        />
      </section>
    </div>
  );
}

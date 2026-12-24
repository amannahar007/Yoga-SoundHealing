import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getServicesByCategory,
  serviceCategories,
  siteContent,
} from "@content/site";
import { CategoryIcon } from "@/components/CategoryIcon";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { formatInr } from "@/lib/format";
import { buildSeoDescription, buildSeoTitle } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { jsonLdString } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return serviceCategories.map((cat) => ({ category: cat.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = serviceCategories.find((c) => c.id === category);
  if (!cat) return { title: "Services" };

  const { titleConfig, resolvedTitle } = buildSeoTitle(
    `${cat.title} in ${siteContent.location.city}`
  );
  const description = buildSeoDescription(
    `${cat.summary} Online and offline sessions in ${siteContent.location.city}, Gujarat with ${siteContent.founder.name}.`
  );

  return {
    title: titleConfig,
    description,
    alternates: { canonical: `/services/${cat.id}` },
    openGraph: {
      title: resolvedTitle,
      description,
      url: `/services/${cat.id}`,
      type: "website",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
    },
  };
}

export default async function ServiceCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = serviceCategories.find((c) => c.id === category);
  if (!cat) {
    notFound();
  }

  const items = getServicesByCategory(cat.id);
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Services", item: `${siteUrl}/services` },
      { "@type": "ListItem", position: 3, name: cat.title, item: `${siteUrl}/services/${cat.id}` },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }}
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
        <span className="text-[var(--green)]">{cat.title}</span>
      </nav>

      <div className="mt-4 grid gap-6 md:grid-cols-12 md:items-center">
        <div className={cat.image ? "md:col-span-7" : "md:col-span-12"}>
          <div className="flex items-center gap-3">
            <CategoryIcon name={cat.id} className="h-7 w-7 text-[var(--green)]" />
            <h1 className="text-4xl font-medium sm:text-5xl">{cat.title}</h1>
          </div>
          <p className="mt-4 max-w-2xl text-base text-[var(--green-muted)]">{cat.summary}</p>
        </div>

        {cat.image ? (
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-2xl border hairline bg-[var(--cream-light)] p-2 shadow-[var(--shadow-card)]">
              <div className="overflow-hidden rounded-xl bg-[var(--cream-soft)] aspect-[16/9]">
                <Image
                  src={cat.image.src}
                  alt={cat.image.alt}
                  width={cat.image.width}
                  height={cat.image.height}
                  sizes="(max-width: 768px) 100vw, 440px"
                  quality={75}
                  style={
                    cat.image.objectPosition
                      ? { objectPosition: cat.image.objectPosition }
                      : undefined
                  }
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="my-10 h-px bg-[var(--accent-rule)]" />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const joinTarget = item.legacyClassIds?.[0] ?? item.slug;
          const itemWa = buildWhatsAppUrl({
            message: `Hi, I would like to know more about ${item.title} (${item.modes.join("/")}).`,
          });

          return (
            <article
              key={item.slug}
              className="card-elevated flex flex-col justify-between p-6"
            >
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                  {item.modes.join(" / ")}
                </p>
                <h2 className="mt-2 text-2xl font-medium">
                  <Link
                    href={`/services/${cat.id}/${item.slug}`}
                    className="hover:underline underline-offset-4"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--green)]">{item.summary}</p>
                <p className="mt-3 text-xs text-[var(--green-muted)]">
                  {typeof item.priceInr === "number"
                    ? formatInr(item.priceInr)
                    : "Fees shared on WhatsApp"}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 border-t hairline pt-4">
                <Link href={`/services/${cat.id}/${item.slug}`} className="btn-primary w-full">
                  View Details &amp; Enquire
                </Link>
                <div className="flex gap-2">
                  <Link
                    href={`/join?class=${joinTarget}`}
                    className="btn-secondary flex-1 py-2 text-xs"
                  >
                    Register
                  </Link>
                  {itemWa ? (
                    <TrackedWhatsAppLink
                      href={itemWa}
                      location="service_category_card"
                      classId={item.slug}
                      className="btn-secondary flex-1 gap-1.5 py-2 text-xs"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </TrackedWhatsAppLink>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section className="mt-14 rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <h2 className="text-2xl font-medium">
          Booking {cat.title} in {siteContent.location.city} or Online
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--green)]">
          Choose any session above to check available formats, or message directly on WhatsApp to
          ask about studio and online batch timings in {siteContent.location.city}.
        </p>
        <div className="mt-5 flex flex-wrap gap-4 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
          <Link href="/services" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            All Service Categories
          </Link>
          <Link href="/courses" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Courses &amp; Workshops
          </Link>
          <Link href="/pricing" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Fees &amp; Packages
          </Link>
          <Link href="/faq" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            FAQ
          </Link>
        </div>
      </section>
    </div>
  );
}

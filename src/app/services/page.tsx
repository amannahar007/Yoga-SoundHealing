import type { Metadata } from "next";
import Link from "next/link";
import { getServicesByCategory, serviceCategories, siteContent } from "@content/site";
import { CategoryIcon } from "@/components/CategoryIcon";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { formatInr } from "@/lib/format";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { jsonLdString } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Yoga & Sound Services Rajkot",
  description:
    "Explore online and offline yoga for women, men and kids, beginners Hatha batches, sound baths, corporate wellness, and retreats in Rajkot, Gujarat.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: `Yoga & Sound Services Rajkot | ${siteContent.brand.name}`,
    description:
      "Explore online and offline yoga for women, men and kids, beginners Hatha batches, sound baths, corporate wellness, and retreats in Rajkot, Gujarat.",
    url: "/services",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function ServicesPage() {
  const generalWa = buildWhatsAppUrl();
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }}
      />
      <div className="flex flex-col justify-between gap-6 border-b hairline pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Services Directory
          </p>
          <h1 className="mt-3 text-4xl font-medium sm:text-5xl">
            Yoga, Sound Healing &amp; Wellness Sessions
          </h1>
          <p className="mt-4 text-base text-[var(--green-muted)]">
            Sessions are available online and offline in {siteContent.location.city}, with private,
            group, home, corporate, and retreat formats.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/join" className="btn-primary">
            Book or Join
          </Link>
          {generalWa ? (
            <TrackedWhatsAppLink
              href={generalWa}
              location="services_header"
              className="btn-secondary gap-2"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Message on WhatsApp</span>
            </TrackedWhatsAppLink>
          ) : null}
        </div>
      </div>

      {/* Category Jump Bar */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {serviceCategories.map((cat) => (
          <Link
            key={cat.id}
            href={`/services/${cat.id}`}
            className="card-elevated flex items-start gap-4 p-5"
          >
            <CategoryIcon name={cat.id} className="mt-0.5 h-6 w-6 shrink-0 text-[var(--green)]" />
            <div>
              <h2 className="text-xl font-medium">{cat.title}</h2>
              <p className="mt-1 text-sm text-[var(--green-muted)]">{cat.summary}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Grouped Services */}
      <div className="mt-14 space-y-14">
        {serviceCategories.map((cat) => {
          const items = getServicesByCategory(cat.id);
          if (items.length === 0) return null;

          return (
            <section key={cat.id}>
              <div className="flex flex-wrap items-end justify-between gap-3 border-b hairline pb-4">
                <div className="flex items-center gap-3">
                  <CategoryIcon name={cat.id} className="h-6 w-6 text-[var(--green)]" />
                  <h2 className="text-3xl font-medium">{cat.title}</h2>
                </div>
                <Link
                  href={`/services/${cat.id}`}
                  className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
                >
                  View {cat.title}
                </Link>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => {
                  const joinTarget = item.legacyClassIds?.[0] ?? item.slug;
                  const itemWa = buildWhatsAppUrl({
                    message: `Hi, I would like to enquire about ${item.title} (${item.modes.join("/")}).`,
                  });
                  return (
                    <article
                      key={item.slug}
                      className="card-elevated flex flex-col justify-between p-5"
                    >
                      <div>
                        <p className="font-ui text-[11px] uppercase tracking-[0.14em] text-[var(--green-muted)]">
                          {item.modes.join(" / ")}
                        </p>
                        <h3 className="mt-1.5 text-2xl font-medium">
                          <Link
                            href={`/services/${cat.id}/${item.slug}`}
                            className="hover:underline underline-offset-4"
                          >
                            {item.title}
                          </Link>
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--green)]">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-5 space-y-3 border-t hairline pt-4">
                        <p className="font-ui text-xs uppercase tracking-[0.1em] text-[var(--green-muted)]">
                          {typeof item.priceInr === "number"
                            ? formatInr(item.priceInr)
                            : "Fees shared on WhatsApp"}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/services/${cat.id}/${item.slug}`}
                            className="btn-secondary flex-1 py-2 text-xs"
                          >
                            Details
                          </Link>
                          <Link
                            href={`/join?class=${joinTarget}`}
                            className="btn-primary flex-1 py-2 text-xs"
                          >
                            Book
                          </Link>
                          {itemWa ? (
                            <TrackedWhatsAppLink
                              href={itemWa}
                              location="services_card"
                              classId={item.slug}
                              ariaLabel={`Message on WhatsApp about ${item.title}`}
                              className="inline-flex items-center justify-center rounded-full border border-[var(--green)] px-3.5 py-2 text-[var(--green)] transition-colors hover:bg-[var(--green)] hover:text-[var(--cream-light)]"
                            >
                              <WhatsAppIcon className="h-4 w-4" />
                            </TrackedWhatsAppLink>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-14 rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <h2 className="text-2xl font-medium">Yoga and Sound Healing Across {siteContent.location.city}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--green)]">
          All batches and individual appointments are guided by {siteContent.founder.name} in{" "}
          {siteContent.location.city}, {siteContent.location.state} as well as live online.
          Message on WhatsApp or register online to confirm suitable batch timings for women,
          men, kids, families, or workplace groups.
        </p>
        <div className="mt-5 flex flex-wrap gap-4 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
          <Link href="/courses" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Training Courses
          </Link>
          <Link href="/pricing" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Session Fees
          </Link>
          <Link href="/faq" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Read FAQ
          </Link>
          <Link href="/about" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            About the Founder
          </Link>
        </div>
      </section>
    </div>
  );
}

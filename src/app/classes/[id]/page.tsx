import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEnabledClasses, siteContent } from "@content/site";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildSeoDescription, buildSeoTitle } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { jsonLdString } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return getEnabledClasses().map((item) => ({ id: item.id }));
}

function getAudienceDescription(audience: string): string {
  switch (audience) {
    case "Women":
      return "Designed for women seeking a steady practice in breath, movement, fitness, and relaxation.";
    case "Men":
      return "Designed for men looking to build mobility, strength, calm, and consistent wellbeing.";
    case "Kids":
      return "A gentle, age-friendly yoga practice for children focused on posture, movement, and calm. Registration is completed by a parent or guardian.";
    default:
      return "Open to adults looking for a calm, restorative wellness session either online or offline in Rajkot.";
  }
}

function getWhatToExpect(category: string): string[] {
  if (category === "Sound Healing") {
    return [
      "A calm listening and relaxation session where you rest comfortably.",
      "Guided breathing to help settle into stillness.",
      "A gentle wellbeing practice; not a medical treatment or diagnosis.",
    ];
  }
  return [
    "Guided movement and breathing tailored to the batch.",
    "Clear instruction suited for beginners as well as returning practitioners.",
    "Focused on fitness, relaxation, and steady everyday wellbeing.",
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = getEnabledClasses().find((c) => c.id === id);
  if (!item) {
    return { title: "Class Not Found" };
  }

  const { titleConfig, resolvedTitle } = buildSeoTitle(
    `${item.title} in ${siteContent.location.city}`
  );
  const description = buildSeoDescription(
    `${item.summary} Available ${item.modes.join(" and ").toLowerCase()} in ${siteContent.location.city}.`
  );

  return {
    title: titleConfig,
    description,
    alternates: {
      canonical: `/classes/${item.id}`,
    },
    openGraph: {
      title: resolvedTitle,
      description,
      url: `/classes/${item.id}`,
      type: "website",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
    },
  };
}

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = getEnabledClasses().find((c) => c.id === id);

  if (!item) {
    notFound();
  }

  const siteUrl = getPublicSiteUrl();
  const whatsappUrl = buildWhatsAppUrl({
    classTitle: item.title,
    modes: item.modes,
  });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Classes",
        item: `${siteUrl}/classes`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: item.title,
        item: `${siteUrl}/classes/${item.id}`,
      },
    ],
  };

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${item.title} in ${siteContent.location.city}`,
    description: item.summary,
    serviceType: item.category,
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(serviceJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
        <Link href="/" className="hover:underline underline-offset-4">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/classes" className="hover:underline underline-offset-4">
          Classes
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--green)]">{item.title}</span>
      </nav>

      <h1 className="mt-4 text-4xl font-medium sm:text-5xl">
        {item.title} in {siteContent.location.city}
      </h1>
      <p className="mt-4 text-lg text-[var(--green-muted)]">{item.summary}</p>

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="grid gap-8 md:grid-cols-12">
        <div className="space-y-8 md:col-span-7">
          <section>
            <h2 className="text-2xl font-medium">Who It Is For</h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--green)]">
              {getAudienceDescription(item.audience)}
            </p>
          </section>

          <section className="border-t hairline pt-6">
            <h2 className="text-2xl font-medium">What to Expect</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[var(--green)]">
              {getWhatToExpect(item.category).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          {item.schedule.length > 0 && (
            <section className="border-t hairline pt-6">
              <h2 className="text-2xl font-medium">Schedule</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {item.schedule.map((slot, index) => (
                  <li
                    key={`${item.id}-${index}`}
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
          )}
        </div>

        <aside className="md:col-span-5">
          <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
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
                <dd>{item.priceInr || "Fees shared on WhatsApp"}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3">
              <Link href={`/join?class=${item.id}`} className="btn-primary w-full">
                Register for {item.title}
              </Link>
              {whatsappUrl ? (
                <TrackedWhatsAppLink
                  href={whatsappUrl}
                  location="class_detail"
                  classId={item.id}
                  className="btn-secondary w-full gap-2"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </TrackedWhatsAppLink>
              ) : null}
              {siteContent.offers.freeTrialEnabled && siteContent.offers.freeTrialLabel ? (
                <Link href={`/join?class=${item.id}`} className="btn-secondary w-full">
                  {siteContent.offers.freeTrialLabel}
                </Link>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

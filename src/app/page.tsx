import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getEnabledClasses, siteContent } from "@content/site";
import { BrandLogo } from "@/components/BrandLogo";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${siteContent.brand.name} | ${siteContent.location.city}`,
  description:
    "Yoga for women, men and kids, online and offline classes, and sound healing in Rajkot.",
  alternates: {
    canonical: "/",
  },
};

function buildLocalBusinessJsonLd() {
  const siteUrl = getPublicSiteUrl();
  const { brand, contact, location } = siteContent;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: brand.name,
    url: siteUrl,
    image: `${siteUrl}/og-image.png`,
    sameAs: [brand.instagramUrl, brand.linkedinUrl],
    address: {
      "@type": "PostalAddress",
      addressLocality: location.city,
      addressRegion: location.state,
      addressCountry: location.country,
      ...(contact.addressLine ? { streetAddress: contact.addressLine } : {}),
      ...(contact.postalCode ? { postalCode: contact.postalCode } : {}),
    },
  };

  if (contact.phoneE164) {
    jsonLd.telephone = contact.phoneE164;
  }
  if (contact.email) {
    jsonLd.email = contact.email;
  }

  return jsonLd;
}

export default function HomePage() {
  const homePhotos = siteContent.media.photos.filter((photo) => photo.section === "home");
  const enabledClasses = getEnabledClasses();
  const jsonLd = buildLocalBusinessJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-12 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="font-ui text-xs uppercase tracking-[0.2em] text-[var(--green-muted)]">
                {siteContent.location.city}, {siteContent.location.country}
              </p>
              <h1 className="mt-4 text-4xl font-medium leading-[1.12] sm:text-6xl">
                {siteContent.brand.taglines[1]}
              </h1>
              <p className="mt-6 max-w-xl text-lg text-[var(--green)]">
                Yoga for women, men and kids, online and offline classes, and sound healing in{" "}
                {siteContent.location.city}.
              </p>
              <p className="mt-3 text-base text-[var(--green-muted)]">
                Focused on fitness, relaxation, and wellness. {siteContent.brand.taglines[2]}
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link href="/join" className="btn-primary">
                  Join a Class
                </Link>
                <Link href="/classes" className="btn-secondary">
                  View Classes
                </Link>
                {siteContent.offers.freeTrialEnabled && siteContent.offers.freeTrialLabel ? (
                  <Link href="/join" className="btn-secondary">
                    {siteContent.offers.freeTrialLabel}
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="md:col-span-5">
              {homePhotos.length > 0 ? (
                <div className="overflow-hidden rounded-[3px] border hairline bg-[var(--cream-light)]">
                  <Image
                    src={homePhotos[0].src}
                    alt={homePhotos[0].alt}
                    width={homePhotos[0].width}
                    height={homePhotos[0].height}
                    className="h-auto w-full object-cover"
                    priority
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-[3px] border hairline bg-[var(--cream-light)] px-8 py-14 text-center">
                  <BrandLogo variant="mark" priority />
                  <p className="mt-6 font-heading text-2xl font-medium text-[var(--green)]">
                    {siteContent.brand.taglines[0]}
                  </p>
                  <div className="my-5 h-px w-16 bg-[var(--accent-rule)]" />
                  <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                    Online and Offline in {siteContent.location.city}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b hairline bg-[var(--cream-light)]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 border-b hairline pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                Offerings
              </p>
              <h2 className="mt-2 text-3xl font-medium sm:text-4xl">
                Classes and Sessions
              </h2>
            </div>
            <Link
              href="/classes"
              className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              See all offerings
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {enabledClasses.map((item) => {
              const waHref = buildWhatsAppUrl({
                classTitle: item.title,
                modes: item.modes,
              });
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream)] p-6"
                >
                  <div>
                    <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
                      {item.modes.join(" and ")}
                    </p>
                    <h3 className="mt-2 text-2xl font-medium">{item.title}</h3>
                    <p className="mt-3 text-sm text-[var(--green)]">{item.summary}</p>
                  </div>
                  <div className="mt-6 space-y-4 border-t hairline pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-ui uppercase tracking-[0.12em] text-[var(--green-muted)]">
                      <span>
                        {item.audience}
                        {item.duration ? `, ${item.duration}` : ""}
                      </span>
                      <span>{item.priceInr || "Fees shared on WhatsApp"}</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Link href={`/join?class=${item.id}`} className="btn-primary w-full">
                        Register for {item.title}
                      </Link>
                      {waHref ? (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary w-full gap-2"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>Message on WhatsApp</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[var(--green)] text-[var(--cream)]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--cream-deep)]">
                {siteContent.brand.name}
              </p>
              <h2 className="mt-3 font-heading text-3xl font-medium text-[var(--cream-light)] sm:text-4xl">
                {siteContent.brand.taglines[2]}
              </h2>
              <p className="mt-4 max-w-xl text-base text-[var(--cream)]">
                Register your name, email, and phone number to receive class updates and joining
                details for online or offline sessions in {siteContent.location.city}.
              </p>
            </div>
            <div className="md:col-span-4 md:text-right">
              <Link
                href="/join"
                className="inline-flex items-center justify-center rounded-[3px] border border-[var(--cream-light)] bg-[var(--cream-light)] px-6 py-3 font-ui text-sm uppercase tracking-[0.1em] text-[var(--green)] transition-colors hover:bg-[var(--cream)]"
              >
                Register Now
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { founderContent, siteContent } from "@content/site";
import { FounderPortrait } from "@/components/FounderPortrait";
import { GallerySection } from "@/components/GallerySection";
import { LotusOrnament } from "@/components/LotusOrnament";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `About ${founderContent.name}, ${siteContent.location.city}`,
  description:
    "Meet Ojaswani Sharma, founder of Ojaswani Yoga & Soundhealing in Rajkot: 200-Hour Rishikesh yoga training, Naad Sanjeevani sound healing, and studio story.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About ${founderContent.name}, ${siteContent.location.city} | ${siteContent.brand.name}`,
    description:
      "Meet Ojaswani Sharma, founder of Ojaswani Yoga & Soundhealing in Rajkot: 200-Hour Rishikesh yoga training, Naad Sanjeevani sound healing, and studio story.",
    url: "/about",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function AboutPage() {
  const { brand, location } = siteContent;
  const whatsappUrl = buildWhatsAppUrl();
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: founderContent.name,
    jobTitle: founderContent.role,
    url: `${siteUrl}/about`,
    sameAs: [brand.linkedinUrl, brand.instagramUrl],
    worksFor: {
      "@type": "Organization",
      name: brand.name,
    },
    ...(founderContent.photo ? { image: `${siteUrl}${founderContent.photo.src}` } : {}),
  };

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />

      <div className="grid gap-10 md:grid-cols-12 md:items-start">
        <div className="space-y-6 md:col-span-7">
          <div>
            <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
              Meet the Founder
            </p>
            <h1 className="mt-3 text-4xl font-medium sm:text-5xl">
              {founderContent.heading}
            </h1>
            <p className="mt-3 font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              {founderContent.name} | {founderContent.role}
            </p>
          </div>

          <div className="space-y-4 text-base leading-relaxed text-[var(--green)]">
            {founderContent.introductionParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="border-t hairline pt-6">
            <h2 className="text-2xl font-medium">Training &amp; Qualifications</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--green)]">
              {founderContent.qualifications.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="md:col-span-5">
          <FounderPortrait priority showCaptionCard={false} />
          <div className="mt-4 card-elevated p-5">
            <p className="font-heading text-xl font-medium">{founderContent.brandLine}</p>
            <p className="mt-2 text-xs text-[var(--green-muted)]">
              {brand.name}, {location.city}, {location.state}, {location.country}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link href="/services" className="btn-primary w-full">
                Explore Services
              </Link>
              {whatsappUrl ? (
                <TrackedWhatsAppLink
                  href={whatsappUrl}
                  location="about_sidebar"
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

      <div className="my-12">
        <LotusOrnament className="h-7 w-24" />
      </div>

      {/* Story Behind OJASWANI */}
      <section className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Purpose &amp; Origin
          </p>
          <h2 className="mt-2 text-3xl font-medium">{founderContent.storyHeading}</h2>
        </div>
        <div className="space-y-4 text-base leading-relaxed text-[var(--green)] md:col-span-8">
          {founderContent.storyParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <div className="my-12 h-px bg-[var(--accent-rule)]" />

      {/* Areas of Expertise */}
      <section>
        <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
          Practice Scope
        </p>
        <h2 className="mt-2 text-3xl font-medium">Areas of Expertise</h2>
        <div className="mt-6 flex flex-wrap gap-2.5">
          {founderContent.expertise.map((area) => (
            <span
              key={area}
              className="inline-block rounded-full border hairline bg-[var(--cream-light)] px-4 py-2 text-sm text-[var(--green)]"
            >
              {area}
            </span>
          ))}
        </div>
      </section>

      <div className="my-12 h-px bg-[var(--accent-rule)]" />

      {/* Philosophy, Vision, Sign-off */}
      <section className="grid gap-8 md:grid-cols-2">
        <div className="card-elevated p-6 sm:p-8">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Approach
          </p>
          <h2 className="mt-2 text-2xl font-medium">Philosophy</h2>
          <div className="mt-4 space-y-3 text-base leading-relaxed text-[var(--green)]">
            {founderContent.philosophyParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="card-elevated flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
              Direction
            </p>
            <h2 className="mt-2 text-2xl font-medium">Vision</h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--green)]">
              {founderContent.vision}
            </p>
          </div>

          <div className="mt-8 border-t hairline pt-5 text-sm text-[var(--green)]">
            <p className="italic text-[var(--green-muted)]">{founderContent.signOffLines[0]}</p>
            <p className="mt-1 font-heading text-xl font-medium">
              {founderContent.signOffLines[1]}
            </p>
            <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
              {founderContent.signOffLines[2]}, {founderContent.signOffLines[3]}
            </p>
          </div>
        </div>
        </section>
      </div>

      <div className="border-t hairline">
        <GallerySection />
      </div>
    </>
  );
}

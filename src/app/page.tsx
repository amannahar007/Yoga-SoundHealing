import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getEnabledClasses, getVisibleFaqs, siteContent } from "@content/site";
import { BrandLogo } from "@/components/BrandLogo";
import { FaqList } from "@/components/FaqList";
import { GallerySection } from "@/components/GallerySection";
import { LotusOrnament } from "@/components/LotusOrnament";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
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
  openGraph: {
    title: `${siteContent.brand.name} | ${siteContent.location.city}`,
    description:
      "Yoga for women, men and kids, online and offline classes, and sound healing in Rajkot.",
    url: "/",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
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
  const scheduleEntries = siteContent.classes
    .filter((item) => item.enabled)
    .flatMap((item) =>
      item.schedule.map((slot) => `${slot.days} ${slot.time}`.trim()).filter(Boolean)
    );
  if (scheduleEntries.length > 0) {
    jsonLd.openingHours = Array.from(new Set(scheduleEntries));
  }

  return jsonLd;
}

const howItWorksSteps = [
  {
    step: "01",
    title: "Choose a class",
    description:
      "Explore sessions for women, men, kids, or sound healing across online and offline formats.",
  },
  {
    step: "02",
    title: "Message or register",
    description:
      "Submit your details on the Join page or reach out directly on WhatsApp to confirm batch availability.",
  },
  {
    step: "03",
    title: "Join your session",
    description:
      "Receive joining guidance and begin a steady practice focused on movement, breath, and calm.",
  },
] as const;

export default function HomePage() {
  const homePhotos = siteContent.media.photos.filter((photo) => photo.section === "home");
  const enabledClasses = getEnabledClasses();
  const homeFaqs = getVisibleFaqs().slice(0, 4);
  const generalWhatsApp = buildWhatsAppUrl();
  const jsonLd = buildLocalBusinessJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="border-b hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-22">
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
                Focused on fitness, relaxation, and wellbeing. {siteContent.brand.taglines[2]}
              </p>
              <div className="mt-9 flex flex-wrap gap-3.5">
                <Link href="/join" className="btn-primary">
                  Join a Class
                </Link>
                <Link href="/classes" className="btn-secondary">
                  View Classes
                </Link>
                {generalWhatsApp ? (
                  <TrackedWhatsAppLink
                    href={generalWhatsApp}
                    location="hero"
                    className="btn-secondary gap-2"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </TrackedWhatsAppLink>
                ) : null}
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
                    sizes="(max-width: 768px) 100vw, 40vw"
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

      {/* Trust Strip */}
      <section aria-label="Studio highlights" className="border-b hairline bg-[var(--cream-soft)]">
        <div className="mx-auto grid max-w-5xl grid-cols-1 divide-y divide-[var(--accent-rule)] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
          <div className="py-4 sm:pr-6">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              Online and Offline
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Flexible session formats to suit your routine
            </p>
          </div>
          <div className="py-4 sm:px-6">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              Women, Men and Kids
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Dedicated batches grouped by age and participant
            </p>
          </div>
          <div className="py-4 sm:pl-6">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              {siteContent.location.city}
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Guided studio and online wellbeing practice
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-b hairline bg-[var(--cream-light)]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Getting Started
          </p>
          <h2 className="mt-2 text-3xl font-medium sm:text-4xl">How It Works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {howItWorksSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-[3px] border hairline bg-[var(--cream)] p-6"
              >
                <p className="font-ui text-xs uppercase tracking-[0.2em] text-[var(--green-muted)]">
                  Step {item.step}
                </p>
                <h3 className="mt-3 text-2xl font-medium">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--green)]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who It Is For + Offerings */}
      <section className="border-b hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 border-b hairline pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                Who It Is For
              </p>
              <h2 className="mt-2 text-3xl font-medium sm:text-4xl">
                Classes and Sessions
              </h2>
            </div>
            <Link
              href="/classes"
              className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              View all classes
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {enabledClasses.map((item) => {
              const waHref = buildWhatsAppUrl({
                classTitle: item.title,
                modes: item.modes,
              });
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream-light)] p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
                        {item.modes.join(" and ")}
                      </p>
                      <p className="font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)]">
                        {item.priceInr || "Fees shared on WhatsApp"}
                      </p>
                    </div>
                    <h3 className="mt-2 text-2xl font-medium">
                      <Link
                        href={`/classes/${item.id}`}
                        className="hover:underline underline-offset-4"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--green)]">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 space-y-4 border-t hairline pt-4">
                    <div className="flex items-center justify-between text-xs font-ui uppercase tracking-[0.12em] text-[var(--green-muted)]">
                      <span>For {item.audience}</span>
                      <Link
                        href={`/classes/${item.id}`}
                        className="text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
                      >
                        Class details
                      </Link>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Link href={`/join?class=${item.id}`} className="btn-primary flex-1">
                        Register for {item.title}
                      </Link>
                      {waHref ? (
                        <TrackedWhatsAppLink
                          href={waHref}
                          location="home_class_card"
                          classId={item.id}
                          className="btn-secondary flex-1 gap-2"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>WhatsApp</span>
                        </TrackedWhatsAppLink>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Sound Healing Explainer */}
      <section className="border-b hairline bg-[var(--cream-light)]">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
          <LotusOrnament className="h-7 w-24" />
          <div className="mt-8 grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                A Gentle Practice
              </p>
              <h2 className="mt-2 text-3xl font-medium sm:text-4xl">
                About Sound Healing
              </h2>
            </div>
            <div className="space-y-4 text-base leading-relaxed text-[var(--green)] md:col-span-7">
              <p>
                Sound healing offers an unhurried space for deep rest and quiet listening. You
                settle into a comfortable posture while soothing acoustic resonance invites the
                body and breath to slow down.
              </p>
              <p className="text-[var(--green-muted)]">
                Sessions support relaxation, calm, and everyday wellbeing as a gentle practice
                alongside regular yoga. They are wellness sessions and not a substitute for medical
                advice or treatment.
              </p>
              <div className="pt-2">
                <Link
                  href="/classes/sound-healing"
                  className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
                >
                  Explore Sound Healing sessions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <GallerySection />

      {/* Short Home FAQ */}
      {homeFaqs.length > 0 && (
        <section className="border-b hairline bg-[var(--cream)]">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                  Questions
                </p>
                <h2 className="mt-2 text-3xl font-medium sm:text-4xl">
                  Common Questions
                </h2>
              </div>
              <Link
                href="/faq"
                className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
              >
                View all FAQs
              </Link>
            </div>
            <FaqList items={homeFaqs} />
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="bg-[var(--green)] text-[var(--cream)]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--cream)]">
                {siteContent.brand.name}
              </p>
              <h2 className="mt-3 font-heading text-3xl font-medium text-[var(--cream-light)] sm:text-4xl">
                {siteContent.brand.taglines[2]}
              </h2>
              <p className="mt-4 max-w-xl text-base text-[var(--cream)]">
                Register online or message us on WhatsApp to ask about batch availability for
                online or offline sessions in {siteContent.location.city}.
              </p>
            </div>
            <div className="flex flex-col gap-3 md:col-span-4 md:items-end">
              <Link
                href="/join"
                className="inline-flex w-full items-center justify-center rounded-[3px] border border-[var(--cream-light)] bg-[var(--cream-light)] px-6 py-3 font-ui text-sm uppercase tracking-[0.1em] text-[var(--green)] transition-colors hover:bg-[var(--cream)] sm:w-auto"
              >
                Register Now
              </Link>
              {generalWhatsApp ? (
                <TrackedWhatsAppLink
                  href={generalWhatsApp}
                  location="home_final_cta"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[3px] border border-[var(--cream-light)] px-6 py-3 font-ui text-sm uppercase tracking-[0.1em] text-[var(--cream-light)] transition-colors hover:bg-[var(--green-deep)] sm:w-auto"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </TrackedWhatsAppLink>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

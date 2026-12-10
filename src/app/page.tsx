import type { Metadata } from "next";
import Link from "next/link";
import {
  founderContent,
  getFeaturedCourses,
  getVisibleFaqs,
  serviceCategories,
  shopCategories,
  siteContent,
} from "@content/site";
import { CategoryIcon } from "@/components/CategoryIcon";
import { FaqList } from "@/components/FaqList";
import { FounderPortrait } from "@/components/FounderPortrait";
import { GallerySection } from "@/components/GallerySection";
import { LotusOrnament } from "@/components/LotusOrnament";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { calculateSavingsInr, formatInr } from "@/lib/format";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: `${siteContent.brand.name} | ${siteContent.location.city}`,
  description:
    "Led by founder Ojaswani Sharma in Rajkot: online and offline yoga for women, men and kids, sound healing, wellness courses, retreats, and mindful living products.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${siteContent.brand.name} | ${siteContent.location.city}`,
    description:
      "Online and offline yoga for women, men and kids, sound healing, training courses, and wellness programs led by Ojaswani Sharma in Rajkot.",
    url: "/",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

function buildHomeJsonLd() {
  const siteUrl = getPublicSiteUrl();
  const { brand, contact, location, founder } = siteContent;

  const business: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: brand.name,
    url: siteUrl,
    image: `${siteUrl}/og-image.png`,
    sameAs: [brand.instagramUrl, brand.linkedinUrl],
    founder: {
      "@type": "Person",
      name: founder.name,
      jobTitle: founder.role,
    },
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
    business.telephone = contact.phoneE164;
  }
  if (contact.email) {
    business.email = contact.email;
  }

  const scheduleEntries = siteContent.classes
    .filter((item) => item.enabled)
    .flatMap((item) =>
      item.schedule.map((slot) => `${slot.days} ${slot.time}`.trim()).filter(Boolean)
    );
  if (scheduleEntries.length > 0) {
    business.openingHours = Array.from(new Set(scheduleEntries));
  }

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: founder.name,
    jobTitle: founder.role,
    url: `${siteUrl}/about`,
    sameAs: [brand.linkedinUrl, brand.instagramUrl],
    worksFor: {
      "@type": "Organization",
      name: brand.name,
    },
    ...(founder.photo ? { image: `${siteUrl}${founder.photo.src}` } : {}),
  };

  return [business, person];
}

const quickStartCards = [
  {
    eyebrow: "New to Yoga",
    title: "I am a beginner",
    description:
      "Start with gentle posture foundations, easy alignment guidance, and calm conscious breathing at an unhurried pace.",
    href: "/services/yoga-wellness/beginners-yoga",
    cta: "Explore Beginners Yoga",
  },
  {
    eyebrow: "Deep Rest & Listening",
    title: "I want to try sound healing",
    description:
      "Rest comfortably while Tibetan singing bowls create a peaceful sound bath for relaxation and inner calm. No experience needed.",
    links: [
      { label: "Group Sound Bath", href: "/services/sound-healing/group-sound-bath" },
      { label: "One-to-One Session", href: "/services/sound-healing/one-to-one-sound-healing" },
    ],
  },
  {
    eyebrow: "Structured Learning",
    title: "I want to learn and get certified",
    description:
      "Join hands-on training programs including our 7-day Sound Healing TTC and 3-day Self Healing Course.",
    href: "/courses",
    cta: "View Courses",
  },
] as const;

const howToStartSteps = [
  {
    step: "01",
    title: "Choose a practice or course",
    description:
      "Pick a live yoga batch, sound healing session, corporate workshop, or structured training course.",
  },
  {
    step: "02",
    title: "Book online or message on WhatsApp",
    description:
      "Send a short booking enquiry or message us directly on WhatsApp to check upcoming batch timings and fees.",
  },
  {
    step: "03",
    title: "Practice at the studio, online, or at home",
    description:
      "Begin guided sessions tailored to women, men, kids, families, or workplace groups.",
  },
] as const;

export default function HomePage() {
  const featuredCourses = getFeaturedCourses();
  const homeFaqs = getVisibleFaqs().slice(0, 4);
  const generalWhatsApp = buildWhatsAppUrl();
  const jsonLdList = buildHomeJsonLd();

  const offerTiles = [
    ...serviceCategories.map((cat) => ({
      id: cat.id,
      title: cat.title,
      description: cat.summary,
      href: `/services/${cat.id}`,
      cta: "Explore",
    })),
    {
      id: "courses",
      title: "Courses & Workshops",
      description:
        "Immersive Sound Healing TTC, Self Healing Course, and focused beginner workshops.",
      href: "/courses",
      cta: "View Courses",
    },
    {
      id: "shop",
      title: "Shop",
      description:
        "Yoga props, OJASWANI own-collection apparel, singing bowls, journals, and digital guides.",
      href: "/shop",
      cta: "Browse Shop",
    },
  ];

  return (
    <>
      {jsonLdList.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      {/* 1 & 2. Founder-Led Hero */}
      <section className="border-b hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-ui text-xs uppercase tracking-[0.2em] text-[var(--green-muted)]">
                {siteContent.brand.name}, {siteContent.location.city}
              </p>
              <h1 className="mt-4 text-4xl font-medium leading-[1.12] sm:text-5xl lg:text-[3.5rem]">
                {founderContent.brandLine}
              </h1>
              <p className="mt-5 max-w-xl text-lg text-[var(--green)]">
                Online and offline yoga for women, men and kids, sound healing, structured training
                courses, and mindful living programs led by {founderContent.name}.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/services" className="btn-primary">
                  Book a Session
                </Link>
                <Link href="/courses" className="btn-secondary">
                  Explore Courses
                </Link>
                <Link href="/shop" className="btn-secondary">
                  Shop
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <FounderPortrait priority showCaptionCard />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trust Strip */}
      <section aria-label="Studio highlights" className="border-b hairline bg-[var(--cream-soft)]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[var(--accent-rule)] px-4 sm:grid-cols-2 lg:grid-cols-4 sm:divide-x sm:divide-y-0 sm:px-6">
          <div className="py-4 sm:pr-5">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              Online and Offline
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Studio batches in {siteContent.location.city}, live online, or home guidance
            </p>
          </div>
          <div className="py-4 sm:px-5">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              Women, Men and Kids
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Separate supportive batches grouped by age and comfort level
            </p>
          </div>
          <div className="py-4 sm:px-5">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              {siteContent.location.city}
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Rooted in {siteContent.location.city}, {siteContent.location.state} with guided studio practice
            </p>
          </div>
          <div className="py-4 sm:pl-5">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              Yoga and Sound
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Mindful movement, breathwork, singing bowls, courses, and wellness retreats
            </p>
          </div>
        </div>
      </section>

      {/* 4. New here? Start here */}
      <section className="border-b hairline bg-[var(--cream-light)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Guidance for First-Time Visitors
          </p>
          <h2 className="mt-2 text-3xl font-medium sm:text-4xl">New here? Start here</h2>
          <p className="mt-3 max-w-2xl text-sm text-[var(--green-muted)]">
            Sound healing is a gentle relaxation session where you rest comfortably while listening
            to resonant singing bowls. Choose the path that fits you best right now.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {quickStartCards.map((card) => (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream)] p-6"
              >
                <div>
                  <p className="font-ui text-xs uppercase tracking-[0.15em] text-[var(--green-muted)]">
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-2 text-2xl font-medium">{card.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--green)]">
                    {card.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-2 border-t hairline pt-4">
                  {"links" in card ? (
                    card.links.map((l) => (
                      <Link key={l.href} href={l.href} className="btn-secondary w-full text-xs">
                        {l.label}
                      </Link>
                    ))
                  ) : (
                    <Link href={card.href} className="btn-primary w-full text-xs">
                      {card.cta}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Meet the Founder */}
      <section className="border-b hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid gap-8 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                Meet the Founder
              </p>
              <h2 className="mt-2 text-3xl font-medium sm:text-4xl">
                {founderContent.heading}
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {founderContent.qualifications.map((item) => (
                  <span
                    key={item}
                    className="inline-block rounded-[3px] border hairline bg-[var(--cream-light)] px-3 py-1.5 text-xs text-[var(--green)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4 text-base leading-relaxed text-[var(--green)] md:col-span-7">
              <p>{founderContent.introductionParagraphs[0]}</p>
              <p className="text-[var(--green-muted)]">
                {founderContent.introductionParagraphs[1]}
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="btn-secondary"
                >
                  Read her story
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. What We Offer */}
      <section className="border-b hairline bg-[var(--cream-light)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 border-b hairline pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                Offerings
              </p>
              <h2 className="mt-2 text-3xl font-medium sm:text-4xl">What We Offer</h2>
            </div>
            <Link
              href="/services"
              className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              Browse full directory
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offerTiles.map((tile) => (
              <Link
                key={tile.id}
                href={tile.href}
                className="group flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream)] p-5 transition-colors hover:border-[var(--green)] hover:bg-[var(--cream-soft)]"
              >
                <div>
                  <CategoryIcon name={tile.id} className="h-6 w-6 text-[var(--green)]" />
                  <h3 className="mt-4 text-xl font-medium">{tile.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--green-muted)]">
                    {tile.description}
                  </p>
                </div>
                <p className="mt-5 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4">
                  {tile.cta}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Featured Courses */}
      {featuredCourses.length > 0 ? (
        <section className="border-b hairline bg-[var(--cream)]">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="flex flex-col justify-between gap-4 border-b hairline pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                  Training &amp; Immersions
                </p>
                <h2 className="mt-2 text-3xl font-medium sm:text-4xl">Featured Courses</h2>
              </div>
              <Link
                href="/courses"
                className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
              >
                Explore all courses
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {featuredCourses.map((course) => {
                const saving = calculateSavingsInr(course.priceInr, course.compareAtInr);
                const courseWa = buildWhatsAppUrl({
                  message: `Hi, I would like to know the next batch dates and details for ${course.title}.`,
                });
                return (
                  <article
                    key={course.slug}
                    className="flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream-light)] p-6"
                  >
                    <div>
                      <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
                        {course.durationLabel}
                      </p>
                      <h3 className="mt-2 text-2xl font-medium">{course.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--green)]">
                        {course.summary}
                      </p>

                      {typeof course.priceInr === "number" ? (
                        <div className="mt-5 flex flex-wrap items-baseline gap-3 border-t hairline pt-4">
                          <span className="font-heading text-3xl font-medium text-[var(--green)]">
                            {formatInr(course.priceInr)}
                          </span>
                          {typeof course.compareAtInr === "number" &&
                          course.compareAtInr > course.priceInr ? (
                            <s className="text-base text-[var(--green-muted)]">
                              {formatInr(course.compareAtInr)}
                            </s>
                          ) : null}
                          {saving ? (
                            <span className="rounded-[3px] border hairline bg-[var(--cream)] px-2 py-0.5 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)]">
                              Save {formatInr(saving)}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      <p className="mt-2 text-xs text-[var(--green-muted)]">
                        {course.nextBatchText}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                      <Link href={`/courses/${course.slug}`} className="btn-primary flex-1">
                        View Course
                      </Link>
                      {courseWa ? (
                        <TrackedWhatsAppLink
                          href={courseWa}
                          location="home_course_card"
                          classId={course.slug}
                          className="btn-secondary flex-1 gap-2"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>WhatsApp</span>
                        </TrackedWhatsAppLink>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 8. How to Start */}
      <section className="border-b hairline bg-[var(--cream-light)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Getting Started
          </p>
          <h2 className="mt-2 text-3xl font-medium sm:text-4xl">How to Start</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {howToStartSteps.map((item) => (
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

      {/* 9. Shop Category Tiles */}
      <section className="border-b hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 border-b hairline pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                Wellness Store
              </p>
              <h2 className="mt-2 text-3xl font-medium sm:text-4xl">Explore the Shop</h2>
            </div>
            <Link
              href="/shop"
              className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              Visit Shop
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shopCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop/${cat.id}`}
                className="flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream-light)] p-5 transition-colors hover:border-[var(--green)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <CategoryIcon name={cat.id} className="h-6 w-6 text-[var(--green)]" />
                    {cat.badge ? (
                      <span className="rounded-[3px] border hairline bg-[var(--cream)] px-2 py-0.5 font-ui text-[11px] uppercase tracking-[0.12em] text-[var(--green)]">
                        {cat.badge}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-4 text-xl font-medium">{cat.title}</h3>
                  <p className="mt-2 text-sm text-[var(--green-muted)]">{cat.summary}</p>
                </div>
                <p className="mt-4 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4">
                  View items
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Reviews / Community (only renders when approved reviews / testimonials exist) */}
      <TestimonialsSection />
      <GallerySection />

      {/* 11. Philosophy and Vision Quote Band */}
      <section className="border-b hairline bg-[var(--cream-light)]">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-20">
          <LotusOrnament className="h-7 w-24" />
          <p className="mt-8 font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Philosophy &amp; Vision
          </p>
          <blockquote className="mt-4 font-heading text-2xl font-medium leading-relaxed text-[var(--green)] sm:text-3xl">
            &ldquo;{founderContent.philosophyParagraphs[0]}&rdquo;
          </blockquote>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--green-muted)]">
            {founderContent.vision}
          </p>
          <p className="mt-6 font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
            {founderContent.signOffLines[0]} {founderContent.signOffLines[1]}
          </p>
        </div>
      </section>

      {/* 12. Short Home FAQ */}
      {homeFaqs.length > 0 ? (
        <section className="border-b hairline bg-[var(--cream)]">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                  Questions
                </p>
                <h2 className="mt-2 text-3xl font-medium sm:text-4xl">Common Questions</h2>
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
      ) : null}

      {/* 13. Final CTA with WhatsApp */}
      <section className="bg-[var(--green)] text-[var(--cream)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--cream)]">
                {siteContent.brand.name}
              </p>
              <h2 className="mt-3 font-heading text-3xl font-medium text-[var(--cream-light)] sm:text-4xl">
                {founderContent.brandLine}
              </h2>
              <p className="mt-4 max-w-xl text-base text-[var(--cream)]">
                Book an online or offline session in {siteContent.location.city}, explore upcoming
                courses, or reach us directly on WhatsApp.
              </p>
            </div>
            <div className="flex flex-col gap-3 md:col-span-4 md:items-end">
              <Link
                href="/join"
                className="inline-flex w-full items-center justify-center rounded-[3px] border border-[var(--cream-light)] bg-[var(--cream-light)] px-6 py-3 font-ui text-sm uppercase tracking-[0.1em] text-[var(--green)] transition-colors hover:bg-[var(--cream)] sm:w-auto"
              >
                Book or Join Now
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

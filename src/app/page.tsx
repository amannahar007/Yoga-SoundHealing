import type { Metadata } from "next";
import Image from "next/image";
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
import { LotusOrnament } from "@/components/LotusOrnament";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import {
  BotanicalCornerAccent,
  GreenWaveRibbon,
  HeroWaveArcs,
} from "@/components/ThemeArtwork";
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

const heroQuickBarItems = [
  {
    icon: "yoga-wellness",
    label: "Yoga & Movement",
    href: "/services/yoga-wellness",
  },
  {
    icon: "sound-healing",
    label: "Sound Healing",
    href: "/services/sound-healing",
  },
  {
    icon: "meditation-wellness",
    label: "Meditation & Mindfulness",
    href: "/courses/meditation-and-mindfulness",
  },
  {
    icon: "courses",
    label: "Wellness Courses",
    href: "/courses",
  },
  {
    icon: "retreats-experiences",
    label: "Retreats & Workshops",
    href: "/services/retreats-experiences",
  },
] as const;

const signatureOfferings = [
  {
    icon: "yoga-wellness",
    label: "Yoga Classes",
    href: "/services/yoga-wellness",
  },
  {
    icon: "sound-healing",
    label: "Sound Healing",
    href: "/services/sound-healing",
  },
  {
    icon: "courses",
    label: "Self Healing Programs",
    href: "/courses/self-healing-course",
  },
  {
    icon: "booking-types",
    label: "Courses & Retreats",
    href: "/courses",
  },
] as const;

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

      {/* 1. Botanical Ivory Hero with Authentic Front-Facing Studio Photo */}
      <section className="hero-atmospheric relative overflow-hidden">
        <HeroWaveArcs />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 lg:py-20 lg:pb-24">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-4">
                <p className="font-ui text-xs uppercase tracking-[0.22em] text-[var(--green-muted)]">
                  Yoga &middot; Sound Healing &middot; Mindful Living
                </p>
                <span className="hidden h-px w-16 bg-[var(--accent-rule)] sm:inline-block" />
              </div>

              <h1 className="mt-5 text-4xl font-medium leading-[1.12] sm:text-5xl lg:text-[3.4rem]">
                Find Your Balance.
                <br />
                Reconnect With Yourself.
              </h1>

              <p className="mt-5 max-w-lg text-lg leading-relaxed text-[var(--green)]">
                Online and offline yoga for women, men and kids, resonant sound healing, and guided
                training courses with founder {founderContent.name} in {siteContent.location.city}.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link href="/services" className="btn-primary gap-2">
                  <span>Explore Services</span>
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5" aria-hidden="true">
                    <path d="M3 8h10m-3.5-3.5L13 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <Link href="/about" className="btn-secondary">
                  About Ojaswani
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="overflow-hidden rounded-2xl border hairline bg-[var(--cream-light)] p-2.5 shadow-[var(--shadow-soft)]">
                <div className="overflow-hidden rounded-xl bg-[var(--cream-soft)] aspect-[16/10]">
                  <Image
                    src="/founder/WhatsApp Image 2026-12-13 at 6.44.58 PM.jpeg"
                    alt="Ojaswani Sharma seated front-facing in meditation posture with seven Tibetan singing bowls and chimes in her studio"
                    width={1280}
                    height={720}
                    sizes="(max-width: 1023px) 94vw, 560px"
                    quality={75}
                    priority
                    fetchPriority="high"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Floating 5-Item Category Bar */}
      <section aria-label="Quick categories" className="relative z-20 -mt-6 px-4 sm:-mt-10 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-2xl border hairline bg-[var(--cream-light)] shadow-[var(--shadow-soft)]">
          <div className="grid grid-cols-2 divide-y divide-[var(--border-rule)] sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
            {heroQuickBarItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                prefetch={false}
                className="group flex flex-col items-center justify-center px-4 py-5 text-center transition-colors hover:bg-[var(--cream-soft)]/50 first:rounded-tl-2xl last:col-span-2 sm:last:col-span-1 lg:first:rounded-l-2xl lg:last:rounded-r-2xl"
              >
                <CategoryIcon
                  name={item.icon}
                  className="h-7 w-7 text-[var(--green)] transition-transform group-hover:-translate-y-0.5"
                />
                <span className="mt-2.5 text-sm font-medium leading-snug text-[var(--green)]">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Signature Split Band: Dark Botanical Sound Card & Offerings Medallions */}
      <section className="relative overflow-hidden bg-[var(--cream)] pt-10 pb-8 sm:pt-12 sm:pb-10">
        <BotanicalCornerAccent />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Dark Botanical Forest Card matching mockup bottom-left */}
            <div className="overflow-hidden rounded-2xl bg-[#17382B] text-[#FCF9F2] shadow-[var(--shadow-soft)] lg:col-span-6">
              <div className="grid h-full sm:grid-cols-12">
                <div className="relative min-h-[220px] sm:col-span-5">
                  <Image
                    src="/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg"
                    alt="Tibetan singing bowls, striker mallet, drum, and floor bolster arranged for studio sound healing"
                    width={1280}
                    height={720}
                    sizes="(max-width: 640px) 100vw, 280px"
                    quality={75}
                    className="h-full w-full object-cover object-[14%_80%]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden sm:block"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(23,56,43,0) 58%, #17382B 100%)",
                    }}
                  />
                </div>

                <div className="flex flex-col justify-center p-6 sm:col-span-7 sm:border-l sm:border-[#C7B28A]/30 sm:p-7">
                  <h2 className="font-heading text-2xl font-medium leading-tight text-[#FCF9F2] sm:text-3xl">
                    Experience the Calm of Sound Healing
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#EDE4D3]">
                    Let resonant Tibetan singing bowls bring quiet stillness, breath awareness, and
                    unhurried rest.
                  </p>
                  <div className="mt-5">
                    <Link
                      href="/services/sound-healing"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FCF9F2] px-5 py-2.5 font-ui text-xs uppercase tracking-[0.1em] text-[#0C3124] transition-colors hover:bg-[#EDE4D3]"
                    >
                      <span>Know More</span>
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5" aria-hidden="true">
                        <path d="M3 8h10m-3.5-3.5L13 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Our Signature Offerings Card matching mockup bottom-right */}
            <div className="card-elevated flex flex-col justify-center p-6 sm:p-8 lg:col-span-6">
              <div className="flex items-center justify-center gap-4">
                <span className="h-px flex-1 bg-[var(--border-rule)]" />
                <h2 className="text-center font-heading text-2xl font-medium text-[var(--green)] sm:text-3xl">
                  Our Signature Offerings
                </h2>
                <span className="h-px flex-1 bg-[var(--border-rule)]" />
              </div>

              <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {signatureOfferings.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    prefetch={false}
                    className="group flex flex-col items-center text-center"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border hairline bg-[var(--cream)] shadow-sm transition-transform group-hover:-translate-y-0.5 group-hover:border-[var(--accent-rule)]">
                      <CategoryIcon name={item.icon} className="h-7 w-7 text-[var(--green)]" />
                    </span>
                    <span className="mt-3 text-xs font-medium leading-snug text-[var(--green)] group-hover:underline underline-offset-4 sm:text-sm">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Curved Wave Band with Verified Client Tagline */}
      <GreenWaveRibbon text="MOVE  ·  BREATHE  ·  BALANCE" />

      {/* 5. Trust Highlights Strip */}
      <section aria-label="Studio highlights" className="section-contain border-b hairline bg-[var(--cream-light)]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[var(--border-rule)] px-4 sm:grid-cols-2 lg:grid-cols-4 sm:divide-x sm:divide-y-0 sm:px-6">
          <div className="py-5 sm:pr-5">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              Online and Offline
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Studio batches in {siteContent.location.city}, live online, or home guidance
            </p>
          </div>
          <div className="py-5 sm:px-5">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              Women, Men and Kids
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Separate supportive batches grouped by age and comfort level
            </p>
          </div>
          <div className="py-5 sm:px-5">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              {siteContent.location.city}
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Rooted in {siteContent.location.city}, {siteContent.location.state} with guided studio practice
            </p>
          </div>
          <div className="py-5 sm:pl-5">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green)]">
              Yoga and Sound
            </p>
            <p className="mt-1 text-sm text-[var(--green-muted)]">
              Mindful movement, breathwork, singing bowls, courses, and wellness retreats
            </p>
          </div>
        </div>
      </section>

      {/* 6. Meet the Founder (with real portrait card preserved cleanly) */}
      <section className="section-contain border-b hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
                Meet the Founder
              </p>
              <h2 className="mt-2 text-3xl font-medium sm:text-4xl">
                {founderContent.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--green)]">
                {founderContent.introductionParagraphs[0]}
              </p>
              <p className="mt-3 text-base leading-relaxed text-[var(--green-muted)]">
                {founderContent.introductionParagraphs[1]}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {founderContent.qualifications.map((item) => (
                  <span
                    key={item}
                    className="inline-block rounded-full border hairline bg-[var(--cream-light)] px-3.5 py-1.5 text-xs text-[var(--green)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/about" className="btn-secondary">
                  Story &amp; Studio Gallery
                </Link>
                <Link href="/join" className="btn-primary">
                  Book a Session
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <FounderPortrait priority={false} showCaptionCard />
            </div>
          </div>
        </div>
      </section>

      {/* 7. New here? Start here */}
      <section className="section-contain border-b hairline bg-[var(--cream-light)]">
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
                className="flex flex-col justify-between rounded-2xl border hairline bg-[var(--cream)] p-6"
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

      {/* 8. What We Offer */}
      <section className="section-contain border-b hairline bg-[var(--cream)]">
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
                prefetch={false}
                className="card-elevated group flex flex-col justify-between p-6"
              >
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border hairline bg-[var(--cream-soft)]">
                    <CategoryIcon name={tile.id} className="h-5 w-5 text-[var(--green)]" />
                  </span>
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

      {/* 9. Featured Courses */}
      {featuredCourses.length > 0 ? (
        <section className="section-contain border-b hairline bg-[var(--cream-light)]">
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
                    className="flex flex-col justify-between rounded-2xl border hairline bg-[var(--cream)] p-6 sm:p-7"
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
                            <span className="rounded-full border hairline bg-[var(--cream-light)] px-3 py-0.5 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)]">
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

      {/* 10. How to Start */}
      <section className="section-contain border-b hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Getting Started
          </p>
          <h2 className="mt-2 text-3xl font-medium sm:text-4xl">How to Start</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {howToStartSteps.map((item) => (
              <div
                key={item.step}
                className="card-elevated p-6"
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

      {/* 11. Shop Category Tiles */}
      <section className="section-contain border-b hairline bg-[var(--cream-light)]">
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
                prefetch={false}
                className="flex flex-col justify-between rounded-2xl border hairline bg-[var(--cream)] p-6 transition-colors hover:border-[var(--accent-rule)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border hairline bg-[var(--cream-light)]">
                      <CategoryIcon name={cat.id} className="h-5 w-5 text-[var(--green)]" />
                    </span>
                    {cat.badge ? (
                      <span className="rounded-full border hairline bg-[var(--cream-light)] px-3 py-0.5 font-ui text-[11px] uppercase tracking-[0.12em] text-[var(--green)]">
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

      {/* 12. Testimonials (rendered only when approved reviews exist; studio gallery lives on /about) */}
      <TestimonialsSection />

      {/* 13. Philosophy & Vision Quote Band */}
      <section className="section-contain border-b hairline bg-[var(--cream)]">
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

      {/* 14. Short Home FAQ */}
      {homeFaqs.length > 0 ? (
        <section className="section-contain border-b hairline bg-[var(--cream-light)]">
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

      {/* 15. Final CTA Wave Band */}
      <section className="section-contain bg-[#17382B] text-[#FCF9F2]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="font-ui text-xs uppercase tracking-[0.18em] text-[#EDE4D3]">
                {siteContent.brand.name}
              </p>
              <h2 className="mt-3 font-heading text-3xl font-medium text-[#FCF9F2] sm:text-4xl">
                {founderContent.brandLine}
              </h2>
              <p className="mt-4 max-w-xl text-base text-[#EDE4D3]">
                Book an online or offline session in {siteContent.location.city}, explore upcoming
                courses, or reach us directly on WhatsApp.
              </p>
            </div>
            <div className="flex flex-col gap-3 md:col-span-4 md:items-end">
              <Link
                href="/join"
                className="inline-flex w-full items-center justify-center rounded-full border border-[#FCF9F2] bg-[#FCF9F2] px-6 py-3 font-ui text-xs uppercase tracking-[0.1em] text-[#0C3124] transition-colors hover:bg-[#EDE4D3] sm:w-auto"
              >
                Book or Join Now
              </Link>
              {generalWhatsApp ? (
                <TrackedWhatsAppLink
                  href={generalWhatsApp}
                  location="home_final_cta"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#FCF9F2]/60 px-6 py-3 font-ui text-xs uppercase tracking-[0.1em] text-[#FCF9F2] transition-colors hover:bg-[#09241B] sm:w-auto"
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

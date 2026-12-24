import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  founderContent,
  getFeaturedCourses,
  getVisibleFaqs,
  shopCategories,
  siteContent,
} from "@content/site";
import { FaqList } from "@/components/FaqList";
import { ShopCategoryCard } from "@/components/ShopCategoryCard";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import {
  BenefitLineIcon,
  BotanicalCornerAccent,
  LotusLeafWatermark,
  SmallLotusMark,
} from "@/components/ThemeArtwork";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { calculateSavingsInr, formatInr } from "@/lib/format";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { jsonLdString } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute: `${siteContent.brand.name} | Yoga & Sound in ${siteContent.location.city}`,
  },
  description:
    "Online and offline yoga for women, men and kids, sound healing in Rajkot, training courses, and mindful living essentials guided by Ojaswani Sharma.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${siteContent.brand.name} | Yoga & Sound in ${siteContent.location.city}`,
    description:
      "Online and offline yoga for women, men and kids, sound healing in Rajkot, training courses, and mindful living essentials guided by Ojaswani Sharma.",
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
    description:
      "Yoga for women, men and kids, Tibetan singing bowl sound healing, beginner programs, corporate wellness, and training courses in Rajkot, Gujarat and online.",
    url: siteUrl,
    image: `${siteUrl}/og-image.png`,
    sameAs: [brand.instagramUrl, brand.linkedinUrl],
    areaServed: [
      { "@type": "City", name: location.city },
      { "@type": "State", name: location.state },
      "Online",
    ],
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

const featuredServiceCards = [
  {
    title: "Individual Sound Healing",
    href: "/services/sound-healing/one-to-one-sound-healing",
    src: "/products/sound-healing-instruments/tibetan-singing-bowls.webp",
    alt: "Tibetan singing bowl prepared for a private one-to-one sound session",
  },
  {
    title: "Group Sound Bath",
    href: "/services/sound-healing/group-sound-bath",
    src: "/products/sound-healing-instruments/sound-healing-mallets.webp",
    alt: "Singing bowl mallets and sound instruments arranged for a group sound bath",
  },
  {
    title: "Singing Bowl Sessions",
    href: "/services/sound-healing/singing-bowl-relaxation-sessions",
    src: "/founder/singing-bowls-collection.webp",
    alt: "Seven hammered Tibetan singing bowls, crystal bowl, rainstick, chimes, bells, and mallets arranged for singing bowl sessions",
  },
  {
    title: "Meditation Sessions",
    href: "/courses/meditation-and-mindfulness",
    src: "/products/meditation-wellness/meditation-candles.webp",
    alt: "Warm natural candles creating a calm setting for guided meditation",
  },
  {
    title: "Relaxation & Wellness",
    href: "/services/yoga-wellness/gentle-yoga",
    src: "/products/meditation-wellness/relaxation-accessories.webp",
    alt: "Calm relaxation accessories for restorative wellness practice",
  },
  {
    title: "Yoga & Wellness Sessions",
    href: "/services/yoga-wellness",
    src: "/founder/outdoor-meditation.webp",
    alt: "Ojaswani Sharma practicing mindful yoga outdoors beneath green trees",
  },
] as const;

const benefitsStrip = [
  { icon: "calm" as const, line1: "Calm &", line2: "Relaxation" },
  { icon: "stillness" as const, line1: "Restful", line2: "Stillness" },
  { icon: "balance" as const, line1: "Find Inner", line2: "Balance" },
  { icon: "awareness" as const, line1: "Daily", line2: "Awareness" },
];

export default function HomePage() {
  const featuredCourses = getFeaturedCourses();
  const homeFaqs = getVisibleFaqs().slice(0, 4);
  const generalWhatsApp = buildWhatsAppUrl();
  const jsonLdList = buildHomeJsonLd();

  return (
    <>
      {jsonLdList.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(schema) }}
        />
      ))}

      {/* 1. Curved Organic Hero with Studio Singing Bowl Photo */}
      <section className="relative overflow-hidden bg-[var(--cream)]">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:grid lg:min-h-[470px] lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-16 lg:pb-24">
          <div className="relative z-10 max-w-xl lg:col-span-6">
            <p className="font-ui text-[11px] uppercase tracking-[0.26em] text-[var(--green-muted)] sm:text-xs">
              Move &middot; Breathe &middot; Balance
            </p>

            <h1 className="mt-4 font-heading text-[2.75rem] font-medium leading-[1.08] text-[var(--green)] sm:text-5xl lg:text-[3.7rem]">
              Discover the Calm
              <br />
              of Sound Healing
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--green-muted)] sm:text-[17px]">
              A quiet space for inner balance, mindful breath, and gentle yoga and sound practice in{" "}
              {siteContent.location.city} and online.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/services"
                className="btn-primary gap-2 px-6 py-3 text-xs tracking-[0.06em] normal-case"
              >
                <span>Explore Our Services</span>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8h10m-3.5-3.5L13 8l-3.5 3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Mobile Hero Photo */}
          <div className="relative z-10 mt-8 lg:hidden">
            <div className="overflow-hidden rounded-[24px] border border-[var(--border-rule)] bg-[var(--cream-soft)] shadow-[var(--shadow-soft)] aspect-[16/10]">
              <Image
                src="/founder/hero-founder-singing-bowls.webp"
                alt="Ojaswani Sharma seated between green plants with Tibetan singing bowls, chimes, and sound healing instruments"
                width={1280}
                height={720}
                sizes="94vw"
                quality={75}
                priority
                fetchPriority="high"
                className="h-full w-full object-cover object-[50%_65%]"
              />
            </div>
          </div>
        </div>

        {/* Desktop Curved Organic Hero Mask matching client reference */}
        <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-0 lg:w-[55%]">
          <div
            className="absolute -left-5 inset-y-0 w-full bg-[#F2E2D5]"
            style={{
              borderBottomLeftRadius: "42% 88%",
              borderTopLeftRadius: "18% 45%",
            }}
          />
          <div
            className="relative h-full w-full overflow-hidden shadow-[0_18px_36px_-18px_rgba(42,58,45,0.22)]"
            style={{
              borderBottomLeftRadius: "42% 88%",
              borderTopLeftRadius: "18% 45%",
            }}
          >
            <Image
              src="/founder/hero-founder-singing-bowls.webp"
              alt="Ojaswani Sharma seated between green plants with Tibetan singing bowls, chimes, and sound healing instruments"
              width={1280}
              height={720}
              sizes="55vw"
              quality={75}
              priority
              fetchPriority="high"
              className="h-full w-full object-cover object-[48%_68%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(247,233,224,0.34) 0%, rgba(247,233,224,0) 30%)",
              }}
            />
          </div>
        </div>

        {/* Soft organic blush-ivory wave cutting across the hero bottom */}
        <svg
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none relative z-20 -mt-12 block h-12 w-full sm:-mt-16 sm:h-16"
        >
          <path
            d="M0,44 C300,6 620,86 980,40 C1190,16 1340,36 1440,58 L1440,90 L0,90 Z"
            fill="#F2E2D5"
            fillOpacity="0.85"
          />
          <path
            d="M0,54 C280,14 640,88 990,46 C1200,24 1340,42 1440,62 L1440,90 L0,90 Z"
            fill="#F8EAE1"
          />
        </svg>

        <BotanicalCornerAccent side="left" className="bottom-10 h-44 w-36 opacity-55" />
      </section>

      {/* 2. About Me Band */}
      <section className="section-contain relative overflow-hidden bg-[#F9ECE3] pt-8 pb-16 sm:pt-12 sm:pb-20">
        <LotusLeafWatermark />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
            <div className="flex justify-center md:col-span-5 md:justify-start">
              <div className="w-full max-w-[300px] overflow-hidden rounded-[24px] border-4 border-[#F2E2D5] bg-[#EDE3D4] shadow-[0_18px_36px_-18px_rgba(42,58,45,0.28)] sm:max-w-[330px] aspect-[3/4]">
                <Image
                  src="/founder/ojaswani-sharma.webp"
                  alt="Ojaswani Sharma smiling beside a green trailing plant and glowing salt lamp"
                  width={900}
                  height={1200}
                  sizes="(max-width: 767px) 300px, 330px"
                  quality={75}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="md:col-span-7">
              <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[var(--green-muted)]">
                Founder &middot; {siteContent.location.city}
              </p>
              <h2 className="mt-2 font-heading text-4xl font-medium text-[var(--green-ink)] sm:text-[2.75rem]">
                About Me
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--green-ink)]">
                {founderContent.introductionParagraphs[1]}
              </p>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--green-muted)]">
                {founderContent.introductionParagraphs[2]}
              </p>
              <div className="mt-6">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 border-b border-[#2E3C2D]/45 pb-1 font-ui text-sm font-medium text-[#2E3C2D] transition-colors hover:border-[#2E3C2D]"
                >
                  <span>Know More</span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 8h10m-3.5-3.5L13 8l-3.5 3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Services 6-Card Photo Row */}
      <section className="section-contain relative bg-[#FBF0E7] pt-4 pb-16 sm:pb-20">
        <svg
          viewBox="0 0 1440 52"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none -mt-10 mb-8 block h-8 w-full sm:-mt-12 sm:h-11"
        >
          <path
            d="M0,18 C360,52 960,0 1440,34 L1440,52 L0,52 Z"
            fill="#FBF0E7"
          />
        </svg>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <div className="flex justify-center text-[#5A6758]">
              <SmallLotusMark className="h-5 w-11" />
            </div>
            <div className="mt-1 flex items-center justify-center gap-4 sm:gap-6">
              <span className="h-px w-14 bg-[#D8CBB9] sm:w-28" />
              <h2 className="font-heading text-3xl font-medium text-[var(--green-ink)] sm:text-[2.45rem]">
                Our Services
              </h2>
              <span className="h-px w-14 bg-[#D8CBB9] sm:w-28" />
            </div>
            <p className="mt-1.5 text-sm text-[var(--green-muted)]">
              Choose your calm practice
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {featuredServiceCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group flex flex-col overflow-hidden rounded-[20px] border border-[#E5D8C8] bg-[#EDE3D4] shadow-[0_8px_20px_-14px_rgba(42,58,45,0.22)] transition-all hover:-translate-y-1 hover:border-[#C9B596]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-b-[14px] bg-[#E5D7C7]">
                  <Image
                    src={card.src}
                    alt={card.alt}
                    width={640}
                    height={480}
                    sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 185px"
                    loading="lazy"
                    quality={75}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 items-center justify-center px-3 py-4 text-center">
                  <h3 className="font-heading text-[15px] font-medium leading-snug text-[#2E3C2D] sm:text-base">
                    {card.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-7 text-center">
            <Link
              href="/services"
              className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4 hover:text-[var(--green-deep)]"
            >
              View all services &amp; categories
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Soft Sage-Beige Organic Wave Benefits Strip */}
      <section className="section-contain relative overflow-hidden bg-[var(--cream)] py-6 sm:py-8">
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div
            className="relative overflow-hidden rounded-[32px] border border-[#D4CBB9] px-6 py-8 shadow-[0_12px_28px_-20px_rgba(42,58,45,0.28)] sm:px-10 sm:py-10"
            style={{
              background:
                "linear-gradient(108deg, #DCD2C1 0%, #E7DDD0 48%, #CFC7B4 100%)",
            }}
          >
            <svg
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            >
              <path
                d="M0,78 C240,18 520,118 820,56 C1000,20 1120,38 1200,24 L1200,120 L0,120 Z"
                fill="#FBF0E7"
                fillOpacity="0.35"
              />
            </svg>
            <div className="relative z-10 grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#2A3A2D]/18">
              {benefitsStrip.map((item) => (
                <div
                  key={item.line2}
                  className="flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:px-4 sm:text-left"
                >
                  <BenefitLineIcon
                    name={item.icon}
                    className="h-9 w-9 shrink-0 text-[var(--green)]"
                  />
                  <span className="font-ui text-sm font-medium leading-tight text-[var(--green)]">
                    {item.line1}
                    <br />
                    {item.line2}
                  </span>
                </div>
              ))}
            </div>

            <BotanicalCornerAccent side="right" className="-bottom-6 h-40 w-36 opacity-55" />
          </div>
        </div>
      </section>

      {/* 5. Dark Forest Green Rounded CTA Banner */}
      <section className="section-contain bg-[var(--cream)] py-6 pb-14 sm:py-8 sm:pb-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[24px] bg-[#2A3A2D] text-[#FBF0E7] shadow-[0_18px_36px_-18px_rgba(42,58,45,0.45)]">
            <div className="grid items-stretch md:grid-cols-12">
              <div className="relative min-h-[195px] md:col-span-4">
                <Image
                  src="/founder/studio-singing-bowls-wide.webp"
                  alt="Calm outdoor yoga practice framed beside the forest green booking banner"
                  width={1600}
                  height={900}
                  sizes="(max-width: 767px) 94vw, 380px"
                  loading="lazy"
                  quality={75}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden md:block"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(42,58,45,0) 42%, #2A3A2D 100%)",
                  }}
                />
              </div>

              <div className="flex flex-col justify-between gap-6 p-7 sm:p-9 md:col-span-8 md:flex-row md:items-center">
                <div className="max-w-md">
                  <h2 className="font-heading text-3xl font-medium leading-tight text-[#FBF0E7] sm:text-[2.15rem]">
                    Ready to Begin Your
                    <br className="hidden sm:block" /> Practice?
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#E3DDD0]">
                    Book a session today and make space for calm, stillness, and mindful balance.
                  </p>
                </div>

                <div className="md:border-l md:border-[#FBF0E7]/25 md:pl-8">
                  {generalWhatsApp ? (
                    <TrackedWhatsAppLink
                      href={generalWhatsApp}
                      location="home_banner_cta"
                      className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#FBF0E7]/70 px-6 py-3 font-ui text-xs tracking-[0.06em] text-[#FBF0E7] transition-colors hover:bg-[#FBF0E7] hover:text-[#2A3A2D] sm:w-auto"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>WhatsApp Booking</span>
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 8h10m-3.5-3.5L13 8l-3.5 3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </TrackedWhatsAppLink>
                  ) : (
                    <Link
                      href="/join"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#FCF9F4]/70 px-6 py-3 font-ui text-xs tracking-[0.06em] text-[#FCF9F4] transition-colors hover:bg-[#FCF9F4] hover:text-[#1B3025] sm:w-auto"
                    >
                      <span>Book a Session</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Featured Courses & Training */}
      {featuredCourses.length > 0 ? (
        <section className="section-contain border-t hairline bg-[var(--cream-light)]/80">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
            <div className="flex flex-col justify-between gap-4 border-b hairline pb-5 sm:flex-row sm:items-end">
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
                    className="flex flex-col justify-between rounded-2xl border hairline bg-[var(--cream)] p-6 shadow-[var(--shadow-card)] sm:p-7"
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

      {/* 7. Wellness Store (5 Categories) */}
      <section className="section-contain border-t hairline bg-[var(--cream)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-col justify-between gap-4 border-b hairline pb-5 sm:flex-row sm:items-end">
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
              <ShopCategoryCard key={cat.id} category={cat} variant="home" />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Testimonials (auto-hidden when empty) */}
      <TestimonialsSection />

      {/* 9. Short Home FAQ */}
      {homeFaqs.length > 0 ? (
        <section className="section-contain border-t hairline bg-[var(--cream-light)]/80">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16">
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
    </>
  );
}

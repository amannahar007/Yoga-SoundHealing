import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCourseBySlug,
  getEnabledCourses,
  isCatalogItemDirectPurchaseEnabled,
  siteContent,
} from "@content/site";
import { BuyNowButton } from "@/components/BuyNowButton";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ApprovedReviewsBlock } from "@/components/TargetReviewsSection";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { VerifiedReviewPrompt } from "@/components/VerifiedReviewPrompt";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { calculateSavingsInr, formatInr } from "@/lib/format";
import { buildSeoDescription, buildSeoTitle } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { getApprovedReviewsSummary } from "@/lib/supabase/reviews";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { jsonLdString } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return getEnabledCourses().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) return { title: "Course Not Found" };

  const { titleConfig, resolvedTitle } = buildSeoTitle(course.title);
  const description = buildSeoDescription(
    `${course.summary} Offered in ${siteContent.location.city} and online with ${siteContent.founder.name}.`
  );

  return {
    title: titleConfig,
    description,
    alternates: { canonical: `/courses/${course.slug}` },
    openGraph: {
      title: resolvedTitle,
      description,
      url: `/courses/${course.slug}`,
      type: "website",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
    },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) {
    notFound();
  }

  const saving = calculateSavingsInr(course.priceInr, course.compareAtInr);
  const directPurchaseReady = isCatalogItemDirectPurchaseEnabled({
    kind: "course",
    buyEnabled: course.buyEnabled,
    priceInr: course.priceInr,
  });
  const courseWa = buildWhatsAppUrl({
    message: `Hi, I would like to know the next batch dates and enrolment details for ${course.title}.`,
  });
  const reviewsSummary = await getApprovedReviewsSummary("course", course.slug);
  const siteUrl = getPublicSiteUrl();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Courses", item: `${siteUrl}/courses` },
      {
        "@type": "ListItem",
        position: 3,
        name: course.title,
        item: `${siteUrl}/courses/${course.slug}`,
      },
    ],
  };

  const courseJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.summary,
    provider: {
      "@type": "Organization",
      name: siteContent.brand.name,
      sameAs: siteUrl,
    },
  };

  if (typeof course.priceInr === "number") {
    courseJsonLd.offers = {
      "@type": "Offer",
      price: course.priceInr,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/courses/${course.slug}`,
    };
  }
  if (reviewsSummary.count > 0) {
    courseJsonLd.aggregateRating = {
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
        dangerouslySetInnerHTML={{ __html: jsonLdString(courseJsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]"
      >
        <Link href="/" className="hover:underline underline-offset-4">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/courses" className="hover:underline underline-offset-4">
          Courses
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--green)]">{course.title}</span>
      </nav>

      <h1 className="mt-4 text-4xl font-medium sm:text-5xl">{course.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-[var(--green-muted)]">{course.summary}</p>

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="grid gap-8 md:grid-cols-12">
        <div className="space-y-8 md:col-span-7">
          {course.image ? (
            <div className="overflow-hidden rounded-2xl border hairline bg-[var(--cream-light)] p-2 shadow-[var(--shadow-card)]">
              <div className="overflow-hidden rounded-xl bg-[var(--cream-soft)] aspect-[16/9]">
                <Image
                  src={course.image.src}
                  alt={course.image.alt}
                  width={course.image.width}
                  height={course.image.height}
                  sizes="(max-width: 768px) 100vw, 560px"
                  quality={75}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ) : null}

          {course.curriculum.length > 0 ? (
            <section>
              <h2 className="text-2xl font-medium">Curriculum Overview</h2>
              <ol className="mt-5 space-y-3">
                {course.curriculum.map((mod) => (
                  <li
                    key={mod.number}
                    className="rounded-xl border hairline bg-[var(--cream-light)] p-4 shadow-[var(--shadow-card)]"
                  >
                    <p className="font-medium text-[var(--green)]">
                      {mod.number}. {mod.title}
                    </p>
                    {mod.note ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--green-muted)]">
                        {mod.note}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <section className="card-elevated p-6 sm:p-7">
            <h2 className="text-2xl font-medium">Practice &amp; Enrolment Guidance</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--green)]">
              Courses are conducted in small groups led by {siteContent.founder.name}. Upcoming
              batch dates, venue details, and participation instructions are confirmed on WhatsApp or
              after submitting an enrolment enquiry.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[var(--green-muted)]">
              Wellness notice: yoga, sound healing, chakra, and dowsing modules support calm,
              mindful living, and relaxation; they are educational wellness programs and not
              medical treatment.
            </p>
          </section>
        </div>

        <aside className="md:col-span-5">
          <div className="card-elevated p-6 sm:p-7">
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
              Course Summary
            </p>

            {typeof course.priceInr === "number" ? (
              <div className="mt-4 flex flex-wrap items-baseline gap-3 border-b hairline pb-4">
                <span className="font-heading text-4xl font-medium text-[var(--green)]">
                  {formatInr(course.priceInr)}
                </span>
                {typeof course.compareAtInr === "number" &&
                course.compareAtInr > course.priceInr ? (
                  <s className="text-base text-[var(--green-muted)]">
                    {formatInr(course.compareAtInr)}
                  </s>
                ) : null}
                {saving ? (
                  <span className="rounded-full border hairline bg-[var(--cream)] px-3 py-0.5 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)]">
                    Save {formatInr(saving)}
                  </span>
                ) : null}
              </div>
            ) : null}

            <dl className="mt-4 space-y-3 text-sm">
              {course.durationLabel ? (
                <div className="flex justify-between gap-4 border-b hairline pb-2">
                  <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                    Duration
                  </dt>
                  <dd>{course.durationLabel}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4 border-b hairline pb-2">
                <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                  Batch Schedule
                </dt>
                <dd>{course.nextBatchText}</dd>
              </div>
              <div className="flex justify-between gap-4 pb-1">
                <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                  Instructor
                </dt>
                <dd>{siteContent.founder.name}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3">
              {directPurchaseReady ? (
                <BuyNowButton
                  targetType="course"
                  targetId={course.slug}
                  label={`Enrol & Pay ${formatInr(course.priceInr!)}`}
                />
              ) : null}
              {courseWa ? (
                <TrackedWhatsAppLink
                  href={courseWa}
                  location="course_detail"
                  classId={course.slug}
                  className={directPurchaseReady ? "btn-secondary w-full gap-2" : "btn-primary w-full gap-2"}
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Ask Next Batch Dates on WhatsApp</span>
                </TrackedWhatsAppLink>
              ) : null}
              <a href="#enquire" className="btn-secondary w-full">
                Enquire by Form
              </a>
            </div>
          </div>
        </aside>
      </div>

      <ApprovedReviewsBlock title="Participant Reviews" summary={reviewsSummary} />
      <VerifiedReviewPrompt targetType="course" targetId={course.slug} targetTitle={course.title} />

      <section id="enquire" className="mt-14 border-t hairline pt-12">
        <EnquiryForm
          kind="course"
          targetType="course"
          targetId={course.slug}
          targetTitle={course.title}
          heading={`Enquire About ${course.title}`}
          description="Share your contact details to receive upcoming batch dates, timings, and enrolment guidance."
          submitLabel="Submit Course Enquiry"
        />
      </section>
    </div>
  );
}

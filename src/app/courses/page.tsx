import type { Metadata } from "next";
import Link from "next/link";
import { getEnabledCourses, siteContent } from "@content/site";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { SafeImage } from "@/components/SafeImage";
import { calculateSavingsInr, formatInr } from "@/lib/format";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { jsonLdString } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Yoga & Sound Healing Courses",
  description:
    "Join the 7-day Sound Healing TTC, 3-day Self Healing Course, meditation workshops, and beginner yoga programs in Rajkot and online with Ojaswani Sharma.",
  alternates: { canonical: "/courses" },
  openGraph: {
    title: `Yoga & Sound Healing Courses | ${siteContent.brand.name}`,
    description:
      "Join the 7-day Sound Healing TTC, 3-day Self Healing Course, meditation workshops, and beginner yoga programs in Rajkot and online with Ojaswani Sharma.",
    url: "/courses",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function CoursesPage() {
  const allCourses = getEnabledCourses();
  const featured = allCourses.filter((c) => c.featured);
  const workshops = allCourses.filter((c) => !c.featured);
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Home", path: "/" },
    { name: "Courses", path: "/courses" },
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }}
      />
      <div className="max-w-2xl">
        <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
          Learning &amp; Immersions
        </p>
        <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Courses and Workshops</h1>
        <p className="mt-4 text-base text-[var(--green-muted)]">
          Multi-day training programs and focused workshops led by{" "}
          {siteContent.founder.name}. Upcoming batch dates are shared directly on WhatsApp.
        </p>
      </div>

      <div className="my-10 h-px bg-[var(--accent-rule)]" />

      {/* Featured Courses */}
      <section>
        <h2 className="text-3xl font-medium">Featured Training Courses</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {featured.map((course) => {
            const saving = calculateSavingsInr(course.priceInr, course.compareAtInr);
            const courseWa = buildWhatsAppUrl({
              message: `Hi, I would like to know the upcoming batch dates and venue for ${course.title}.`,
            });

            return (
              <article
                key={course.slug}
                className="card-elevated flex flex-col justify-between p-6 sm:p-8"
              >
                <div>
                  {course.image ? (
                    <div className="mb-5 overflow-hidden rounded-xl border hairline bg-[var(--cream-soft)] aspect-[16/9]">
                      <SafeImage
                        src={course.image.src}
                        alt={course.image.alt}
                        width={course.image.width}
                        height={course.image.height}
                        sizes="(max-width: 768px) 100vw, 480px"
                        loading="lazy"
                        quality={75}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
                    {course.durationLabel}
                  </p>
                  <h3 className="mt-2 text-2xl font-medium sm:text-3xl">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="hover:underline underline-offset-4"
                    >
                      {course.title}
                    </Link>
                  </h3>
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
                        <span className="rounded-full border hairline bg-[var(--cream)] px-3 py-0.5 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)]">
                          Save {formatInr(saving)}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <p className="mt-3 text-xs text-[var(--green-muted)]">{course.nextBatchText}</p>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link href={`/courses/${course.slug}`} className="btn-primary flex-1">
                    Course Details &amp; Enquire
                  </Link>
                  {courseWa ? (
                    <TrackedWhatsAppLink
                      href={courseWa}
                      location="courses_featured"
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
      </section>

      <div className="my-12 h-px bg-[var(--accent-rule)]" />

      {/* Other Courses & Workshops */}
      <section>
        <h2 className="text-3xl font-medium">Additional Courses &amp; Workshops</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {workshops.map((item) => {
            const itemWa = buildWhatsAppUrl({
              message: `Hi, I would like to know the next batch dates for ${item.title}.`,
            });
            return (
              <article
                key={item.slug}
                className="card-elevated flex flex-col justify-between p-5"
              >
                <div>
                  <h3 className="text-2xl font-medium">
                    <Link
                      href={`/courses/${item.slug}`}
                      className="hover:underline underline-offset-4"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--green)]">
                    {item.summary}
                  </p>
                  <p className="mt-3 text-xs text-[var(--green-muted)]">{item.nextBatchText}</p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t hairline pt-4">
                  <Link href={`/courses/${item.slug}`} className="btn-primary flex-1 py-2 text-xs">
                    Details &amp; Enquire
                  </Link>
                  {itemWa ? (
                    <TrackedWhatsAppLink
                      href={itemWa}
                      location="courses_workshop"
                      classId={item.slug}
                      className="btn-secondary gap-1.5 px-3 py-2 text-xs"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </TrackedWhatsAppLink>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-14 rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)] sm:p-8">
        <h2 className="text-2xl font-medium">Training in Rajkot and Online</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--green)]">
          Programs are led by founder Ojaswani Sharma in Rajkot, Gujarat and online. Whether you
          are starting a personal practice or learning Tibetan singing bowl methods, you can confirm
          upcoming dates on WhatsApp before enrolling.
        </p>
        <div className="mt-5 flex flex-wrap gap-4 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
          <Link href="/about" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            About Ojaswani Sharma
          </Link>
          <Link href="/services" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Browse Regular Classes
          </Link>
          <Link href="/faq" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Read Frequently Asked Questions
          </Link>
        </div>
      </section>
    </div>
  );
}

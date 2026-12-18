import type { Metadata } from "next";
import Link from "next/link";
import { getEnabledClasses, resolveClassLabel, siteContent } from "@content/site";
import { PricingViewTracker } from "@/components/PricingViewTracker";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Class & Session Fees Rajkot",
  description:
    "Check session formats and fee guidance for online and studio yoga, sound healing, courses, and private bookings at Ojaswani Yoga & Soundhealing in Rajkot.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: `Class & Session Fees Rajkot | ${siteContent.brand.name}`,
    description:
      "Check session formats and fee guidance for online and studio yoga, sound healing, courses, and private bookings at Ojaswani Yoga & Soundhealing in Rajkot.",
    url: "/pricing",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function PricingPage() {
  const packages = siteContent.packages.filter((p) => p.title.trim().length > 0);
  const enabledClasses = getEnabledClasses();
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Home", path: "/" },
    { name: "Pricing", path: "/pricing" },
  ]);
  const generalWhatsApp = buildWhatsAppUrl({
    message: `Hi, I would like to know the fee details for classes at ${siteContent.brand.name}.`,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <PricingViewTracker />
      <div className="max-w-2xl">
        <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
          Pricing
        </p>
        <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Class Fees</h1>
        <p className="mt-4 text-base text-[var(--green-muted)]">
          Fee options for online and offline sessions at {siteContent.brand.name} in{" "}
          {siteContent.location.city}.
        </p>
      </div>

      <div className="my-10 h-px bg-[var(--accent-rule)]" />

      {packages.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => {
            const pkgWa = buildWhatsAppUrl({
              message: `Hi, I would like to enquire about the ${pkg.title} package.`,
            });
            return (
              <article
                key={pkg.id}
                className="card-elevated flex flex-col justify-between p-6"
              >
                <div>
                  <p className="font-ui text-xs uppercase tracking-[0.15em] text-[var(--green-muted)]">
                    {pkg.validity}
                  </p>
                  <h2 className="mt-2 text-2xl font-medium">{pkg.title}</h2>
                  <p className="mt-2 font-heading text-3xl font-medium text-[var(--green)]">
                    {pkg.priceInr}
                  </p>
                  <p className="mt-3 text-sm text-[var(--green)]">{pkg.description}</p>
                  {pkg.classIds.length > 0 ? (
                    <p className="mt-4 text-xs text-[var(--green-muted)]">
                      Includes: {pkg.classIds.map((id) => resolveClassLabel(id)).join(", ")}
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 flex flex-col gap-2.5 border-t hairline pt-4">
                  <Link href="/join" className="btn-primary w-full">
                    Register
                  </Link>
                  {pkg.paymentUrl ? (
                    <a
                      href={pkg.paymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary w-full"
                    >
                      Pay via UPI/Razorpay
                    </a>
                  ) : null}
                  {pkgWa ? (
                    <TrackedWhatsAppLink
                      href={pkgWa}
                      location="pricing_package"
                      className="btn-secondary w-full gap-2"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>Message on WhatsApp</span>
                    </TrackedWhatsAppLink>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="card-elevated p-6 sm:p-8">
            <h2 className="text-2xl font-medium">Fees shared on WhatsApp</h2>
            <p className="mt-3 max-w-2xl text-base text-[var(--green-muted)]">
              Fee options depend on the class format and batch schedule. Message us directly on
              WhatsApp or submit a registration enquiry to receive exact fee details.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {generalWhatsApp ? (
                <TrackedWhatsAppLink
                  href={generalWhatsApp}
                  location="pricing_banner"
                  className="btn-primary gap-2"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </TrackedWhatsAppLink>
              ) : null}
              <Link href="/join" className="btn-secondary">
                Register for Updates
              </Link>
              {siteContent.offers.freeTrialEnabled && siteContent.offers.freeTrialLabel ? (
                <Link href="/join" className="btn-secondary">
                  {siteContent.offers.freeTrialLabel}
                </Link>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {enabledClasses.map((item) => {
              const classWa = buildWhatsAppUrl({
                classTitle: item.title,
                modes: item.modes,
              });
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-[3px] border hairline bg-[var(--cream-light)] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="text-xl font-medium">{item.title}</h3>
                    <p className="mt-1 text-xs font-ui uppercase tracking-[0.12em] text-[var(--green-muted)]">
                      {item.priceInr || "Fees shared on WhatsApp"}
                    </p>
                  </div>
                  {classWa ? (
                    <TrackedWhatsAppLink
                      href={classWa}
                      location="pricing_class_row"
                      classId={item.id}
                      className="btn-secondary gap-2 shrink-0"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>Ask on WhatsApp</span>
                    </TrackedWhatsAppLink>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 className="text-2xl font-medium">Formats Available in Rajkot and Online</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--green)]">
              Sessions are arranged for online batches, Rajkot studio practice, personal one-to-one
              guidance, home sessions, and corporate groups. Multi-day training fees for the Sound
              Healing TTC and Self Healing Course are listed on the Courses page.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
              <Link
                href="/courses"
                className="underline decoration-[var(--accent-rule)] underline-offset-4"
              >
                Courses &amp; Workshop Fees
              </Link>
              <Link
                href="/services"
                className="underline decoration-[var(--accent-rule)] underline-offset-4"
              >
                All Services in Rajkot
              </Link>
              <Link
                href="/faq"
                className="underline decoration-[var(--accent-rule)] underline-offset-4"
              >
                Read FAQ
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

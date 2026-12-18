import type { Metadata } from "next";
import Link from "next/link";
import { getVisibleFaqs, siteContent } from "@content/site";
import { FaqList } from "@/components/FaqList";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Yoga & Sound Healing FAQ",
  description:
    "Read clear answers about beginner yoga batches, Tibetan singing bowl sound healing, online sessions, and studio registration in Rajkot, Gujarat.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: `Yoga & Sound Healing FAQ | ${siteContent.brand.name}`,
    description:
      "Read clear answers about beginner yoga batches, Tibetan singing bowl sound healing, online sessions, and studio registration in Rajkot, Gujarat.",
    url: "/faq",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function FaqPage() {
  const items = getVisibleFaqs();
  const whatsappUrl = buildWhatsAppUrl();
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ]);

  const faqJsonLd =
    items.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}

      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Frequently Asked Questions
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Questions and Answers</h1>
      <p className="mt-4 max-w-xl text-base text-[var(--green-muted)]">
        General information about sessions, preparation, and joining {siteContent.brand.name}.
      </p>

      <div className="mt-10">
        <FaqList items={items} />
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap gap-3">
          <Link href="/join" className="btn-primary">
            Join a Class
          </Link>
          {whatsappUrl ? (
            <TrackedWhatsAppLink
              href={whatsappUrl}
              location="faq"
              className="btn-secondary gap-2"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Ask on WhatsApp</span>
            </TrackedWhatsAppLink>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-4 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
          <Link href="/services" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Services in Rajkot
          </Link>
          <Link href="/courses" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Courses
          </Link>
          <Link href="/contact" className="underline decoration-[var(--accent-rule)] underline-offset-4">
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}

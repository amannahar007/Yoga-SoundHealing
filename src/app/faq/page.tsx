import type { Metadata } from "next";
import Link from "next/link";
import { getVisibleFaqs, siteContent } from "@content/site";
import { FaqList } from "@/components/FaqList";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about classes, sound healing, and registration at Ojaswani Yoga & Soundhealing.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: `FAQ | ${siteContent.brand.name}`,
    description:
      "Frequently asked questions about classes, sound healing, and registration at Ojaswani Yoga & Soundhealing.",
    url: "/faq",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function FaqPage() {
  const items = getVisibleFaqs();
  const whatsappUrl = buildWhatsAppUrl();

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

      <div className="mt-10 flex flex-wrap gap-3 rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)]">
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
    </div>
  );
}

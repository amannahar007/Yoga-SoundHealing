import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@content/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Shipping & Returns Policy",
  description:
    "Review order dispatch guidance, digital guide download access, return enquiry steps, and customer support details for Ojaswani Yoga & Soundhealing, Rajkot.",
  alternates: { canonical: "/shipping-returns" },
  openGraph: {
    title: `Shipping & Returns Policy | ${siteContent.brand.name}`,
    description:
      "Review order dispatch guidance, digital guide download access, return enquiry steps, and customer support details for Ojaswani Yoga & Soundhealing, Rajkot.",
    url: "/shipping-returns",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function ShippingReturnsPage() {
  const { brand, contact, legal, location, shipping } = siteContent;
  const entityDisplay = legal.entityName || brand.name;

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Store Policy Draft
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Shipping &amp; Returns</h1>
      <p className="mt-3 text-sm text-[var(--green-muted)]">
        Applies to {entityDisplay}
        {contact.addressLine
          ? `, ${contact.addressLine}, ${location.city}${contact.postalCode ? ` ${contact.postalCode}` : ""}`
          : `, ${location.city}`}
        . Policy version: {legal.policyVersion}
        {legal.effectiveDate ? `, effective ${legal.effectiveDate}` : ""}
      </p>

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="space-y-8 text-base">
        <section>
          <h2 className="text-2xl font-medium">1. Physical Orders &amp; Dispatch</h2>
          {shipping.configured ? (
            <div className="mt-3 space-y-2">
              {shipping.processingDaysText ? <p>{shipping.processingDaysText}</p> : null}
              {shipping.deliveryWindowText ? <p>{shipping.deliveryWindowText}</p> : null}
            </div>
          ) : (
            <p className="mt-3 text-[var(--green-muted)]">
              Physical merchandise is currently ordered by direct WhatsApp enquiry while shipping
              timelines, flat/free rates, and serviceable pin codes are being finalised with the
              client.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-medium">2. Digital Products</h2>
          <p className="mt-3">
            Once digital downloads are purchased through an active account, links become available
            inside your My Account Downloads section.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">3. Returns &amp; Support Contact</h2>
          {shipping.returnWindowDays ? (
            <p className="mt-3">
              Return requests may be raised within {shipping.returnWindowDays} days of delivery for
              unused items in original condition.
            </p>
          ) : null}
          <p className="mt-3">
            {legal.grievanceContactName
              ? `Grievance officer: ${legal.grievanceContactName}. `
              : ""}
            For order questions, contact{" "}
            <a
              href={`mailto:${contact.email}`}
              className="underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              {contact.email}
            </a>{" "}
            or reach us on WhatsApp at {contact.phoneDisplay}. See also our{" "}
            <Link
              href="/refund-policy"
              className="underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              Refund Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </article>
  );
}

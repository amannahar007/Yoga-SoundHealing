import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@content/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy",
  description:
    "Read cancellation, rescheduling, and refund terms for yoga batches, workshops, teacher training courses, and store enquiries in Rajkot, Gujarat.",
  alternates: { canonical: "/refund-policy" },
  openGraph: {
    title: `Cancellation & Refund Policy | ${siteContent.brand.name}`,
    description:
      "Read cancellation, rescheduling, and refund terms for yoga batches, workshops, teacher training courses, and store enquiries in Rajkot, Gujarat.",
    url: "/refund-policy",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function RefundPolicyPage() {
  const { brand, contact, legal, location } = siteContent;
  const entityDisplay = legal.entityName || brand.name;

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Legal &amp; Billing Policy
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Cancellation &amp; Refund Policy</h1>
      <p className="mt-3 text-sm text-[var(--green-muted)]">
        Issued by {entityDisplay}
        {contact.addressLine
          ? `, ${contact.addressLine}, ${location.city}${contact.postalCode ? ` ${contact.postalCode}` : ""}`
          : `, ${location.city}`}
        . Policy version: {legal.policyVersion}
        {legal.effectiveDate ? `, effective ${legal.effectiveDate}` : ""}
      </p>

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="space-y-8 text-base">
        <section>
          <h2 className="text-2xl font-medium">1. Classes, Courses, and Orders</h2>
          {legal.cancellationAndRefundPolicy ? (
            <p className="mt-3">{legal.cancellationAndRefundPolicy}</p>
          ) : (
            <p className="mt-3 text-[var(--green-muted)]">
              Studio cancellation, rescheduling, and refund rules for live classes, workshops, TTCs,
              and merchandise are currently shared in writing before enrolment confirmation and
              remain pending formal client sign-off before online payments open.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-medium">2. Grievance &amp; Refund Contact</h2>
          <p className="mt-3">
            {legal.grievanceContactName
              ? `Grievance officer: ${legal.grievanceContactName}. `
              : ""}
            Write to{" "}
            <a
              href={`mailto:${contact.email}`}
              className="underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              {contact.email}
            </a>{" "}
            or see our{" "}
            <Link
              href="/shipping-returns"
              className="underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              Shipping &amp; Returns
            </Link>{" "}
            and{" "}
            <Link
              href="/terms"
              className="underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              Terms of Service
            </Link>{" "}
            pages.
          </p>
        </section>
      </div>
    </article>
  );
}

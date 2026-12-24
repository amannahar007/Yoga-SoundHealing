import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@content/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Privacy Policy & Data Notice",
  description:
    "Read how Ojaswani Yoga & Soundhealing in Rajkot collects, stores, and protects registration details under India's Digital Personal Data Protection Act 2023.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: `Privacy Policy & Data Notice | ${siteContent.brand.name}`,
    description:
      "Read how Ojaswani Yoga & Soundhealing in Rajkot collects, stores, and protects registration details under India's Digital Personal Data Protection Act 2023.",
    url: "/privacy",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function PrivacyPage() {
  const { brand, contact, legal, location } = siteContent;
  const entityDisplay = legal.entityName || brand.name;

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Legal Notice
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Privacy Policy</h1>
      <p className="mt-3 text-sm text-[var(--green-muted)]">
        Policy version: {legal.policyVersion}
        {legal.effectiveDate ? `, effective ${legal.effectiveDate}` : ""}
      </p>

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="space-y-8 text-base">
        <section>
          <h2 className="text-2xl font-medium">1. Data Fiduciary and Scope</h2>
          <p className="mt-3">
            This Privacy Policy explains how {entityDisplay}, operating as {brand.name} in{" "}
            {location.city}, {location.state}, {location.country}, collects, uses, stores, and
            protects personal data submitted through this website in accordance with the Digital
            Personal Data Protection Act, 2023 (DPDP Act 2023).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">2. Personal Data Collected</h2>
          <p className="mt-3">When you submit the registration form on the Join page, we collect:</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>Full name (or parent or guardian full name when registering a child)</li>
            <li>Email address</li>
            <li>Phone or WhatsApp number (stored in international E.164 format)</li>
            <li>Class of interest, preferred mode (Online, Offline, or Either), and whether registering for yourself or a child</li>
            <li>If registering a child: the child&apos;s name, age, and verifiable parental consent timestamp</li>
            <li>Health and safety acknowledgement timestamp, privacy/terms consent timestamp, policy version identifier, optional email verification timestamp, and signup timestamp</li>
          </ul>
          <p className="mt-3">
            Registration for adults is intended for individuals aged 18 years and above. For
            children&apos;s classes, registration must be submitted by a parent or lawful guardian
            who affirms verifiable parental consent before submitting the child&apos;s name and age.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">3. Purpose and Consent</h2>
          <p className="mt-3">
            Your personal data is collected solely with your explicit, affirmative consent for class
            communication, sharing schedules, fees, and joining details for online and offline
            sessions, recording safety acknowledgements, and optionally verifying your email
            address. Each submission records explicit consent and health acknowledgement timestamps
            alongside policy version ({legal.policyVersion}).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">4. Data Processors</h2>
          <p className="mt-3">
            We process and store registration data using the following service providers strictly
            to operate the service:
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>Supabase (PostgreSQL database hosted in the Mumbai region and optional email link confirmation)</li>
            <li>Google (Google Sheets API via service account for internal studio member records)</li>
            <li>Cloudflare (Cloudflare Turnstile anti-spam verification on the signup form)</li>
            <li>Website hosting provider (delivering static pages, application routes, and security headers)</li>
            <li>Transactional email provider (custom SMTP delivery for email confirmation links)</li>
            <li>Optional analytics (Google Analytics 4 and Meta Pixel), loaded only after you choose Accept on the website cookie banner</li>
          </ul>
          <p className="mt-3">
            Your cookie consent choice is stored locally in your browser storage and can be cleared at
            any time through browser settings without affecting registration functionality.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">5. Security and Retention</h2>
          <p className="mt-3">
            Access to member records in the database is restricted via Row Level Security and server
            authentication to allowlisted studio owners only. Personal data is not cached on public
            CDN edges and is scrubbed from application error logs.
          </p>
          {legal.retentionPeriod ? (
            <p className="mt-3">
              Retention period: {legal.retentionPeriod}.
            </p>
          ) : null}
        </section>

        <section>
          <h2 className="text-2xl font-medium">6. Your Rights and Deletion Requests</h2>
          <p className="mt-3">
            Under the DPDP Act 2023, you have the right to access information about your personal
            data (or your child&apos;s data where you submitted parental consent), request correction
            or completion of inaccurate data, withdraw consent, and request erasure of personal data
            from both our PostgreSQL database and synced Google Sheet.
          </p>
          <p className="mt-3">
            To submit a data access, correction, withdrawal, or deletion request
            {legal.grievanceContactName ? ` to ${legal.grievanceContactName}` : ""},{" "}
            {contact.email ? (
              <>
                email{" "}
                <a
                  href={`mailto:${contact.email}`}
                  className="underline decoration-[var(--accent-rule)] underline-offset-4"
                >
                  {contact.email}
                </a>
                .
              </>
            ) : (
              <>
                use the details listed on the{" "}
                <Link
                  href="/contact"
                  className="underline decoration-[var(--accent-rule)] underline-offset-4"
                >
                  Contact page
                </Link>
                .
              </>
            )}
          </p>
        </section>
      </div>
    </article>
  );
}

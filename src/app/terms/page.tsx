import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@content/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Terms & Health Safety Notice",
  description:
    "Review session participation terms, health and safety acknowledgements, relaxation disclaimers, and Rajkot jurisdiction terms for Ojaswani Yoga & Soundhealing.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: `Terms & Health Safety Notice | ${siteContent.brand.name}`,
    description:
      "Review session participation terms, health and safety acknowledgements, relaxation disclaimers, and Rajkot jurisdiction terms for Ojaswani Yoga & Soundhealing.",
    url: "/terms",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function TermsPage() {
  const { brand, contact, legal, location } = siteContent;
  const entityDisplay = legal.entityName || brand.name;

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Legal Notice
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Terms of Service</h1>
      <p className="mt-3 text-sm text-[var(--green-muted)]">
        Policy version: {legal.policyVersion}
        {legal.effectiveDate ? `, effective ${legal.effectiveDate}` : ""}
      </p>

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="space-y-8 text-base">
        <section>
          <h2 className="text-2xl font-medium">1. Acceptance of Terms</h2>
          <p className="mt-3">
            By accessing this website or registering for classes offered by {entityDisplay} ({brand.name}),
            you agree to these Terms of Service and confirm the health and safety acknowledgement on
            the registration form.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">2. Class Participation and Children&apos;s Sessions</h2>
          <p className="mt-3">
            {brand.name} provides online and offline sessions in {location.city} covering yoga for
            women, men and kids, and sound healing. Participants practice within their personal
            physical capacity and follow instructor safety guidance during sessions. When
            registering a child, a parent or lawful guardian must submit the registration, grant
            parental consent, and remain responsible for supervision during sessions.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">3. Health Disclaimer and Safety Waiver</h2>
          <p className="mt-3">
            Yoga and sound healing are gentle wellness, fitness, and relaxation practices. They are
            not medical treatment, therapy, or diagnosis, and they do not replace professional medical
            advice. Before participating, you must consult a qualified doctor if you are pregnant,
            recovering from recent injury or surgery, or have any medical condition. Before sound
            healing sessions, consult a qualified doctor if you have epilepsy, a pacemaker or
            implanted electronic medical device, or hearing sensitivity.
          </p>
        </section>

        {legal.cancellationAndRefundPolicy ? (
          <section>
            <h2 className="text-2xl font-medium">4. Cancellation and Refund Policy</h2>
            <p className="mt-3">{legal.cancellationAndRefundPolicy}</p>
          </section>
        ) : null}

        <section>
          <h2 className="text-2xl font-medium">
            {legal.cancellationAndRefundPolicy ? "5." : "4."} Governing Law and Jurisdiction
          </h2>
          <p className="mt-3">
            These Terms of Service are governed by the laws of India. Any dispute arising in
            connection with these terms or class participation is subject to the exclusive
            jurisdiction of the courts in {location.city}, {location.state}.
          </p>
          <p className="mt-3">
            Data handling and retention details are described in our{" "}
            <Link
              href="/privacy"
              className="underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              Privacy Policy
            </Link>
            {contact.email ? (
              <>
                {" "}
                or by contacting{" "}
                <a
                  href={`mailto:${contact.email}`}
                  className="underline decoration-[var(--accent-rule)] underline-offset-4"
                >
                  {contact.email}
                </a>
              </>
            ) : null}
            .
          </p>
        </section>
      </div>
    </article>
  );
}

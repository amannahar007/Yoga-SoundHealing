import type { Metadata } from "next";
import { siteContent } from "@content/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service and health disclaimer for Ojaswani Yoga & Soundhealing in Rajkot.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  const { brand, legal, location } = siteContent;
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
            you agree to these Terms of Service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">2. Class Participation</h2>
          <p className="mt-3">
            {brand.name} provides online and offline classes in {location.city} covering yoga for
            women, men and kids, sound healing, and Zumba. Participants are responsible for
            practicing within their personal physical capacity and following instructor safety
            guidance during sessions. For children&apos;s sessions, a parent or guardian is
            responsible for enrollment and supervision where applicable.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium">3. Health and Medical Disclaimer</h2>
          <p className="mt-3">
            Yoga, Zumba, and sound healing sessions are wellness, fitness, and relaxation
            activities. They are not medical treatment, therapy, or diagnosis, and they do not
            replace professional medical advice. You should consult a qualified doctor before
            starting any class, particularly if you have an injury, chronic condition, cardiovascular
            concern, or are pregnant.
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
        </section>
      </div>
    </article>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@content/site";
import { EnquiryForm } from "@/components/EnquiryForm";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Ojaswani Yoga & Soundhealing in Rajkot or connect on Instagram and LinkedIn.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: `Contact | ${siteContent.brand.name}`,
    description:
      "Contact Ojaswani Yoga & Soundhealing in Rajkot or connect on Instagram and LinkedIn.",
    url: "/contact",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function ContactPage() {
  const { brand, contact, location } = siteContent;
  const whatsappUrl = buildWhatsAppUrl();

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Contact
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Get in Touch</h1>
      <p className="mt-4 max-w-xl text-base text-[var(--green-muted)]">
        {brand.name} is based in {location.city}. Connect using the verified links below or submit
        your details on the registration page.
      </p>

      <div className="my-10 h-px bg-[var(--accent-rule)]" />

      <div className="grid gap-8 md:grid-cols-2">
        <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
          <h2 className="text-2xl font-medium">Location and Direct Contact</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                Location
              </dt>
              <dd className="mt-1 text-base">
                {contact.addressLine
                  ? `${contact.addressLine}, ${location.city}, ${location.state}`
                  : `${location.city}, ${location.state}, ${location.country}`}
              </dd>
              {contact.postalCode ? <dd className="text-sm">{contact.postalCode}</dd> : null}
              {contact.googleMapsUrl ? (
                <dd className="mt-1">
                  <a
                    href={contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[var(--accent-rule)] underline-offset-4"
                  >
                    Open in Google Maps
                  </a>
                </dd>
              ) : null}
            </div>

            {contact.phoneDisplay && contact.phoneE164 ? (
              <div className="border-t hairline pt-4">
                <dt className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                  Phone
                </dt>
                <dd className="mt-1 text-base">
                  <a
                    href={`tel:${contact.phoneE164}`}
                    className="underline decoration-[var(--accent-rule)] underline-offset-4"
                  >
                    {contact.phoneDisplay}
                  </a>
                </dd>
              </div>
            ) : null}

            {whatsappUrl ? (
              <div className="border-t hairline pt-4">
                <dt className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                  WhatsApp
                </dt>
                <dd className="mt-1 text-base">
                  <TrackedWhatsAppLink
                    href={whatsappUrl}
                    location="contact_list"
                    className="underline decoration-[var(--accent-rule)] underline-offset-4"
                  >
                    Message on WhatsApp
                  </TrackedWhatsAppLink>
                </dd>
              </div>
            ) : null}

            {contact.email ? (
              <div className="border-t hairline pt-4">
                <dt className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                  Email
                </dt>
                <dd className="mt-1 text-base">
                  <a
                    href={`mailto:${contact.email}`}
                    className="underline decoration-[var(--accent-rule)] underline-offset-4"
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
          <div>
            <h2 className="text-2xl font-medium">Social Channels</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="border-b hairline pb-4">
                <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                  Instagram
                </p>
                <a
                  href={brand.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-base underline decoration-[var(--accent-rule)] underline-offset-4"
                >
                  @{brand.instagramHandle}
                </a>
              </li>
              <li>
                <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                  LinkedIn
                </p>
                <a
                  href={brand.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-base underline decoration-[var(--accent-rule)] underline-offset-4"
                >
                  Ojaswani Sharma on LinkedIn
                </a>
              </li>
            </ul>
          </div>

          <div className="mt-8 space-y-3 border-t hairline pt-6">
            <p className="text-sm text-[var(--green-muted)]">
              Ready to register or ask about batch timings?
            </p>
            <Link href="/join" className="btn-primary w-full">
              Go to Registration
            </Link>
            {whatsappUrl ? (
              <TrackedWhatsAppLink
                href={whatsappUrl}
                location="contact_card"
                className="btn-secondary w-full gap-2"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Message on WhatsApp</span>
              </TrackedWhatsAppLink>
            ) : null}
          </div>
        </div>
      </div>

      <section id="enquire" className="mt-12 border-t hairline pt-12">
        <EnquiryForm
          kind="general"
          heading="Send a General Enquiry"
          description="Have a question about classes, retreats, corporate wellness, courses, or store items? Write to us below."
          submitLabel="Send Message"
        />
      </section>
    </div>
  );
}

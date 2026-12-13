import Link from "next/link";
import { siteContent } from "@content/site";
import { BrandLogo } from "@/components/BrandLogo";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter() {
  const { contact, brand, location } = siteContent;
  const whatsappUrl = buildWhatsAppUrl();

  return (
    <footer className="border-t hairline bg-[var(--cream-light)] pb-20 md:pb-0">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="py-2">
              <BrandLogo variant="footer" />
            </div>
            <p className="mt-4 max-w-sm text-sm text-[var(--green-muted)]">
              {brand.name}, {location.city}. {brand.taglines[0]}
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
              Contact
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-[var(--green)]">
              <li>{contact.addressLine ? `${contact.addressLine}, ${location.city}` : location.city}</li>
              {contact.phoneDisplay && contact.phoneE164 && (
                <li>
                  <a
                    href={`tel:${contact.phoneE164}`}
                    className="underline decoration-[var(--accent-rule)] underline-offset-4 hover:text-[var(--green-deep)]"
                  >
                    {contact.phoneDisplay}
                  </a>
                </li>
              )}
              {whatsappUrl && (
                <li>
                  <TrackedWhatsAppLink
                    href={whatsappUrl}
                    location="footer"
                    className="inline-flex items-center gap-1.5 underline decoration-[var(--accent-rule)] underline-offset-4 hover:text-[var(--green-deep)]"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    <span>Message on WhatsApp</span>
                  </TrackedWhatsAppLink>
                </li>
              )}
              {contact.email && (
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="underline decoration-[var(--accent-rule)] underline-offset-4 hover:text-[var(--green-deep)]"
                  >
                    {contact.email}
                  </a>
                </li>
              )}
              <li className="pt-1">
                <a
                  href={brand.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[var(--accent-rule)] underline-offset-4 hover:text-[var(--green-deep)]"
                >
                  Instagram (@{brand.instagramHandle})
                </a>
              </li>
              <li>
                <a
                  href={brand.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[var(--accent-rule)] underline-offset-4 hover:text-[var(--green-deep)]"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
              Pages and Policies
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-[var(--green)]">
              <li>
                <Link href="/services" prefetch={false} className="hover:underline underline-offset-4">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/courses" prefetch={false} className="hover:underline underline-offset-4">
                  Courses
                </Link>
              </li>
              <li>
                <Link href="/shop" prefetch={false} className="hover:underline underline-offset-4">
                  Shop
                </Link>
              </li>
              <li>
                <Link href="/pricing" prefetch={false} className="hover:underline underline-offset-4">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/faq" prefetch={false} className="hover:underline underline-offset-4">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/about" prefetch={false} className="hover:underline underline-offset-4">
                  About
                </Link>
              </li>
              <li>
                <Link href="/join" prefetch={false} className="hover:underline underline-offset-4">
                  Book &amp; Join
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={false} className="hover:underline underline-offset-4">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" prefetch={false} className="hover:underline underline-offset-4">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" prefetch={false} className="hover:underline underline-offset-4">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/shipping-returns" prefetch={false} className="hover:underline underline-offset-4">
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" prefetch={false} className="hover:underline underline-offset-4">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t hairline pt-6 text-xs text-[var(--green-muted)]">
          <p>{brand.name}, {location.city}.</p>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { siteContent } from "@content/site";
import { BrandLogo } from "@/components/BrandLogo";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter() {
  const { contact, brand, location } = siteContent;
  const whatsappUrl = buildWhatsAppUrl();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#2A3A2D] text-[#FBF0E7] pb-20 md:pb-0">
      {/* Subtle botanical bottom accents matching the calm forest footer */}
      <svg
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -bottom-6 hidden h-40 w-40 text-[#9FB0A1] opacity-20 md:block"
      >
        <path
          d="M18 164 C 42 108, 76 72, 134 36"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M64 112 C 62 84, 78 62, 98 54 C 102 78, 86 102, 64 112 Z"
          stroke="currentColor"
          strokeWidth="1"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path
          d="M84 128 C 110 124, 132 108, 142 86 C 116 88, 94 104, 84 128 Z"
          stroke="currentColor"
          strokeWidth="1"
          fill="currentColor"
          fillOpacity="0.16"
        />
      </svg>
      <svg
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -bottom-6 hidden h-40 w-40 scale-x-[-1] text-[#9FB0A1] opacity-20 md:block"
      >
        <path
          d="M18 164 C 42 108, 76 72, 134 36"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M64 112 C 62 84, 78 62, 98 54 C 102 78, 86 102, 64 112 Z"
          stroke="currentColor"
          strokeWidth="1"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path
          d="M84 128 C 110 124, 132 108, 142 86 C 116 88, 94 104, 84 128 Z"
          stroke="currentColor"
          strokeWidth="1"
          fill="currentColor"
          fillOpacity="0.16"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-11 pb-7 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <Link
            href="/"
            aria-label={`${brand.name} home`}
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-[#F7F2E9]"
          >
            <BrandLogo variant="footer" inverted />
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 font-ui text-xs tracking-[0.06em] text-[#E6E0D3]"
          >
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <Link href="/about" className="transition-colors hover:text-white">
              About Me
            </Link>
            <Link href="/services" className="transition-colors hover:text-white">
              Services
            </Link>
            <Link href="/courses" className="transition-colors hover:text-white">
              Courses
            </Link>
            <Link href="/shop" className="transition-colors hover:text-white">
              Shop
            </Link>
            <Link href="/pricing" className="transition-colors hover:text-white">
              Pricing
            </Link>
            <Link href="/faq" className="transition-colors hover:text-white">
              FAQ
            </Link>
            <Link href="/contact" className="transition-colors hover:text-white">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-4 text-[#F7F2E9]">
            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram @${brand.instagramHandle}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F7F2E9]/30 transition-colors hover:border-[#F7F2E9] hover:bg-white/10"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>

            <a
              href={brand.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F7F2E9]/30 transition-colors hover:border-[#F7F2E9] hover:bg-white/10"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M8 10.5V16M8 7.5v.01M12 16v-3.5a2.5 2.5 0 0 1 5 0V16M12 10.5V16" />
              </svg>
            </a>

            {whatsappUrl ? (
              <TrackedWhatsAppLink
                href={whatsappUrl}
                location="footer"
                ariaLabel="Message on WhatsApp"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F7F2E9]/30 transition-colors hover:border-[#F7F2E9] hover:bg-white/10"
              >
                <WhatsAppIcon className="h-4 w-4" />
              </TrackedWhatsAppLink>
            ) : null}
          </div>
        </div>

        <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-[#FBF0E7]/15 pt-5 text-center text-xs text-[#DFD7CA] sm:flex-row sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:justify-start">
            <span>
              {contact.addressLine ? `${contact.addressLine}, ${location.city}` : location.city}
            </span>
            {contact.phoneDisplay && contact.phoneE164 ? (
              <a href={`tel:${contact.phoneE164}`} className="transition-colors hover:text-white">
                {contact.phoneDisplay}
              </a>
            ) : null}
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="transition-colors hover:text-white">
                {contact.email}
              </a>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </Link>
            <Link href="/shipping-returns" className="transition-colors hover:text-white">
              Shipping &amp; Returns
            </Link>
            <Link href="/refund-policy" className="transition-colors hover:text-white">
              Refund Policy
            </Link>
          </div>
        </div>

        <p className="mt-4 border-t border-[#FBF0E7]/10 pt-4 text-center text-[11px] tracking-[0.04em] text-[#CBC5B9]">
          &copy; {year} {brand.name}. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}

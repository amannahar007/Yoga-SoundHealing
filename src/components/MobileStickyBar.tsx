"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const HIDDEN_PREFIXES = ["/admin", "/join", "/login", "/signup", "/checkout"];

export function MobileStickyBar() {
  const pathname = usePathname();
  if (
    HIDDEN_PREFIXES.some(
      (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`)
    )
  ) {
    return null;
  }

  const waHref = buildWhatsAppUrl();

  return (
    <div
      role="region"
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-30 border-t hairline bg-[var(--cream-light)] px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(12,49,36,0.12)] md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
        <Link href="/join" className="btn-primary w-full py-2.5 text-xs">
          Book
        </Link>
        {waHref ? (
          <TrackedWhatsAppLink
            href={waHref}
            location="mobile_bar"
            className="btn-secondary w-full gap-1.5 py-2.5 text-xs"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
            <span>WhatsApp</span>
          </TrackedWhatsAppLink>
        ) : null}
      </div>
    </div>
  );
}

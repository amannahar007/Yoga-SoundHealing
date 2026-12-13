"use client";

import { usePathname } from "next/navigation";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingWhatsAppButton() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/join")) {
    return null;
  }

  const href = buildWhatsAppUrl();
  if (!href) {
    return null;
  }

  return (
    <TrackedWhatsAppLink
      href={href}
      location="floating_button"
      ariaLabel="Message Ojaswani Yoga & Soundhealing on WhatsApp"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 hidden items-center gap-2 rounded-full border border-[var(--cream-light)]/25 bg-[var(--green)] px-5 py-2.5 font-ui text-xs uppercase tracking-[0.1em] text-[var(--cream-light)] shadow-[var(--shadow-soft)] transition-all hover:bg-[var(--green-deep)] md:inline-flex"
    >
      <WhatsAppIcon className="h-4 w-4 shrink-0" />
      <span>WhatsApp</span>
    </TrackedWhatsAppLink>
  );
}

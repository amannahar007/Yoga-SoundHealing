"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

interface TrackedWhatsAppLinkProps {
  href: string;
  location: string;
  classId?: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}

export function TrackedWhatsAppLink({
  href,
  location,
  classId,
  className,
  ariaLabel,
  children,
}: TrackedWhatsAppLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={className}
      onClick={() => {
        trackEvent("whatsapp_click", {
          location,
          ...(classId ? { class_id: classId } : {}),
        });
      }}
    >
      {children}
    </a>
  );
}

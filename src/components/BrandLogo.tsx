import Image from "next/image";
import { siteContent } from "@content/site";

interface BrandLogoProps {
  variant?: "header" | "footer" | "mark";
  priority?: boolean;
}

/**
 * Renders the verified cropped client logo PNGs.
 * Note: At mobile widths (under 640px), the header automatically switches from the full logo
 * to the compact lotus + OJASWANI lockup from the cropped file so the small tagline never shrinks
 * below legible size on 375px viewports.
 * Clear space around the logo matches at least the height of the letter O (~1.5rem to 1.75rem).
 */
export function BrandLogo({ variant = "header", priority = false }: BrandLogoProps) {
  if (variant === "mark") {
    return (
      <Image
        src="/brand/lotus-mark.png"
        alt={siteContent.brand.logoAlt}
        width={96}
        height={96}
        className="h-14 w-14 object-contain"
        priority={priority}
      />
    );
  }

  if (variant === "footer") {
    return (
      <div className="inline-block bg-[var(--cream)] p-2">
        <Image
          src="/brand/logo-full-2x.png"
          alt={siteContent.brand.logoAlt}
          width={313}
          height={59}
          className="h-auto w-[260px] sm:w-[300px]"
          priority={priority}
        />
      </div>
    );
  }

  return (
    <span className="inline-flex items-center">
      {/* Mobile (< 640px, e.g. 375px): Lotus + OJASWANI cropped lockup so tagline stays legible */}
      <Image
        src="/brand/logo-compact-1x.png"
        alt={siteContent.brand.logoAlt}
        width={220}
        height={39}
        className="block h-9 w-auto sm:hidden"
        loading="eager"
      />
      {/* Tablet & Desktop (>= 640px): Full logo at >= 56px height so tagline remains clear */}
      <Image
        src="/brand/logo-full-2x.png"
        alt={siteContent.brand.logoAlt}
        width={313}
        height={59}
        className="hidden h-14 w-auto sm:block"
        loading="eager"
      />
    </span>
  );
}

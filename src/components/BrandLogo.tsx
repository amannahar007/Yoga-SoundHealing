import Image from "next/image";
import { siteContent } from "@content/site";

interface BrandLogoProps {
  variant?: "header" | "footer" | "mark";
  priority?: boolean;
  inverted?: boolean;
}

/**
 * Renders the verified cropped transparent client logo PNGs across the ivory canvas.
 * Mobile header (< 640px) switches to the lotus + OJASWANI lockup so small taglines
 * never compress below legibility.
 */
export function BrandLogo({
  variant = "header",
  priority = false,
  inverted = false,
}: BrandLogoProps) {
  if (variant === "mark") {
    return (
      <Image
        src="/brand/lotus-mark.png"
        alt={siteContent.brand.logoAlt}
        width={96}
        height={96}
        className={`h-14 w-14 object-contain${inverted ? " brightness-0 invert" : ""}`}
        priority={priority}
      />
    );
  }

  if (variant === "footer") {
    return (
      <div className="inline-block py-1">
        <Image
          src="/brand/logo-full-2x.png"
          alt={siteContent.brand.logoAlt}
          width={313}
          height={59}
          className={`h-auto w-[210px] sm:w-[235px]${inverted ? " brightness-0 invert" : ""}`}
          priority={priority}
        />
      </div>
    );
  }

  return (
    <span className="inline-flex items-center">
      <Image
        src="/brand/logo-compact-1x.png"
        alt={siteContent.brand.logoAlt}
        width={220}
        height={39}
        className="block h-9 w-auto sm:hidden"
        loading="eager"
      />
      <Image
        src="/brand/logo-full-2x.png"
        alt={siteContent.brand.logoAlt}
        width={313}
        height={59}
        className="hidden h-12 w-auto lg:h-13 sm:block"
        loading="eager"
      />
    </span>
  );
}

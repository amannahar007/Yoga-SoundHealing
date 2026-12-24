"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { CategoryIcon } from "@/components/CategoryIcon";

export interface SafeImageProps extends ImageProps {
  fallbackIcon?: string;
}

/**
 * Renders Next/Image with a calm, neutral fallback container if loading fails
 * so broken image icons or raw alt strings never appear in the UI.
 */
export function SafeImage({
  fallbackIcon = "yoga-essentials",
  alt,
  className,
  onError,
  ...props
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full items-center justify-center bg-[var(--cream-soft)] text-[var(--green)] ${className ?? ""}`}
      >
        <CategoryIcon name={fallbackIcon} className="h-8 w-8 opacity-75" />
      </div>
    );
  }

  return (
    <Image
      {...props}
      alt={alt}
      className={className}
      onError={(event) => {
        setFailed(true);
        if (onError) {
          onError(event);
        }
      }}
    />
  );
}

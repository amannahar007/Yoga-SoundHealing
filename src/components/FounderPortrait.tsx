import { founderContent } from "@content/site";
import { BrandLogo } from "@/components/BrandLogo";
import { SafeImage } from "@/components/SafeImage";

interface FounderPortraitProps {
  priority?: boolean;
  showCaptionCard?: boolean;
}

export function FounderPortrait({
  priority = false,
  showCaptionCard = true,
}: FounderPortraitProps) {
  const { name, initials, role, qualifications, photo } = founderContent;

  return (
    <div className="rounded-2xl border hairline bg-[var(--cream-light)] p-4 shadow-[var(--shadow-soft)] sm:p-5">
      {photo ? (
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border hairline bg-[var(--cream-soft)]">
          <SafeImage
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(max-width: 640px) 340px, 380px"
            quality={70}
            className="h-full w-full object-cover object-top"
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
          />
        </div>
      ) : (
        <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-xl border hairline bg-[var(--cream-soft)] px-6 text-center">
          <BrandLogo variant="mark" priority={priority} />
          <p className="mt-5 font-heading text-5xl font-medium tracking-wider text-[var(--green)]">
            {initials}
          </p>
          <div className="my-4 h-px w-12 bg-[var(--accent-rule)]" />
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            {name}
          </p>
        </div>
      )}

      {showCaptionCard ? (
        <div className="mt-4 space-y-3 border-t hairline pt-4">
          <div>
            <p className="font-heading text-2xl font-medium text-[var(--green)]">{name}</p>
            <p className="mt-0.5 font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
              {role}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {qualifications.map((item) => (
              <span
                key={item}
                className="inline-block rounded-full border hairline bg-[var(--cream)] px-3 py-1 text-xs text-[var(--green)]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

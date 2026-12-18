import Link from "next/link";
import { type ClientPhoto, siteContent } from "@content/site";
import { SafeImage } from "@/components/SafeImage";

interface GallerySectionProps {
  photos?: readonly ClientPhoto[];
  variant?: "bento" | "strip";
  moreHref?: string;
  moreLabel?: string;
}

export function GallerySection({
  photos,
  variant = "bento",
  moreHref,
  moreLabel = "Explore full studio gallery",
}: GallerySectionProps = {}) {
  const activePhotos = (photos ?? siteContent.media.gallery).filter(
    (p) => p.src.trim().length > 0
  );
  if (activePhotos.length === 0) {
    return null;
  }

  const portraitLead =
    variant === "bento"
      ? activePhotos.find((p) => p.orientation === "portrait")
      : undefined;
  const landscapeItems = activePhotos.filter((p) => p !== portraitLead);

  return (
    <section className="border-b hairline bg-[var(--cream)]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex flex-col justify-between gap-4 border-b hairline pb-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
              Studio &amp; Practice
            </p>
            <h2 className="mt-2 text-3xl font-medium sm:text-4xl">Inside Our Sessions</h2>
            <p className="mt-2 text-sm text-[var(--green-muted)]">
              Authentic outdoor yoga postures and studio singing bowl setups with{" "}
              {siteContent.founder.name}.
            </p>
          </div>
          {moreHref ? (
            <Link
              href={moreHref}
              className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
            >
              {moreLabel}
            </Link>
          ) : null}
        </div>

        {portraitLead && landscapeItems.length > 0 ? (
          <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-12">
            <figure className="card-elevated flex flex-col overflow-hidden p-2.5 lg:col-span-4">
              <div className="relative flex-1 overflow-hidden rounded-xl bg-[var(--cream-soft)] aspect-[3/4] lg:aspect-auto lg:min-h-[420px]">
                <SafeImage
                  src={portraitLead.src}
                  alt={portraitLead.alt}
                  width={portraitLead.width}
                  height={portraitLead.height}
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  loading="lazy"
                  quality={75}
                  style={
                    portraitLead.objectPosition
                      ? { objectPosition: portraitLead.objectPosition }
                      : undefined
                  }
                  className="h-full w-full object-cover"
                />
              </div>
              {portraitLead.caption ? (
                <figcaption className="px-2 pt-3 pb-1 text-xs font-medium text-[var(--green)]">
                  {portraitLead.caption}
                </figcaption>
              ) : null}
            </figure>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
              {landscapeItems.map((photo) => (
                <figure
                  key={photo.src}
                  className="card-elevated flex flex-col overflow-hidden p-2.5"
                >
                  <div className="overflow-hidden rounded-xl bg-[var(--cream-soft)] aspect-[16/9]">
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading="lazy"
                      quality={75}
                      style={
                        photo.objectPosition
                          ? { objectPosition: photo.objectPosition }
                          : undefined
                      }
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {photo.caption ? (
                    <figcaption className="px-2 pt-3 pb-1 text-xs font-medium text-[var(--green)]">
                      {photo.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={`mt-8 grid gap-6 ${
              activePhotos.length === 2
                ? "sm:grid-cols-2"
                : "sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {activePhotos.map((photo) => (
              <figure
                key={photo.src}
                className="card-elevated overflow-hidden p-2.5"
              >
                <div className="overflow-hidden rounded-xl bg-[var(--cream-soft)] aspect-[16/9]">
                  <SafeImage
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 480px"
                    loading="lazy"
                    quality={75}
                    style={
                      photo.objectPosition
                        ? { objectPosition: photo.objectPosition }
                        : undefined
                    }
                    className="h-full w-full object-cover"
                  />
                </div>
                {photo.caption ? (
                  <figcaption className="px-2 pt-3 pb-1 text-xs font-medium text-[var(--green)]">
                    {photo.caption}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

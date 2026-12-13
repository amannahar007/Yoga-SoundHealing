import Image from "next/image";
import { siteContent } from "@content/site";

export function GallerySection() {
  const photos = siteContent.media.gallery.filter((p) => p.src.trim().length > 0);
  if (photos.length === 0) {
    return null;
  }

  return (
    <section className="border-b hairline bg-[var(--cream)]">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
          Studio Gallery
        </p>
        <h2 className="mt-2 text-3xl font-medium sm:text-4xl">Inside Our Sessions</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <figure
              key={photo.src}
              className="overflow-hidden rounded-2xl border hairline bg-[var(--cream-light)] shadow-[var(--shadow-card)]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="h-auto w-full object-cover"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

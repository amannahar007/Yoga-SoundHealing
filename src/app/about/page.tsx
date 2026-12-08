import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteContent } from "@content/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About",
  description:
    "About Ojaswani Yoga & Soundhealing in Rajkot: yoga for women, men and kids, and sound healing.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About | ${siteContent.brand.name}`,
    description:
      "About Ojaswani Yoga & Soundhealing in Rajkot: yoga for women, men and kids, and sound healing.",
    url: "/about",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function AboutPage() {
  const { brand, about, instructor, location, offeringsOverview, media } = siteContent;
  const aboutPhotos = media.photos.filter((photo) => photo.section === "about");
  const instructorPhoto = media.photos.find((photo) => photo.section === "instructor");
  const hasInstructorDetails = Boolean(
    instructor.name || instructor.role || instructor.bio || instructor.qualifications.length > 0
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        About
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">{brand.name}</h1>
      <p className="mt-4 text-lg text-[var(--green-muted)]">{brand.taglines[1]}</p>

      <div className="my-10 h-px bg-[var(--accent-rule)]" />

      <div className="grid gap-10 md:grid-cols-12">
        <div className="space-y-6 md:col-span-7">
          <section>
            <h2 className="text-2xl font-medium">Overview</h2>
            <p className="mt-3 text-base">
              Based in {location.city}, {brand.name} conducts online and offline sessions across{" "}
              {offeringsOverview.categories.join(" and ")} for women, men, and kids, centered on
              fitness, relaxation, and wellness.
            </p>
            {about.story ? <p className="mt-4 text-base">{about.story}</p> : null}
            {about.approach ? <p className="mt-4 text-base">{about.approach}</p> : null}
          </section>

          {hasInstructorDetails && (
            <section className="border-t hairline pt-6">
              <h2 className="text-2xl font-medium">Instructor</h2>
              {instructorPhoto ? (
                <div className="mt-4 max-w-xs overflow-hidden rounded-[3px] border hairline bg-[var(--cream-light)]">
                  <Image
                    src={instructorPhoto.src}
                    alt={instructorPhoto.alt}
                    width={instructorPhoto.width}
                    height={instructorPhoto.height}
                    sizes="(max-width: 768px) 100vw, 320px"
                    className="h-auto w-full object-cover"
                  />
                </div>
              ) : null}
              {instructor.name ? (
                <p className="mt-3 font-medium text-[var(--green)]">
                  {instructor.name}
                  {instructor.role ? `, ${instructor.role}` : ""}
                </p>
              ) : instructor.role ? (
                <p className="mt-3 font-medium text-[var(--green)]">{instructor.role}</p>
              ) : null}
              {instructor.bio ? <p className="mt-2 text-base">{instructor.bio}</p> : null}
              {instructor.qualifications.length > 0 ? (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[var(--green-muted)]">
                  {instructor.qualifications.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          )}
        </div>

        <aside className="md:col-span-5">
          {aboutPhotos.length > 0 ? (
            <div className="overflow-hidden rounded-[3px] border hairline bg-[var(--cream-light)]">
              <Image
                src={aboutPhotos[0].src}
                alt={aboutPhotos[0].alt}
                width={aboutPhotos[0].width}
                height={aboutPhotos[0].height}
                sizes="(max-width: 768px) 100vw, 40vw"
                className="h-auto w-full object-cover"
              />
            </div>
          ) : (
            <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
              <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
                Practice Focus
              </p>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="border-b hairline pb-2">Yoga for Women, Men, and Kids</li>
                <li className="border-b hairline pb-2">Sound Healing</li>
                <li className="border-b hairline pb-2">Online and Offline Sessions</li>
                <li>{location.city}</li>
              </ul>
              <div className="mt-6">
                <Link href="/join" className="btn-primary w-full">
                  Join a Class
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

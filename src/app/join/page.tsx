import type { Metadata } from "next";
import { siteContent } from "@content/site";
import { JoinForm } from "@/components/JoinForm";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Join Yoga Classes in Rajkot",
  description:
    "Register for online or Rajkot studio yoga classes for women, men and kids, beginner batches, and sound healing sessions at Ojaswani Yoga & Soundhealing.",
  alternates: {
    canonical: "/join",
  },
  openGraph: {
    title: `Join Yoga Classes in Rajkot | ${siteContent.brand.name}`,
    description:
      "Register for online or Rajkot studio yoga classes for women, men and kids, beginner batches, and sound healing sessions at Ojaswani Yoga & Soundhealing.",
    url: "/join",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default async function JoinPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string; verified?: string; error?: string }>;
}) {
  const params = await searchParams;
  const initialClassId = params.class ?? undefined;
  const initialVerified = params.verified === "1";
  const initialError = params.error ?? null;
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Home", path: "/" },
    { name: "Join", path: "/join" },
  ]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Registration
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">Join a Class</h1>
      <p className="mt-4 text-base text-[var(--green-muted)]">
        Share your preferred class, mode, and contact details to receive batch information from{" "}
        {siteContent.brand.name} in {siteContent.location.city}.
      </p>

      <div className="my-8 h-px bg-[var(--accent-rule)]" />

      <div className="card-elevated p-6 sm:p-8">
        <JoinForm
          initialClassId={initialClassId}
          initialVerified={initialVerified}
          initialError={initialError}
        />
      </div>
    </div>
  );
}

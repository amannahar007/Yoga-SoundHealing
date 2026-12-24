import type { Metadata } from "next";
import Link from "next/link";
import { getEnabledClasses, siteContent } from "@content/site";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getPublicSiteUrl } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Online & Studio Yoga Classes",
  description:
    "Discover online and offline yoga classes in Rajkot for women, men and kids, alongside calm Tibetan singing bowl sound healing sessions with Ojaswani Sharma.",
  alternates: {
    canonical: "/classes",
  },
  openGraph: {
    title: `Online & Studio Yoga Classes | ${siteContent.brand.name}`,
    description:
      "Discover online and offline yoga classes in Rajkot for women, men and kids, alongside calm Tibetan singing bowl sound healing sessions with Ojaswani Sharma.",
    url: "/classes",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: siteContent.brand.logoAlt }],
  },
};

export default function ClassesPage() {
  const enabledClasses = getEnabledClasses();
  const generalWhatsApp = buildWhatsAppUrl();
  const siteUrl = getPublicSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(siteUrl, [
    { name: "Home", path: "/" },
    { name: "Classes", path: "/classes" },
  ]);

  const audienceGroups = [
    { label: "For Women", items: enabledClasses.filter((c) => c.audience === "Women") },
    { label: "For Men", items: enabledClasses.filter((c) => c.audience === "Men") },
    { label: "For Kids", items: enabledClasses.filter((c) => c.audience === "Kids") },
    {
      label: "Sound Healing",
      items: enabledClasses.filter((c) => c.audience === "All Adults"),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="flex flex-col justify-between gap-6 border-b hairline pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
            Classes
          </p>
          <h1 className="mt-3 text-4xl font-medium sm:text-5xl">
            Online and Offline Classes
          </h1>
          <p className="mt-4 text-base text-[var(--green-muted)]">
            Sessions are offered online and offline in {siteContent.location.city} across yoga for
            women, men and kids, and sound healing.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {generalWhatsApp ? (
            <TrackedWhatsAppLink
              href={generalWhatsApp}
              location="classes_header"
              className="btn-secondary gap-2"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Message on WhatsApp</span>
            </TrackedWhatsAppLink>
          ) : null}
          {siteContent.offers.freeTrialEnabled && siteContent.offers.freeTrialLabel ? (
            <Link href="/join" className="btn-primary">
              {siteContent.offers.freeTrialLabel}
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-10 space-y-12">
        {audienceGroups.map((group) => (
          <section key={group.label}>
            <h2 className="text-2xl font-medium sm:text-3xl">{group.label}</h2>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {group.items.map((item) => {
                const classWhatsApp = buildWhatsAppUrl({
                  classTitle: item.title,
                  modes: item.modes,
                });

                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream-light)] p-6"
                  >
                      <div>
                        <div className="flex items-start justify-between gap-4 border-b hairline pb-4">
                          <div>
                            <p className="font-ui text-xs uppercase tracking-[0.15em] text-[var(--green-muted)]">
                              {item.modes.join(" and ")}
                            </p>
                            <h3 className="mt-1 text-2xl font-medium">
                              <Link
                                href={`/classes/${item.id}`}
                                className="hover:underline underline-offset-4"
                              >
                                {item.title}
                              </Link>
                            </h3>
                          </div>
                          <p className="text-right font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)]">
                            {item.priceInr || "Fees shared on WhatsApp"}
                          </p>
                        </div>

                        <p className="mt-4 text-sm text-[var(--green)]">{item.summary}</p>
                        <p className="mt-2">
                          <Link
                            href={`/classes/${item.id}`}
                            className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4"
                          >
                            View class details
                          </Link>
                        </p>

                      <dl className="mt-5 space-y-2 text-sm">
                        <div className="flex justify-between gap-4 border-t hairline pt-2">
                          <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                            Modes
                          </dt>
                          <dd>{item.modes.join(", ")}</dd>
                        </div>
                        {item.duration ? (
                          <div className="flex justify-between gap-4 border-t hairline pt-2">
                            <dt className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                              Duration
                            </dt>
                            <dd>{item.duration}</dd>
                          </div>
                        ) : null}
                      </dl>

                      {item.schedule.length > 0 ? (
                        <div className="mt-5 border-t hairline pt-4">
                          <p className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                            Timetable
                          </p>
                          <ul className="mt-2 space-y-1.5 text-sm">
                            {item.schedule.map((slot, index) => (
                              <li key={`${item.id}-${index}`} className="flex justify-between gap-4">
                                <span>
                                  {slot.days} ({slot.mode})
                                </span>
                                <span>{slot.time}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5">
                      <Link href={`/join?class=${item.id}`} className="btn-primary w-full">
                        Register for {item.title}
                      </Link>
                      {classWhatsApp ? (
                        <TrackedWhatsAppLink
                          href={classWhatsApp}
                          location="classes_card"
                          classId={item.id}
                          className="btn-secondary w-full gap-2"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>Message on WhatsApp</span>
                        </TrackedWhatsAppLink>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

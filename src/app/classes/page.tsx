import type { Metadata } from "next";
import Link from "next/link";
import { getEnabledClasses, siteContent } from "@content/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Classes",
  description:
    "Online and offline yoga for women, men and kids, and sound healing in Rajkot.",
  alternates: {
    canonical: "/classes",
  },
};

export default function ClassesPage() {
  const enabledClasses = getEnabledClasses();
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

      <div className="my-10 h-px bg-[var(--accent-rule)]" />

      <div className="space-y-12">
        {audienceGroups.map((group) => (
          <section key={group.label}>
            <h2 className="text-2xl font-medium sm:text-3xl">{group.label}</h2>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {group.items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6"
                >
                  <div className="flex items-start justify-between gap-4 border-b hairline pb-4">
                    <div>
                      <p className="font-ui text-xs uppercase tracking-[0.15em] text-[var(--green-muted)]">
                        {item.modes.join(" and ")}
                      </p>
                      <h3 className="mt-1 text-2xl font-medium">{item.title}</h3>
                    </div>
                    {item.priceInr ? (
                      <p className="font-ui text-sm font-medium text-[var(--green)]">
                        {item.priceInr}
                      </p>
                    ) : null}
                  </div>

                  <p className="mt-4 text-sm text-[var(--green)]">{item.summary}</p>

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

                  <div className="mt-6">
                    <Link href="/join" className="btn-secondary w-full">
                      Register for {item.title}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

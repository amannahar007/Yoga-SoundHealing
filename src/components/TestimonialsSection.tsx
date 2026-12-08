import { resolveClassLabel, siteContent } from "@content/site";

export function TestimonialsSection() {
  const items = siteContent.testimonials.filter(
    (item) => item.name.trim().length > 0 && item.text.trim().length > 0
  );

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="border-b hairline bg-[var(--cream-light)]">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
          Student Experiences
        </p>
        <h2 className="mt-2 text-3xl font-medium sm:text-4xl">Words from Our Community</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <blockquote
              key={`${item.name}-${idx}`}
              className="flex flex-col justify-between rounded-[3px] border hairline bg-[var(--cream)] p-6"
            >
              <p className="text-base leading-relaxed text-[var(--green)]">
                &ldquo;{item.text}&rdquo;
              </p>
              <footer className="mt-5 border-t hairline pt-3 font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                <span>{item.name}</span>
                {item.classId ? <span>, {resolveClassLabel(item.classId)}</span> : null}
                {item.date ? <span>, {item.date}</span> : null}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

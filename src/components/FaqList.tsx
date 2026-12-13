import type { FaqItem } from "@content/site";

export function FaqList({ items }: { items: FaqItem[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <dl className="space-y-4">
      {items.map((item) => (
        <div
          key={item.question}
          className="card-elevated px-6 py-5"
        >
          <dt className="font-heading text-2xl font-medium text-[var(--green)]">
            {item.question}
          </dt>
          <dd className="mt-2 text-base leading-relaxed text-[var(--green-muted)]">
            {item.answer}
          </dd>
        </div>
      ))}
    </dl>
  );
}

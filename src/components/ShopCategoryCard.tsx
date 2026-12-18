import Link from "next/link";
import type { ShopCategory } from "@content/site";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SafeImage } from "@/components/SafeImage";

interface ShopCategoryCardProps {
  category: ShopCategory;
  variant: "home" | "shop";
}

/** Shared card for the 6-category shop grids on `/` and `/shop`. */
export function ShopCategoryCard({ category, variant }: ShopCategoryCardProps) {
  const isHome = variant === "home";

  return (
    <Link
      href={`/shop/${category.id}`}
      className={
        isHome
          ? "flex flex-col justify-between rounded-2xl border hairline bg-[var(--cream)] p-6 transition-colors hover:border-[var(--accent-rule)]"
          : "card-elevated flex flex-col justify-between p-6"
      }
    >
      <div>
        {category.image ? (
          <div className="mb-5 overflow-hidden rounded-xl border hairline bg-[var(--cream-soft)]">
            <SafeImage
              src={category.image.src}
              alt={category.image.alt}
              width={category.image.width}
              height={category.image.height}
              loading="lazy"
              quality={75}
              fallbackIcon={category.id}
              sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border hairline ${
              isHome ? "bg-[var(--cream-light)]" : "bg-[var(--cream-soft)]"
            }`}
          >
            <CategoryIcon name={category.id} className="h-5 w-5 text-[var(--green)]" />
          </span>
          {category.badge ? (
            <span
              className={`rounded-full border hairline px-3 py-0.5 font-ui text-[11px] uppercase tracking-[0.12em] text-[var(--green)] ${
                isHome ? "bg-[var(--cream-light)]" : "bg-[var(--cream)]"
              }`}
            >
              {category.badge}
            </span>
          ) : null}
        </div>

        {isHome ? (
          <h3 className="mt-4 text-xl font-medium">{category.title}</h3>
        ) : (
          <h2 className="mt-4 text-2xl font-medium">{category.title}</h2>
        )}
        <p className="mt-2 text-sm text-[var(--green-muted)]">{category.summary}</p>
      </div>

      <p
        className={`${
          isHome ? "mt-4" : "mt-6"
        } font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)] underline decoration-[var(--accent-rule)] underline-offset-4`}
      >
        {isHome ? "View items" : `Explore ${category.title}`}
      </p>
    </Link>
  );
}

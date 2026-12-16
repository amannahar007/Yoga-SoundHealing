import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
      <div className="flex justify-center">
        <BrandLogo variant="mark" />
      </div>
      <p className="mt-6 font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Page Not Found
      </p>
      <h1 className="mt-3 text-4xl font-medium sm:text-5xl">
        This page is not available.
      </h1>
      <p className="mx-auto mt-4 max-w-md text-base text-[var(--green-muted)]">
        Use the links below to return to the main pages or view class details.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn-primary">
          Return Home
        </Link>
        <Link href="/services" className="btn-secondary">
          Explore Services
        </Link>
      </div>
    </section>
  );
}

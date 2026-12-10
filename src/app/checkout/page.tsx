import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Ojaswani Yoga & Soundhealing checkout.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/checkout");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Checkout
      </p>
      <h1 className="mt-2 text-4xl font-medium">Checkout</h1>
      <p className="mt-4 text-base text-[var(--green-muted)]">
        Use a course or shop item page to start checkout once online payments are enabled.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/account" className="btn-secondary">
          My Account
        </Link>
        <Link href="/" className="btn-primary">
          Return Home
        </Link>
      </div>
    </div>
  );
}

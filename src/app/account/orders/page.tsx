import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orders",
  description: "Your course enrolments and studio orders.",
  robots: { index: false, follow: false },
};

export default async function AccountOrdersPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account/orders");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Account
      </p>
      <h1 className="mt-2 text-4xl font-medium">Your Orders</h1>
      <p className="mt-4 text-base text-[var(--green-muted)]">
        No online orders have been placed with this account yet.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/account" className="btn-secondary">
          Back to My Account
        </Link>
        <Link href="/join" className="btn-primary">
          Join a Class
        </Link>
      </div>
    </div>
  );
}

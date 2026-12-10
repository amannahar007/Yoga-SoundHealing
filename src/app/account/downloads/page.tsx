import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Downloads",
  description: "Download digital practice guides and materials after purchase.",
  robots: { index: false, follow: false },
};

export default async function AccountDownloadsPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account/downloads");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Account
      </p>
      <h1 className="mt-2 text-4xl font-medium">Digital Downloads</h1>
      <p className="mt-4 text-base text-[var(--green-muted)]">
        Digital downloads unlocked through paid orders appear here.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/account" className="btn-secondary">
          Back to My Account
        </Link>
        <Link href="/account/orders" className="btn-secondary">
          View Orders
        </Link>
      </div>
    </div>
  );
}

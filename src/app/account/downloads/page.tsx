import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/types";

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

  const { data: ordersData } = await supabase
    .from("orders")
    .select("id, status, paid_at")
    .eq("user_id", user.id)
    .eq("status", "paid");

  const paidOrderIds = new Set(((ordersData ?? []) as Array<Pick<OrderRow, "id">>).map((o) => o.id));

  const { data: itemsData } = await supabase
    .from("order_items")
    .select("*")
    .eq("user_id", user.id)
    .eq("item_kind", "digital")
    .order("created_at", { ascending: false });

  const unlockedDownloads = ((itemsData ?? []) as OrderItemRow[]).filter(
    (item) => paidOrderIds.has(item.order_id) && Boolean(item.digital_storage_path)
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Account
      </p>
      <h1 className="mt-2 text-4xl font-medium">Digital Downloads</h1>

      {unlockedDownloads.length === 0 ? (
        <p className="mt-4 text-base text-[var(--green-muted)]">
          Digital downloads unlocked through paid orders appear here.
        </p>
      ) : (
        <div className="mt-8 space-y-4">
          {unlockedDownloads.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[3px] border hairline bg-[var(--cream-light)] p-6"
            >
              <div>
                <h2 className="text-xl font-medium">{item.title}</h2>
                <p className="mt-1 text-xs text-[var(--green-muted)]">
                  Unlocked on{" "}
                  {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(
                    new Date(item.created_at)
                  )}
                </p>
              </div>
              <a
                href={`/api/account/downloads/${item.id}`}
                className="btn-primary"
              >
                Download File
              </a>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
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

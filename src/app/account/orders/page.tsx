import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { formatInr } from "@/lib/format";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/types";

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

  const { data: ordersData } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: itemsData } = await supabase
    .from("order_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const orders = (ordersData ?? []) as OrderRow[];
  const items = (itemsData ?? []) as OrderItemRow[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Account
      </p>
      <h1 className="mt-2 text-4xl font-medium">Your Orders</h1>

      {orders.length === 0 ? (
        <p className="mt-4 text-base text-[var(--green-muted)]">
          No online orders have been placed with this account yet.
        </p>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const orderItems = items.filter((item) => item.order_id === order.id);
            return (
              <div
                key={order.id}
                className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline pb-3">
                  <div>
                    <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
                      Order {order.id.slice(0, 8)}
                    </p>
                    <p className="mt-1 text-xs text-[var(--green-muted)]">
                      Placed on{" "}
                      {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(
                        new Date(order.created_at)
                      )}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-2xl font-medium text-[var(--green)]">
                      {formatInr(order.total_inr)}
                    </p>
                    <p className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                      Status: {order.status}
                    </p>
                  </div>
                </div>

                {orderItems.length > 0 ? (
                  <ul className="mt-4 space-y-2 text-sm">
                    {orderItems.map((line) => (
                      <li key={line.id} className="flex flex-wrap justify-between gap-3">
                        <span>
                          {line.title} x {line.quantity}
                        </span>
                        <span className="font-medium">{formatInr(line.line_total_inr)}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {order.status === "paid" &&
                orderItems.some((item) => item.item_kind === "digital") ? (
                  <div className="mt-4 border-t hairline pt-4">
                    <Link href="/account/downloads" className="btn-secondary">
                      Access Digital Downloads
                    </Link>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/account" className="btn-secondary">
          Back to My Account
        </Link>
        <Link href="/courses" className="btn-primary">
          Explore Courses
        </Link>
      </div>
    </div>
  );
}

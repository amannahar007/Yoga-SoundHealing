import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  isCatalogItemDirectPurchaseEnabled,
  resolvePurchasableCatalogItem,
  siteContent,
} from "@content/site";
import { CheckoutClient } from "@/components/CheckoutClient";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Ojaswani Yoga & Soundhealing checkout.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; id?: string }>;
}) {
  const params = await searchParams;
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/checkout");
  }

  const targetType = params.type === "course" || params.type === "product" ? params.type : "";
  const targetId = params.id?.trim() ?? "";
  const catalogItem =
    targetType && targetId ? resolvePurchasableCatalogItem(targetType, targetId) : null;

  const canPurchase =
    catalogItem !== null &&
    isCatalogItemDirectPurchaseEnabled({
      kind: catalogItem.kind,
      buyEnabled: catalogItem.buyEnabled,
      priceInr: catalogItem.priceInr,
      digitalStoragePath: catalogItem.digitalStoragePath,
    });

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  const shippingFee =
    catalogItem?.kind === "physical" && siteContent.shipping.configured
      ? siteContent.shipping.freeAboveInr !== null &&
        catalogItem.priceInr >= siteContent.shipping.freeAboveInr
        ? 0
        : (siteContent.shipping.flatFeeInr ?? 0)
      : 0;

  const waHref = buildWhatsAppUrl({
    message: catalogItem
      ? `Hi, I would like to complete my order for ${catalogItem.title}.`
      : "Hi, I would like help completing an order on the website.",
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Checkout
      </p>
      <h1 className="mt-2 text-4xl font-medium">Checkout</h1>

      {catalogItem && canPurchase ? (
        <div className="mt-8">
          <CheckoutClient
            targetType={catalogItem.targetType}
            targetId={catalogItem.targetId}
            title={catalogItem.title}
            kind={catalogItem.kind}
            unitPriceInr={catalogItem.priceInr}
            shippingFeeInr={shippingFee}
            initialName={(profile?.full_name as string | undefined) ?? ""}
            initialPhone={(profile?.phone as string | undefined) ?? user.phone ?? ""}
          />
        </div>
      ) : (
        <div className="mt-6 rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
          <p className="text-base text-[var(--green-muted)]">
            {catalogItem
              ? `${catalogItem.title} is currently booked or ordered directly via WhatsApp enquiry while online payments are being enabled.`
              : "Select a course or shop item enabled for online checkout, or contact us on WhatsApp for assistance."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {waHref ? (
              <TrackedWhatsAppLink href={waHref} location="checkout_fallback" className="btn-primary gap-2">
                <WhatsAppIcon className="h-4 w-4" />
                <span>Order via WhatsApp</span>
              </TrackedWhatsAppLink>
            ) : null}
            <Link href="/account" className="btn-secondary">
              My Account
            </Link>
            <Link href="/courses" className="btn-secondary">
              Explore Courses
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

import { NextResponse } from "next/server";
import { logError } from "@/lib/logger";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderItemId: string }> }
) {
  const noStore = { "Cache-Control": "no-store, private, max-age=0" };

  if (!getSupabasePublicConfig()) {
    return NextResponse.json({ ok: false, message: "Service unavailable." }, { status: 503, headers: noStore });
  }

  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401, headers: noStore });
  }

  const { orderItemId } = await context.params;
  if (!orderItemId) {
    return NextResponse.json({ ok: false, message: "Missing item id." }, { status: 400, headers: noStore });
  }

  const service = getSupabaseServiceClient();
  const { data: item, error: itemErr } = await service
    .from("order_items")
    .select("id, order_id, user_id, item_kind, digital_storage_path")
    .eq("id", orderItemId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (itemErr || !item || item.item_kind !== "digital" || !item.digital_storage_path) {
    return NextResponse.json({ ok: false, message: "Download item not found." }, { status: 404, headers: noStore });
  }

  const { data: order } = await service
    .from("orders")
    .select("id, status")
    .eq("id", item.order_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order || order.status !== "paid") {
    return NextResponse.json(
      { ok: false, message: "Payment confirmation is required before downloading." },
      { status: 403, headers: noStore }
    );
  }

  const { data: signed, error: signErr } = await service.storage
    .from("digital-products")
    .createSignedUrl(item.digital_storage_path as string, 60);

  if (signErr || !signed?.signedUrl) {
    logError("digital_download_sign_failed", signErr ?? new Error("Missing signed URL"), {
      orderItemId,
    });
    return NextResponse.json(
      { ok: false, message: "Could not prepare download link right now." },
      { status: 500, headers: noStore }
    );
  }

  return NextResponse.redirect(signed.signedUrl, {
    status: 302,
    headers: noStore,
  });
}

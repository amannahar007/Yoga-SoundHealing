import { NextResponse } from "next/server";
import { logError, logInfo, logWarn } from "@/lib/logger";
import {
  computeOrderTotals,
  createOrderRequestSchema,
  createRazorpayOrderApi,
  getRazorpayServerConfig,
} from "@/lib/payments/razorpay";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store, private, max-age=0" };
  const config = getRazorpayServerConfig();

  if (!config.configured) {
    return NextResponse.json(
      { ok: false, message: "Online payments are not active yet. Please use WhatsApp to complete your order." },
      { status: 503, headers }
    );
  }

  if (!getSupabasePublicConfig()) {
    return NextResponse.json({ ok: false, message: "Service unavailable." }, { status: 503, headers });
  }

  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { ok: false, message: "Please sign in before starting payment." },
      { status: 401, headers }
    );
  }

  const limit = await enforceRateLimit("payments-create", user.id, 15, 900);
  if (!limit.allowed) {
    logWarn("payments_create_rate_limited", { userId: user.id });
    return NextResponse.json(
      { ok: false, message: "Too many checkout attempts. Please wait a few minutes." },
      { status: 429, headers }
    );
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > 32_768) {
    return NextResponse.json({ ok: false, message: "Request too large." }, { status: 413, headers });
  }

  let body: unknown;
  try {
    const rawText = await request.text();
    if (rawText.length > 32_768) {
      return NextResponse.json({ ok: false, message: "Request too large." }, { status: 413, headers });
    }
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request payload." }, { status: 400, headers });
  }

  const parsed = createOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid checkout payload." },
      { status: 400, headers }
    );
  }

  let summary;
  try {
    summary = computeOrderTotals(parsed.data.items, parsed.data.shipping);
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Item unavailable for purchase." },
      { status: 400, headers }
    );
  }

  const service = getSupabaseServiceClient();
  const shipping = parsed.data.shipping;

  const { data: orderRow, error: orderErr } = await service
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      currency: "INR",
      subtotal_inr: summary.subtotalInr,
      shipping_inr: summary.shippingInr,
      total_inr: summary.totalInr,
      contains_physical: summary.containsPhysical,
      shipping_name: shipping?.name ?? "",
      shipping_phone: shipping?.phone ?? "",
      shipping_address: shipping?.address ?? "",
      shipping_city: shipping?.city ?? "",
      shipping_state: shipping?.state ?? "",
      shipping_pincode: shipping?.pincode ?? "",
    })
    .select("id")
    .single();

  if (orderErr || !orderRow) {
    logError("payments_order_insert_failed", orderErr ?? new Error("Missing order row"));
    return NextResponse.json(
      { ok: false, message: "Could not initialize order right now." },
      { status: 500, headers }
    );
  }

  const orderId = orderRow.id as string;

  const { error: itemsErr } = await service.from("order_items").insert(
    summary.lines.map((line) => ({
      order_id: orderId,
      user_id: user.id,
      target_type: line.targetType,
      target_id: line.targetId,
      title: line.title,
      item_kind: line.itemKind,
      quantity: line.quantity,
      unit_price_inr: line.unitPriceInr,
      line_total_inr: line.lineTotalInr,
      digital_storage_path: line.digitalStoragePath,
    }))
  );

  if (itemsErr) {
    logError("payments_order_items_insert_failed", itemsErr, { orderId });
    await service.from("orders").update({ status: "failed" }).eq("id", orderId);
    return NextResponse.json(
      { ok: false, message: "Could not store order items right now." },
      { status: 500, headers }
    );
  }

  try {
    const rzpOrder = await createRazorpayOrderApi({
      amountPaise: summary.amountPaise,
      receipt: `ojaswani_${orderId.slice(0, 8)}`,
      notes: {
        order_id: orderId,
        user_id: user.id,
      },
      keyId: config.keyId,
      keySecret: config.keySecret,
    });

    await service
      .from("orders")
      .update({ razorpay_order_id: rzpOrder.id })
      .eq("id", orderId);

    const { data: profile } = await service
      .from("profiles")
      .select("full_name, email, phone")
      .eq("id", user.id)
      .maybeSingle();

    logInfo("payments_razorpay_order_created", {
      orderId,
      totalInr: summary.totalInr,
      itemCount: summary.lines.length,
    });

    return NextResponse.json(
      {
        ok: true,
        orderId,
        razorpayOrderId: rzpOrder.id,
        amountPaise: summary.amountPaise,
        currency: "INR",
        keyId: config.publicKeyId,
        prefill: {
          name: (profile?.full_name as string | undefined) ?? "",
          email: (profile?.email as string | undefined) ?? user.email ?? "",
          contact: (profile?.phone as string | undefined) ?? user.phone ?? "",
        },
      },
      { status: 201, headers }
    );
  } catch (err) {
    logError("payments_razorpay_create_failed", err, { orderId });
    await service.from("orders").update({ status: "failed" }).eq("id", orderId);
    return NextResponse.json(
      { ok: false, message: "Payment gateway initialization failed. Please try again shortly." },
      { status: 502, headers }
    );
  }
}

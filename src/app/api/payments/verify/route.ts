import { NextResponse } from "next/server";
import { logError, logInfo, logWarn } from "@/lib/logger";
import {
  getRazorpayServerConfig,
  verifyPaymentSignature,
  verifyPaymentSchema,
} from "@/lib/payments/razorpay";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store, private, max-age=0" };
  const config = getRazorpayServerConfig();

  if (!config.configured || !getSupabasePublicConfig()) {
    return NextResponse.json({ ok: false, message: "Payments are disabled." }, { status: 503, headers });
  }

  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401, headers });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid payload." }, { status: 400, headers });
  }

  const parsed = verifyPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Invalid verification details." }, { status: 400, headers });
  }

  const valid = verifyPaymentSignature({
    razorpayOrderId: parsed.data.razorpayOrderId,
    razorpayPaymentId: parsed.data.razorpayPaymentId,
    razorpaySignature: parsed.data.razorpaySignature,
    keySecret: config.keySecret,
  });

  if (!valid) {
    logWarn("payments_verify_invalid_signature", { orderId: parsed.data.orderId });
    return NextResponse.json(
      { ok: false, message: "Payment signature verification failed." },
      { status: 400, headers }
    );
  }

  const service = getSupabaseServiceClient();
  const { data: orderRow, error: orderFetchErr } = await service
    .from("orders")
    .select("id, user_id, total_inr, status, razorpay_order_id")
    .eq("id", parsed.data.orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (orderFetchErr || !orderRow || orderRow.razorpay_order_id !== parsed.data.razorpayOrderId) {
    return NextResponse.json({ ok: false, message: "Matching order not found." }, { status: 404, headers });
  }

  const { error: paymentInsertErr } = await service
    .from("payments")
    .upsert(
      {
        order_id: orderRow.id,
        user_id: user.id,
        provider: "razorpay",
        razorpay_order_id: parsed.data.razorpayOrderId,
        razorpay_payment_id: parsed.data.razorpayPaymentId,
        status: "captured",
        amount_paise: Number(orderRow.total_inr) * 100,
        method: "checkout",
        verified_at: new Date().toISOString(),
      },
      { onConflict: "razorpay_payment_id", ignoreDuplicates: true }
    );

  if (paymentInsertErr) {
    logError("payments_verify_record_failed", paymentInsertErr, { orderId: orderRow.id });
    return NextResponse.json(
      { ok: false, message: "Could not record payment confirmation." },
      { status: 500, headers }
    );
  }

  if (orderRow.status !== "paid") {
    await service
      .from("orders")
      .update({
        status: "paid",
        paid_at: new Date().toISOString(),
      })
      .eq("id", orderRow.id);
  }

  logInfo("payments_verified_paid", { orderId: orderRow.id });

  return NextResponse.json({ ok: true, orderId: orderRow.id, status: "paid" }, { status: 200, headers });
}

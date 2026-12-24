import { NextResponse } from "next/server";
import { logError, logInfo, logWarn } from "@/lib/logger";
import { getRazorpayServerConfig, verifyWebhookSignature } from "@/lib/payments/razorpay";
import { getSupabaseServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        status?: string;
        method?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount?: number;
        status?: string;
      };
    };
  };
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store, private, max-age=0" };
  const config = getRazorpayServerConfig();

  if (!config.webhookSecret) {
    return NextResponse.json({ ok: false, message: "Webhook secret not configured." }, { status: 503, headers });
  }

  const rawBody = await request.text();
  const signatureHeader = request.headers.get("x-razorpay-signature")?.trim() ?? "";

  if (!verifyWebhookSignature(rawBody, signatureHeader, config.webhookSecret)) {
    logWarn("razorpay_webhook_invalid_signature");
    return NextResponse.json({ ok: false, message: "Invalid signature." }, { status: 400, headers });
  }

  let parsed: RazorpayWebhookPayload;
  try {
    parsed = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400, headers });
  }

  const eventName = parsed.event ?? "";
  const paymentEntity = parsed.payload?.payment?.entity;
  const orderEntity = parsed.payload?.order?.entity;
  const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id ?? "";
  const razorpayPaymentId = paymentEntity?.id ?? "";

  if (!razorpayOrderId) {
    return NextResponse.json({ ok: true, ignored: true }, { status: 200, headers });
  }

  try {
    const service = getSupabaseServiceClient();
    const { data: orderRow } = await service
      .from("orders")
      .select("id, user_id, status, total_inr")
      .eq("razorpay_order_id", razorpayOrderId)
      .maybeSingle();

    if (!orderRow) {
      logWarn("razorpay_webhook_unknown_order", { event: eventName });
      return NextResponse.json({ ok: true, matched: false }, { status: 200, headers });
    }

    if (razorpayPaymentId) {
      const paymentStatus =
        eventName === "payment.failed"
          ? "failed"
          : eventName === "refund.processed"
            ? "refunded"
            : "captured";

      await service.from("payments").upsert(
        {
          order_id: orderRow.id,
          user_id: orderRow.user_id,
          provider: "razorpay",
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          status: paymentStatus,
          amount_paise: paymentEntity?.amount ?? Number(orderRow.total_inr) * 100,
          method: paymentEntity?.method ?? "webhook",
          raw_payload: { event: eventName, status: paymentEntity?.status ?? "" },
          verified_at: new Date().toISOString(),
        },
        { onConflict: "razorpay_payment_id", ignoreDuplicates: true }
      );
    }

    if (razorpayPaymentId && (eventName === "refund.processed" || eventName === "payment.failed")) {
      await service
        .from("payments")
        .update({
          status: eventName === "refund.processed" ? "refunded" : "failed",
          verified_at: new Date().toISOString(),
        })
        .eq("razorpay_payment_id", razorpayPaymentId)
        .neq("status", eventName === "refund.processed" ? "refunded" : "failed");
    }

    if (eventName === "payment.captured" || eventName === "order.paid") {
      if (orderRow.status !== "paid") {
        await service
          .from("orders")
          .update({ status: "paid", paid_at: new Date().toISOString() })
          .eq("id", orderRow.id);
      }
    } else if (eventName === "payment.failed" && orderRow.status === "pending") {
      await service.from("orders").update({ status: "failed" }).eq("id", orderRow.id);
    } else if (eventName === "refund.processed") {
      await service.from("orders").update({ status: "refunded" }).eq("id", orderRow.id);
    }

    logInfo("razorpay_webhook_processed", { orderId: orderRow.id, event: eventName });
    return NextResponse.json({ ok: true }, { status: 200, headers });
  } catch (err) {
    logError("razorpay_webhook_error", err, { event: eventName });
    return NextResponse.json({ ok: false, message: "Webhook error." }, { status: 500, headers });
  }
}

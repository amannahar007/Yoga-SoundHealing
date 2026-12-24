import crypto from "node:crypto";
import { z } from "zod";
import { fetchWithTimeout } from "@/lib/security/fetch-timeout";
import {
  resolvePurchasableCatalogItem,
  siteContent,
  type PurchasableCatalogItem,
  type ShippingConfig,
} from "@content/site";

export const orderItemInputSchema = z.object({
  targetType: z.enum(["course", "product"]),
  targetId: z.string().trim().min(1).max(80),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const shippingAddressSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(20),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code."),
});

export const createOrderRequestSchema = z.object({
  items: z.array(orderItemInputSchema).min(1).max(20),
  shipping: shippingAddressSchema.optional(),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().uuid(),
  razorpayOrderId: z.string().trim().min(5).max(100),
  razorpayPaymentId: z.string().trim().min(5).max(100),
  razorpaySignature: z.string().trim().regex(/^[0-9a-fA-F]{64}$/),
});

export interface ComputedOrderLine {
  targetType: "course" | "product";
  targetId: string;
  title: string;
  itemKind: "course" | "digital" | "physical";
  quantity: number;
  unitPriceInr: number;
  lineTotalInr: number;
  digitalStoragePath: string | null;
}

export interface ComputedOrderSummary {
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  amountPaise: number;
  containsPhysical: boolean;
  lines: ComputedOrderLine[];
}

export interface ComputeOrderDependencies {
  resolveItem?: (targetType: string, targetId: string) => PurchasableCatalogItem | null;
  shippingConfig?: ShippingConfig;
}

export function computeOrderTotals(
  requestedItems: ReadonlyArray<z.infer<typeof orderItemInputSchema>>,
  shipping?: z.infer<typeof shippingAddressSchema>,
  deps: ComputeOrderDependencies = {}
): ComputedOrderSummary {
  if (!requestedItems || requestedItems.length === 0) {
    throw new Error("Order must include at least one item.");
  }

  const resolveItem = deps.resolveItem ?? resolvePurchasableCatalogItem;
  const shippingConfig = deps.shippingConfig ?? siteContent.shipping;

  const lines: ComputedOrderLine[] = [];
  let subtotalInr = 0;
  let containsPhysical = false;

  for (const req of requestedItems) {
    const resolved = resolveItem(req.targetType, req.targetId);
    if (!resolved) {
      throw new Error(`Item ${req.targetId} is not available for purchase.`);
    }
    if (!resolved.buyEnabled) {
      throw new Error(`${resolved.title} is currently enquiry-only and cannot be purchased online.`);
    }
    if (resolved.kind === "digital" && !resolved.digitalStoragePath?.trim()) {
      throw new Error(`${resolved.title} digital file has not been uploaded yet.`);
    }
    if (resolved.kind === "physical") {
      if (!shippingConfig.configured) {
        throw new Error(`Shipping is not configured for physical items such as ${resolved.title}.`);
      }
      containsPhysical = true;
    }

    const quantity = Math.trunc(req.quantity);
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 20) {
      throw new Error("Invalid item quantity.");
    }

    const lineTotalInr = resolved.priceInr * quantity;
    subtotalInr += lineTotalInr;

    lines.push({
      targetType: resolved.targetType,
      targetId: resolved.targetId,
      title: resolved.title,
      itemKind: resolved.kind,
      quantity,
      unitPriceInr: resolved.priceInr,
      lineTotalInr,
      digitalStoragePath: resolved.digitalStoragePath ?? null,
    });
  }

  let shippingInr = 0;
  if (containsPhysical) {
    if (!shipping) {
      throw new Error("Shipping address is required for physical items.");
    }
    if (
      shippingConfig.serviceablePinCodes.length > 0 &&
      !shippingConfig.serviceablePinCodes.includes(shipping.pincode)
    ) {
      throw new Error("Delivery is not currently available for that PIN code.");
    }

    if (
      shippingConfig.freeAboveInr !== null &&
      subtotalInr >= shippingConfig.freeAboveInr
    ) {
      shippingInr = 0;
    } else if (shippingConfig.flatFeeInr !== null) {
      shippingInr = shippingConfig.flatFeeInr;
    } else {
      throw new Error("Shipping fee configuration is incomplete.");
    }
  }

  const totalInr = subtotalInr + shippingInr;
  return {
    subtotalInr,
    shippingInr,
    totalInr,
    amountPaise: totalInr * 100,
    containsPhysical,
    lines,
  };
}

export function createRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  keySecret: string
): string {
  return crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const cleanA = a.trim().toLowerCase();
  const cleanB = b.trim().toLowerCase();
  if (!/^[0-9a-f]+$/.test(cleanA) || !/^[0-9a-f]+$/.test(cleanB)) {
    return false;
  }
  const bufA = Buffer.from(cleanA, "hex");
  const bufB = Buffer.from(cleanB, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  keySecret: string;
}): boolean {
  if (!params.keySecret) return false;
  const expected = createRazorpaySignature(
    params.razorpayOrderId,
    params.razorpayPaymentId,
    params.keySecret
  );
  return timingSafeHexEqual(expected, params.razorpaySignature);
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  webhookSecret: string
): boolean {
  if (!webhookSecret || !signatureHeader) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  return timingSafeHexEqual(expected, signatureHeader);
}

export function getRazorpayServerConfig() {
  const enabled = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "1";
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? "";
  const publicKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || keyId;
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "";
  return {
    enabled,
    configured: enabled && Boolean(keyId && keySecret && publicKeyId),
    keyId,
    publicKeyId,
    keySecret,
    webhookSecret,
  };
}

export interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export async function createRazorpayOrderApi(params: {
  amountPaise: number;
  receipt: string;
  notes?: Record<string, string>;
  keyId: string;
  keySecret: string;
}): Promise<RazorpayOrderResponse> {
  const basicAuth = Buffer.from(`${params.keyId}:${params.keySecret}`).toString("base64");
  const res = await fetchWithTimeout("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: "INR",
      receipt: params.receipt.slice(0, 40),
      notes: params.notes ?? {},
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const bodyText = (await res.text()).slice(0, 240);
    throw new Error(`Razorpay order creation failed: HTTP ${res.status} ${bodyText}`);
  }

  return (await res.json()) as RazorpayOrderResponse;
}

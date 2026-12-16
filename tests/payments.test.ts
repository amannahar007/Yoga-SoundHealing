import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  computeOrderTotals,
  createRazorpaySignature,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from "@/lib/payments/razorpay";
import type { PurchasableCatalogItem, ShippingConfig } from "@content/site";

const mockCatalog: Record<string, PurchasableCatalogItem> = {
  "course:self-healing-course": {
    targetType: "course",
    targetId: "self-healing-course",
    title: "Self Healing Course",
    priceInr: 16000,
    kind: "course",
    buyEnabled: true,
  },
  "product:guided-audio": {
    targetType: "product",
    targetId: "guided-audio",
    title: "Guided Meditation Audio",
    priceInr: 499,
    kind: "digital",
    buyEnabled: true,
    digitalStoragePath: "guided-audio/bundle.zip",
  },
  "product:un-uploaded-ebook": {
    targetType: "product",
    targetId: "un-uploaded-ebook",
    title: "Yoga E-Book",
    priceInr: 399,
    kind: "digital",
    buyEnabled: true,
  },
  "product:yoga-mat": {
    targetType: "product",
    targetId: "yoga-mat",
    title: "Yoga Mats",
    priceInr: 1800,
    kind: "physical",
    buyEnabled: true,
  },
  "product:enquiry-only": {
    targetType: "product",
    targetId: "enquiry-only",
    title: "Singing Bowl",
    priceInr: 4500,
    kind: "physical",
    buyEnabled: false,
  },
};

const configuredShipping: ShippingConfig = {
  configured: true,
  flatFeeInr: 150,
  freeAboveInr: 2500,
  serviceablePinCodes: ["360001", "360005"],
  processingDaysText: "2 business days",
  deliveryWindowText: "4 to 7 business days",
  returnWindowDays: 7,
};

const unconfiguredShipping: ShippingConfig = {
  configured: false,
  flatFeeInr: null,
  freeAboveInr: null,
  serviceablePinCodes: [],
  processingDaysText: "",
  deliveryWindowText: "",
  returnWindowDays: null,
};

const resolveMock = (type: string, id: string) => mockCatalog[`${type}:${id}`] ?? null;

describe("Razorpay order computation & HMAC verification", () => {
  it("computes course and digital totals server-side in INR and paise", () => {
    const summary = computeOrderTotals(
      [
        { targetType: "course", targetId: "self-healing-course", quantity: 1 },
        { targetType: "product", targetId: "guided-audio", quantity: 2 },
      ],
      undefined,
      { resolveItem: resolveMock, shippingConfig: unconfiguredShipping }
    );

    expect(summary.subtotalInr).toBe(16998);
    expect(summary.shippingInr).toBe(0);
    expect(summary.totalInr).toBe(16998);
    expect(summary.amountPaise).toBe(1699800);
    expect(summary.containsPhysical).toBe(false);
    expect(summary.lines).toHaveLength(2);
    expect(summary.lines[1]?.digitalStoragePath).toBe("guided-audio/bundle.zip");
  });

  it("rejects enquiry-only items, digital items missing files, and physical items without shipping", () => {
    expect(() =>
      computeOrderTotals(
        [{ targetType: "product", targetId: "enquiry-only", quantity: 1 }],
        undefined,
        { resolveItem: resolveMock, shippingConfig: configuredShipping }
      )
    ).toThrow(/enquiry-only/i);

    expect(() =>
      computeOrderTotals(
        [{ targetType: "product", targetId: "un-uploaded-ebook", quantity: 1 }],
        undefined,
        { resolveItem: resolveMock, shippingConfig: configuredShipping }
      )
    ).toThrow(/digital file/i);

    expect(() =>
      computeOrderTotals(
        [{ targetType: "product", targetId: "yoga-mat", quantity: 1 }],
        undefined,
        { resolveItem: resolveMock, shippingConfig: unconfiguredShipping }
      )
    ).toThrow(/shipping is not configured/i);
  });

  it("enforces shipping address, serviceable pin codes, flat fee, and free threshold", () => {
    const shippingDetails = {
      name: "Meera Jadeja",
      phone: "+919876543210",
      address: "Kalawad Road, Rajkot",
      city: "Rajkot",
      state: "Gujarat",
      pincode: "360005",
    };

    const singleMat = computeOrderTotals(
      [{ targetType: "product", targetId: "yoga-mat", quantity: 1 }],
      shippingDetails,
      { resolveItem: resolveMock, shippingConfig: configuredShipping }
    );
    expect(singleMat.subtotalInr).toBe(1800);
    expect(singleMat.shippingInr).toBe(150);
    expect(singleMat.totalInr).toBe(1950);

    const twoMats = computeOrderTotals(
      [{ targetType: "product", targetId: "yoga-mat", quantity: 2 }],
      shippingDetails,
      { resolveItem: resolveMock, shippingConfig: configuredShipping }
    );
    expect(twoMats.subtotalInr).toBe(3600);
    expect(twoMats.shippingInr).toBe(0);
    expect(twoMats.totalInr).toBe(3600);

    expect(() =>
      computeOrderTotals(
        [{ targetType: "product", targetId: "yoga-mat", quantity: 1 }],
        { ...shippingDetails, pincode: "110001" },
        { resolveItem: resolveMock, shippingConfig: configuredShipping }
      )
    ).toThrow(/PIN code/i);
  });

  it("verifies Razorpay payment signatures and webhook signatures cleanly", () => {
    const keySecret = "test_secret_123";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const validSig = createRazorpaySignature(orderId, paymentId, keySecret);

    expect(
      verifyPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig,
        keySecret,
      })
    ).toBe(true);

    expect(
      verifyPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig.replace(/^./, validSig.startsWith("a") ? "b" : "a"),
        keySecret,
      })
    ).toBe(false);

    const webhookSecret = "webhook_sec_456";
    const rawBody = JSON.stringify({ event: "payment.captured", payload: {} });
    const hookSig = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");

    expect(verifyWebhookSignature(rawBody, hookSig, webhookSecret)).toBe(true);
    expect(verifyWebhookSignature(`${rawBody} `, hookSig, webhookSecret)).toBe(false);
  });
});

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { siteContent } from "@content/site";
import { formatInr } from "@/lib/format";

interface RazorpayHandlerResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: { color?: string };
  handler: (res: RazorpayHandlerResponse) => void;
  modal?: { ondismiss?: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface CheckoutClientProps {
  targetType: "course" | "product";
  targetId: string;
  title: string;
  kind: "course" | "digital" | "physical";
  unitPriceInr: number;
  shippingFeeInr: number;
  initialName: string;
  initialPhone: string;
}

export function CheckoutClient({
  targetType,
  targetId,
  title,
  kind,
  unitPriceInr,
  shippingFeeInr,
  initialName,
  initialPhone,
}: CheckoutClientProps) {
  const router = useRouter();
  const isPhysical = kind === "physical";
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone || "+91");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Rajkot");
  const [stateName, setStateName] = useState("Gujarat");
  const [pincode, setPincode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const totalInr = unitPriceInr + (isPhysical ? shippingFeeInr : 0);

  async function handleStartPayment(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setBusy(true);

    try {
      const payload: Record<string, unknown> = {
        items: [{ targetType, targetId, quantity: 1 }],
      };
      if (isPhysical) {
        payload.shipping = {
          name,
          phone,
          address,
          city,
          state: stateName,
          pincode,
        };
      }

      const createRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const createData = (await createRes.json()) as {
        ok?: boolean;
        message?: string;
        orderId?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        keyId?: string;
        prefill?: { name?: string; email?: string; contact?: string };
      };

      if (
        !createRes.ok ||
        !createData.ok ||
        !createData.orderId ||
        !createData.razorpayOrderId ||
        !createData.keyId
      ) {
        setErrorMessage(createData.message ?? "Could not start online checkout.");
        setBusy(false);
        return;
      }

      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        setErrorMessage("Could not load Razorpay Checkout right now. Please try again.");
        setBusy(false);
        return;
      }

      const checkout = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amountPaise ?? totalInr * 100,
        currency: createData.currency ?? "INR",
        name: siteContent.brand.name,
        description: title,
        order_id: createData.razorpayOrderId,
        prefill: createData.prefill,
        theme: { color: "#0C3124" },
        modal: {
          ondismiss: () => setBusy(false),
        },
        handler: async (rzpRes) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: createData.orderId,
              razorpayOrderId: rzpRes.razorpay_order_id,
              razorpayPaymentId: rzpRes.razorpay_payment_id,
              razorpaySignature: rzpRes.razorpay_signature,
            }),
          });
          const verifyData = (await verifyRes.json()) as { ok?: boolean; message?: string };
          if (!verifyRes.ok || !verifyData.ok) {
            setErrorMessage(
              verifyData.message ??
                "Payment signature verification failed. Check My Orders or contact support."
            );
            setBusy(false);
            return;
          }
          router.push(kind === "digital" ? "/account/downloads" : "/account/orders");
          router.refresh();
        },
      });

      checkout.open();
    } catch {
      setErrorMessage("Network error starting checkout.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleStartPayment} className="space-y-6">
      <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
        <h2 className="text-2xl font-medium">Order Summary</h2>
        <div className="mt-4 space-y-2 border-t hairline pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <span>{title}</span>
            <span className="font-medium">{formatInr(unitPriceInr)}</span>
          </div>
          {isPhysical ? (
            <div className="flex justify-between gap-4 text-[var(--green-muted)]">
              <span>Shipping</span>
              <span>{shippingFeeInr > 0 ? formatInr(shippingFeeInr) : "Free"}</span>
            </div>
          ) : null}
          <div className="flex justify-between gap-4 border-t hairline pt-3 text-base font-medium">
            <span>Total</span>
            <span>{formatInr(totalInr)}</span>
          </div>
        </div>
      </div>

      {isPhysical ? (
        <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6 space-y-4">
          <h2 className="text-2xl font-medium">Delivery Address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ship-name" className="block font-ui text-xs uppercase tracking-[0.14em]">
                Recipient Name
              </label>
              <input
                id="ship-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="control-input mt-1.5"
              />
            </div>
            <div>
              <label htmlFor="ship-phone" className="block font-ui text-xs uppercase tracking-[0.14em]">
                Delivery Phone
              </label>
              <input
                id="ship-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="control-input mt-1.5"
              />
            </div>
          </div>
          <div>
            <label htmlFor="ship-address" className="block font-ui text-xs uppercase tracking-[0.14em]">
              Street Address
            </label>
            <textarea
              id="ship-address"
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="control-input mt-1.5"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ship-city" className="block font-ui text-xs uppercase tracking-[0.14em]">
                City
              </label>
              <input
                id="ship-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="control-input mt-1.5"
              />
            </div>
            <div>
              <label htmlFor="ship-state" className="block font-ui text-xs uppercase tracking-[0.14em]">
                State
              </label>
              <input
                id="ship-state"
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="control-input mt-1.5"
              />
            </div>
            <div>
              <label htmlFor="ship-pincode" className="block font-ui text-xs uppercase tracking-[0.14em]">
                PIN Code
              </label>
              <input
                id="ship-pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ""))}
                className="control-input mt-1.5"
              />
            </div>
          </div>
        </div>
      ) : null}

      <p className="text-xs text-[var(--green-muted)]">
        By completing checkout you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-4">
          Terms
        </Link>
        ,{" "}
        <Link href="/refund-policy" className="underline underline-offset-4">
          Refund Policy
        </Link>
        , and{" "}
        <Link href="/shipping-returns" className="underline underline-offset-4">
          Shipping Policy
        </Link>
        .
      </p>

      {errorMessage ? (
        <p role="alert" className="text-sm text-[var(--error)]">
          {errorMessage}
        </p>
      ) : null}

      <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
        {busy ? "Processing Payment..." : `Pay ${formatInr(totalInr)} with UPI or Card`}
      </button>
    </form>
  );
}

"use client";

import Link from "next/link";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { signupFormSchema } from "@/lib/validation/signup";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface JoinFormProps {
  initialVerified: boolean;
  initialError: string | null;
}

export function JoinForm({ initialVerified, initialError }: JoinFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91");
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<"success" | "error" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  const renderTurnstile = useCallback(() => {
    if (!siteKey || !turnstileContainerRef.current || !window.turnstile) return;
    if (widgetIdRef.current) return;

    widgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
      sitekey: siteKey,
      theme: "light",
      callback: (token: string) => {
        setTurnstileToken(token);
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.turnstileToken;
          return next;
        });
      },
      "expired-callback": () => {
        setTurnstileToken("");
      },
      "error-callback": () => {
        setTurnstileToken("");
      },
    });
  }, [siteKey]);

  useEffect(() => {
    renderTurnstile();
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [renderTurnstile]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatusMessage(null);
    setStatusKind(null);

    const parsed = signupFormSchema.safeParse({
      fullName,
      email,
      phone,
      consent,
      turnstileToken,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setStatusKind("error");
      setStatusMessage("Please fix the highlighted fields and try again.");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          phone: parsed.data.phone,
          consent: true,
          turnstileToken: parsed.data.turnstileToken,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !payload.ok) {
        setStatusKind("error");
        setStatusMessage(payload.message ?? "Could not complete registration.");
        if (payload.errors) {
          setFieldErrors(payload.errors);
        }
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
          setTurnstileToken("");
        }
        return;
      }

      setStatusKind("success");
      setStatusMessage(
        payload.message ??
          "Thank you. Check your email inbox for a verification link to confirm your registration."
      );
      setFullName("");
      setEmail("");
      setPhone("+91");
      setConsent(false);
      setTurnstileToken("");
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    } catch {
      setStatusKind("error");
      setStatusMessage("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {siteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={renderTurnstile}
        />
      ) : null}

      {initialVerified && (
        <div
          role="status"
          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream-light)] p-4 text-sm text-[var(--green)]"
        >
          Your email address is verified. Thank you for registering with Ojaswani Yoga &amp;
          Soundhealing.
        </div>
      )}

      {initialError && (
        <div
          role="alert"
          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream-deep)] p-4 text-sm text-[var(--green)]"
        >
          Verification could not be completed. Please submit the form again to receive a fresh link.
        </div>
      )}

      {statusMessage && (
        <div
          role={statusKind === "error" ? "alert" : "status"}
          className={`rounded-[3px] border border-[var(--green)] p-4 text-sm text-[var(--green)] ${
            statusKind === "error" ? "bg-[var(--cream-deep)]" : "bg-[var(--cream-light)]"
          }`}
        >
          {statusMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div>
          <label
            htmlFor="fullName"
            className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
          >
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="control-input mt-2"
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined}
          />
          {fieldErrors.fullName && (
            <p id="fullName-error" className="mt-1.5 text-sm text-[var(--green-deep)]">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="control-input mt-2"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : "email-hint"}
          />
          <p id="email-hint" className="mt-1.5 text-xs text-[var(--green-muted)]">
            A verification link will be sent to this email address.
          </p>
          {fieldErrors.email && (
            <p id="email-error" className="mt-1 text-sm text-[var(--green-deep)]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
          >
            Phone or WhatsApp Number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="control-input mt-2"
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "phone-error" : "phone-hint"}
          />
          <p id="phone-hint" className="mt-1.5 text-xs text-[var(--green-muted)]">
            Default +91. Enter a 10-digit Indian mobile number starting with 6 to 9.
          </p>
          {fieldErrors.phone && (
            <p id="phone-error" className="mt-1 text-sm text-[var(--green-deep)]">
              {fieldErrors.phone}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-start gap-3">
            <input
              id="consent"
              name="consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-4 w-4 rounded-[2px] border border-[var(--green)] accent-[var(--green)]"
              aria-invalid={Boolean(fieldErrors.consent)}
              aria-describedby={fieldErrors.consent ? "consent-error" : undefined}
            />
            <label htmlFor="consent" className="text-sm leading-relaxed text-[var(--green)]">
              I consent to Ojaswani Yoga &amp; Soundhealing collecting and using my name, email, and
              phone number for class communication in accordance with the{" "}
              <Link
                href="/privacy"
                className="underline decoration-[var(--accent-rule)] underline-offset-4"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/terms"
                className="underline decoration-[var(--accent-rule)] underline-offset-4"
              >
                Terms of Service
              </Link>
              . For children&apos;s classes, registration is submitted by a parent or guardian.
            </label>
          </div>
          {fieldErrors.consent && (
            <p id="consent-error" className="mt-1.5 text-sm text-[var(--green-deep)]">
              {fieldErrors.consent}
            </p>
          )}
        </div>

        <div>
          {siteKey ? (
            <div ref={turnstileContainerRef} className="min-h-[65px]" />
          ) : (
            <p className="text-xs text-[var(--green-muted)]">
              Security check requires NEXT_PUBLIC_TURNSTILE_SITE_KEY in environment configuration.
            </p>
          )}
          {fieldErrors.turnstileToken && (
            <p className="mt-1.5 text-sm text-[var(--green-deep)]">
              {fieldErrors.turnstileToken}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Registration"}
        </button>
      </form>
    </div>
  );
}

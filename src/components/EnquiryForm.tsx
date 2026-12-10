"use client";

import Link from "next/link";
import Script from "next/script";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { trackEvent } from "@/lib/analytics";
import type { EnquiryKind, EnquiryMode } from "@/lib/supabase/types";
import { enquirySchema } from "@/lib/validation/enquiry";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface EnquiryFormProps {
  kind: EnquiryKind;
  targetType?: string;
  targetId?: string;
  targetTitle?: string;
  allowedModes?: readonly EnquiryMode[];
  heading?: string;
  description?: string;
  submitLabel?: string;
}

export function EnquiryForm({
  kind,
  targetType = "",
  targetId = "",
  targetTitle = "",
  allowedModes,
  heading = "Send an Enquiry",
  description = "Share your contact details and our team in Rajkot will get back to you.",
  submitLabel = "Submit Enquiry",
}: EnquiryFormProps) {
  const { user, profile } = useAuth();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  const modeOptions = useMemo<readonly EnquiryMode[]>(() => {
    if (allowedModes && allowedModes.length > 0) {
      return allowedModes;
    }
    if (kind === "booking" || kind === "retreat") {
      return ["Online", "Offline", "Home"];
    }
    return [];
  }, [allowedModes, kind]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91");
  const [mode, setMode] = useState<EnquiryMode | "">(modeOptions[0] ?? "");
  const [preferredDateText, setPreferredDateText] = useState("");
  const [locality, setLocality] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hasPrefilledRef = useRef(false);
  const hasStartedRef = useRef(false);
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (hasPrefilledRef.current) return;
    if (!user && !profile) return;
    hasPrefilledRef.current = true;

    if (!fullName && profile?.full_name) {
      setFullName(profile.full_name);
    }
    const knownEmail = profile?.email ?? user?.email;
    if (!email && knownEmail) {
      setEmail(knownEmail);
    }
    const knownPhone = profile?.phone ?? user?.phone;
    if (phone === "+91" && knownPhone) {
      setPhone(knownPhone);
    }
  }, [email, fullName, phone, profile, user]);

  useEffect(() => {
    if (modeOptions.length > 0 && !modeOptions.includes(mode as EnquiryMode)) {
      setMode(modeOptions[0]);
    }
  }, [mode, modeOptions]);

  const renderTurnstile = useCallback(() => {
    if (!siteKey || !turnstileRef.current || !window.turnstile) return;
    if (widgetIdRef.current) return;

    widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
      sitekey: siteKey,
      theme: "light",
      callback: (token: string) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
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

  function markStarted() {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    trackEvent("register_start", {
      form_kind: kind,
      target_id: targetId || "general",
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const payload = {
      kind,
      targetType,
      targetId,
      targetTitle,
      fullName,
      email,
      phone,
      mode: modeOptions.length > 0 ? mode : "",
      preferredDateText,
      locality: mode === "Home" ? locality : "",
      companyName: kind === "corporate" ? companyName : "",
      teamSize: kind === "corporate" || kind === "retreat" ? teamSize : "",
      message,
      consent,
      turnstileToken,
    };

    const parsed = enquirySchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setErrorMessage("Please review the highlighted fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !result.ok) {
        if (result.errors) {
          setFieldErrors(result.errors);
        }
        setErrorMessage(result.message ?? "Could not submit enquiry.");
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
          setTurnstileToken("");
        }
        return;
      }

      setSuccessMessage(
        result.message ?? "Thank you. Your enquiry has been saved."
      );
      trackEvent("register_submit", {
        form_kind: kind,
        target_id: targetId || "general",
      });
    } catch {
      setErrorMessage("Network error while submitting your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const followUpTopic = targetTitle || kind;
  const followUpWaUrl = buildWhatsAppUrl({
    message: targetTitle
      ? `Hi, I just submitted an enquiry for ${targetTitle}${mode ? ` (${mode})` : ""}.`
      : "Hi, I just submitted a general enquiry on your website.",
  });

  if (successMessage) {
    return (
      <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
        <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
          Enquiry Received
        </p>
        <h3 className="mt-2 text-2xl font-medium">Thank You</h3>
        <p className="mt-3 text-sm leading-relaxed text-[var(--green)]">{successMessage}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {followUpWaUrl ? (
            <TrackedWhatsAppLink
              href={followUpWaUrl}
              location={`enquiry_success_${kind}`}
              classId={targetId || followUpTopic}
              className="btn-primary gap-2"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Message on WhatsApp</span>
            </TrackedWhatsAppLink>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setSuccessMessage(null);
              setMessage("");
              setPreferredDateText("");
              setConsent(false);
            }}
            className="btn-secondary"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  const formIdPrefix = `enquiry-${kind}-${targetId || "general"}`;

  return (
    <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
      {siteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderTurnstile}
        />
      ) : null}

      <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
        Direct Studio Request
      </p>
      <h2 className="mt-2 text-2xl font-medium">{heading}</h2>
      <p className="mt-2 text-sm text-[var(--green-muted)]">{description}</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {targetTitle ? (
          <div className="rounded-[3px] border hairline bg-[var(--cream)] px-3 py-2 text-xs text-[var(--green)]">
            Topic: <span className="font-medium">{targetTitle}</span>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${formIdPrefix}-name`}
              className="block font-ui text-xs uppercase tracking-[0.14em]"
            >
              Full Name
            </label>
            <input
              id={`${formIdPrefix}-name`}
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onFocus={markStarted}
              onChange={(e) => setFullName(e.target.value)}
              className="control-input mt-1.5"
            />
            {fieldErrors.fullName ? (
              <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.fullName}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor={`${formIdPrefix}-phone`}
              className="block font-ui text-xs uppercase tracking-[0.14em]"
            >
              WhatsApp / Mobile Number
            </label>
            <input
              id={`${formIdPrefix}-phone`}
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onFocus={markStarted}
              onChange={(e) => setPhone(e.target.value)}
              className="control-input mt-1.5"
            />
            <p className="mt-1 text-xs text-[var(--green-muted)]">
              10-digit Indian mobile with +91 prefix.
            </p>
            {fieldErrors.phone ? (
              <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.phone}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor={`${formIdPrefix}-email`}
            className="block font-ui text-xs uppercase tracking-[0.14em]"
          >
            Email Address
          </label>
          <input
            id={`${formIdPrefix}-email`}
            type="email"
            required
            autoComplete="email"
            value={email}
            onFocus={markStarted}
            onChange={(e) => setEmail(e.target.value)}
            className="control-input mt-1.5"
          />
          {fieldErrors.email ? (
            <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.email}</p>
          ) : null}
        </div>

        {modeOptions.length > 0 ? (
          <div>
            <span className="block font-ui text-xs uppercase tracking-[0.14em]">
              Preferred Format
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {modeOptions.map((opt) => (
                <label
                  key={opt}
                  className={`cursor-pointer rounded-[3px] border px-3 py-2 text-xs font-ui uppercase tracking-[0.12em] ${
                    mode === opt
                      ? "border-[var(--green)] bg-[var(--green)] text-[var(--cream)]"
                      : "hairline bg-[var(--cream)] text-[var(--green)]"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${formIdPrefix}-mode`}
                    value={opt}
                    checked={mode === opt}
                    onChange={() => setMode(opt)}
                    className="sr-only"
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        ) : null}

        {mode === "Home" ? (
          <div>
            <label
              htmlFor={`${formIdPrefix}-locality`}
              className="block font-ui text-xs uppercase tracking-[0.14em]"
            >
              Area or Locality in Rajkot
            </label>
            <input
              id={`${formIdPrefix}-locality`}
              type="text"
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="control-input mt-1.5"
            />
            <p className="mt-1 text-xs text-[var(--green-muted)]">
              Area name only for home session availability; do not share your full home address yet.
            </p>
            {fieldErrors.locality ? (
              <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.locality}</p>
            ) : null}
          </div>
        ) : null}

        {kind === "corporate" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${formIdPrefix}-company`}
                className="block font-ui text-xs uppercase tracking-[0.14em]"
              >
                Organisation / Company Name
              </label>
              <input
                id={`${formIdPrefix}-company`}
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="control-input mt-1.5"
              />
              {fieldErrors.companyName ? (
                <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.companyName}</p>
              ) : null}
            </div>
            <div>
              <label
                htmlFor={`${formIdPrefix}-team`}
                className="block font-ui text-xs uppercase tracking-[0.14em]"
              >
                Approximate Team Size
              </label>
              <input
                id={`${formIdPrefix}-team`}
                type="text"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                className="control-input mt-1.5"
              />
            </div>
          </div>
        ) : null}

        {kind === "retreat" ? (
          <div>
            <label
              htmlFor={`${formIdPrefix}-group-size`}
              className="block font-ui text-xs uppercase tracking-[0.14em]"
            >
              Number of Participants (Optional)
            </label>
            <input
              id={`${formIdPrefix}-group-size`}
              type="text"
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              className="control-input mt-1.5"
            />
          </div>
        ) : null}

        {kind !== "general" && kind !== "product" ? (
          <div>
            <label
              htmlFor={`${formIdPrefix}-dates`}
              className="block font-ui text-xs uppercase tracking-[0.14em]"
            >
              Preferred Days or Timing (Optional)
            </label>
            <input
              id={`${formIdPrefix}-dates`}
              type="text"
              value={preferredDateText}
              onChange={(e) => setPreferredDateText(e.target.value)}
              className="control-input mt-1.5"
            />
          </div>
        ) : null}

        <div>
          <label
            htmlFor={`${formIdPrefix}-message`}
            className="block font-ui text-xs uppercase tracking-[0.14em]"
          >
            {kind === "corporate"
              ? "Session Goals or Requirements (Optional)"
              : "Notes or Questions (Optional)"}
          </label>
          <textarea
            id={`${formIdPrefix}-message`}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="control-input mt-1.5 min-h-[5.5rem]"
          />
          {fieldErrors.message ? (
            <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.message}</p>
          ) : null}
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--green)]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded-[2px] border border-[var(--green)] accent-[var(--green)]"
            />
            <span>
              I agree to be contacted regarding this enquiry under the{" "}
              <Link href="/privacy" className="underline underline-offset-4">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="underline underline-offset-4">
                Terms
              </Link>
              .
            </span>
          </label>
          {fieldErrors.consent ? (
            <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.consent}</p>
          ) : null}
        </div>

        {siteKey ? <div ref={turnstileRef} className="pt-1" /> : null}

        {errorMessage ? (
          <p role="alert" className="text-sm text-[var(--error)]">
            {errorMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full disabled:opacity-60"
        >
          {submitting ? "Sending Enquiry..." : submitLabel}
        </button>
      </form>
    </div>
  );
}

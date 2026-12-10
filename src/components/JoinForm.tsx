"use client";

import Link from "next/link";
import Script from "next/script";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getJoinClassOptions } from "@content/site";
import { useAuth } from "@/components/AuthProvider";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { trackEvent } from "@/lib/analytics";
import {
  PREFERRED_MODES,
  REGISTERING_FOR_OPTIONS,
  signupFormSchema,
} from "@/lib/validation/signup";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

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
  initialClassId?: string;
  initialVerified: boolean;
  initialError: string | null;
}

export function JoinForm({
  initialClassId,
  initialVerified,
  initialError,
}: JoinFormProps) {
  const { user, profile } = useAuth();
  const enabledClasses = useMemo(() => getJoinClassOptions(), []);
  const defaultClass = useMemo(() => {
    if (initialClassId && enabledClasses.some((c) => c.id === initialClassId)) {
      return initialClassId;
    }
    return enabledClasses[0]?.id ?? "";
  }, [enabledClasses, initialClassId]);

  const [interestedClass, setInterestedClass] = useState(defaultClass);
  const [preferredMode, setPreferredMode] =
    useState<(typeof PREFERRED_MODES)[number]>("Either");
  const [registeringFor, setRegisteringFor] = useState<
    (typeof REGISTERING_FOR_OPTIONS)[number]
  >(defaultClass === "yoga-kids" || defaultClass === "kids-yoga" ? "My child" : "Myself");
  const [fullName, setFullName] = useState("");
  const [childName, setChildName] = useState("");
  const [childAge, setChildAge] = useState("");
  const [parentConsent, setParentConsent] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91");
  const [waiverAccepted, setWaiverAccepted] = useState(false);
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<"success" | "error" | null>(null);
  const [submittedDetails, setSubmittedDetails] = useState<{
    classId: string;
    classTitle: string;
    preferredMode: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hasStartedRef = useRef(false);
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  const hasPrefilledRef = useRef(false);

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
    if ((phone === "+91" || !phone) && knownPhone) {
      setPhone(knownPhone);
    }
  }, [email, fullName, phone, profile, user]);

  useEffect(() => {
    if (initialClassId && enabledClasses.some((c) => c.id === initialClassId)) {
      setInterestedClass(initialClassId);
      if (initialClassId === "yoga-kids" || initialClassId === "kids-yoga") {
        setRegisteringFor("My child");
      }
    }
  }, [enabledClasses, initialClassId]);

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
      interestedClass,
      preferredMode,
      registeringFor,
      childName,
      childAge,
      parentConsent,
      waiverAccepted,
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
          interestedClass: parsed.data.interestedClass,
          preferredMode: parsed.data.preferredMode,
          registeringFor: parsed.data.registeringFor,
          childName: parsed.data.childName ?? "",
          childAge: parsed.data.childAge ?? undefined,
          parentConsent: parsed.data.parentConsent,
          waiverAccepted: true,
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

      const selectedOffering = enabledClasses.find(
        (c) => c.id === parsed.data.interestedClass
      );
      trackEvent("register_submit", {
        class_id: parsed.data.interestedClass,
        mode: parsed.data.preferredMode,
        registering_for: parsed.data.registeringFor,
      });
      setSubmittedDetails({
        classId: parsed.data.interestedClass,
        classTitle: selectedOffering?.title ?? parsed.data.interestedClass,
        preferredMode: parsed.data.preferredMode,
      });
      setStatusKind("success");
      setStatusMessage(
        payload.message ??
          "Thank you. Your registration is saved. Message us on WhatsApp for batch timings, or check your email for an optional verification link."
      );
      setFullName("");
      setChildName("");
      setChildAge("");
      setParentConsent(false);
      setEmail("");
      setPhone("+91");
      setWaiverAccepted(false);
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

  const successWhatsAppHref = submittedDetails
    ? buildWhatsAppUrl({
        message: `Hi, I just registered for ${submittedDetails.classTitle} (${submittedDetails.preferredMode}) and would like to know batch timings.`,
      })
    : buildWhatsAppUrl();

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
          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream)] p-4 text-sm text-[var(--green)]"
        >
          Your email address is verified. Thank you for confirming your registration with Ojaswani
          Yoga &amp; Soundhealing.
        </div>
      )}

      {initialError && (
        <div
          role="alert"
          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream-deep)] p-4 text-sm text-[var(--green)]"
        >
          Email verification link expired or was invalid. Your class enquiry may already be saved,
          or you can message us directly on WhatsApp.
        </div>
      )}

      {statusKind === "success" && statusMessage ? (
        <div
          role="status"
          className="space-y-5 rounded-[3px] border border-[var(--green)] bg-[var(--cream)] p-6 text-[var(--green)]"
        >
          <div>
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
              Registration Saved
            </p>
            <h2 className="mt-2 text-2xl font-medium">Thank you for registering</h2>
            <p className="mt-2 text-sm leading-relaxed">{statusMessage}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {successWhatsAppHref ? (
              <TrackedWhatsAppLink
                href={successWhatsAppHref}
                location="join_success"
                classId={submittedDetails?.classId}
                className="btn-primary gap-2"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Message on WhatsApp</span>
              </TrackedWhatsAppLink>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setStatusMessage(null);
                setStatusKind(null);
                setSubmittedDetails(null);
              }}
              className="btn-secondary"
            >
              Submit Another Registration
            </button>
          </div>
        </div>
      ) : null}

      {statusKind === "error" && statusMessage && (
        <div
          role="alert"
          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream-deep)] p-4 text-sm text-[var(--green)]"
        >
          {statusMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        onFocusCapture={() => {
          if (!hasStartedRef.current) {
            hasStartedRef.current = true;
            trackEvent("register_start", { class_id: interestedClass });
          }
        }}
        noValidate
        className="space-y-6"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="interestedClass"
              className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
            >
              Class of Interest
            </label>
            <select
              id="interestedClass"
              name="interestedClass"
              value={interestedClass}
              onChange={(e) => {
                const nextClass = e.target.value;
                setInterestedClass(nextClass);
                if (nextClass === "yoga-kids" || nextClass === "kids-yoga") {
                  setRegisteringFor("My child");
                }
              }}
              className="control-input mt-2"
              aria-invalid={Boolean(fieldErrors.interestedClass)}
            >
              {enabledClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            {fieldErrors.interestedClass && (
              <p className="mt-1.5 text-sm text-[var(--green-deep)]">
                {fieldErrors.interestedClass}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="preferredMode"
              className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
            >
              Preferred Mode
            </label>
            <select
              id="preferredMode"
              name="preferredMode"
              value={preferredMode}
              onChange={(e) =>
                setPreferredMode(e.target.value as (typeof PREFERRED_MODES)[number])
              }
              className="control-input mt-2"
              aria-invalid={Boolean(fieldErrors.preferredMode)}
            >
              {PREFERRED_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
            {fieldErrors.preferredMode && (
              <p className="mt-1.5 text-sm text-[var(--green-deep)]">
                {fieldErrors.preferredMode}
              </p>
            )}
          </div>
        </div>

        <fieldset>
          <legend className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
            Registering For
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {REGISTERING_FOR_OPTIONS.map((option) => {
              const selected = registeringFor === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setRegisteringFor(option)}
                  aria-pressed={selected}
                  className={`rounded-[3px] border px-4 py-2.5 font-ui text-xs uppercase tracking-[0.12em] transition-colors ${
                    selected
                      ? "border-[var(--green)] bg-[var(--green)] text-[var(--cream-light)]"
                      : "border-[var(--green-muted)] bg-[var(--cream)] text-[var(--green)] hover:border-[var(--green)]"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="fullName"
            className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
          >
            {registeringFor === "My child" ? "Parent or Guardian Full Name" : "Full Name"}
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

        {registeringFor === "My child" && (
          <div className="space-y-5 rounded-[3px] border hairline bg-[var(--cream)] p-5">
            <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
              Child Participant Details
            </p>
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="childName"
                  className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
                >
                  Child&apos;s Full Name
                </label>
                <input
                  id="childName"
                  name="childName"
                  type="text"
                  required
                  maxLength={100}
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="control-input mt-2"
                  aria-invalid={Boolean(fieldErrors.childName)}
                  aria-describedby={fieldErrors.childName ? "childName-error" : undefined}
                />
                {fieldErrors.childName && (
                  <p id="childName-error" className="mt-1.5 text-sm text-[var(--green-deep)]">
                    {fieldErrors.childName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="childAge"
                  className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
                >
                  Child&apos;s Age
                </label>
                <input
                  id="childAge"
                  name="childAge"
                  type="number"
                  min={3}
                  max={17}
                  required
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="control-input mt-2"
                  aria-invalid={Boolean(fieldErrors.childAge)}
                  aria-describedby={fieldErrors.childAge ? "childAge-error" : undefined}
                />
                {fieldErrors.childAge && (
                  <p id="childAge-error" className="mt-1.5 text-sm text-[var(--green-deep)]">
                    {fieldErrors.childAge}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-start gap-3">
                <input
                  id="parentConsent"
                  name="parentConsent"
                  type="checkbox"
                  checked={parentConsent}
                  onChange={(e) => setParentConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded-[2px] border border-[var(--green)] accent-[var(--green)]"
                  aria-invalid={Boolean(fieldErrors.parentConsent)}
                  aria-describedby={fieldErrors.parentConsent ? "parentConsent-error" : undefined}
                />
                <label
                  htmlFor="parentConsent"
                  className="text-sm leading-relaxed text-[var(--green)]"
                >
                  I confirm that I am the parent or lawful guardian of the child named above and give
                  verifiable parental consent to register them for sessions and store these details
                  for class communication.
                </label>
              </div>
              {fieldErrors.parentConsent && (
                <p id="parentConsent-error" className="mt-1.5 text-sm text-[var(--green-deep)]">
                  {fieldErrors.parentConsent}
                </p>
              )}
            </div>
          </div>
        )}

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
            An optional email verification link will be sent here. Your registration is saved right away.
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

        <div className="space-y-4 border-t hairline pt-5">
          <div>
            <div className="flex items-start gap-3">
              <input
                id="waiverAccepted"
                name="waiverAccepted"
                type="checkbox"
                checked={waiverAccepted}
                onChange={(e) => setWaiverAccepted(e.target.checked)}
                className="mt-1 h-4 w-4 rounded-[2px] border border-[var(--green)] accent-[var(--green)]"
                aria-invalid={Boolean(fieldErrors.waiverAccepted)}
                aria-describedby={
                  fieldErrors.waiverAccepted ? "waiverAccepted-error" : undefined
                }
              />
              <label
                htmlFor="waiverAccepted"
                className="text-sm leading-relaxed text-[var(--green)]"
              >
                Health and safety acknowledgement: I understand that yoga and sound healing are
                gentle wellness practices and not medical treatment. I confirm I will consult a
                doctor before joining if pregnant, recovering from injury or surgery, or if I have a
                medical condition, epilepsy, a pacemaker, or hearing sensitivity before sound
                healing.
              </label>
            </div>
            {fieldErrors.waiverAccepted && (
              <p id="waiverAccepted-error" className="mt-1.5 text-sm text-[var(--green-deep)]">
                {fieldErrors.waiverAccepted}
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
                I consent to Ojaswani Yoga &amp; Soundhealing collecting and using my submitted
                details for class communication in accordance with the{" "}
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
                .
              </label>
            </div>
            {fieldErrors.consent && (
              <p id="consent-error" className="mt-1.5 text-sm text-[var(--green-deep)]">
                {fieldErrors.consent}
              </p>
            )}
          </div>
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

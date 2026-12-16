"use client";

import Link from "next/link";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { E164_REGEX, INDIAN_MOBILE_REGEX, normalizePhoneNumber } from "@/lib/validation/signup";

interface LoginFormProps {
  nextPath?: string | null;
  initialError?: string | null;
}

export function LoginForm({ nextPath, initialError }: LoginFormProps) {
  const { user, loading: authLoading, refreshSession, signOut } = useAuth();
  const phoneLoginEnabled = process.env.NEXT_PUBLIC_PHONE_LOGIN_ENABLED === "1";
  const safeNext = sanitizeNextPath(nextPath, "/account");

  const [channel, setChannel] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91");
  const [step, setStep] = useState<"request" | "verify">("request");
  const [sentIdentifier, setSentIdentifier] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError
      ? "The sign-in link expired or was invalid. Please request a fresh 6-digit code."
      : null
  );
  const [submitting, setSubmitting] = useState(false);

  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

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
    if (step === "request") {
      renderTurnstile();
    }
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [renderTurnstile, step]);

  async function requestCode(event?: React.FormEvent) {
    event?.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const identifier = channel === "email" ? email.trim().toLowerCase() : normalizePhoneNumber(phone);
    if (channel === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
        setErrorMessage("Please enter a valid email address.");
        return;
      }
    } else if (
      !(identifier.startsWith("+91")
        ? INDIAN_MOBILE_REGEX.test(identifier)
        : E164_REGEX.test(identifier))
    ) {
      setErrorMessage("Please enter a valid 10-digit Indian mobile number starting with 6 to 9.");
      return;
    }

    if (!turnstileToken) {
      setErrorMessage("Please complete the verification check.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          identifier,
          turnstileToken,
          nextPath: safeNext,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        identifier?: string;
        message?: string;
      };

      if (!res.ok || !data.ok) {
        setErrorMessage(data.message ?? "Could not send verification code.");
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
          setTurnstileToken("");
        }
        return;
      }

      setSentIdentifier(data.identifier ?? identifier);
      setStep("verify");
      setCooldown(60);
      setStatusMessage(data.message ?? "Verification code sent.");
    } catch {
      setErrorMessage("Network error while sending code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const token = otpCode.trim().replace(/\s+/g, "");
    if (!/^\d{6}$/.test(token)) {
      setErrorMessage("Please enter the 6-digit verification code.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const verifyResult =
        channel === "email"
          ? await supabase.auth.verifyOtp({
              email: sentIdentifier,
              token,
              type: "email",
            })
          : await supabase.auth.verifyOtp({
              phone: sentIdentifier,
              token,
              type: "sms",
            });

      if (verifyResult.error) {
        setErrorMessage("Invalid or expired code. Please check the digits or request a new code.");
        return;
      }

      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        cache: "no-store",
      });
      const sessionJson = (await sessionRes.json()) as {
        signedIn?: boolean;
        profile?: { onboarding_completed_at?: string | null } | null;
      };

      await refreshSession();

      if (
        sessionJson.signedIn &&
        !sessionJson.profile?.onboarding_completed_at &&
        safeNext !== "/admin"
      ) {
        window.location.href = `/account?onboarding=1&next=${encodeURIComponent(safeNext)}`;
        return;
      }

      window.location.href = safeNext;
    } catch {
      setErrorMessage("Could not verify code right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!authLoading && user) {
    return (
      <div className="space-y-5 rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)]">
        <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
          Signed In
        </p>
        <p className="text-base text-[var(--green)]">
          You are currently signed in as{" "}
          <span className="font-medium">{user.email ?? user.phone ?? "member"}</span>.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={safeNext} className="btn-primary">
            Continue
          </Link>
          <Link href="/account" className="btn-secondary">
            My Account
          </Link>
          <button type="button" onClick={() => void signOut()} className="btn-secondary">
            Log out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
      {siteKey && step === "request" ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={renderTurnstile}
        />
      ) : null}

      {phoneLoginEnabled && step === "request" ? (
        <div role="tablist" aria-label="Sign-in method" className="grid grid-cols-2 gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={channel === "email"}
            onClick={() => {
              setChannel("email");
              setErrorMessage(null);
            }}
            className={`rounded-full border px-3 py-2 font-ui text-xs uppercase tracking-[0.12em] transition-colors ${
              channel === "email"
                ? "border-[var(--green)] bg-[var(--green)] text-[var(--cream-light)]"
                : "border-[var(--green-muted)] bg-[var(--cream)] text-[var(--green)]"
            }`}
          >
            Email
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={channel === "phone"}
            onClick={() => {
              setChannel("phone");
              setErrorMessage(null);
            }}
            className={`rounded-full border px-3 py-2 font-ui text-xs uppercase tracking-[0.12em] transition-colors ${
              channel === "phone"
                ? "border-[var(--green)] bg-[var(--green)] text-[var(--cream-light)]"
                : "border-[var(--green-muted)] bg-[var(--cream)] text-[var(--green)]"
            }`}
          >
            Mobile number
          </button>
        </div>
      ) : null}

      {statusMessage ? (
        <div
          role="status"
          className="rounded-xl border border-[var(--green)] bg-[var(--cream)] p-4 text-sm text-[var(--green)]"
        >
          {statusMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-[var(--green)] bg-[var(--cream-deep)] p-4 text-sm text-[var(--green)]"
        >
          {errorMessage}
        </div>
      ) : null}

      {step === "request" ? (
        <form onSubmit={requestCode} noValidate className="space-y-5">
          {channel === "email" ? (
            <div>
              <label
                htmlFor="login-email"
                className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="control-input mt-2"
              />
              <p className="mt-1.5 text-xs text-[var(--green-muted)]">
                We will email a 6-digit sign-in code (and a sign-in link). New and returning
                members use the same screen.
              </p>
            </div>
          ) : (
            <div>
              <label
                htmlFor="login-phone"
                className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
              >
                Mobile Number (WhatsApp / SMS)
              </label>
              <input
                id="login-phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="control-input mt-2"
              />
              <p className="mt-1.5 text-xs text-[var(--green-muted)]">
                Enter your 10-digit Indian mobile number starting with 6 to 9 (default +91).
              </p>
            </div>
          )}

          <div>
            <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]">
              Security Check
            </p>
            {siteKey ? (
              <div ref={turnstileRef} className="mt-2 min-h-[65px]" />
            ) : (
              <p className="mt-2 rounded-xl border hairline bg-[var(--cream)] p-3 text-xs text-[var(--green-muted)]">
                Turnstile site key is not set in this environment.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full disabled:opacity-60"
          >
            {submitting ? "Sending Code..." : "Send 6-Digit Code"}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyCode} noValidate className="space-y-5">
          <div>
            <p className="text-sm text-[var(--green)]">
              Code sent to <span className="font-medium">{sentIdentifier}</span>.
            </p>
            {channel === "email" ? (
              <p className="mt-1 text-xs text-[var(--green-muted)]">
                Enter the 6-digit code below, or click the sign-in link inside the email.
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="otp-code"
              className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
            >
              6-Digit Code
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
              className="control-input mt-2 tracking-[0.3em] font-mono text-lg"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full disabled:opacity-60"
          >
            {submitting ? "Verifying..." : "Verify and Sign In"}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t hairline pt-4 text-xs">
            <button
              type="button"
              onClick={() => {
                setStep("request");
                setOtpCode("");
                setErrorMessage(null);
                setStatusMessage(null);
              }}
              className="underline decoration-[var(--accent-rule)] underline-offset-4 text-[var(--green)]"
            >
              Use a different {channel === "email" ? "email" : "number"}
            </button>

            <button
              type="button"
              disabled={cooldown > 0 || submitting}
              onClick={() => {
                setStep("request");
                setTurnstileToken("");
                setOtpCode("");
                setStatusMessage("Complete the verification check to resend a fresh code.");
              }}
              className="underline decoration-[var(--accent-rule)] underline-offset-4 text-[var(--green)] disabled:opacity-50"
            >
              {cooldown > 0 ? `Resend available in ${cooldown}s` : "Request a new code"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

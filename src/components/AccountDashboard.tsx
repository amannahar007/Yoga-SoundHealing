"use client";

import Link from "next/link";
import { useState } from "react";
import { resolveClassLabel } from "@content/site";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { EnquiryRow, MemberRow, ProfileRow } from "@/lib/supabase/types";
import { E164_REGEX, INDIAN_MOBILE_REGEX, normalizePhoneNumber } from "@/lib/validation/signup";

interface AccountDashboardProps {
  initialProfile: ProfileRow;
  authEmail: string | null;
  authPhone: string | null;
  initialMembers: MemberRow[];
  initialEnquiries: EnquiryRow[];
  isAdmin: boolean;
  showOnboarding: boolean;
  afterOnboardingNext: string | null;
}

export function AccountDashboard({
  initialProfile,
  authEmail,
  authPhone,
  initialMembers,
  initialEnquiries,
  isAdmin,
  showOnboarding,
  afterOnboardingNext,
}: AccountDashboardProps) {
  const { refreshSession, signOut } = useAuth();
  const phoneOtpEnabled = process.env.NEXT_PUBLIC_PHONE_LOGIN_ENABLED === "1";

  const [profile, setProfile] = useState<ProfileRow>(initialProfile);
  const [fullName, setFullName] = useState(initialProfile.full_name ?? "");
  const [contactPhone, setContactPhone] = useState(initialProfile.phone ?? "+91");
  const [consent, setConsent] = useState(Boolean(initialProfile.consent_at));
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [newEmail, setNewEmail] = useState("");
  const [emailToken, setEmailToken] = useState("");
  const [pendingEmailChange, setPendingEmailChange] = useState("");
  const [emailMsg, setEmailMsg] = useState<string | null>(null);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [linkingEmail, setLinkingEmail] = useState(false);

  const [newPhone, setNewPhone] = useState("+91");
  const [phoneToken, setPhoneToken] = useState("");
  const [pendingPhoneChange, setPendingPhoneChange] = useState("");
  const [phoneMsg, setPhoneMsg] = useState<string | null>(null);
  const [phoneErr, setPhoneErr] = useState<string | null>(null);
  const [linkingPhone, setLinkingPhone] = useState(false);

  async function handleSaveProfile(event: React.FormEvent) {
    event.preventDefault();
    setProfileStatus(null);
    setProfileError(null);
    setSavingProfile(true);

    try {
      const cleanedPhone = contactPhone === "+91" ? "" : contactPhone;
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          contactPhone: cleanedPhone,
          consent,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        profile?: ProfileRow;
        message?: string;
      };
      if (!res.ok || !data.ok || !data.profile) {
        setProfileError(data.message ?? "Could not save profile.");
        return;
      }

      setProfile(data.profile);
      await refreshSession();

      if (showOnboarding && afterOnboardingNext && afterOnboardingNext !== "/account") {
        window.location.href = afterOnboardingNext;
        return;
      }
      setProfileStatus("Profile details saved.");
    } catch {
      setProfileError("Network error while saving details.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleStartEmailLink(event: React.FormEvent) {
    event.preventDefault();
    setEmailMsg(null);
    setEmailErr(null);

    const candidate = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate)) {
      setEmailErr("Please enter a valid email address.");
      return;
    }

    setLinkingEmail(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser(
        { email: candidate },
        { emailRedirectTo: `${window.location.origin}/auth/callback?next=/account` }
      );
      if (error) {
        setEmailErr("This email address could not be linked to this account right now.");
        return;
      }
      setPendingEmailChange(candidate);
      setEmailMsg(
        `Confirmation sent to ${candidate}. Click the confirmation link or enter the 6-digit code.`
      );
    } catch {
      setEmailErr("Unable to reach authentication service.");
    } finally {
      setLinkingEmail(false);
    }
  }

  async function handleVerifyEmailLink(event: React.FormEvent) {
    event.preventDefault();
    setEmailMsg(null);
    setEmailErr(null);
    setLinkingEmail(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.verifyOtp({
        email: pendingEmailChange,
        token: emailToken.trim(),
        type: "email_change",
      });
      if (error) {
        setEmailErr("Invalid or expired code.");
        return;
      }
      await fetch("/api/auth/session", { method: "POST", cache: "no-store" });
      await refreshSession();
      setPendingEmailChange("");
      setNewEmail("");
      setEmailToken("");
      setEmailMsg("Email address linked to your account.");
    } catch {
      setEmailErr("Verification failed. Please try again.");
    } finally {
      setLinkingEmail(false);
    }
  }

  async function handleStartPhoneLink(event: React.FormEvent) {
    event.preventDefault();
    setPhoneMsg(null);
    setPhoneErr(null);

    const normalized = normalizePhoneNumber(newPhone);
    const valid = normalized.startsWith("+91")
      ? INDIAN_MOBILE_REGEX.test(normalized)
      : E164_REGEX.test(normalized);
    if (!valid) {
      setPhoneErr("Enter a valid 10-digit Indian mobile number starting 6 to 9 (default +91).");
      return;
    }

    setLinkingPhone(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ phone: normalized });
      if (error) {
        setPhoneErr("This mobile number could not be linked to this account right now.");
        return;
      }
      setPendingPhoneChange(normalized);
      setPhoneMsg(`6-digit SMS verification code sent to ${normalized}.`);
    } catch {
      setPhoneErr("Unable to initiate mobile verification.");
    } finally {
      setLinkingPhone(false);
    }
  }

  async function handleVerifyPhoneLink(event: React.FormEvent) {
    event.preventDefault();
    setPhoneMsg(null);
    setPhoneErr(null);
    setLinkingPhone(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.verifyOtp({
        phone: pendingPhoneChange,
        token: phoneToken.trim(),
        type: "phone_change",
      });
      if (error) {
        setPhoneErr("Invalid or expired SMS code.");
        return;
      }
      await fetch("/api/auth/session", { method: "POST", cache: "no-store" });
      await refreshSession();
      setPendingPhoneChange("");
      setNewPhone("+91");
      setPhoneToken("");
      setPhoneMsg("Mobile number verified and linked to your account.");
    } catch {
      setPhoneErr("Mobile verification failed. Please try again.");
    } finally {
      setLinkingPhone(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline pb-6">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
            Permanent Account ID: {profile.id.slice(0, 8)}
          </p>
          <p className="mt-1 text-base text-[var(--green)]">
            Signed in as {authEmail ?? authPhone ?? profile.email ?? profile.phone}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/account/orders" className="btn-secondary">
            Orders
          </Link>
          <Link href="/account/downloads" className="btn-secondary">
            Downloads
          </Link>
          {isAdmin ? (
            <Link href="/admin" className="btn-secondary">
              Admin CRM
            </Link>
          ) : null}
          <button type="button" onClick={() => void signOut()} className="btn-primary">
            Log out
          </button>
        </div>
      </div>

      {/* Onboarding & Basic Details */}
      <section className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
        <h2 className="text-2xl font-medium">
          {profile.onboarding_completed_at ? "Your Profile Details" : "Complete Your Profile"}
        </h2>
        <p className="mt-2 text-sm text-[var(--green-muted)]">
          Saved details prefill your class registration and booking forms automatically.
        </p>

        {profileStatus ? (
          <div
            role="status"
            className="mt-4 rounded-[3px] border border-[var(--green)] bg-[var(--cream)] p-3 text-sm"
          >
            {profileStatus}
          </div>
        ) : null}
        {profileError ? (
          <div
            role="alert"
            className="mt-4 rounded-[3px] border border-[var(--green)] bg-[var(--cream-deep)] p-3 text-sm"
          >
            {profileError}
          </div>
        ) : null}

        <form onSubmit={handleSaveProfile} className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="account-full-name"
              className="block font-ui text-xs uppercase tracking-[0.14em]"
            >
              Full Name
            </label>
            <input
              id="account-full-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="control-input mt-2"
            />
          </div>

          <div>
            <label
              htmlFor="account-contact-phone"
              className="block font-ui text-xs uppercase tracking-[0.14em]"
            >
              Contact / WhatsApp Phone (Optional)
            </label>
            <input
              id="account-contact-phone"
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="control-input mt-2"
            />
          </div>

          {!profile.consent_at ? (
            <div className="sm:col-span-2 flex items-start gap-3 rounded-[3px] border hairline bg-[var(--cream)] p-4">
              <input
                id="account-consent"
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[var(--green)]"
              />
              <label htmlFor="account-consent" className="text-sm text-[var(--green)]">
                I agree to the{" "}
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
          ) : null}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="btn-primary disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </section>

      {/* Account Identity Linking */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
          <h2 className="text-xl font-medium">Linked Email Address</h2>
          <p className="mt-1 text-sm text-[var(--green-muted)]">
            Current sign-in email: {authEmail ?? "None linked yet"}
          </p>

          {emailMsg ? (
            <div role="status" className="mt-3 rounded-[3px] border hairline bg-[var(--cream)] p-3 text-xs">
              {emailMsg}
            </div>
          ) : null}
          {emailErr ? (
            <div role="alert" className="mt-3 rounded-[3px] border hairline bg-[var(--cream-deep)] p-3 text-xs">
              {emailErr}
            </div>
          ) : null}

          {!pendingEmailChange ? (
            <form onSubmit={handleStartEmailLink} className="mt-4 space-y-3">
              <label
                htmlFor="link-email"
                className="block font-ui text-xs uppercase tracking-[0.14em]"
              >
                {authEmail ? "Change Verified Email" : "Add Email Address"}
              </label>
              <input
                id="link-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="control-input"
              />
              <button
                type="submit"
                disabled={linkingEmail}
                className="btn-secondary w-full disabled:opacity-60"
              >
                {linkingEmail ? "Sending..." : "Verify & Link Email"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyEmailLink} className="mt-4 space-y-3">
              <label
                htmlFor="link-email-code"
                className="block font-ui text-xs uppercase tracking-[0.14em]"
              >
                Enter 6-Digit Email Confirmation Code
              </label>
              <input
                id="link-email-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={emailToken}
                onChange={(e) => setEmailToken(e.target.value.replace(/[^0-9]/g, ""))}
                className="control-input font-mono"
              />
              <button type="submit" disabled={linkingEmail} className="btn-primary w-full">
                Confirm Email Link
              </button>
            </form>
          )}
        </div>

        <div className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
          <h2 className="text-xl font-medium">Mobile Number</h2>
          <p className="mt-1 text-sm text-[var(--green-muted)]">
            {phoneOtpEnabled
              ? `Verified login phone: ${authPhone ?? "None linked yet"}`
              : `Saved contact number: ${profile.phone ?? "Not saved yet"}`}
          </p>

          {phoneMsg ? (
            <div role="status" className="mt-3 rounded-[3px] border hairline bg-[var(--cream)] p-3 text-xs">
              {phoneMsg}
            </div>
          ) : null}
          {phoneErr ? (
            <div role="alert" className="mt-3 rounded-[3px] border hairline bg-[var(--cream-deep)] p-3 text-xs">
              {phoneErr}
            </div>
          ) : null}

          {phoneOtpEnabled ? (
            !pendingPhoneChange ? (
              <form onSubmit={handleStartPhoneLink} className="mt-4 space-y-3">
                <label
                  htmlFor="link-phone"
                  className="block font-ui text-xs uppercase tracking-[0.14em]"
                >
                  {authPhone ? "Update Verified Mobile" : "Add Mobile Number"}
                </label>
                <input
                  id="link-phone"
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="control-input"
                />
                <button
                  type="submit"
                  disabled={linkingPhone}
                  className="btn-secondary w-full disabled:opacity-60"
                >
                  {linkingPhone ? "Sending SMS..." : "Send Verification Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyPhoneLink} className="mt-4 space-y-3">
                <label
                  htmlFor="link-phone-code"
                  className="block font-ui text-xs uppercase tracking-[0.14em]"
                >
                  Enter 6-Digit SMS Code
                </label>
                <input
                  id="link-phone-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={phoneToken}
                  onChange={(e) => setPhoneToken(e.target.value.replace(/[^0-9]/g, ""))}
                  className="control-input font-mono"
                />
                <button type="submit" disabled={linkingPhone} className="btn-primary w-full">
                  Confirm Mobile Link
                </button>
              </form>
            )
          ) : (
            <p className="mt-4 text-sm text-[var(--green-muted)]">
              SMS login verification is not enabled yet. Update your contact mobile number in the
              profile section above to prefill forms.
            </p>
          )}
        </div>
      </section>

      {/* Class Registrations */}
      <section className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-medium">Class Registrations</h2>
          <Link href="/join" className="btn-secondary">
            New Class Registration
          </Link>
        </div>

        {initialMembers.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--green-muted)]">
            No class registrations are linked to this account yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[var(--accent-rule)] border-t hairline">
            {initialMembers.map((m) => (
              <div key={m.id} className="flex flex-wrap justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-[var(--green)]">
                    {resolveClassLabel(m.interested_class) || "General Class"}
                    {m.preferred_mode ? ` (${m.preferred_mode})` : ""}
                  </p>
                  <p className="text-xs text-[var(--green-muted)]">
                    Participant:{" "}
                    {m.registering_for === "My child"
                      ? `${m.child_name ?? "Child"} (${m.child_age ?? ""}y)`
                      : m.full_name}
                  </p>
                </div>
                <p className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                  Status: {m.status ?? "New"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Studio & Service Enquiries */}
      <section className="rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-medium">My Enquiries &amp; Booking Requests</h2>
          <Link href="/services" className="btn-secondary">
            Explore Services
          </Link>
        </div>

        {initialEnquiries.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--green-muted)]">
            No booking, corporate, retreat, course, or product enquiries submitted yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[var(--accent-rule)] border-t hairline">
            {initialEnquiries.map((eq) => (
              <div key={eq.id} className="flex flex-wrap justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-[var(--green)]">
                    {eq.target_title || eq.kind}
                    {eq.mode ? ` (${eq.mode})` : ""}
                  </p>
                  {eq.preferred_date_text ? (
                    <p className="text-xs text-[var(--green-muted)]">
                      Preferred timing: {eq.preferred_date_text}
                    </p>
                  ) : null}
                </div>
                <p className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
                  Status: {eq.status.replace("_", " ")}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

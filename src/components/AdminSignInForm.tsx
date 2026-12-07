"use client";

import { useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AdminSignInForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setSending(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/admin`;
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          shouldCreateUser: false,
          emailRedirectTo: redirectTo,
        },
      });

      if (authError) {
        setError("Could not send admin login link. Confirm your email is allowlisted.");
        return;
      }

      setMessage("If your email is allowlisted, check your inbox for the sign-in link.");
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {message && (
        <div
          role="status"
          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream-light)] p-4 text-sm"
        >
          {message}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream-deep)] p-4 text-sm"
        >
          {error}
        </div>
      )}
      <div>
        <label
          htmlFor="admin-email"
          className="block font-ui text-xs uppercase tracking-[0.14em]"
        >
          Allowlisted Admin Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="control-input mt-2"
        />
      </div>
      <button type="submit" disabled={sending} className="btn-primary w-full">
        {sending ? "Sending Link..." : "Send Sign-In Link"}
      </button>
    </form>
  );
}

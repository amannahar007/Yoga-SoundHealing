"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AdminSignOutButton() {
  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.location.reload();
  }

  return (
    <button type="button" onClick={handleSignOut} className="btn-secondary">
      Sign Out
    </button>
  );
}

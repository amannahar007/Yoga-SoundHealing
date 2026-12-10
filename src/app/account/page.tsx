import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountDashboard } from "@/components/AccountDashboard";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { syncUserProfileAndMemberLink } from "@/lib/supabase/profile";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { EnquiryRow, MemberRow, ProfileRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your profile, linked contact details, and studio activity.",
  robots: { index: false, follow: false },
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ onboarding?: string; next?: string }>;
}) {
  const params = await searchParams;
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  const profile = await syncUserProfileAndMemberLink(user);
  const { data: members } = await supabase
    .from("members")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: enquiries } = await supabase
    .from("enquiries")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const isAdmin = await isAllowlistedAdmin(user.email);

  const safeFallbackProfile: ProfileRow = profile ?? {
    id: user.id,
    full_name: "",
    email: user.email ?? null,
    phone: user.phone ?? null,
    consent_at: null,
    consent_policy_version: null,
    onboarding_completed_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Account
      </p>
      <h1 className="mt-2 text-4xl font-medium">My Account</h1>

      <div className="mt-8">
        <AccountDashboard
          initialProfile={safeFallbackProfile}
          authEmail={user.email ?? null}
          authPhone={user.phone ?? null}
          initialMembers={(members ?? []) as MemberRow[]}
          initialEnquiries={(enquiries ?? []) as EnquiryRow[]}
          isAdmin={isAdmin}
          showOnboarding={params.onboarding === "1"}
          afterOnboardingNext={params.next ? sanitizeNextPath(params.next, "/account") : null}
        />
      </div>
    </div>
  );
}

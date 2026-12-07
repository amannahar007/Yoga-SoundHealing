import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { AdminSignInForm } from "@/components/AdminSignInForm";
import { AdminSignOutButton } from "@/components/AdminSignOutButton";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { MemberRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  description: "Private member administration for Ojaswani Yoga & Soundhealing.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  let userEmail: string | null = null;
  let configError = false;

  try {
    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  } catch {
    configError = true;
  }

  if (configError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-medium">Admin Portal</h1>
        <p className="mt-4 text-base text-[var(--green-muted)]">
          Supabase environment variables are not configured in this environment.
        </p>
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
          Private Access
        </p>
        <h1 className="mt-3 text-4xl font-medium">Admin Sign In</h1>
        <p className="mt-3 text-sm text-[var(--green-muted)]">
          Sign in with an allowlisted owner email address.
        </p>
        <div className="mt-8 rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
          <AdminSignInForm />
        </div>
      </div>
    );
  }

  const allowed = await isAllowlistedAdmin(userEmail);
  if (!allowed) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-medium">Access Restricted</h1>
        <p className="mt-4 text-base text-[var(--green-muted)]">
          Your signed-in account is not on the owner allowlist.
        </p>
        <div className="mt-6">
          <AdminSignOutButton />
        </div>
      </div>
    );
  }

  const service = getSupabaseServiceClient();
  const { data } = await service
    .from("members")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Private Dashboard
      </p>
      <h1 className="mt-2 text-4xl font-medium">Member Directory</h1>
      <div className="my-6 h-px bg-[var(--accent-rule)]" />
      <AdminDashboard
        adminEmail={userEmail}
        initialMembers={(data ?? []) as MemberRow[]}
      />
    </div>
  );
}

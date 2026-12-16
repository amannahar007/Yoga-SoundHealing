import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";
import { AdminSignOutButton } from "@/components/AdminSignOutButton";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type {
  EnquiryRow,
  MemberRow,
  OrderRow,
  ProfileRow,
  ReviewRow,
} from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  description: "Private studio administration for Ojaswani Yoga & Soundhealing.",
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
    redirect("/login?next=/admin");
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
  const [
    { data: membersData },
    { data: enquiriesData },
    { data: ordersData },
    { data: reviewsData },
    { data: profilesData },
  ] = await Promise.all([
    service.from("members").select("*").order("created_at", { ascending: false }),
    service.from("enquiries").select("*").order("created_at", { ascending: false }),
    service.from("orders").select("*").order("created_at", { ascending: false }),
    service.from("reviews").select("*").order("created_at", { ascending: false }),
    service.from("profiles").select("*").order("created_at", { ascending: false }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Private Dashboard
      </p>
      <h1 className="mt-2 text-4xl font-medium">Studio Administration</h1>
      <div className="my-6 h-px bg-[var(--accent-rule)]" />
      <AdminDashboard
        adminEmail={userEmail}
        initialMembers={(membersData ?? []) as MemberRow[]}
        initialEnquiries={(enquiriesData ?? []) as EnquiryRow[]}
        initialOrders={(ordersData ?? []) as OrderRow[]}
        initialReviews={(reviewsData ?? []) as ReviewRow[]}
        initialProfiles={(profilesData ?? []) as ProfileRow[]}
      />
    </div>
  );
}

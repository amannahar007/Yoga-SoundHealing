import { escapeLikePattern } from "@/lib/security/sql-like";
import { getSupabaseServiceClient } from "@/lib/supabase/service";

export function getAllowlistedAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length > 0 && item.includes("@"));
}

export async function isAllowlistedAdmin(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envAllowlist = getAllowlistedAdminEmails();
  if (envAllowlist.includes(normalized)) {
    return true;
  }

  try {
    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from("admin_allowlist")
      .select("email")
      .ilike("email", escapeLikePattern(normalized))
      .maybeSingle();

    if (error) return false;
    return Boolean(data?.email);
  } catch {
    return false;
  }
}

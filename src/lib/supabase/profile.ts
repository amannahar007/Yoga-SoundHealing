import type { User } from "@supabase/supabase-js";
import { logError } from "@/lib/logger";
import { escapeLikePattern } from "@/lib/security/sql-like";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { ProfileRow } from "@/lib/supabase/types";

export async function syncUserProfileAndMemberLink(
  user: User
): Promise<ProfileRow | null> {
  const service = getSupabaseServiceClient();
  const normalizedEmail = user.email?.trim().toLowerCase() || null;
  const normalizedPhone = user.phone?.trim() || null;
  const metaName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";

  const { data: existing, error: fetchErr } = await service
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchErr) {
    logError("profile_sync_fetch_failed", fetchErr);
  }

  let profile = (existing as ProfileRow | null) ?? null;

  if (!profile) {
    const { data: inserted, error: insertErr } = await service
      .from("profiles")
      .upsert(
        {
          id: user.id,
          full_name: metaName,
          email: normalizedEmail,
          phone: normalizedPhone,
        },
        { onConflict: "id" }
      )
      .select("*")
      .maybeSingle();

    if (insertErr) {
      logError("profile_sync_insert_failed", insertErr, { code: insertErr.code });
    } else if (inserted) {
      profile = inserted as ProfileRow;
    }
  } else {
    const patch: Record<string, unknown> = {};
    if (normalizedEmail && profile.email !== normalizedEmail) {
      patch.email = normalizedEmail;
    }
    if (normalizedPhone && profile.phone !== normalizedPhone) {
      patch.phone = normalizedPhone;
    }
    if (!profile.full_name && metaName) {
      patch.full_name = metaName;
    }

    if (Object.keys(patch).length > 0) {
      const { data: updated, error: updateErr } = await service
        .from("profiles")
        .update(patch)
        .eq("id", user.id)
        .select("*")
        .maybeSingle();

      if (updateErr) {
        logError("profile_sync_update_failed", updateErr, { code: updateErr.code });
      } else if (updated) {
        profile = updated as ProfileRow;
      }
    }
  }

  if (normalizedEmail) {
    const { error: linkErr } = await service
      .from("members")
      .update({ user_id: user.id })
      .ilike("email", escapeLikePattern(normalizedEmail))
      .is("user_id", null);

    if (linkErr) {
      logError("members_user_id_link_failed", linkErr, { code: linkErr.code });
    }

    const { error: enquiryLinkErr } = await service
      .from("enquiries")
      .update({ user_id: user.id })
      .ilike("email", escapeLikePattern(normalizedEmail))
      .is("user_id", null);

    if (
      enquiryLinkErr &&
      enquiryLinkErr.code !== "PGRST205" &&
      enquiryLinkErr.code !== "42P01"
    ) {
      logError("enquiries_user_id_link_failed", enquiryLinkErr, {
        code: enquiryLinkErr.code,
      });
    }
  }

  return profile;
}

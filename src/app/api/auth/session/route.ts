import { NextResponse } from "next/server";
import { logError } from "@/lib/logger";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { syncUserProfileAndMemberLink } from "@/lib/supabase/profile";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function resolveSessionResponse() {
  const headers = { "Cache-Control": "no-store, private, max-age=0" };

  try {
    if (!getSupabasePublicConfig()) {
      return NextResponse.json({ signedIn: false }, { status: 200, headers });
    }

    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ signedIn: false }, { status: 200, headers });
    }

    const profile = await syncUserProfileAndMemberLink(user);
    const isAdmin = await isAllowlistedAdmin(user.email);

    return NextResponse.json(
      {
        signedIn: true,
        user: {
          id: user.id,
          email: user.email ?? null,
          phone: user.phone ?? null,
        },
        profile,
        isAdmin,
      },
      { status: 200, headers }
    );
  } catch (err) {
    logError("auth_session_fetch_failed", err);
    return NextResponse.json(
      { signedIn: false, transientError: true },
      { status: 200, headers }
    );
  }
}

export async function GET() {
  return resolveSessionResponse();
}

export async function POST() {
  return resolveSessionResponse();
}

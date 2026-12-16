import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import {
  applyPersistentCookieOptions,
  getPersistentBrowserCookieOptions,
} from "@/lib/supabase/cookies";

export async function getSupabaseServerClient() {
  const cfg = getSupabasePublicConfig();
  if (!cfg) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(cfg.url, cfg.key, {
    cookieOptions: getPersistentBrowserCookieOptions(),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, applyPersistentCookieOptions(value, options));
          }
        } catch {
          // Called from a Server Component where mutating cookies is a no-op;
          // src/middleware.ts handles session refresh cookie writes on requests.
        }
      },
    },
  });
}

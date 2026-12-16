import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getPersistentBrowserCookieOptions } from "@/lib/supabase/cookies";

export function getSupabaseBrowserClient() {
  const cfg = getSupabasePublicConfig();
  if (!cfg) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable."
    );
  }

  return createBrowserClient(cfg.url, cfg.key, {
    cookieOptions: getPersistentBrowserCookieOptions(),
  });
}

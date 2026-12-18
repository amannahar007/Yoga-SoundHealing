import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import {
  requiresProtectedAuth,
  shouldRefreshSessionInMiddleware,
} from "@/lib/supabase/middleware-helpers";
import {
  applyPersistentCookieOptions,
  getPersistentBrowserCookieOptions,
} from "@/lib/supabase/cookies";
import {
  getPostLaunchNetlifyRedirectUrl,
  shouldNoIndexSite,
} from "@/lib/indexing";

const PROTECTED_PREFIXES = ["/account", "/checkout", "/admin"];

function requiresAuthentication(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function withIndexingHeaders(
  response: NextResponse,
  requestHost: string | null | undefined
): NextResponse {
  if (shouldNoIndexSite(requestHost)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requestHost =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    request.nextUrl.hostname;

  if (request.method === "GET" || request.method === "HEAD") {
    const redirectTarget = getPostLaunchNetlifyRedirectUrl({
      host: requestHost,
      pathname,
      search,
    });
    if (redirectTarget) {
      return NextResponse.redirect(redirectTarget, { status: 301 });
    }
  }

  const cfg = getSupabasePublicConfig();
  if (!cfg) {
    return withIndexingHeaders(NextResponse.next({ request }), requestHost);
  }

  const requestCookies = request.cookies.getAll();

  if (!shouldRefreshSessionInMiddleware(pathname, requestCookies)) {
    if (requiresProtectedAuth(pathname)) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      const nextTarget = `${pathname}${search}`;
      redirectUrl.search = "";
      redirectUrl.searchParams.set("next", nextTarget);
      return withIndexingHeaders(NextResponse.redirect(redirectUrl), requestHost);
    }
    return withIndexingHeaders(NextResponse.next({ request }), requestHost);
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(cfg.url, cfg.key, {
    cookieOptions: getPersistentBrowserCookieOptions(),
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        supabaseResponse = NextResponse.next({
          request,
        });
        for (const { name, value, options } of cookiesToSet) {
          supabaseResponse.cookies.set(
            name,
            value,
            applyPersistentCookieOptions(value, options)
          );
        }
      },
    },
  });

  // Always call getUser() immediately to validate and refresh expiring session tokens.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && requiresAuthentication(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    const redirectResponse = NextResponse.redirect(loginUrl);
    for (const cookie of supabaseResponse.cookies.getAll()) {
      redirectResponse.cookies.set(cookie);
    }
    return withIndexingHeaders(redirectResponse, requestHost);
  }

  return withIndexingHeaders(supabaseResponse, requestHost);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|favicon-32x32\\.png|apple-touch-icon\\.png|icon-192\\.png|icon-512\\.png|og-image\\.png|site\\.webmanifest|brand/|founder/|products/|api/cron/|api/health|healthz|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2)$).*)",
  ],
};

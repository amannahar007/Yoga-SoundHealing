import type { CookieOptions } from "@supabase/ssr";

/**
 * 400 days in seconds (maximum persistent cookie lifetime allowed by modern browsers).
 */
export const LONG_SESSION_MAX_AGE = 34560000;

export function getPersistentBrowserCookieOptions(
  isProduction = process.env.NODE_ENV === "production"
): CookieOptions {
  return {
    maxAge: LONG_SESSION_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure: isProduction,
  };
}

export function applyPersistentCookieOptions(
  value: string,
  options?: CookieOptions,
  isProduction = process.env.NODE_ENV === "production"
): CookieOptions {
  const isDeletion =
    value === "" || (typeof options?.maxAge === "number" && options.maxAge <= 0);

  if (isDeletion) {
    return {
      ...options,
      path: "/",
      sameSite: "lax",
      secure: isProduction,
      maxAge: 0,
    };
  }

  return {
    ...options,
    maxAge: LONG_SESSION_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure: isProduction,
  };
}

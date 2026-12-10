"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import type { ProfileRow } from "@/lib/supabase/types";

export interface AuthUserSummary {
  id: string;
  email: string | null;
  phone: string | null;
}

interface AuthContextValue {
  user: AuthUserSummary | null;
  profile: ProfileRow | null;
  isAdmin: boolean;
  loading: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  refreshSession: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) {
        // Never wipe local auth state on transient HTTP failures
        return;
      }
      const data = (await res.json()) as {
        signedIn?: boolean;
        transientError?: boolean;
        user?: AuthUserSummary;
        profile?: ProfileRow | null;
        isAdmin?: boolean;
      };
      if (data.transientError) {
        return;
      }
      if (data.signedIn && data.user) {
        setUser(data.user);
        setProfile(data.profile ?? null);
        setIsAdmin(Boolean(data.isAdmin));
      } else {
        setUser(null);
        setProfile(null);
        setIsAdmin(false);
      }
    } catch {
      // Transient network errors never call signOut or force logout
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();

    if (!getSupabasePublicConfig()) {
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        setUser(null);
        setProfile(null);
        setIsAdmin(false);
        return;
      }
      if (
        (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") &&
        session?.user
      ) {
        void refreshSession();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshSession]);

  /**
   * Explicit user-initiated logout only. Never called automatically by effects or errors.
   */
  const signOut = useCallback(async () => {
    if (getSupabasePublicConfig()) {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    window.location.href = "/";
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isAdmin,
      loading,
      refreshSession,
      signOut,
    }),
    [user, profile, isAdmin, loading, refreshSession, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

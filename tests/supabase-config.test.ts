import { afterEach, describe, expect, it } from "vitest";
import {
  getSupabasePublicConfig,
  getSupabaseServiceConfig,
} from "../src/lib/supabase/config";

describe("Supabase environment key resolution", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("supports NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and legacy ANON_KEY", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_123";

    expect(getSupabasePublicConfig()).toEqual({
      url: "https://example.supabase.co",
      key: "sb_publishable_123",
    });

    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "eyJ_legacy";
    expect(getSupabasePublicConfig()).toEqual({
      url: "https://example.supabase.co",
      key: "eyJ_legacy",
    });
  });

  it("supports SUPABASE_SERVICE_ROLE_KEY and SUPABASE_SECRET_KEY", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.SUPABASE_SECRET_KEY = "sb_secret_abc";

    expect(getSupabaseServiceConfig()).toEqual({
      url: "https://example.supabase.co",
      serviceKey: "sb_secret_abc",
    });
  });

  it("rejects publishable key passed as SUPABASE_SERVICE_ROLE_KEY", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_publishable_wrong";
    expect(() => getSupabaseServiceConfig()).toThrow(/sb_publishable_/);
  });
});

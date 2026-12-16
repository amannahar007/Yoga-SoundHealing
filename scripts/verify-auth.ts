import "dotenv/config";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();

  if (!url || !anonKey || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, or SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  const service = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const testEmail = `staging-auth-${Date.now()}@example.com`;
  let createdUserId: string | null = null;

  try {
    // 1. Create / verify user once via generateLink magiclink token_hash (no inbox required)
    const link1 = await service.auth.admin.generateLink({
      type: "magiclink",
      email: testEmail,
    });
    assert.ifError(link1.error);
    const tokenHash1 = link1.data?.properties?.hashed_token;
    const verificationType1 = link1.data?.properties?.verification_type ?? "magiclink";
    assert.ok(tokenHash1, "Expected hashed_token on first login");

    const login1 = await client.auth.verifyOtp({
      token_hash: tokenHash1,
      type: verificationType1 as "magiclink" | "signup" | "email",
    });
    assert.ifError(login1.error);
    assert.ok(login1.data.user?.id, "Expected user id after first verifyOtp");
    createdUserId = login1.data.user.id;

    // Confirm trigger created public.profiles row linked by exact id
    const { data: profile1, error: profileErr1 } = await service
      .from("profiles")
      .select("id, email, full_name")
      .eq("id", createdUserId)
      .single();
    assert.ifError(profileErr1);
    assert.equal(profile1.id, createdUserId);
    assert.equal(profile1.email, testEmail);

    // Save profile full_name simulating onboarding
    const { error: updateNameErr } = await service
      .from("profiles")
      .update({ full_name: "Staging Verify User" })
      .eq("id", createdUserId);
    assert.ifError(updateNameErr);

    // 2. Sign out and verify session cleared
    const signOutRes = await client.auth.signOut();
    assert.ifError(signOutRes.error);

    // 3. Log in again with the exact same email -> must keep identical user id & data
    const link2 = await service.auth.admin.generateLink({
      type: "magiclink",
      email: testEmail,
    });
    assert.ifError(link2.error);
    const tokenHash2 = link2.data?.properties?.hashed_token;
    const verificationType2 = link2.data?.properties?.verification_type ?? "magiclink";
    assert.ok(tokenHash2, "Expected hashed_token on second login");

    const login2 = await client.auth.verifyOtp({
      token_hash: tokenHash2,
      type: verificationType2 as "magiclink" | "signup" | "email",
    });
    assert.ifError(login2.error);
    assert.equal(
      login2.data.user?.id,
      createdUserId,
      "Re-login with same email must preserve exact permanent auth.users.id"
    );

    const { data: profile2, error: profileErr2 } = await service
      .from("profiles")
      .select("id, full_name, email")
      .eq("id", createdUserId)
      .single();
    assert.ifError(profileErr2);
    assert.equal(profile2.full_name, "Staging Verify User");

    console.log(
      JSON.stringify({
        ok: true,
        permanentUserId: createdUserId,
        email: testEmail,
        profilePersisted: true,
      })
    );
  } finally {
    if (createdUserId) {
      await service.from("profiles").delete().eq("id", createdUserId);
      await service.auth.admin.deleteUser(createdUserId);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

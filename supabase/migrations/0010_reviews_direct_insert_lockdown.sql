-- Security hardening (audit, Dec 2026)
--
-- Reviews are written ONLY by /api/reviews using the service role, after rate
-- limiting and an eligibility check. The old policy also let any signed-in user
-- insert rows straight through the public Supabase REST API, bypassing those
-- checks (flooding the moderation queue, spoofing author_name, forcing
-- verified = true). Remove direct client inserts; the app is unaffected.

drop policy if exists "Users can insert own pending reviews" on public.reviews;

-- Belt and braces: authenticated users have no business writing reviews directly.
revoke insert, update, delete on public.reviews from anon, authenticated;

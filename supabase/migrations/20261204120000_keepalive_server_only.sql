-- Keep-alive becomes server-only, like rate_limit_events.
--
-- The init migration let any signed-in user read public.keepalive (for a Settings display
-- that was never built; nothing reads it with a user session). This Supabase project is
-- shared across Tinker Arcade, and Sudoku turns on anonymous sign-in here: every anonymous
-- visitor is role `authenticated`, so that policy would let them read the table.
-- Only the secret key (service_role) touches it now: src/lib/data/keepalive.ts.

drop policy "signed-in users read the last ping" on public.keepalive;
revoke all on public.keepalive from authenticated;

# Phase 0 social: challenge links (?c=) (migration applied 2026-12-20; Edge Function NOT DEPLOYED)

Analytics are handled by GoatCounter (#239). This plan adds only no-account challenge links.
Files: migration.sql, rollback.sql, Edge Function supabase/functions/social/, client social.js + social-config.js.
Tests: node tools/social.pg.test.js (local Postgres), node tools/social-http.test.js, node tools/phase0-social.test.js.

## Go-live steps
Luke locked in Challenge a friend on Dec 20, 2026. Player profiles stay on hold.
1. Migration `phase0_social_challenge_links` was applied on project xhgrcbsshhpvmfwzjtmp. `social_runtime` exists with no password in git. Set that password outside git before the function can log in.
2. Deploy the function: supabase functions deploy social --no-verify-jwt (config.toml already has verify_jwt = false).
   Secrets: SOCIAL_DB_URL (session pooler, user social_runtime.xhgrcbsshhpvmfwzjtmp), SOCIAL_PUBLIC=on.
   Optional SOCIAL_ALLOWED_ORIGINS (defaults to the three site origins).
3. Smoke test: curl -H "Origin: https://dailydosetrivia.com" "https://xhgrcbsshhpvmfwzjtmp.supabase.co/functions/v1/social/challenge?c=ZZZZZZZ" -> 404 not_found.
4. Merge the PR, then flip CHALLENGE_ENABLED to true in social-config.js (bump its ?v= tag).
5. Optional: schedule select private.retain_social(); daily (pg_cron) so links expire after 30 days (challenge_get already hides them).

Rollback: set CHALLENGE_ENABLED to false (instant, client side), SOCIAL_PUBLIC off, then rollback.sql.

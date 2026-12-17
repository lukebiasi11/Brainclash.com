# Phase 0 social: usage counts + challenge links (DRAFT, NOT APPLIED, NOT DEPLOYED)

Files: migration.sql, rollback.sql, Edge Function supabase/functions/social/, client social.js + social-config.js.
Tests: node tools/social.pg.test.js (local Postgres), node tools/social-http.test.js, node tools/phase0-social.test.js.

## Go-live steps (each needs Luke's OK; privacy.html needs Lawyer sign-off first)
1. Apply migration.sql (Supabase SQL editor or apply_migration). Set a password for social_runtime outside git.
2. Deploy the function: supabase functions deploy social --no-verify-jwt (config.toml already has verify_jwt = false).
   Secrets: SOCIAL_DB_URL (session pooler, user social_runtime.xhgrcbsshhpvmfwzjtmp), SOCIAL_PUBLIC=on.
   Optional SOCIAL_ALLOWED_ORIGINS (defaults to the three site origins).
3. Smoke test: curl -H "Origin: https://dailydosetrivia.com" "https://xhgrcbsshhpvmfwzjtmp.supabase.co/functions/v1/social/challenge?c=ZZZZZZZ" → 404 not_found.
4. Merge the PR, then flip ANALYTICS_ENABLED and CHALLENGE_ENABLED to true in social-config.js (bump its ?v= tag).
5. Optional: schedule select private.retain_social(); daily (pg_cron) so links expire after 30 days (challenge_get already hides them).

Rollback: switches to false (instant, client side), SOCIAL_PUBLIC off, then rollback.sql.

## Reading the counts
select day_key, event, detail, n from private.usage_daily order by day_key desc, event, detail;
Share rate ≈ share / finish; challenge conversion ≈ challenge_finish / challenge_open; D1 ≈ return:d1 / previous day's finish.

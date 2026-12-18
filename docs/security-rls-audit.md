# Supabase RLS / grants baseline (read-only audit)

Project xhgrcbsshhpvmfwzjtmp, run Dec 17 2026 about 4:10 PM ET with read-only catalog queries
(pg_class, pg_policies, information_schema.role_table_grants / column_privileges, has_*_privilege, pg_namespace.nspacl, pg_default_acl).
Nothing was written. Baseline before adding any social tables.

## Tables in schema private (17)
attempts, board_agg, board_allow, board_phrase, board_post, board_rate, board_seed_config, board_seed_day, board_seed_name,
board_seed_viewer, board_term, day_agg, dedup, field_gate, rate_window, runs, technical_event
(plus sequence technical_event_id_seq).

| Check | Result |
|---|---|
| relrowsecurity on all 17 | **true on all 17** (relforcerowsecurity false, as usual; the table owner postgres bypasses) |
| RLS policies on private tables | **0 policies** on every table -> deny-all for every non-owner role |
| anon table privileges (any of SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER) | **0 of 18 relations** |
| authenticated table privileges | **0 of 18 relations** |
| Column-level grants to anon/authenticated/PUBLIC | **none** |
| Table grants on private.* to anyone | only postgres (owner); service_role has none either |
| Default ACLs on private / global | **none** |
| Schema USAGE on private | postgres (UC), app_writer, board_runtime, board_retention, **anon, authenticated**, service_role (U only). No one but postgres has CREATE. field_runtime has no USAGE. |
| Functions in private executable by anon/authenticated | only private.collection_status_row (security definer), which backs the intentional public view public.collection_status (security_invoker = true, 3 boolean columns) |
| Security-definer functions in private | 25, all pin search_path (0 without it). Execute is limited to board_runtime (9 board_* entry points), app_writer (consume_rate, day_snapshot, finish_run, start_run), board_retention (retain_board_names), service_role (collection_status_row); the rest are ungranted helpers |
| Login roles | board_runtime, board_retention, field_runtime: login, noinherit, no BYPASSRLS. service_role: BYPASSRLS (Supabase default) |
| public schema | only the view collection_status |

## Findings
1. **Pass:** RLS is on for all 17 private tables, there are no policies, and anon/authenticated hold zero table, column or sequence privileges. The RLS advisor notices ("RLS enabled, no policy") are expected for this deny-all design.
2. **Info (expected):** anon and authenticated have USAGE on schema private. That is needed because public.collection_status is a security_invoker view that calls private.collection_status_row(), so the caller must be able to resolve the schema. With zero table/sequence privileges, EXECUTE on only that one function, and private not in the exposed API schemas, USAGE exposes nothing else. Keep it; new social objects revoke everything from anon/authenticated explicitly.
3. **Info:** service_role keeps BYPASSRLS (platform default). No Edge Function uses the service-role key; each uses its own noinherit login role.

## What the Phase 0 plan adds (supabase/plans/phase0-social, not applied)
Analytics are handled by GoatCounter (#239), so no usage-count table is added.
- private.challenges, private.social_rate: RLS on, no policies, revoke all from public/anon/authenticated.
- New login role social_runtime (noinherit, no password in git) with USAGE on private and EXECUTE on only challenge_create, challenge_get, retain_social. No table privileges.
- tools/social.pg.test.js checks all of this against a local Postgres with every migration applied.

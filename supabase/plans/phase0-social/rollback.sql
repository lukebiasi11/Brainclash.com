-- Rollback for supabase/plans/phase0-social/migration.sql. Removes only what that file added.
begin;
drop function if exists private.retain_social();
drop function if exists private.challenge_get(text);
drop function if exists private.challenge_create(text, date, text, int[]);
drop function if exists private.challenge_new_code();
drop function if exists private.usage_record(text, date, text);
drop function if exists private.social_day_ok(date);
drop function if exists private.social_bump(text, interval, int);
drop table if exists private.social_rate;
drop table if exists private.challenges;
drop table if exists private.usage_daily;
revoke usage on schema private from social_runtime;
drop role if exists social_runtime;
commit;

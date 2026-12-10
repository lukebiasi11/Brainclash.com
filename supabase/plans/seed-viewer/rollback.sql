-- Undo for seed-viewer/migration.sql (NOT APPLIED). Drops only what that migration adds.
begin;
drop function if exists private.board_seed_view(uuid, date, text);
drop table if exists private.board_seed_viewer;
commit;

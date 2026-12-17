// Board filler (seeded) rows: supabase/plans/board-seed/*.sql against a throwaway local Postgres.
// Uses PGHOST/PGPORT/PGUSER from the environment (for example PGHOST=/tmp PGPORT=54329 PGUSER=postgres).
// pg_cron is not needed here; the tick and plan functions are called directly.
const { execFileSync } = require("child_process");
const path = require("path");
const root = path.join(__dirname, "..");
const db = "bc_board_seed";
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : JSON.stringify(extra)); } else console.log("ok", name); };
const psql = (database, args, input) => execFileSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-d", database, ...args], { encoding: "utf8", input });
const q = sql => psql(db, ["-t", "-A", "-c", sql]).trim();
const file = f => psql(db, ["-f", f]);

psql("postgres", ["-c", "drop database if exists " + db]);
psql("postgres", ["-c", "create database " + db]);
for (const role of ["anon", "authenticated", "service_role"]) {
  psql(db, ["-c", `do $$ begin if not exists (select 1 from pg_roles where rolname = '${role}') then create role ${role}; end if; end $$`]);
}
psql(db, ["-c", "create schema private"]);
const stub = require("fs").readFileSync(path.join(__dirname, "board-seed-stub.sql"), "utf8").replace(/^create role[^\n]*\n/m, "").replace(/^create schema private;\n/m, "");
psql(db, [], stub);
q(`insert into private.board_post (day_key, auth_uid, display_name, scores, total, posted_at) values
  (current_date, gen_random_uuid(), 'Megan Ross', '{700,600,600,500,600}', 3000, now() - interval '1 hour');
  insert into private.runs select gen_random_uuid(), day_key, scores, total, posted_at, auth_uid from private.board_post;
  insert into private.day_agg values (current_date, 1, 3000, '{700,600,600,500,600}', '{0,0,0,0,0,0,1,0,0,0}');
  insert into private.board_agg values (current_date, 1, 3000, '{700,600,600,500,600}');`);
const before = q("select (select count(*) from private.runs)||'/'||(select sum_total from private.day_agg)||'/'||(select n from private.board_agg)");

file(path.join(root, "supabase/plans/board-seed/migration.sql"));
t("disabled by default: tick does nothing", q("select private.board_seed_tick()->>'enabled'") === "false");
t("disabled: plan inserts nothing", q("select private.board_seed_plan((timezone('America/New_York', now()))::date)") === "0");

q("update private.board_seed_config set enabled = true, start_day = (timezone('America/New_York', now()))::date - 1 where id");
const day = q("select (timezone('America/New_York', now()))::date");
const early = q(`select private.board_seed_plan('${day}', ('${day}'::date + time '06:00') at time zone 'America/New_York')`);
t("full-day plan inserts 20 rows", early === "20", early);
t("config refuses a cap of 4,000 or more", (() => { try { q("update private.board_seed_config set max_total = 4000 where id"); return false; } catch (e) { return true; } })());
t("plan is idempotent", q(`select private.board_seed_plan('${day}', ('${day}'::date + time '06:00') at time zone 'America/New_York')`) === "0");
t("totals stay in 1..3950 and split adds up", q("select count(*) from private.board_post where seeded and (total > 3950 or total < 1 or total <> scores[1]+scores[2]+scores[3]+scores[4]+scores[5])") === "0");
// 40 more days: about 70-75% of filler totals sit under 3,000, a few are very low, none reach 4,000.
for (let i = 0; i < 40; i++) q(`select private.board_seed_plan('2030-01-01'::date + ${i}, (('2030-01-01'::date + ${i}) + time '06:00') at time zone 'America/New_York')`);
const dist = q("select count(*)||'/'||round((count(*) filter (where total < 3000))::numeric / count(*), 2)||'/'||(count(*) filter (where total < 700))||'/'||max(total)||'/'||min(total) from private.board_post where seeded and day_key >= '2030-01-01'").split("/").map(Number);
t("about 70-75% of filler totals are under 3,000", dist[1] >= 0.66 && dist[1] <= 0.8, dist);
t("a few very low, none at or above 4,000", dist[2] >= 20 && dist[3] <= 3950 && dist[4] >= 300, dist);
q("delete from private.board_post where seeded and day_key >= '2030-01-01'; delete from private.board_seed_day where day_key >= '2030-01-01'");
// Luke, Dec 17 2026: filler bots never score 1,000 on World Rush (scores[1] capped at 965).
t("filler World Rush never above 965", q("select count(*) from private.board_post where seeded and scores[1] > 965") === "0",
  q("select max(scores[1]) from private.board_post where seeded"));
t("split never returns World Rush above 965, even for top totals", q("select count(*) from generate_series(1, 20000) g cross join lateral (select private.board_seed_split(3950 - (g % 3000)) s) x where s is null or s[1] > 965 or s[1]+s[2]+s[3]+s[4]+s[5] <> 3950 - (g % 3000)") === "0");
t("Time Warp moves in 100s", q("select count(*) from private.board_post where seeded and scores[2] % 100 <> 0") === "0");
t("no repeated name today", q(`select count(*) from (select lower(display_name) from private.board_post where day_key='${day}' group by 1 having count(*) > 1) x`) === "0");
t("never a real player's name", q("select count(*) from private.board_post where seeded and lower(display_name) = 'megan ross'") === "0");
t("times sit between 7:00 AM and 11:45 PM ET", q(`select count(*) from private.board_post where seeded and (posted_at < ('${day}'::date + time '07:00') at time zone 'America/New_York' or posted_at > ('${day}'::date + time '23:45') at time zone 'America/New_York')`) === "0");
t("aggregates, runs and day_agg untouched", q("select (select count(*) from private.runs)||'/'||(select sum_total from private.day_agg)||'/'||(select n from private.board_agg)") === before);

// Hold every filler row in the future, then make two visible: one above the real player, one below.
q("update private.board_post set posted_at = now() + interval '1 hour' where seeded");
q(`with a as (select id from private.board_post where seeded order by posted_at limit 2)
   update private.board_post p set posted_at = now() - interval '5 minutes',
     scores = case when p.id = (select min(id::text)::uuid from a) then '{800,800,800,800,700}'::int[] else '{100,100,100,100,100}'::int[] end,
     total = case when p.id = (select min(id::text)::uuid from a) then 3900 else 500 end
   where p.id in (select id from a)`);
const pub = JSON.parse(q(`select private.board_public('${day}', 'overall')`));
t("public list shows only due filler rows", pub.total === 3 && pub.real_total === 1, pub);
const me = JSON.parse(q(`select private.board_me('${day}', 'overall', (select id from private.board_post where display_name = 'Megan Ross'))`));
t("board rank counts visible filler, real_rank does not", me.rank === 2 && me.total === 3 && me.real_rank === 1 && me.real_total === 1, me);
const adm = JSON.parse(q(`select private.board_admin_list('${day}')`));
t("admin list marks filler and upcoming rows", adm.rows.filter(r => r.seeded).length === 20 && adm.rows.filter(r => r.upcoming).length === 18, adm.rows.length);

// A real player takes a filler name: the tick renames the filler row.
const taken = q("select display_name from private.board_post where seeded order by posted_at desc limit 1");
q(`insert into private.board_post (day_key, auth_uid, display_name, scores, total) values ('${day}', gen_random_uuid(), upper('${taken.replace(/'/g, "''")}'), '{100,100,100,100,100}', 500)`);
const tick = JSON.parse(q("select private.board_seed_tick()"));
t("tick renames a clashing filler row", tick.renamed === 1, tick);

q("update private.board_seed_config set enabled = false where id");
const off = JSON.parse(q(`select private.board_public('${day}', 'overall')`));
t("kill switch hides every filler row", off.total === off.real_total && off.total === 2, off);

file(path.join(root, "supabase/plans/board-seed/rollback.sql"));
t("rollback keeps real rows and drops filler", q("select count(*) from private.board_post") === "2");
t("rollback restores board_public shape", JSON.parse(q(`select private.board_public('${day}', 'overall')`)).real_total === undefined);

psql("postgres", ["-c", "drop database if exists " + db]);
if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("board-seed.pg.test.js: all pass");

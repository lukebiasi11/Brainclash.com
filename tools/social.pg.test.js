// Local Postgres only (sudo -u postgres psql). No Supabase project, secret, or network.
// Applies every migration, then the Phase 0 social plan, and checks the deny-all posture and the four entry points.
const { execFileSync } = require("child_process");
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const db = "bc_social_local";
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra || ""); } else console.log("ok", name); };
const psql = (database, args, input) => execFileSync("sudo", ["-u", "postgres", "psql", "-v", "ON_ERROR_STOP=1", "-d", database, ...args], { encoding: "utf8", input, maxBuffer: 8 << 20, stdio: ["pipe", "pipe", "pipe"] });
const q = sql => psql(db, ["-q", "-t", "-A", "-c", sql]).trim().split("\n").filter(Boolean).pop();
const j = sql => JSON.parse(q(sql));
psql("postgres", ["-q", "-c", "drop database if exists " + db]);
psql("postgres", ["-q", "-c", "create database " + db]);
const migs = fs.readdirSync(path.join(root, "supabase/migrations")).filter(n => n.endsWith(".sql")).sort();
for (const f of migs) psql(db, ["-q", "-f", path.join(root, "supabase/migrations", f)]);
const plan = path.join(root, "supabase/plans/phase0-social/migration.sql");
psql(db, ["-q", "-f", plan]);
psql(db, ["-q", "-f", plan]); // idempotent re-run
const today = "(timezone('America/New_York', now()))::date";
const A = "'" + "a".repeat(32) + "'", B = "'" + "b".repeat(32) + "'";

t("RLS on for the three new tables", q("select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='private' and c.relname in ('usage_daily','challenges','social_rate') and c.relrowsecurity") === "3");
t("no policies on the new tables", q("select count(*) from pg_policies where schemaname='private' and tablename in ('usage_daily','challenges','social_rate')") === "0");
for (const role of ["anon", "authenticated"]) {
  t(role + " has no table privilege on the new tables", q("select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='private' and c.relname in ('usage_daily','challenges','social_rate') and has_table_privilege('" + role + "', c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')") === "0");
  t(role + " cannot execute any new function", q("select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' and p.proname in ('social_bump','social_day_ok','challenge_new_code','usage_record','challenge_create','challenge_get','retain_social') and has_function_privilege('" + role + "', p.oid, 'EXECUTE')") === "0");
}
t("social_runtime executes exactly the four security-definer entry points", q("select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' and p.prosecdef and has_function_privilege('social_runtime', p.oid, 'EXECUTE')") === "challenge_create,challenge_get,retain_social,usage_record");
t("social_runtime has no direct table privilege", q("select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='private' and c.relkind='r' and has_table_privilege('social_runtime', c.oid, 'SELECT,INSERT,UPDATE,DELETE')") === "0");
t("social_runtime is noinherit and cannot bypass RLS", q("select rolinherit::text || ',' || rolbypassrls::text from pg_roles where rolname='social_runtime'") === "false,false");

const c1 = j("select private.challenge_create(" + A + ", " + today + ", 'Luke', '{820,760,700,810,760}')::text");
t("create returns a 7-char code", c1.ok === true && /^[0-9A-HJKMNP-TV-Z]{7}$/.test(c1.code), JSON.stringify(c1));
const c2 = j("select private.challenge_create(" + A + ", " + today + ", 'Luke', '{820,760,700,810,761}')::text");
t("same browser and day keeps its code and updates the score", c2.code === c1.code && q("select score from private.challenges where code='" + c1.code + "'") === "3851");
const g = j("select private.challenge_get('" + c1.code + "')::text");
t("get returns only day, name, score, scores", g.ok === true && g.name === "Luke" && g.score === 3851 && g.scores.length === 5 && JSON.stringify(Object.keys(g).sort()) === JSON.stringify(["day", "name", "ok", "score", "scores"]), JSON.stringify(g));
t("get never returns the challenger id", !JSON.stringify(g).includes("aaaa"));
t("unknown code is not_found", j("select private.challenge_get('ZZZZZZZ')::text").error === "not_found");
t("bad code shape is not_found", j("select private.challenge_get('drop table')::text").error === "not_found");
t("old day rejected", j("select private.challenge_create(" + B + ", '2020-01-01', null, '{1,2,3,4,5}')::text").error === "invalid_input");
t("score over 1000 rejected", j("select private.challenge_create(" + B + ", " + today + ", null, '{1,2,3,4,1001}')::text").error === "invalid_input");
t("4 scores rejected", j("select private.challenge_create(" + B + ", " + today + ", null, '{1,2,3,4}')::text").error === "invalid_input");
t("bad challenger rejected", j("select private.challenge_create('nope', " + today + ", null, '{1,2,3,4,5}')::text").error === "invalid_input");
const blank = j("select private.challenge_create(" + B + ", " + today + ", '', '{100,100,100,100,100}')::text");
t("blank name is stored as null", blank.ok && j("select private.challenge_get('" + blank.code + "')::text").name === null);
const C = "'" + "c".repeat(32) + "'";
const rude = j("select private.challenge_create(" + C + ", " + today + ", 'fuck', '{100,100,100,100,100}')::text");
t("a name the board filter rejects is stored as null", rude.ok && j("select private.challenge_get('" + rude.code + "')::text").name === null);
let limited = null;
const D1 = "'" + "e".repeat(32) + "'";
for (let i = 0; i < 21; i++) limited = j("select private.challenge_create(" + D1 + ", " + today + ", null, '{1,1,1,1,1}')::text");
t("per-browser rate limit after 20 creates an hour", limited.error === "rate_limited", JSON.stringify(limited));

t("usage_record counts", j("select private.usage_record('share', " + today + ", 'copy')::text").ok === true && j("select private.usage_record('share', " + today + ", 'copy')::text").ok === true && q("select n from private.usage_daily where event='share' and detail='copy'") === "2");
t("unknown event rejected", j("select private.usage_record('pageview', " + today + ", '')::text").error === "invalid_input");
t("free-text detail is dropped to ''", j("select private.usage_record('finish', " + today + ", 'Luke Biasi')::text").ok && q("select count(*) from private.usage_daily where event='finish' and detail=''") === "1");
t("usage_daily has no id or ip column", q("select string_agg(column_name, ',' order by ordinal_position) from information_schema.columns where table_schema='private' and table_name='usage_daily'") === "day_key,event,detail,n,updated_at");
q("update private.challenges set created_at = now() - interval '31 days' where code = '" + blank.code + "'");
t("expired challenge is hidden", j("select private.challenge_get('" + blank.code + "')::text").error === "not_found");
t("retention removes expired challenges", q("select private.retain_social()") === "1");
psql(db, ["-q", "-f", path.join(root, "supabase/plans/phase0-social/rollback.sql")]);
t("rollback removes the tables", q("select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='private' and c.relname in ('usage_daily','challenges','social_rate')") === "0");
t("rollback leaves board tables", q("select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='private' and c.relname='board_post'") === "1");
psql("postgres", ["-q", "-c", "drop database if exists " + db]);
console.log(bad ? bad + " failed" : "all social pg checks passed");
process.exit(bad ? 1 : 0);

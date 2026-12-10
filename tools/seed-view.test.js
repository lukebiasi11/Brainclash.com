// node tools/seed-view.test.js — owner-only "bot / real" tags, edge handler only. No hosted project.
const path = require("path");
const { pathToFileURL } = require("url");
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra || ""); } else console.log("ok", name); };
const origin = "https://dailydosetrivia.com";
const owner = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const seededIds = ["33333333-3333-4333-8333-333333333333"];
const req = (pathname, { method = "GET", headers = {}, search = "" } = {}) =>
  new Request("http://local" + pathname + search, { method, headers: { origin, ...headers } });

(async () => {
  const { createBoardHandler, PUBLIC_ORIGINS } = await import(pathToFileURL(path.join(__dirname, "../supabase/functions/leaderboard/handler.js")).href);
  const calls = [];
  let missingFn = false;
  const db = { async call(name, args) {
    calls.push({ name, args });
    if (name === "board_consume_rate") return { ok: true };
    if (name === "board_seed_view") {
      if (missingFn) return { ok: false, error: "db_unavailable" };
      if (args[0] === owner) return { ok: true, allowed: true, seeded: seededIds };
      return { ok: true, allowed: false };
    }
    return { ok: true };
  } };
  const claims = async (jwt) => ({ data: { claims: { role: "authenticated", is_anonymous: true, sub: jwt === "owner-jwt" ? owner : other } } });
  const h = createBoardHandler({ publicBoard: "on", operatorKey: "op", allowedOrigins: PUBLIC_ORIGINS, db, getClaims: claims });
  const q = "?day=2026-12-10&section=overall";

  let r = await h(req("/leaderboard/seed-view", { search: q, headers: { "x-board-viewer": "owner-jwt" } }));
  let b = await r.json();
  t("allowlisted device gets filler ids", r.status === 200 && b.allowed === true && JSON.stringify(b.seeded) === JSON.stringify(seededIds), b);

  r = await h(req("/leaderboard/seed-view", { search: q, headers: { "x-board-viewer": "someone-else" } }));
  b = await r.json();
  t("other device: allowed false, no ids", r.status === 200 && b.allowed === false && !("seeded" in b), b);

  r = await h(req("/leaderboard/seed-view", { search: q }));
  b = await r.json();
  t("no sign-in: allowed false, no ids", r.status === 200 && b.allowed === false && !("seeded" in b), b);

  missingFn = true;
  r = await h(req("/leaderboard/seed-view", { search: q, headers: { "x-board-viewer": "owner-jwt" } }));
  b = await r.json();
  t("migration not applied: allowed false, no error", r.status === 200 && b.allowed === false, b);
  missingFn = false;

  r = await h(req("/leaderboard/seed-view", { search: q, headers: { origin: "https://evil.example", "x-board-viewer": "owner-jwt" } }));
  t("foreign origin denied", r.status === 403);

  r = await h(req("/leaderboard/seed-view", { method: "OPTIONS" }));
  t("preflight allows x-board-viewer", /x-board-viewer/.test(r.headers.get("access-control-allow-headers") || ""));

  r = await h(req("/leaderboard/seed-view", { search: "?day=bad" }));
  t("bad day rejected", r.status === 400);
  console.log(bad ? bad + " failed" : "all passed");
  process.exit(bad ? 1 : 0);
})();

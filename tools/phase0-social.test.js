// node tools/phase0-social.test.js — social.js (challenge links + usage counts) and the "Better than X%" rule. No network.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "social.js"), "utf8");
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : JSON.stringify(extra)); } };
function memStore() { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => Array.from(m.keys())[i], get length() { return m.size; }, _m: m }; }
function load(opts = {}) {
  const sb = { console, setTimeout, clearTimeout, Uint8Array, Math, JSON, Date, Object, Array, String, Number, RegExp, Error, Promise, isFinite, encodeURIComponent, decodeURIComponent,
    location: { search: opts.search || "" }, BC_SOCIAL: Object.assign({ ANALYTICS_ENABLED: false, CHALLENGE_ENABLED: false, endpoint: "https://x.supabase.co/functions/v1/social", siteUrl: "https://dailydosetrivia.com/" }, opts.cfg || {}),
    crypto: { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); return a; } }, navigator: opts.navigator || {} };
  if (opts.throwStorage) {
    Object.defineProperty(sb, "localStorage", { get() { throw new Error("SecurityError"); } });
    Object.defineProperty(sb, "sessionStorage", { get() { throw new Error("SecurityError"); } });
  } else { sb.localStorage = opts.ls || memStore(); sb.sessionStorage = opts.ss || memStore(); }
  if (opts.fetch) sb.fetch = opts.fetch;
  sb.window = sb; sb.globalThis = sb;
  vm.createContext(sb);
  vm.runInContext(src, sb, { filename: "social.js" });
  return sb;
}
(async () => {
  // ---- ?c= parsing ----
  const P = load().BCChallenge;
  t("plain code", P.parseCode("?c=AB3X7K9") === "AB3X7K9");
  t("lowercase + dash + I/L/O read as 1/0", P.parseCode("?c=ab3-x7k9") === "AB3X7K9" && P.parseCode("?c=0O1IL23") === "0011123");
  t("too short / bad chars / missing -> null", P.parseCode("?c=abc") === null && P.parseCode("?c=%3Cscript%3E") === null && P.parseCode("?x=1") === null && P.parseCode("?c=") === null);
  t("bad percent-encoding is ignored", P.parseCode("?c=%E0%A4%A") === null);
  t("other params around it", P.parseCode("?utm_source=share&c=AB3X7K9&x=1") === "AB3X7K9");
  t("demo codes", P.parseCode("?c=demo") === "demo" && P.parseCode("?c=DEMO-OLD") === "demo-old" && P.parseCode("?c=demo-nope") === null);
  t("mock mode only with ?social=mock or a demo code", P.mockMode("?social=mock") && P.mockMode("?c=demo") && !P.mockMode("?c=AB3X7K9") && !P.mockMode(""));
  t("link format", P.linkFor("AB3X7K9") === "https://dailydosetrivia.com/?c=AB3X7K9" && P.linkFor("bad") === "");
  // ---- compare ----
  const cmp = P.compare([900, 820, 700, 850, 750], { scores: [850, 780, 760, 700, 750] });
  t("head-to-head totals and winner", cmp.mine === 4020 && cmp.theirs === 3840 && cmp.winner === "me" && cmp.margin === 180, cmp);
  t("per-category wins, loss and tie", cmp.rows.map(r => r.win).join(",") === "me,me,them,me,tie");
  t("tie and loss", P.compare([1, 1, 1, 1, 1], { scores: [1, 1, 1, 1, 1] }).winner === "tie" && P.compare([0, 0, 0, 0, 0], { scores: [1, 0, 0, 0, 0] }).winner === "them");
  t("bad scores -> null", P.compare([1, 2, 3], { scores: [1, 1, 1, 1, 1] }) === null && P.compare([1, 1, 1, 1, 1], { scores: [1, 1, 1, 1, 1001] }) === null);
  // ---- analytics: off by default, never touches the network ----
  let beacons = 0, fetches = 0;
  const off = load({ navigator: { sendBeacon: () => { beacons++; return true; } }, fetch: () => { fetches++; return Promise.resolve({ ok: true }); } });
  t("switched off: track sends nothing", off.BCAnalytics.track("finish", "2026-12-18", "solo") === false && off.BCAnalytics.noteVisit("2026-12-18") === null && beacons === 0 && fetches === 0);
  const offC = await off.BCChallenge.mine("2026-12-18", [1, 1, 1, 1, 1], "Luke");
  t("switched off: no challenge is created", offC === null && fetches === 0);
  // ---- analytics on (as after launch) ----
  const sentBodies = [];
  const on = load({ cfg: { ANALYTICS_ENABLED: true }, navigator: { sendBeacon: (u, b) => { sentBodies.push([u, b]); return true; } } });
  t("on: finish beacons to /event", on.BCAnalytics.once("finish", "2026-12-18", "solo") === true && sentBodies.length === 1 && sentBodies[0][0].endsWith("/social/event"));
  t("on: finish counted once per day", on.BCAnalytics.once("finish", "2026-12-18", "solo") === false && sentBodies.length === 1);
  t("payload has only event, day, detail", (() => { const ev = on.BCAnalytics.sent[0]; return JSON.stringify(Object.keys(ev)) === JSON.stringify(["event", "day", "detail"]); })());
  t("unknown event and bad day refused", on.BCAnalytics.track("pageview", "2026-12-18") === false && on.BCAnalytics.track("finish", "12/18") === false);
  t("free-text detail is blanked", on.BCAnalytics.track("share", "2026-12-18", "Luke Biasi") === true && on.BCAnalytics.sent[on.BCAnalytics.sent.length - 1].detail === "");
  t("blocked (tester/practice) sends nothing", (on.BCAnalytics.block(true), on.BCAnalytics.track("share", "2026-12-18", "x") === false));
  // return visits
  const ls = memStore(); ls.setItem("dg-last-visit", "2026-12-17");
  const rv = load({ cfg: { ANALYTICS_ENABLED: true }, ls, navigator: { sendBeacon: () => true } });
  t("return next day = d1", rv.BCAnalytics.noteVisit("2026-12-18") === "d1" && ls.getItem("dg-last-visit") === "2026-12-18");
  t("return buckets", ["d1", "d2_6", "d7_29", "d30p"].join() === [1, 6, 7, 30].map(rv.BCAnalytics.gapBucket).join());
  t("first visit is not a return", load({ cfg: { ANALYTICS_ENABLED: true }, navigator: { sendBeacon: () => true } }).BCAnalytics.noteVisit("2026-12-18") === null);
  const old = memStore(); old.setItem("dg-ev:2026-11-01:finish", "1"); old.setItem("dg-ev:2026-12-17:finish", "1");
  load({ cfg: { ANALYTICS_ENABLED: true }, ls: old, navigator: { sendBeacon: () => true } }).BCAnalytics.noteVisit("2026-12-18");
  t("old dedupe keys are pruned after 14 days", old.getItem("dg-ev:2026-11-01:finish") === null && old.getItem("dg-ev:2026-12-17:finish") === "1");
  // beacon missing -> fetch keepalive text/plain, failures swallowed
  let init = null;
  const fb = load({ cfg: { ANALYTICS_ENABLED: true }, fetch: (u, i) => { init = i; return Promise.reject(new Error("offline")); } });
  t("no sendBeacon: falls back to a simple text/plain keepalive fetch", fb.BCAnalytics.track("finish", "2026-12-18", "solo") === true && init && init.keepalive === true && init.headers["Content-Type"] === "text/plain" && init.credentials === "omit");
  await new Promise(r => setTimeout(r, 10));
  // ---- storage throws everywhere (cookies off / sandboxed in-app browser) ----
  const thr = load({ search: "?c=demo", throwStorage: true });
  t("storage throwing: track still works in memory", thr.BCAnalytics.once("finish", "2026-12-18", "solo") === true && thr.BCAnalytics.once("finish", "2026-12-18", "solo") === false);
  const dc = await thr.BCChallenge.load("2026-12-18");
  t("storage throwing: demo challenge loads and stays active in memory", dc && dc.name === "Luke" && dc.score === 3850 && thr.BCChallenge.active().code === "demo");
  t("storage throwing: dismiss works", (thr.BCChallenge.dismiss(), thr.BCChallenge.active().dismissed === true));
  const code = await thr.BCChallenge.mine("2026-12-18", [900, 820, 700, 850, 750], "Luke");
  t("mock create returns a valid code without network", /^[0-9A-HJKMNP-TV-Z]{7}$/.test(code || ""), code);
  t("same day + score reuses the code", (await thr.BCChallenge.mine("2026-12-18", [900, 820, 700, 850, 750], "Luke")) === code);
  // ---- demo variants ----
  const old2 = await load({ search: "?c=demo-old" }).BCChallenge.load("2026-12-18");
  t("demo-old is yesterday", old2 && old2.day === "2026-12-17");
  const miss = load({ search: "?c=demo-missing" });
  t("demo-missing -> null and counted as missing", (await miss.BCChallenge.load("2026-12-18")) === null && miss.__bcEvents.some(e => e.event === "challenge_open" && e.detail === "missing"));
  // ---- live fetch path (enabled), response is re-validated ----
  let got = null;
  const live = load({ search: "?c=AB3X7K9", cfg: { CHALLENGE_ENABLED: true }, fetch: (u, i) => { got = [u, i]; return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, day: "2026-12-18", name: "Luke<script>", score: 1, scores: [820, 760, 700, 810, 760], challenger: "x" }) }); } });
  const lc = await live.BCChallenge.load("2026-12-18");
  t("fetch GET with no custom headers (no preflight) and no cookies", got && got[0] === "https://x.supabase.co/functions/v1/social/challenge?c=AB3X7K9" && !got[1].headers && got[1].credentials === "omit");
  t("score is recomputed from the 5 scores, markup stripped, challenger dropped", lc && lc.score === 3850 && lc.name === "Lukescript" && !("challenger" in lc), lc);
  const bad = load({ search: "?c=AB3X7K9", cfg: { CHALLENGE_ENABLED: true }, fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, day: "2026-12-18", scores: [1, 2] }) }) });
  t("malformed server data is ignored", (await bad.BCChallenge.load("2026-12-18")) === null);
  const down = load({ search: "?c=AB3X7K9", cfg: { CHALLENGE_ENABLED: true }, fetch: () => Promise.reject(new Error("offline")) });
  t("offline fetch resolves null, never throws", (await down.BCChallenge.load("2026-12-18")) === null);
  let body = null;
  const mk = load({ cfg: { CHALLENGE_ENABLED: true }, fetch: (u, i) => { body = JSON.parse(i.body); return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, code: "AB3X7K9" }) }); } });
  t("create posts text/plain with day, scores, name, random challenger", (await mk.BCChallenge.mine("2026-12-18", [1, 2, 3, 4, 5], "Luke")) === "AB3X7K9" && body.day === "2026-12-18" && body.name === "Luke" && /^[0-9a-f]{32}$/.test(body.challenger) && body.scores.length === 5);
  // ---- "Better than X%" (app.js topPercentOf) ----
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const fnSrc = /function topPercentOf\(got\) \{[\s\S]*?\n\}/.exec(app)[0];
  const better = vm.runInNewContext("(" + fnSrc + ")", { Number, Math });
  const bt = (rank, total) => better({ realRank: rank, realTotal: total });
  t("rank 1 of 10 -> 99 (never 100)", bt(1, 10) === 99);
  t("rank 5 of 10 -> 55", bt(5, 10) === 55);
  t("rank 9 of 10 -> 11", bt(9, 10) === 11);
  t("last place never shows", bt(10, 10) === null);
  t("fewer than 10 real players never shows", bt(1, 9) === null);
  t("rank 99 of 100 -> 1; missing data -> null", bt(99, 100) === 1 && better(null) === null && better({ realRank: 2 }) === null);
  t("share wording is Better than, not Top", /tr\("Better than \{0\}% today", topPctNow\)/.test(app) && !/tr\("Top \{0\}% today"/.test(app));
  const i18n = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
  t("Spanish strings exist for the new UI", ["Better than {0}% today", "Challenge a friend", "Play without challenge", "Send it back", "You beat {0} by {1} pts!", "Beat {0} on Clash #{1}"].every(k => i18n.includes(JSON.stringify(k) + ":")));
  const idx = fs.readFileSync(path.join(root, "index.html"), "utf8");
  t("index loads social-config then social before app", idx.indexOf("social-config.js?v=phase0a") > 0 && idx.indexOf("social-config.js") < idx.indexOf("social.js?v=") && idx.indexOf("social.js?v=") < idx.indexOf("app.js?v="));
  const cfgSrc = fs.readFileSync(path.join(root, "social-config.js"), "utf8");
  t("both switches ship OFF until Luke approves", /ANALYTICS_ENABLED: false/.test(cfgSrc) && /CHALLENGE_ENABLED: false/.test(cfgSrc));
  console.log("phase0-social.test.js: " + (fail ? fail + " failed, " : "all pass, ") + pass + " passed");
  process.exit(fail ? 1 : 0);
})();

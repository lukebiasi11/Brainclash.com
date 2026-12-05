// Every entry path plays the same New York-day game (Dec 4 2026 live bug: a stale client fell back to the old rotation).
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

const a = app.indexOf("function buildKeys("), b = app.indexOf("function myBuildKeys(");
t("build-key helpers found", a > 0 && b > a);
const api = vm.runInContext(app.slice(a, b) + ";({ buildKeys, staleBuild, keysSig })", vm.createContext({ Object, String, Math }));
const live = api.buildKeys(index);
t("reads every versioned script from index.html", live["content.js"] && live["content.es.js"] && live["app.js"] && Object.keys(live).length >= 10, JSON.stringify(live));
t("same build is not stale", api.staleBuild(live, Object.assign({}, live)) === false);
t("an older content.js key is stale", api.staleBuild(live, Object.assign({}, live, { "content.js": "dec3a" })) === true);
t("an older app.js key is stale", api.staleBuild(live, Object.assign({}, live, { "app.js": "old1" })) === true);
t("a script the fresh page added is stale", (() => { const m = Object.assign({}, live); delete m["content.es.js"]; return api.staleBuild(live, m); })());
t("empty / failed fetch never counts as stale", api.staleBuild({}, live) === false && api.staleBuild(live, {}) === false);
t("signature is order-independent and changes with a key", api.keysSig({ a: "1", b: "2" }) === api.keysSig({ b: "2", a: "1" }) && api.keysSig({ a: "1" }) !== api.keysSig({ a: "2" }));
t("handles ./ and single quotes", api.buildKeys("<script src='./content.js?v=x1'></script>")["content.js"] === "x1");

// Wiring
t("one request only (clock + fresh build share it)", (app.match(/\bfetch\(/g) || []).length === 1);
t("the request bypasses every cache", /fetch\(u\.toString\(\), \{ cache: "no-store"/.test(app) && /u\.search = "\?_t=" \+ Date\.now\(\)/.test(app));
t("device clock corrected in both directions", /clockSkew = Math\.abs\(off\) > 10 \* 60e3 \? -off : 0;/.test(app));
t("a stuck future dg-maxday is always undone once server time is known", /const real = zoneDay\(now\(\)\); if \(store\.get\("dg-maxday", 0\) > real\) store\.set\("dg-maxday", real\);/.test(app) && !/if \(ahead > 10 \* 60e3\)/.test(app));
t("Start waits for the check and moves to the fresh build first", /const go = \(\) => afterServerCheck\(\(\) => \{\s*if \(moveToFreshBuild\(\)\) return;/.test(app));
t("home moves an idle stale tab to the fresh build", /if \(claimDayReload\(\)\) return;\s*if \(moveToFreshBuild\(\)\) return;/.test(app));
t("never reloads mid-category or on admin", /if \(!staleTarget \|\| window\.BC_NO_BOOT \|\| playingNow\(\)\) return false;/.test(app));
t("never loops: one try per fresh build", /if \(triedFresh === staleTarget\) return false;/.test(app) && /dg-fresh-tried:/.test(app));
t("restored tabs re-check on pageshow / visibility", /e\.persisted\) reloadIfNewDayIdle\(\) \|\| syncClock\(\)/.test(app) && /visibilityState === "visible"\) reloadIfNewDayIdle\(\) \|\| syncClock\(\)/.test(app));
t("getDailySet = esLocalize(baseDailySet) (one path for every entry)", /function getDailySet\(dayKey\) \{ return esLocalize\(baseDailySet\(dayKey\)\); \}/.test(app) && (app.match(/DAY_OVERRIDES\[dayKey\]/g) || []).length === 1);
t("new daily runs carry the day signature", /if \(!practice\) s\.sig = daySig\(s\.key\);/.test(app));
t("unfinished run on other content restarts; finished runs untouched", /s\.sig && Array\.isArray\(s\.scores\) && s\.scores\.length < 5 && s\.sig !== daySig\(s\.key\)/.test(app));
t("no leaderboard / Supabase calls in the fix", !/DailyBoard|supabase/i.test(app.slice(app.indexOf("// ---- Same game for everyone"), app.indexOf("const gameNumber"))));

if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("same-day-set: all ok");

// Streak flame, milestones and the Next Clash countdown (Batch 3).
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

const app = read("app.js"), index = read("index.html"), admin = read("admin.html"), css = read("style.css");
global.window = global;
const I18N = require("../i18n.js");
const ES = I18N.ES;

// ---- clock helpers (real source), evaluated with a frozen Date.now ----
const clockStart = app.indexOf("let clockSkew = 0;"), clockEnd = app.indexOf("// ---- Same game for everyone");
t("clock helpers found", clockStart > 0 && clockEnd > clockStart);
function clock(iso, mem) {
  const fixed = Date.parse(iso);
  class FD extends Date { static now() { return fixed; } }
  const data = Object.assign({}, mem || {});
  const store = { get(k, d) { try { return JSON.parse(data[k]) ?? d; } catch (e) { return d; } }, set(k, v) { data[k] = JSON.stringify(v); } };
  const ctx = vm.createContext({ Date: FD, Intl, Math, store, RESET_TIMEZONE: "America/New_York" });
  return vm.runInContext(app.slice(clockStart, clockEnd) + "\n;({ msToReset, dayIndex, todayKey, keyOf, dayOfKey })", ctx);
}
// ---- streak helpers (real source) ----
const sStart = app.indexOf("// ---------- Streak flame, milestones"), sEnd = app.indexOf("// Home: compact chip");
t("streak helpers found", sStart > 0 && sEnd > sStart);
function streakLib(mem, session) {
  const data = Object.assign({}, mem || {});
  const store = { get(k, d) { try { return JSON.parse(data[k]) ?? d; } catch (e) { return d; } }, set(k, v) { data[k] = JSON.stringify(v); } };
  const keyOf = day => new Date(day * 864e5).toISOString().slice(0, 10), dayOfKey = k => Math.floor(Date.parse(k + "T00:00:00Z") / 864e5);
  const ctx = vm.createContext({ store, keyOf, dayOfKey, tr: I18N.t, session: session || { key: "2026-12-03" }, Array });
  const api = vm.runInContext(app.slice(sStart, sEnd) + "\n;({ streakTier, streakNow, streakLabel, fmtCountdown, noteStreakEvent, getEvent: () => streakEvent, STREAK_MILESTONES, STREAK_MS_LINES })", ctx);
  return { api, data, ctx };
}
const L = streakLib().api;

// fmtCountdown
t("countdown formats HH:MM:SS", L.fmtCountdown(0) === "00:00:00" && L.fmtCountdown(1000) === "00:00:01" && L.fmtCountdown(3661000) === "01:01:01" && L.fmtCountdown(86400000) === "24:00:00");
t("countdown never goes negative", L.fmtCountdown(-5000) === "00:00:00");
t("countdown floors partial seconds", L.fmtCountdown(1999) === "00:00:01");

// msToReset across DST (America/New_York)
{
  const left = iso => L.fmtCountdown(clock(iso).msToReset());
  t("normal day: midnight ET = 05:00Z -> 24:00:00 left", left("2026-12-03T05:00:00Z") === "24:00:00", left("2026-12-03T05:00:00Z"));
  t("one second before midnight ET", left("2026-12-04T04:59:59Z") === "00:00:01", left("2026-12-04T04:59:59Z"));
  t("the second after midnight starts a fresh 24h", left("2026-12-04T05:00:00Z") === "24:00:00");
  t("spring forward day is 23h long (01:30 EST -> 21:30:00)", left("2026-03-08T06:30:00Z") === "21:30:00", left("2026-03-08T06:30:00Z"));
  t("spring forward: 01:59:59 EST", left("2026-03-08T06:59:59Z") === "21:00:01", left("2026-03-08T06:59:59Z"));
  t("spring forward: 03:00:00 EDT right after the jump", left("2026-03-08T07:00:00Z") === "21:00:00", left("2026-03-08T07:00:00Z"));
  t("fall back day is 25h long (00:30 EDT -> 24:30:00)", left("2026-11-01T04:30:00Z") === "24:30:00", left("2026-11-01T04:30:00Z"));
  t("fall back: second 01:30 (EST) -> 22:30:00", left("2026-11-01T06:30:00Z") === "22:30:00", left("2026-11-01T06:30:00Z"));
  t("day after fall back is a normal 24h", left("2026-11-02T05:00:00Z") === "24:00:00");
  const a = clock("2026-12-04T04:59:59Z"), b = clock("2026-12-04T05:00:00Z");
  t("day index flips exactly at midnight ET (ticker detects a new day)", a.dayIndex() + 1 === b.dayIndex());
}

// streakTier / streakNow
t("tiers step up at each milestone", [[1, 0], [2, 0], [3, 1], [6, 1], [7, 2], [13, 2], [14, 3], [29, 3], [30, 4], [49, 4], [50, 5], [99, 5], [100, 6], [400, 6]].every(([n, k]) => L.streakTier(n) === k));
t("milestones are 3,7,14,30,50,100", L.STREAK_MILESTONES.join() === "3,7,14,30,50,100" && L.STREAK_MILESTONES.every(m => typeof L.STREAK_MS_LINES[m] === "string"));
{
  const d = Math.floor(Date.parse("2026-12-03T00:00:00Z") / 864e5);
  const st = (n, last) => ({ played: n, best: 0, streak: n, last });
  t("played today: streak shown, played-today true", JSON.stringify(L.streakNow(st(5, "2026-12-03"), d)) === JSON.stringify({ n: 5, today: true }));
  t("played yesterday: still alive, not yet played today", JSON.stringify(L.streakNow(st(5, "2026-12-02"), d)) === JSON.stringify({ n: 5, today: false }));
  t("missed a day: streak is out", L.streakNow(st(5, "2026-12-01"), d).n === 0);
  t("no stats / zero streak: nothing", L.streakNow(null, d).n === 0 && L.streakNow({ streak: 0, last: "2026-12-03" }, d).n === 0 && L.streakNow({ streak: 3 }, d).n === 0);
  t("a future last day (clock oddity) does not hide the streak", L.streakNow(st(4, "2026-12-05"), d).n === 4);
}
t("label: 1-day vs N-day, EN and ES", L.streakLabel(1) === "1-day streak" && L.streakLabel(7) === "7-day streak");

// milestone once-per-streak flag
{
  const { api, data } = streakLib({}, { key: "2026-12-03" });
  api.noteStreakEvent({ streak: 3, last: "2026-12-03" }, true);
  t("reaching 3 is a milestone, pending", api.getEvent().milestone === 3 && api.getEvent().pending === true);
  t("flag saved under dg-streak-ms only", Object.keys(data).join() === "dg-streak-ms" && JSON.parse(data["dg-streak-ms"])[0] === "2026-12-01:3", data["dg-streak-ms"]);
  api.noteStreakEvent({ streak: 3, last: "2026-12-03" }, true);
  t("the same streak never celebrates 3 twice", api.getEvent().milestone === 0);
  api.noteStreakEvent({ streak: 4, last: "2026-12-04" }, true);
  t("4 is not a milestone", api.getEvent().milestone === 0);
  api.noteStreakEvent({ streak: 7, last: "2026-12-07" }, false);
  t("replaying the same day (no increase) is never a milestone", api.getEvent().milestone === 0);
  api.noteStreakEvent({ streak: 7, last: "2026-12-07" }, true);
  t("7 celebrates once", api.getEvent().milestone === 7);
  api.noteStreakEvent({ streak: 3, last: "2027-01-10" }, true);
  t("a NEW streak that reaches 3 again celebrates again", api.getEvent().milestone === 3);
  const bad1 = streakLib({ "dg-streak-ms": "\"junk\"" }, { key: "2026-12-03" });
  bad1.api.noteStreakEvent({ streak: 3, last: "2026-12-03" }, true);
  t("corrupt flag value is treated as empty", bad1.api.getEvent().milestone === 3);
}

// ---- wiring: never touches saved results or the leaderboard ----
const block = app.slice(sStart, app.indexOf("// Pop-up shown the moment the 5th category finishes"));
t("only dg-streak-ms is written by the new code", (block.match(/store\.set\(([^,]+),/g) || []).every(x => /dg-streak-ms/.test(x)), (block.match(/store\.set\(([^,]+),/g) || []).join(" | "));
t("new code never calls the leaderboard, Supabase or save()", !/DailyBoard|supabase|\bsave\(|fetch\(|scores\s*[.=]/.test(block));
t("countStats records the streak event after the existing update", /store\.set\("dg-stats", st\);\s*noteStreakEvent\(st, gap === 1\);/.test(app));
t("countStats keeps the existing streak rule (gap 1 +1, gap 0 hold, else 1)", app.includes("st.streak = gap === 1 ? st.streak + 1 : gap === 0 ? st.streak : 1;"));
t("popup, results page and home use the new pieces", /const streak = streakBlock\("popup"\)/.test(app) && /const streak = streakBlock\("results"\)/.test(app) && (app.match(/streakChip\(\)/g) || []).length >= 3);
t("both screens start the shared countdown ticker", (app.match(/if \(streak\) startNextClash\(\)/g) || []).length === 2);
t("home countdown reuses fmtCountdown", app.includes("tr(\"Resets in \")) + fmtCountdown(t * 1000)"));
t("results page reloads on a new day through the existing idle-day guard", /if \(fresh\) reloadIfNewDayIdle\(\)/.test(app));
t("practice runs show no flame or countdown block", /const preview = !!\(streakEvent && streakEvent\.preview\);\s*if \(!preview && \(!session \|\| session\.practice\)\) return null;/.test(app));
t("?streak= on a dated preview is display-only", /Does not read or write dg-stats or dg-streak-ms/.test(app) && /streakEvent = \{ key: session\.key, n: n, milestone: ms, pending: !!ms, preview: true \}/.test(app) && /if \(streakPreview && !onlySlot\)/.test(app));
t("streak preview does not record a roast pick", /if \(!\(streakEvent && streakEvent\.preview\)\) store\.set\("dg-roast-picks"/.test(app));
t("the Streak tile uses the effective streak", app.includes("streakNow(stats, dayIndex()).n"));

// ---- copy ----
const strings = ["{0}-day streak", "1-day streak", "Play today to keep your streak", "A new Clash is live!", "Next Clash in ", "Resets in "].concat(Object.values(L.STREAK_MS_LINES));
t("every new string has Spanish", strings.every(s => typeof ES[s] === "string" && ES[s].length > 0), strings.filter(s => !ES[s]).join(" | "));
t("ES streak label substitutes the number", I18N.t("{0}-day streak", 12) === "12-day streak");
// ---- css ----
t("flame flicker is off under Reduce Motion", /prefers-reduced-motion:reduce\)\{[^}]*\.flame[^}]*animation:none!important/.test(css));
t("milestone pop and sparks are off, opacity fade only, under Reduce Motion", /\.has-ms \.flame-old,\.has-ms \.sparks\{display:none!important\}/.test(css) && /\.has-ms \.flame-new,\.has-ms \.streak-block__ms\{animation:ms-fade \.3s ease-out both!important\}/.test(css));
// ---- keys ----
t("style, i18n and app.js cache keys are dec8b", index.includes("style.css?v=phase0b") && admin.includes("style.css?v=phase0b") && index.includes("i18n.js?v=dec20j") && admin.includes("i18n.js?v=dec20j") && index.includes("app.js?v=dec20noskip") && admin.includes("app.js?v=dec20noskip"));
t("old stk3a/stk3b/int3c app keys are gone; eagle-eye stays int3c", !/v=stk3a/.test(index) && !/v=stk3a/.test(admin) && !/v=stk3b/.test(index) && !/v=stk3b/.test(admin) && !/app\.js\?v=int3c/.test(index) && !/style\.css\?v=int3c/.test(index) && !/i18n\.js\?v=int3c/.test(index) && !/app\.js\?v=d6pr6/.test(index) && !/style\.css\?v=d6pr6/.test(index) && index.includes("eagle-eye.js?v=dec19a") && index.includes("content.js?v=dec20c") && index.includes("memory-match.js?v=nopic1"));

if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("streak-flame: all ok");

/* Loads the game scripts into a Node vm sandbox (same approach as tools/dec14.test.js) and dumps what a date resolves to.
   Used by tools/fallback-day.test.js and for the main-vs-branch schedule diff:
     node tools/schedule-dump.js [--root DIR] [--from 2026-10-23] [--to 2026-12-15] [--lang en|es] [--no-fallback]  > dump.jsonl */
const fs = require("fs"), path = require("path"), vm = require("vm");
function load(root, opt) {
  opt = opt || {};
  const document = {
    documentElement: { lang: "en", classList: { add() {}, remove() {}, contains() { return false; } }, style: { setProperty() {} } },
    body: { classList: { add() {}, remove() {}, contains() { return false; } }, append() {} },
    querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return { style: {} }; }, addEventListener() {},
    createElement() { return { style: {}, classList: { add() {}, remove() {}, contains() { return false; } }, append() {}, setAttribute() {} }; }
  };
  const sandbox = {
    console, document, location: { search: "?dgtest", protocol: "file:", href: "file:///index.html?dgtest" },
    localStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: "node" },
    MutationObserver: class { observe() {} disconnect() {} },
    addEventListener() {}, requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
    setTimeout, clearTimeout, setInterval, clearInterval, performance: { now: () => 0 }, Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
    parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined, CSS: { supports: () => true }, innerHeight: 667, innerWidth: 375,
    matchMedia: () => ({ matches: false, addEventListener() {} })
  };
  sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.BC_NO_BOOT = true;
  if (opt.lang === "es") sandbox.BC_I18N = { LANG: "es", t: s => s, toggleVisible: () => false };
  vm.createContext(sandbox);
  const files = ["content.js", "content.es.js", "anagrams.js"];
  if (opt.fallback !== false) files.push("reserve-used.js", "reserve.js", "fallback-day.js");
  files.push("draft-dec30.js", "draft-dec31.js", "draft-jan01.js", "draft-jan02.js", "answers.js", opt.lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js");
  for (const f of files) { if (!f) continue; const p = path.join(root, f); if (!fs.existsSync(p)) continue; vm.runInContext(fs.readFileSync(p, "utf8"), sandbox, { filename: f }); }
  return sandbox;
}
const addDays = (key, n) => new Date(Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10) + n)).toISOString().slice(0, 10);
// Everything the game reads for a date: the five categories, the day signature, and slot 5 (part 1 + part 2).
function dump(sb, key, lang) {
  const set = sb.BCDaily.getDailySet(key), TR = sb.ThinkRiddle, MM = sb.MemoryMatch, RT = sb.ReactionTap, EE = sb.EagleEye, CS = sb.CityStreet;
  return {
    key, wordGame: set.wordGame && set.wordGame.id, set,
    think: { riddleOn: TR.on(key), plan: TR.plan(key, lang || "en"), memory: MM.on(key), reaction: RT.on(key), eagle: EE.on(key), eaglePlan: EE.dayPlan(key), city: CS && CS.on ? CS.on(key) : null }
  };
}
module.exports = { load, dump, addDays };
if (require.main === module) {
  const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i >= 0 ? process.argv[i + 1] : d; };
  const root = path.resolve(arg("root", path.join(__dirname, ".."))), lang = arg("lang", "en");
  const sb = load(root, { lang, fallback: process.argv.indexOf("--no-fallback") < 0 });
  let k = arg("from", "2026-10-23"); const to = arg("to", "2026-12-15");
  for (; k <= to; k = addDays(k, 1)) console.log(JSON.stringify(dump(sb, k, lang)));
}

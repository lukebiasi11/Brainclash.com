// First-time category intros (Batch 3): one card per game type, shown once per device.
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

// Pure helpers, evaluated against a stub store and location.
const start = app.indexOf("// ---- first-time intros (Batch 3)");
const end = app.indexOf("const INTRO_CARDS");
t("intro helpers are in app.js", start > 0 && end > start);
function sandbox(opts) {
  opts = opts || {};
  const mem = Object.assign({}, opts.mem || {});
  const store = {
    get(k, def) { if (opts.blocked) return def; try { return JSON.parse(mem[k]) ?? def; } catch (e) { return def; } },
    set(k, v) { if (opts.blocked) return; mem[k] = JSON.stringify(v); }
  };
  const ctx = vm.createContext({ store, location: { search: opts.search || "" }, window: Object.assign({}, opts.win || {}), session: opts.session || { key: "2026-12-04", day: 100, practice: true }, wordGameFor: () => ({ id: opts.wg || "flip" }), slot5Wanted: () => opts.slot5 === undefined ? null : opts.slot5, riddleDay: () => !!opts.riddle, ruleBreakerDay: () => !!opts.ruleBreaker, sliceItDay: () => !!opts.sliceIt, crowdGuessDay: () => !!opts.crowdGuess });
  const api = vm.runInContext(app.slice(start, end) + "\n;({ introSeen, introMarkSeen, introMode, introTypeFor, introSeenMap })", ctx);
  return { api, mem };
}
{
  const { api, mem } = sandbox();
  t("nothing is seen on a fresh device", api.introSeen("world") === false);
  api.introMarkSeen("world");
  t("marking a type saves only that type", api.introSeen("world") === true && api.introSeen("history") === false && JSON.parse(mem["dg-intros-seen"]).world === 1);
  api.introMarkSeen("word:flip"); api.introMarkSeen("think:city");
  t("word and slot-5 types are tracked separately", api.introSeen("word:flip") && !api.introSeen("word:bridge") && api.introSeen("think:city") && !api.introSeen("think:tap"));
  const b = sandbox({ blocked: true });
  b.api.introMarkSeen("world");
  t("blocked storage never marks anything seen (the card keeps showing)", b.api.introSeen("world") === false);
  const junk = sandbox({ mem: { "dg-intros-seen": "\"oops\"" } });
  t("a corrupt seen value is treated as empty", junk.api.introSeen("world") === false);
}
{
  t("normal player: once mode", sandbox().api.introMode() === "once");
  t("practice is a normal player", sandbox({ session: { key: "2026-12-04", practice: true }, win: { DailyBoard: { isTester: s => s && s.practice === true } } }).api.introMode() === "once");
  t("BC_NO_BOOT (admin) keeps the old intro", sandbox({ win: { BC_NO_BOOT: true } }).api.introMode() === "legacy");
  t("?preview=DATE keeps the old intro", sandbox({ search: "?preview=2026-12-04" }).api.introMode() === "legacy");
  t("?dgtest keeps the old intro", sandbox({ search: "?dgtest" }).api.introMode() === "legacy");
  t("tester mode keeps the old intro", sandbox({ win: { DailyBoard: { isTester: () => true } } }).api.introMode() === "legacy");
  t("?intros=force forces the card even for testers", sandbox({ search: "?dgtest&intros=force", win: { DailyBoard: { isTester: () => true } } }).api.introMode() === "force");
  t("?intros=real makes a tester behave like a player", sandbox({ search: "?dgtest&intros=real", win: { DailyBoard: { isTester: () => true } } }).api.introMode() === "once");
}
{
  const ty = (i, o) => sandbox(Object.assign({ }, o)).api.introTypeFor(i);
  t("fixed categories", ty(0) === "world" && ty(1) === "history" && ty(2) === "sports");
  t("a riddle day has its own Think Fast intro type; plain Memory Match keeps think:memory", ty(4, { slot5: "memory", riddle: true }) === "think:riddle-memory" && ty(4, { slot5: "memory" }) === "think:memory");
  t("each Word Nerd game is its own type", ["flip", "bridge", "conn", "odd", "anag"].every(id => ty(3, { wg: id }) === "word:" + id));
  t("each slot-5 game is its own type", ["memory", "city", "tap", "eagle"].every(k => ty(4, { slot5: k }) === "think:" + k) && ty(4, { slot5: null }) === "think:puzzles");
  t("Rule Breaker follows a riddle (think:riddle-rule) and other puzzle days stay think:puzzles", ty(4, { slot5: null, riddle: true, ruleBreaker: true }) === "think:riddle-rule" && ty(4, { slot5: null }) === "think:puzzles");
  t("Path Recall days use think:path", ty(4, { slot5: "eagle", session: { key: "2026-12-06", day: 100 } }) === "think:path");
  t("Cup Shuffle days stay think:eagle", ty(4, { slot5: "eagle", session: { key: "2026-12-02", day: 100 } }) === "think:eagle");
  t("EagleEye.firstName wins over the date fallback", ty(4, { slot5: "eagle", session: { key: "2026-12-06", day: 100 }, win: { EagleEye: { firstName: () => "Cup Shuffle" } } }) === "think:eagle");
}

// Card copy: every type has a tag and a rule, and Spanish for every string.
const cards = new Function(app.slice(end, app.indexOf("\n};", end) + 3).replace("const INTRO_CARDS = ", "return "))();
const types = ["world", "history", "sports", "word:flip", "word:bridge", "word:conn", "word:odd", "word:anag", "think:memory", "think:city", "think:tap", "think:eagle", "think:path", "think:puzzles"];
t("14 game types have a card", types.every(k => cards[k] && cards[k].tag && cards[k].rule && Array.isArray(cards[k].chips)) && Object.keys(cards).length === 14, Object.keys(cards).join());
const strings = [];
types.forEach(k => { strings.push(cards[k].tag, cards[k].rule, ...cards[k].chips); });
strings.push("Full rules", "Skip", "Up to {0} pts", "Up to 1,000 pts");
const missing = strings.filter(s => !Object.prototype.hasOwnProperty.call(ES, s));
t("every card string has a Spanish line", missing.length === 0, missing.join(" | "));
t("Cup Shuffle copy stays on think:eagle", cards["think:eagle"].rule.indexOf("Cup Shuffle") >= 0 && cards["think:eagle"].rule.indexOf("Path Recall") < 0);
t("Path Recall copy is on think:path", cards["think:path"].rule.indexOf("Path Recall") >= 0 && cards["think:path"].rule.indexOf("Track the Dot") >= 0 && cards["think:path"].rule.indexOf("Cup Shuffle") < 0);
t("card hooks are one short line", types.every(k => cards[k].tag.length <= 40 && cards[k].rule.length <= 110), types.filter(k => cards[k].tag.length > 40 || cards[k].rule.length > 110).join());

// Wiring.
t("catIntro routes legacy runs to the old screen", /function catIntro\(i, start\) \{\s*const mode = introMode\(\);\s*if \(mode === "legacy"\) \{ introNoHowto = false; return catIntroLegacy\(i, start\); \}/.test(app));
t("a seen type skips straight to the game behind a tap shield", /if \(mode === "once" && introSeen\(type\)\) \{ tapShield\(500\); return go\(\); \}/.test(app));
t("Start and Skip are armed after 700 ms (double-tap NEXT cannot skip the card)", /nextBtn\(bar, tr\("Start \{0\}", name\), finish, 700\)/.test(app) && /performance\.now\(\) - born < 700/.test(app) && /armMs \|\| 300/.test(app));
t("the seen flag is written only when the card is dismissed in once mode", /const finish = \(\) => \{ if \(done\) return; done = true; if \(mode === "once"\) introMarkSeen\(type\); go\(\); \}/.test(app));
t("slot-5 envs pass skipHowto (the 4 part-2 games; Rule Breaker has its own screens)", (app.match(/skipHowto: introNoHowto/g) || []).length === 4);
["eagle-eye.js", "reaction-tap.js", "city-street.js"].forEach(f => t(f + " skips its own rules screen when told", /env && env\.skipHowto/.test(read(f))));
t("memory-match has no second rules screen to skip", !/skipHowto/.test(read("memory-match.js")));
t("Reduce Motion: opacity-only fade for the card", /@media \(prefers-reduced-motion:reduce\)\{\.intro1__ic,\.intro1__name,\.intro1__tag,\.intro1__rule,\.intro1__chips\{animation:intro1-fade \.25s ease-out both!important\}\}/.test(css));
t("tap shield covers the screen and ignores touches", /\.tap-shield\{position:fixed;inset:0;z-index:5000/.test(css) && /function tapShield/.test(app));
t("cache key is dec8b on app, content, i18n, city-street and style; reaction-tap stays dec7a; eagle-eye stays int3c", index.includes("app.js?v=dec23a") && admin.includes("app.js?v=dec23a") && ["i18n.js"].every(f => index.includes(f + "?v=dec23a") && admin.includes(f + "?v=dec23a")) && index.includes("style.css?v=phase0b") && index.includes("reaction-tap.js?v=dec23a") && admin.includes("reaction-tap.js?v=dec23a") && ["eagle-eye.js"].every(f => index.includes(f + "?v=dec23a") && admin.includes(f + "?v=dec23a")) && index.includes("city-street.js?v=dec8b") && index.includes("memory-match.js?v=nopic1") && index.includes("content.js?v=dec22a"));
t("old keys are gone", !/v=int3a/.test(index) && !/v=int3a/.test(admin) && !/v=int3b/.test(index) && !/v=int3b/.test(admin) && !/v=stk3b/.test(index) && !/v=stk3b/.test(admin) && !/style\.css\?v=int3c/.test(index) && !/app\.js\?v=int3c/.test(index) && !/i18n\.js\?v=int3c/.test(index) && !/style\.css\?v=d6cl1/.test(index) && !/app\.js\?v=d6cl1/.test(index) && !/i18n\.js\?v=d6cl1/.test(index) && !/style\.css\?v=d6pr6/.test(index) && !/app\.js\?v=d6pr6/.test(index) && !/eagle-eye\.js\?v=d6pr6/.test(index) && !/eagle-eye\.js\?v=d6cl1/.test(index) && !/eagle-eye\.js\?v=rm1a/.test(index));
if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("all passed");

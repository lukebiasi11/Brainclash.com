/* Loads the live game scripts into a sandbox (same approach as tools/dec14.test.js) and exposes the day resolver.
   Used by tools/archive-build.js. Read-only: nothing here changes game behaviour. */
const fs = require("fs"), path = require("path"), vm = require("vm");
module.exports = function load(root) {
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
  vm.createContext(sandbox);
  for (const f of ["content.js", "content.es.js", "anagrams.js", "answers.js", "i18n.js", "think-riddle.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"])
    vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
  // Spanish day resolution through the same schedule code app.js uses (cut out of app.js, run with LANG = "es").
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const cutS = (x, y) => { const i = app.indexOf(x), j = app.indexOf(y, i); if (i < 0 || j < 0) throw Error("missing " + x); return app.slice(i, j); };
  const code = cutS("const WORD_GAMES = [", "];") + "];\n" + cutS("function keyOf(day)", "\n") + cutS("function dayOfKey(k)", "\n") + cutS("const pick =", "\n") + cutS("const FROZEN = {", "// Practice replays");
  function ctxFor(lang) {
    const win = {}; for (const f of ["content.js", "content.es.js", "anagrams.js"]) vm.runInNewContext(fs.readFileSync(path.join(root, f), "utf8"), { window: win });
    const ctx = { window: win, C: win.CONTENT, LANG: lang };
    vm.runInNewContext(code + "\nthis.getDailySet = getDailySet; this.baseDailySet = baseDailySet; this.WORD_GAMES = WORD_GAMES; this.FROZEN = FROZEN;", ctx);
    return ctx;
  }
  return { sandbox, en: ctxFor("en"), es: ctxFor("es") };
};

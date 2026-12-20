/* 2026-12-21 DRAFT preview (not approved by Luke).
   Live Monday stays on the reserve set. The revised questions appear only for
   ?preview=2026-12-21 (and admin.html). Sunday Dec 20 and Tuesday Dec 22 stay unchanged.
   node tools/dec21.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const document = {
  documentElement: { lang: "en", classList: { add() {}, remove() {}, contains() { return false; } }, style: { setProperty() {} } },
  body: { classList: { add() {}, remove() {}, contains() { return false; } }, append() {} },
  querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return { style: {} }; }, addEventListener() {},
  createElement() { return { style: {}, classList: { add() {}, remove() {}, contains() { return false; } }, append() {}, setAttribute() {} }; }
};
function load(search, lang) {
  const sandbox = {
    console, document, location: { search: search, pathname: "/index.html", protocol: "file:", href: "file:///index.html" + search },
    localStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: "node" },
    MutationObserver: class { observe() {} disconnect() {} },
    addEventListener() {}, requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
    setTimeout, clearTimeout, setInterval, clearInterval, performance: { now: () => 0 }, Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
    parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined, CSS: { supports: () => true }, innerHeight: 667, innerWidth: 375,
    matchMedia: () => ({ matches: false, addEventListener() {} })
  };
  sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.BC_NO_BOOT = true;
  if (lang === "es") sandbox.BC_I18N = { LANG: "es", t: s => s, toggleVisible: () => false };
  vm.createContext(sandbox);
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-21&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-21&dgtest&lang=es", "es");
const D = "2026-12-21";

const liveSet = live.BCDaily.getDailySet(D);
t("live Monday still uses the reserve World Rush, not the draft", [liveSet.worldRush.pins.map(p => p.name).join(" | "), !!liveSet.worldRush.__draft, liveSet.worldRush.__rid], ["Grand Palace, Bangkok, Thailand | Reine, Lofoten Islands, Norway", false, "rsv-wr-6"]);
t("live Monday Time Warp is still launches and landings", liveSet.history.theme, "Launches and landings");
t("live Monday Spotlight 2 is still Viola Davis", liveSet.sports[1].answer, "Viola Davis");
t("live Monday Imposter is still the easy reserve set", liveSet.oddOneOut[0].words.join("/"), "Apple/Banana/Grape/Potato");
t("live Monday Think Fast is still the Mount Rushmore nose", live.ThinkRiddle.plan(D, "en").guess.q, "Guesstimate: How long is George Washington's nose on Mount Rushmore?");
t("live Sunday Dec 20 is unchanged", live.BCDaily.getDailySet("2026-12-20").worldRush.pins.map(p => p.name).join(" | "), "Galápagos Islands, Ecuador | Rock-hewn churches of Lalibela, Ethiopia");
t("live Tuesday Dec 22 is unchanged reserve", live.BCDaily.getDailySet("2026-12-22").worldRush.__rid, "rsv-wr-7");
t("preview of Sunday does not pick up the Monday draft", load("?preview=2026-12-20&dgtest").BCDaily.getDailySet("2026-12-20").history.theme, "Moments everyone talked about");

const set = preview.BCDaily.getDailySet(D);
t("preview Monday pins", set.worldRush.pins.map(p => p.name).join(" | "), "Grand Palace, Bangkok, Thailand | Oslo, Norway");
t("preview Monday timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Wars from Korea to Ukraine || 1953,1968,1991,2001,2022 || An armistice is signed, ending active fighting in the Korean War | The Tet Offensive begins during the Vietnam War | Operation Desert Storm begins in the Gulf War | U.S.-led forces invade Afghanistan after the September 11 attacks | Russia launches a full-scale invasion of Ukraine");
t("preview Spotlight 1 asks for first franchise titles", [/first championship/.test(set.sports[0].q), /franchise/.test(set.sports[0].q), set.sports[0].items.join(" | "), /Philadelphia Warriors/.test(set.sports[0].explain), /Minneapolis Lakers/.test(set.sports[0].explain)].join(" | "), "true | true | Golden State Warriors | Los Angeles Lakers | Milwaukee Bucks | Toronto Raptors | Denver Nuggets | true | true");
t("preview Spotlight 2 is Morgan Freeman, not Viola Davis or recent career-clue answers", [set.sports[1].answer, set.sports[1].clues.length, /Viola|Jimmy Butler|McConaughey|Springsteen|Ed Sheeran|Zendaya/.test(JSON.stringify(set.sports[1]))].join(" | "), "Morgan Freeman | 3 | false");
t("preview Spotlight 3 has five pairs including Blink-182 and Green Day, not Fall Out Boy", [set.sports[2].left.join(" | "), set.sports[2].left.length, set.sports[2].right.length, set.sports[2].pairs.length, /Fall Out Boy/.test(JSON.stringify(set.sports[2])), set.sports[2].right[set.sports[2].pairs[3]], set.sports[2].right[set.sports[2].pairs[4]]].join(" || "), "Imagine Dragons | Twenty One Pilots | Panic! at the Disco | Blink-182 | Green Day || 5 || 5 || 5 || false || All the Small Things || Boulevard of Broken Dreams");
t("preview Imposter uses harder Which is NOT prompts and is not the easy reserve set", [set.oddOneOut.length, set.oddOneOut.every(p => /^Which /.test(p.prompt) && /NOT/.test(p.prompt)), set.oddOneOut.map(p => p.words[p.odd]).join(" | "), /Potato|Monday|Green|Jupiter|Honesty|Aorta|George Washington/.test(JSON.stringify(set.oddOneOut))].join(" || "), "8 || true || Slovenia | Austria | Athena | Denmark | Sciatic | Chinatown | Prague | Joshua || false");
t("preview Imposter does not reuse the flagged near-repeats", /halogen|Seven Wonders|Best Picture|Moonlight|La La Land|middle ear|Cochlea|Sulfur|Parthenon/.test(JSON.stringify(set.oddOneOut)), false);
t("preview Think Fast part 1 is the octopus guesstimate at 250, not a monument", [preview.ThinkRiddle.partType(D), preview.ThinkRiddle.riddlePts(D), preview.ThinkRiddle.gamePts(D), preview.ThinkRiddle.plan(D, "en").guess.q, preview.ThinkRiddle.plan(D, "en").guess.answer, /Rushmore|Liberty|Empire State|Gateway Arch|equator/.test(preview.ThinkRiddle.plan(D, "en").guess.q)].join(" | "), "guesstimate | 250 | 750 | Guesstimate: How many hearts does an octopus have? | 3 | false");
t("preview part 2 stays Track the Dot", [preview.FallbackDay.game(D), preview.EagleEye.on(D), preview.EagleEye.dotsOnly(D)].join(" | "), "dots | true | true");

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight and Imposter", [setEs.worldRush.pins[1].name, setEs.history.theme, /primer campeonato/.test(setEs.sports[0].q), setEs.sports[1].prompt, setEs.sports[2].left[3], setEs.oddOneOut[0].prompt, previewEs.ThinkRiddle.plan(D, "es").guess.q].join(" | "), "Oslo, Noruega | Guerras desde Corea hasta Ucrania | true | Identifica a este actor por las pistas de su carrera. | Blink-182 | ¿Cuál de estos países NO tiene frontera con Suiza? | Estimación: ¿Cuántos corazones tiene un pulpo?");
t("Spanish preview Imposter odd answers match the English set", setEs.oddOneOut.map(p => p.words[p.odd]).join(" | "), "Eslovenia | Austria | Atenea | Dinamarca | Ciático | Chinatown | Praga | Josué");
t("Spanish live Monday is still the reserve nose guesstimate", liveEs.ThinkRiddle.plan(D, "es").guess.q, "Estimación: ¿Cuánto mide la nariz de George Washington en el Monte Rushmore?");

const A = preview.Answers;
const opts = { aliases: set.sports[1].accept, exactOnly: set.sports[1].exactOnly, q: set.sports[1].prompt, person: true, wrong: set.sports[1].wrong };
t("Morgan Freeman answers: full name, surname, bare first name", ["Morgan Freeman", "Freeman", "Morgan", "morgan freeman"].map(s => !!A.checkAnswer(s, [set.sports[1].answer], opts)), [true, true, true, true]);
t("Morgan Freeman rejects a nearby wrong name", !!A.checkAnswer("Denzel Washington", [set.sports[1].answer], opts), false);

t("Oslo was never served on a live day from launch through Dec 22", (() => {
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-22"; d = addDays(d, 1)) {
    const pins = (live.BCDaily.getDailySet(d).worldRush.pins || []).map(p => p.name).join(" ");
    if (/Oslo/i.test(pins)) return d;
  }
  return "never";
})(), "never");

t("DAY_OVERRIDES still has no Monday pin", live.DAY_OVERRIDES[D] == null, true);
t("index loads the draft file only as a preview overlay, after fallback and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec21.js?v=dec21g") && index.indexOf("draft-dec21.js") > index.indexOf("fallback-day.js") && index.indexOf("draft-dec21.js") < index.indexOf("app.js?");
})(), true);

if (fail) process.exitCode = 1;
console.log("dec21.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));

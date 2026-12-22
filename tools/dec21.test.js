/* 2026-12-21 locked by Luke. Live Monday serves the pinned set, and so do
   ?preview=2026-12-21 and admin.html. Sunday Dec 20 and Tuesday Dec 22 stay unchanged.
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
t("live Monday serves the locked World Rush", [liveSet.worldRush.pins.map(p => p.name).join(" | "), live.DAY_OVERRIDES[D].worldRush], ["Grand Palace, Bangkok, Thailand | Oslo, Norway", 87]);
t("live Monday Time Warp is Wars from Korea to Ukraine", liveSet.history.theme, "Wars from Korea to Ukraine");
t("live Monday Spotlight 2 is Morgan Freeman", liveSet.sports[1].answer, "Morgan Freeman");
t("live Monday Imposter is the locked hard set", liveSet.oddOneOut.map(p => p.words[p.odd]).join(" | "), "Slovenia | Austria | Athena | Denmark | Sciatic | Chinatown | Germany | Vitamin C");
t("live Monday Think Fast is the octopus guesstimate", live.ThinkRiddle.plan(D, "en").guess.q, "Guesstimate: How many hearts does an octopus have?");
t("live Sunday Dec 20 is unchanged", live.BCDaily.getDailySet("2026-12-20").worldRush.pins.map(p => p.name).join(" | "), "Galápagos Islands, Ecuador | Rock-hewn churches of Lalibela, Ethiopia");
t("live Tuesday Dec 22 is the locked Alamo set, and Monday stays separate", live.BCDaily.getDailySet("2026-12-22").worldRush.pins.map(p => p.name).join(" | "), "The Alamo, San Antonio, Texas, USA | Kingston, Jamaica");
t("preview of Sunday does not pick up the Monday draft", load("?preview=2026-12-20&dgtest").BCDaily.getDailySet("2026-12-20").history.theme, "Moments everyone talked about");

const set = preview.BCDaily.getDailySet(D);
t("preview Monday pins", set.worldRush.pins.map(p => p.name).join(" | "), "Grand Palace, Bangkok, Thailand | Oslo, Norway");
t("preview Monday timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Wars from Korea to Ukraine || 1953,1968,1991,2001,2022 || An armistice is signed, ending active fighting in the Korean War | The Tet Offensive begins during the Vietnam War | Operation Desert Storm begins in the Gulf War | U.S.-led forces invade Afghanistan after the September 11 attacks | Russia launches a full-scale invasion of Ukraine");
t("preview Spotlight 1 asks for consecutive NBA champions from 2019", [set.sports[0].q, set.sports[0].items.join(" | "), /2019/.test(set.sports[0].explain), /2020/.test(set.sports[0].explain), /2021/.test(set.sports[0].explain), /2022/.test(set.sports[0].explain), /2023/.test(set.sports[0].explain), /first championship|Philadelphia Warriors|1947/.test(set.sports[0].q + set.sports[0].explain)].join(" | "), "Starting in 2019, put these consecutive NBA champions in order from earliest to most recent. | Toronto Raptors | Los Angeles Lakers | Milwaukee Bucks | Golden State Warriors | Denver Nuggets | true | true | true | true | true | false");
t("preview Spotlight 2 is Morgan Freeman, with Shawshank, Batman, and the voice, and no dancer clue", [set.sports[1].answer, set.sports[1].clues.length, set.sports[1].clues[0], set.sports[1].clues[1], set.sports[1].clues[2], /dancer|Air Force|Million Dollar Baby|Viola|Jimmy Butler|McConaughey|Springsteen|Ed Sheeran|Zendaya/.test(JSON.stringify(set.sports[1]))].join(" | "), "Morgan Freeman | 3 | He played Red, a longtime inmate, in The Shawshank Redemption. | He played Lucius Fox in Christopher Nolan's Batman films. | His famous deep voice is known from narrating March of the Penguins and from his unmistakable voiceover work. | false");
t("preview Spotlight 3 has five pairs including Blink-182 and Green Day, not Fall Out Boy", [set.sports[2].left.join(" | "), set.sports[2].left.length, set.sports[2].right.length, set.sports[2].pairs.length, /Fall Out Boy/.test(JSON.stringify(set.sports[2])), set.sports[2].right[set.sports[2].pairs[3]], set.sports[2].right[set.sports[2].pairs[4]]].join(" || "), "Imagine Dragons | Twenty One Pilots | Panic! at the Disco | Blink-182 | Green Day || 5 || 5 || 5 || false || All the Small Things || Boulevard of Broken Dreams");
t("preview Imposter uses harder Which is NOT prompts and is not the easy reserve set", [set.oddOneOut.length, set.oddOneOut.every(p => /^Which /.test(p.prompt) && /NOT/.test(p.prompt)), set.oddOneOut.map(p => p.words[p.odd]).join(" | "), /Potato|Monday|Green|Jupiter|Honesty|Aorta|George Washington|Danube|Prague|Torah|Joshua/.test(JSON.stringify(set.oddOneOut))].join(" || "), "8 || true || Slovenia | Austria | Athena | Denmark | Sciatic | Chinatown | Germany | Vitamin C || false");
t("preview Imposter 7 and 8 are the Security Council and fat-soluble vitamin sets", [set.oddOneOut[6].prompt, set.oddOneOut[6].words.join(" | "), set.oddOneOut[7].prompt, set.oddOneOut[7].words.join(" | ")].join(" || "), "Which of these countries is NOT a permanent member of the UN Security Council? || China | United Kingdom | Germany | France || Which of these is NOT a fat-soluble vitamin? || Vitamin A | Vitamin D | Vitamin C | Vitamin E");
t("preview Imposter 7 and 8 do not repeat an earlier question or answer", (() => {
  const blob = ["content.js", "content.es.js", "reserve.js", "reserve-used.js", "fallback-day.js", "think-riddle.js"].map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n")
    .replace(/2026-12-21[\s\S]*?(?=2026-12-2[02]|\/\/ ----------|window\.DAY_OVERRIDES|window\.THINK_RIDDLES)/g, "");
  const older = blob.replace(/Which of these countries is NOT a permanent member[\s\S]*?Oficina de Suplementos Dietéticos de los NIH"\n\s*\}/g, "");
  return [/Security Council|Consejo de Seguridad|fat-soluble|liposoluble|Vitamin C|Vitamina C/.test(older), /permanent member of the UN Security Council/.test(older)].join(" | ");
})(), "false | false");
t("preview Imposter does not reuse the flagged near-repeats", /halogen|Seven Wonders|Best Picture|Moonlight|La La Land|middle ear|Cochlea|Sulfur|Parthenon/.test(JSON.stringify(set.oddOneOut)), false);
t("preview Think Fast part 1 is the octopus guesstimate at 250, not a monument", [preview.ThinkRiddle.partType(D), preview.ThinkRiddle.riddlePts(D), preview.ThinkRiddle.gamePts(D), preview.ThinkRiddle.plan(D, "en").guess.q, preview.ThinkRiddle.plan(D, "en").guess.answer, /Rushmore|Liberty|Empire State|Gateway Arch|equator/.test(preview.ThinkRiddle.plan(D, "en").guess.q)].join(" | "), "guesstimate | 250 | 750 | Guesstimate: How many hearts does an octopus have? | 3 | false");
t("live Monday part 2 is Harbor Pier, not Track the Dot", [live.FallbackDay.game(D) == null, live.EagleEye.on(D), live.CityStreet.on(D), live.CityStreet.sceneFor(D).id].join(" | "), "true | false | true | harbor");
t("preview part 2 is the harder Harbor Pier scene, not an earlier scene", (() => {
  const scene = preview.CityStreet.sceneFor(D);
  const ids = scene && scene.diffs.map(d => d.id).join(",");
  const earlier = ["2026-11-30", "2026-12-04", "2026-12-08"].map(k => live.CityStreet.sceneFor(k).id).join(",");
  const spaced = scene && scene.diffs.every((d, i) => scene.diffs.every((o, j) => i === j || Math.hypot(d.x - o.x, d.y - o.y) > d.r + o.r + 2 * preview.CityStreet.HIT_PAD));
  const hits = scene && scene.diffs.every(d => preview.CityStreet.hitTest([], d.x, d.y, scene.diffs).diff.id === d.id);
  const pics = preview.CityStreet.drawScene(D, "a") !== preview.CityStreet.drawScene(D, "b") && preview.CityStreet.drawScene(D, "a").indexOf("PIER 4") > 0 && preview.CityStreet.drawScene(D, "b").indexOf("PIER 7") > 0;
  return [preview.CityStreet.on(D), preview.EagleEye.on(D), scene && scene.id, ids, earlier, scene && scene.diffs.length, spaced, hits, pics, preview.CityStreet.unitsFor(750).find, preview.CityStreet.unitsFor(750).cap].join(" | ");
})(), "true | false | harbor | vane,pane,bird,sail,sign,bollard,porthole,hoop | street,bakery,winter | 8 | true | true | true | 75 | 750");

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight and Imposter", [setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[0].items.join(" | "), setEs.sports[1].prompt, setEs.sports[1].clues[0], setEs.sports[2].left[3], setEs.oddOneOut[0].prompt, previewEs.ThinkRiddle.plan(D, "es").guess.q].join(" | "), "Oslo, Noruega | Guerras desde Corea hasta Ucrania | A partir de 2019, ordena a estos campeones consecutivos de la NBA del más antiguo al más reciente. | Toronto Raptors | Los Angeles Lakers | Milwaukee Bucks | Golden State Warriors | Denver Nuggets | Identifica a este actor por las pistas de su carrera. | Interpretó a Red, un preso de muchos años, en The Shawshank Redemption (Cadena perpetua). | Blink-182 | ¿Cuál de estos países NO tiene frontera con Suiza? | Estimación: ¿Cuántos corazones tiene un pulpo?");
t("Spanish preview Imposter odd answers match the English set", setEs.oddOneOut.map(p => p.words[p.odd]).join(" | "), "Eslovenia | Austria | Atenea | Dinamarca | Ciático | Chinatown | Alemania | Vitamina C");
t("Spanish preview City Street is on and Track the Dot is off", [previewEs.CityStreet.on(D), previewEs.EagleEye.on(D), previewEs.CityStreet.sceneFor(D).id, /bailarín|Fuerza Aérea/.test(JSON.stringify(setEs.sports[1]))].join(" | "), "true | false | harbor | false");
t("Spanish live Monday is the octopus guesstimate", liveEs.ThinkRiddle.plan(D, "es").guess.q, "Estimación: ¿Cuántos corazones tiene un pulpo?");
t("Spanish live Monday pins and Imposter match the locked set", [liveEs.BCDaily.getDailySet(D).worldRush.pins[1].name, liveEs.BCDaily.getDailySet(D).oddOneOut[6].words[liveEs.BCDaily.getDailySet(D).oddOneOut[6].odd]].join(" | "), "Oslo, Noruega | Alemania");

const A = preview.Answers;
const opts = { aliases: set.sports[1].accept, exactOnly: set.sports[1].exactOnly, q: set.sports[1].prompt, person: true, wrong: set.sports[1].wrong };
t("Morgan Freeman answers: full name, surname, bare first name", ["Morgan Freeman", "Freeman", "Morgan", "morgan freeman"].map(s => !!A.checkAnswer(s, [set.sports[1].answer], opts)), [true, true, true, true]);
t("Morgan Freeman rejects a nearby wrong name", !!A.checkAnswer("Denzel Washington", [set.sports[1].answer], opts), false);

t("Oslo was never served on a live day before Monday Dec 21", (() => {
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-20"; d = addDays(d, 1)) {
    const pins = (live.BCDaily.getDailySet(d).worldRush.pins || []).map(p => p.name).join(" ");
    if (/Oslo/i.test(pins)) return d;
  }
  return "never";
})(), "never");
t("live Monday now serves Oslo", /Oslo/.test(live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" ")), true);

t("DAY_OVERRIDES pins Monday and leaves Sunday on its own pin", [live.DAY_OVERRIDES[D].history, live.DAY_OVERRIDES["2026-12-20"].worldRush], [88, 86]);
t("index loads the draft file only as a preview overlay, after fallback and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec21.js?v=dec21h") && index.indexOf("draft-dec21.js") > index.indexOf("fallback-day.js") && index.indexOf("draft-dec21.js") < index.indexOf("app.js?");
})(), true);

if (fail) process.exitCode = 1;
console.log("dec21.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));

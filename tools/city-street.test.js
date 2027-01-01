/* City Street is the fifth category on 2026-11-30.
   Eight subtle differences, 45 seconds, 100 points per find, leftover time
   worth up to 100 if all 8 are found, a combo for finds within 3.5 seconds,
   a miss costs 40 points and 4 seconds, a hint costs 80 (up to 2).
   The category cap is 1,000. The day total stays 5,000.
   A stored day keeps the slot-5 label it was played under.
   Schedule is the DAYS list at the top of city-street.js. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const CS = require("../city-street.js");
const RT = require("../reaction-tap.js");
const EE = require("../eagle-eye.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };

t(CS.DAYS.join(",") === "2026-11-30,2026-12-04,2026-12-08,2026-12-21,2026-12-29" && CS.DAY === "2026-11-30", "the schedule line is 2026-11-30, 2026-12-04, 2026-12-08, 2026-12-21 and 2026-12-29");
t(CS.on("2026-11-30") && CS.on("2026-12-04") && !CS.on("2026-11-29") && !CS.on("2026-11-28") && !CS.on("2026-12-01") && !CS.on("2026-12-02") && !CS.on("2026-12-03") && !CS.on("2026-12-05") && CS.on("2026-12-08") && !CS.on("2026-12-07") && !CS.on("2026-12-09") && CS.on("2026-12-21") && !CS.on("2026-12-20") && !CS.on("2026-12-22") && CS.on("2026-12-29") && !CS.on("2026-12-28") && !CS.on("2026-12-30"), "only 2026-11-30, 2026-12-04, 2026-12-08, 2026-12-21 and 2026-12-29 run City Street");
t(RT.on("2026-11-29") && !RT.on("2026-11-30") && EE.on("2026-11-28") && !EE.on("2026-11-30"), "11/29 stays Reaction Tap and 11/28 stays Eagle Eye");
const plan = CS.dayPlan("2026-11-30");
t(plan && plan.cap === 1000 && plan.dayTotal == null && plan.diffs === 8 && plan.time === 45000 && plan.find === 100, "11/30 is 8 diffs in 45s, cap 1,000, day total stays 5,000");
t(CS.dayPlan("2026-11-29") == null && CS.playFor("2026-11-29") == null && CS.playFor("2026-11-30") && CS.playFor("2026-11-30").diffs.length === 8, "other days have no City Street plan");
t(CS.TIME_MS === 45000 && CS.FIND_PTS === 100 && CS.TIME_BONUS === 100 && CS.WRONG_COST === 40 && CS.HINT_COST === 80 && CS.HINTS === 2 && CS.WRONG_MS === 4000 && CS.COMBO_MS === 3500 && CS.CAP === 1000, "scoring constants match the practice Page");
t(CS.STACK_AT === 500 && CS.HIT_PAD === 18 && CS.VW === 320 && CS.VH === 240 && CS.DBL_MAX_MS === 350 && CS.DBL_MAX_PX === 24, "scenes stack below 500px, taps get an 18-unit pad, and a double tap is 350ms / 24px");
t(CS.DIFFS.length === 8 && CS.DIFFS.map(d => d.id).join(",") === "num,clock,hours,window,pigeon,awning,meter,puddle", "eight named differences");
t(CS.DIFFS[0].label === "Building number 128 vs 126" && CS.DIFFS[1].label === "Clock at 10:10 vs 10:12" && CS.DIFFS[2].label === "Cafe hours 7-7 vs 7-6" && CS.DIFFS[3].label === "One office window unlit" && CS.DIFFS[4].label === "Pigeon missing from the ledge" && CS.DIFFS[5].label === "Cafe awning stripe pattern" && CS.DIFFS[6].label === "Parking meter 25 vs 35" && CS.DIFFS[7].label === "Lamp reflection in the puddle", "difference labels match the Page");
t(CS.scoreOf(0, 0, 45000, false, 0, 0) === 0 && CS.scoreOf(8, 0, 0, true, 0, 0) === 800, "finds are 100 each and leftover time is 0 when the clock is empty");
t(CS.timeBonus(45000, false) === 0 && CS.timeBonus(0, true) === 0 && CS.timeBonus(45000, true) === 100 && CS.timeBonus(22500, true) === 50, "time bonus is leftover/45s times 100, only if all 8 are found");
t(CS.comboExtra(1) === 25 && CS.comboExtra(2) === 35 && CS.comboExtra(3) === 45, "combo is 15 + streak*10");
t(CS.scoreOf(8, 25, 22500, true, 0, 0) === 875, "8 finds, one combo, half the clock left is 800+25+50");
t(CS.scoreOf(6, 0, 10000, false, 1, 1) === 480, "6 finds minus a miss and a hint, no time bonus if any are missed");
t(CS.scoreOf(0, 0, 0, false, 3, 0) === 0, "the score floors at 0");
t(CS.scoreOf(8, 385, 45000, true, 0, 0) === 1000, "the score clamps at 1,000");
t(CS.scoreOf(8, 0, 45000, true, 0, 2) === 740, "two hints cost 160 even on a perfect find");
const hit = CS.hitTest([], CS.DIFFS[0].x, CS.DIFFS[0].y);
t(hit.kind === "hit" && hit.diff.id === "num", "a tap on a difference counts");
const pad = CS.hitTest([], CS.DIFFS[0].x + CS.DIFFS[0].r + CS.HIT_PAD - 0.5, CS.DIFFS[0].y);
t(pad.kind === "hit" && pad.diff.id === "num", "the forgiving radius reaches r+18");
const miss = CS.hitTest([], CS.DIFFS[0].x + CS.DIFFS[0].r + CS.HIT_PAD + 1, CS.DIFFS[0].y);
t(miss.kind === "miss", "a tap just outside the pad is a miss");
t(CS.hitTest(["num"], CS.DIFFS[0].x, CS.DIFFS[0].y).kind === "repeat", "a second tap on a found difference is ignored");
t(CS.TAP_MAX_PX === 10 && CS.TAP_MAX_MS === 300 && CS.TAP_DEBOUNCE_MS === 400, "a clean tap is within 10px and 300ms; marks debounce for 400ms");
t(CS.isCleanTap({ x: 40, y: 80, t: 1000 }, { x: 40, y: 80, t: 1100 }) === true, "a still, quick pointerup is a clean tap");
t(CS.isCleanTap({ x: 40, y: 80, t: 1000 }, { x: 50, y: 80, t: 1300 }) === true, "a 10px, 300ms lift still counts");
t(CS.isCleanTap({ x: 40, y: 80, t: 1000 }, { x: 51, y: 80, t: 1100 }) === false, "a drag over 10px is not a tap");
t(CS.isCleanTap({ x: 40, y: 80, t: 1000 }, { x: 40, y: 80, t: 1301 }) === false, "a hold longer than 300ms is not a tap");
t(CS.isCleanTap({ x: 40, y: 80, t: 1000 }, { x: 40, y: 200, t: 1400 }) === false, "a vertical scroll-drag is not a miss");
t(CS.isDoubleTap({ x: 40, y: 80, t: 1000 }, { x: 40, y: 80, t: 1350 }) === true, "two taps 350ms apart are a double tap");
t(CS.isDoubleTap({ x: 40, y: 80, t: 1000 }, { x: 64, y: 80, t: 1200 }) === true, "two taps 24px apart are a double tap");
t(CS.isDoubleTap({ x: 40, y: 80, t: 1000 }, { x: 40, y: 80, t: 1351 }) === false, "taps 351ms apart are not a double tap");
t(CS.isDoubleTap({ x: 40, y: 80, t: 1000 }, { x: 65, y: 80, t: 1200 }) === false, "taps 25px apart are not a double tap");
t(CS.isDoubleTap({ x: 40, y: 80, t: 1000 }, null) === false, "a single tap is not a double tap");
const stackedFit = CS.fitScene(336, 340, true);
t(stackedFit.stacked && stackedFit.height * 2 <= 340 && stackedFit.width <= 336, "stacked scenes fit width and half the leftover height each");
const rowFit = CS.fitScene(1000, 400, false);
t(!rowFit.stacked && rowFit.width * 2 + 10 <= 1000 && rowFit.height <= 400, "side-by-side scenes fit the leftover height");
t(CS.tapDebounced(1500, 1200) === true && CS.tapDebounced(1599, 1200) === true && CS.tapDebounced(1600, 1200) === false, "taps within 400ms of the last mark are ignored");
t(CS.isIgnoredTarget({ className: "cs-hud" }) && CS.isIgnoredTarget({ className: "cs-label" }) && CS.isIgnoredTarget({ className: "cs-tip" }) && !CS.isIgnoredTarget({ className: "cs-scenes" }), "HUD, labels, and the tip are ignored");
CS.DIFFS.forEach(d => t(CS.hitTest([], d.x, d.y).diff.id === d.id, d.id + " has a unique hit at its center"));
const a = CS.hands(156, 40, 10, 10, 7, 10);
const b = CS.hands(156, 40, 10, 12, 7, 10);
t(Math.hypot(a.mx - b.mx, a.my - b.my) > 1 && Math.abs(a.hx - b.hx) + Math.abs(a.hy - b.hy) > 0, "10:10 and 10:12 move the clock hands");
t(CS.onEpoch(Math.floor(Date.parse("2026-11-30T00:00:00Z") / 864e5)) === true && CS.onEpoch(Math.floor(Date.parse("2026-11-29T00:00:00Z") / 864e5)) === false, "epoch matches the admin date key");

const src = fs.readFileSync(path.join(root, "city-street.js"), "utf8");
const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
t(/SLOT-5 SCHEDULE/.test(src) && /const DAYS = \["2026-11-30", "2026-12-04", "2026-12-08", "2026-12-21", "2026-12-29"\];/.test(src), "the schedule lives in one obvious DAYS line");
t(/pointerdown/.test(src) && /pointerup/.test(src) && /click/.test(src) && /dblclick/.test(src) && /isCleanTap/.test(src) && /isDoubleTap/.test(src), "scenes take a double tap or double click, not a single pointerdown");
t(/cs-play/.test(src) && /cs-play/.test(css) && /!k\.classList\.contains\("cs-play"\)/.test(app), "the play area is excluded from fit-screen zoom");
t(/STACK_AT = 500/.test(src) && /\.cs-scenes\{/.test(css) && /flex-direction:column/.test(css) && /\.cs-scenes\.cs-row\{flex-direction:row/.test(css) && /overflow:hidden/.test(css) && /touch-action:none/.test(css) && /overscroll-behavior:none/.test(css) && !/body\.in-game \.game-body>\.cs-play\{[^}]*overflow-y:auto/.test(css) && !/\.cs-hud\{[^}]*position:sticky/.test(css), "scenes stack on a 390px phone, sit side by side from 500px, and do not scroll the page");
t(index.includes("city-street.js?v=dec29c") && admin.includes("city-street.js?v=dec29c") && index.includes("app.js?v=jan02b") && admin.includes("app.js?v=jan02b") && index.includes("style.css?v=jan02a") && index.includes("i18n.js?v=jan02a"), "the page loads city-street, app, style and i18n at dec8b");
t(/GLOBE_HOME = \{ lat: 39, lon: -98 \}/.test(app) && /rotate\(globeHomeRotate\(\)\)/.test(app) && /toXY\(GLOBE_HOME\)/.test(app), "the globe and flat map start on the continental USA");
t(!/rotate\(\[-20, -20, 0\]\)/.test(app), "the Africa-centred opening rotate is gone");
t(/haversine/.test(app) && /pinPointsFor/.test(app), "pin scoring and distance math stay in place");
t(/function slot5Wanted\(key\) \{[\s\S]*CityStreet[\s\S]*ReactionTap[\s\S]*EagleEye/.test(app) && app.indexOf("thinkFastCityStreet") < app.indexOf("thinkFastReaction") && /if \(ready === "city" && window\.CityStreet\) return thinkFastCityStreet\(\);\n  if \(ready === "tap" && window\.ReactionTap\) return thinkFastReaction\(\);\n  if \(ready === "eagle" && window\.EagleEye\) return thinkFastPerception\(\)/.test(app), "slot 5 tries City Street, then Reaction Tap, then Eagle Eye");
t(/thinkCatName\(p\.day\)/.test(app) && /thinkCatName\(hero && hero\.day/.test(app), "stored results keep the slot-5 name from that day");
t(/PREVIEW_KEY && !isNaN\(dayOfKey\(PREVIEW_KEY\)\)/.test(app) && /session = newSession\(true\); session\.key = PREVIEW_KEY/.test(app) && /if \(session && !session\.practice\) store\.set/.test(app), "?preview=YYYY-MM-DD starts a practice run and save() skips it");
t(/nice\(k\) \+ "\. City Street\./.test(admin) && /Calle de la Ciudad/.test(admin), "the admin card names City Street");
t(/function cityStreetParts/.test(admin) && /tfName = (rbParts \? rbParts\.name : )?(cgParts \? cgParts\.name : )?slotPlan \? slotPlan\.name : mm \? "Memory Match" : cs \? "City Street"/.test(admin), "admin uses the City Street card when the day is not a draft");

const i18n = require("../i18n.js");
t(i18n.ES["City Street"] === "Calle de la Ciudad", "Spanish tab name");
t(i18n.ES["Tap the differences"] === "Encuentra las diferencias", "Spanish scene prompt");
CS.HOW.forEach((en, i) => t(i18n.ES[en] === CS.HOW_ES[i], "Spanish instruction " + (i + 1)));
t(i18n.ES[CS.INTRO] === CS.INTRO_ES, "Spanish category instructions");
t(i18n.ES["8 differences · 45 seconds"] === "8 diferencias · 45 segundos", "Spanish category blurb");
Object.keys(CS.DIFF_ES).forEach(id => t(!!CS.DIFF_ES[id] && /[áéíóúñÁÉÍÓÚÑ]/.test(CS.DIFF_ES[id] + CS.HOW_ES.join(" ") + CS.INTRO_ES), "Spanish copy has accents (checked once)"));
t(CS.DIFF_ES.num.indexOf("Número") === 0 && CS.DIFF_ES.meter.indexOf("Parquímetro") === 0 && CS.DIFF_ES.hours.indexOf("café") >= 0, "Spanish difference labels");

const drafts = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "drafts.js"), "utf8"), { window: drafts });
t(!drafts.ADMIN_DRAFTS["2026-11-30"] && !drafts.ADMIN_DRAFTS_ES["2026-11-30"], "11/30 left the drafts");

const document = {
  documentElement: { lang: "en", classList: { add() {}, remove() {}, contains() { return false; } }, style: { setProperty() {} } },
  body: { classList: { add() {}, remove() {}, contains() { return false; } }, append() {} },
  querySelector() { return null; },
  getElementById() { return { style: {} }; },
  addEventListener() {},
  createElement() { return { style: {}, classList: { add() {}, remove() {}, contains() { return false; } }, append() {}, setAttribute() {} }; }
};
const sandbox = {
  console, document,
  location: { search: "?dgtest", protocol: "file:", href: "file:///index.html?dgtest" },
  localStorage: { getItem: () => null, setItem() {} },
  navigator: { userAgent: "node" },
  MutationObserver: class { observe() {} disconnect() {} },
  addEventListener() {}, requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
  setTimeout, clearTimeout, setInterval, clearInterval,
  performance: { now: () => 0 }, Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
  parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined,
  CSS: { supports: () => true }, innerHeight: 667, innerWidth: 375,
  matchMedia: () => ({ matches: false, addEventListener() {} })
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
sandbox.BC_NO_BOOT = true;
for (const f of ["content.js", "content.es.js", "anagrams.js", "answers.js", "i18n.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
}
t(sandbox.DGScore.slot5Name("2026-11-22") === "Think Fast", "a stored Think Fast day stays Think Fast");
t(sandbox.DGScore.slot5Name("2026-11-26") === "Brain Teaser" && sandbox.DGScore.slot5Name("2026-11-28") === "Brain Teaser", "stored Brain Teaser days stay Brain Teaser");
t(sandbox.DGScore.slot5Name("2026-11-29") === "Reaction Tap", "11/29 slot 5 stays Reaction Tap");
t(sandbox.DGScore.slot5Name("2026-11-30") === "City Street", "11/30 slot 5 is City Street");
t(sandbox.DGScore.slot5Name("2026-12-01") === "Memory Match", "12/1 is Memory Match");
t(sandbox.DGScore.slot5Name("2026-12-02") === "Brain Teaser", "12/2 slot 5 is Brain Teaser");
t(sandbox.DGScore.slot5Name("2026-12-20") === "Think Fast", "a later unscheduled day stays Think Fast");
t(sandbox.DGTest.cap("2026-11-30", 4) === 1000 && sandbox.DGTest.cap("2026-11-30", 0) === 1000, "11/30 category caps stay 1,000");
t(sandbox.DGTest.cap("2026-11-29", 4) === 1000, "11/29 Reaction Tap cap is unchanged");
t(/return 5000/.test(app), "the day total function still returns 5,000");
t(typeof sandbox.CityStreet.run === "function" && sandbox.CityStreet.on("2026-11-30"), "CityStreet is on the window for 11/30");

// 2026-12-04 Bakery Row scene
const S4 = CS.sceneFor("2026-12-04");
t(S4 && S4.id === "bakery" && S4.diffs.length === 8 && CS.sceneFor("2026-11-30").id === "street" && CS.sceneFor("2026-12-03") == null, "12/4 has its own Bakery Row scene; 11/30 keeps the cafe street");
t(CS.DIFFS.map(d => d.id).join(",") === "num,clock,hours,window,pigeon,awning,meter,puddle", "the Nov 30 differences are unchanged");
t(S4.diffs.map(d => d.id).join(",") === "flag,cat,stripe,basket,plant,lamp,bus,zebra", "eight named Bakery Row differences");
t(!S4.diffs.some(d => /clock|\d{1,2}:\d{2}/i.test(d.label)) && !S4.diffs.some(d => CS.DIFFS.some(o => o.id === d.id)), "no clock-time difference and none of the Nov 30 differences");
S4.diffs.forEach(d => t(CS.hitTest([], d.x, d.y, S4.diffs).diff.id === d.id, d.id + " has a unique hit at its center on Bakery Row"));
S4.diffs.forEach(d => t(d.x - d.r >= 0 && d.x + d.r <= CS.VW && d.y + d.r <= CS.VH && d.y - d.r >= -2, d.id + " sits inside the 320x240 scene"));
t(S4.diffs.every((d, i) => S4.diffs.every((o, j) => i === j || Math.hypot(d.x - o.x, d.y - o.y) >= 40)), "Bakery Row differences are at least 40 units apart");
t(CS.dayPlan("2026-12-04").cap === 1000 && CS.dayPlan("2026-12-04").diffs === 8 && CS.playFor("2026-12-04").diffs.length === 8 && CS.dayPlan("2026-12-03") == null, "12/4 is a 1,000-point, 8-difference plan");
t(CS.drawScene("2026-12-04", "a") !== CS.drawScene("2026-12-04", "b") && CS.drawScene("2026-12-04", "a").length > 2000 && CS.drawScene("2026-12-03", "a") === "", "the two Bakery Row pictures differ");
t(CS.drawScene("2026-12-04", "a").indexOf("BAKERY") > 0 && CS.drawScene("2026-12-04", "a").indexOf("10:10") < 0, "Bakery Row is a new street, not the cafe street");
t(S4.diffs.every(d => S4.diffEs[d.id] && /[a-záéíóúñ]/i.test(S4.diffEs[d.id])) && Object.keys(S4.diffEs).length === 8, "every Bakery Row difference has Spanish copy");
t(CS.introFor("2026-12-04") === CS.INTRO_1204 && CS.introFor("2026-11-30") === CS.INTRO && i18n.ES[CS.INTRO_1204] === CS.INTRO_ES_1204 && /Bakery Row/.test(CS.INTRO_1204) && /Double-tap/.test(CS.INTRO_1204), "intro copy follows the scheduled day and has a Spanish version");
const S8 = CS.sceneFor("2026-12-08");
t(S8 && S8.id === "winter" && S8.diffs.length === 8 && S8.diffs.map(d => d.id).join(",") === "smoke,wreath,star,ornament,bulb,price,nose,sled", "12/8 has its own Winter Square scene with eight named differences");
t(!S8.diffs.some(d => /clock|\d{1,2}:\d{2}/i.test(d.label)) && !S8.diffs.some(d => CS.DIFFS.some(o => o.id === d.id) || S4.diffs.some(o => o.id === d.id)), "Winter Square repeats no earlier difference");
S8.diffs.forEach(d => t(CS.hitTest([], d.x, d.y, S8.diffs).diff.id === d.id, d.id + " has a unique hit at its center on Winter Square"));
S8.diffs.forEach(d => t(d.x - d.r >= 0 && d.x + d.r <= CS.VW && d.y + d.r <= CS.VH && d.y - d.r >= -2, d.id + " sits inside the 320x240 scene"));
t(S8.diffs.every((d, i) => S8.diffs.every((o, j) => i === j || Math.hypot(d.x - o.x, d.y - o.y) >= 40)), "Winter Square differences are at least 40 units apart");
t(CS.dayPlan("2026-12-08").cap === 1000 && CS.playFor("2026-12-08").diffs.length === 8 && CS.drawScene("2026-12-08", "a") !== CS.drawScene("2026-12-08", "b") && CS.drawScene("2026-12-08", "a").indexOf("COCOA") > 0, "12/8 is a 1,000-point, 8-difference Winter Square");
t(S8.diffs.every(d => S8.diffEs[d.id]) && CS.introFor("2026-12-08") === CS.INTRO_1208 && i18n.ES[CS.INTRO_1208] === CS.INTRO_ES_1208, "Winter Square has Spanish differences and intro");
t(sandbox.DGScore.slot5Name("2026-12-08") === "City Street" && sandbox.DGTest.cap("2026-12-08", 4) === 1000, "12/8 slot 5 is City Street, cap 1,000");
const S21 = CS.sceneFor("2026-12-21");
t(S21 && S21.id === "harbor" && S21.diffs.map(d => d.id).join(",") === "vane,pane,bird,sail,sign,bollard,porthole,hoop", "12/21 has the Harbor Pier scene with eight named differences");
t(S21.diffs.every((d, i) => S21.diffs.every((o, j) => i === j || Math.hypot(d.x - o.x, d.y - o.y) > d.r + o.r + 2 * CS.HIT_PAD)), "Harbor Pier hitboxes do not overlap");
t(CS.drawScene("2026-12-21", "a").indexOf("PIER 4") > 0 && CS.drawScene("2026-12-21", "b").indexOf("PIER 7") > 0 && S21.diffs.every(d => S21.diffEs[d.id]), "Harbor Pier pictures differ and every difference has Spanish copy");
t(sandbox.DGScore.slot5Name("2026-12-04") === "City Street" && sandbox.DGTest.cap("2026-12-04", 4) === 1000 && sandbox.DGTest.cap("2026-12-04", 0) === 1000, "12/4 slot 5 is City Street, cap 1,000, day total 5,000");
const S29 = CS.sceneFor("2026-12-29");
t(S29 && S29.id === "market" && S29.diffs.map(d => d.id).join(",") === "bird,clock,awning,apple,price,dog,flowers,bell", "12/29 has the Farmers' Market scene with eight named differences");
t(S29.diffs.filter(d => !d.box).every((d, i, all) => all.every((o, j) => i === j || Math.hypot(d.x - o.x, d.y - o.y) > d.r + o.r + 2 * CS.HIT_PAD)), "Farmers' Market circle hitboxes do not overlap");
t((() => { const box = S29.diffs.find(d => d.id === "awning").box; return S29.diffs.filter(d => !d.box).every(d => { const nx = Math.max(box.x, Math.min(d.x, box.x + box.w)); const ny = Math.max(box.y, Math.min(d.y, box.y + box.h)); return Math.hypot(d.x - nx, d.y - ny) > d.r + CS.HIT_PAD; }); })(), "the changed awning box does not overlap another difference");
t((() => { const box = S29.diffs.find(d => d.id === "dog").box; return S29.diffs.filter(d => d.id !== "dog").every(d => { if (d.box) return !(box.x < d.box.x + d.box.w && box.x + box.w > d.box.x && box.y < d.box.y + d.box.h && box.y + box.h > d.box.y); const nx = Math.max(box.x, Math.min(d.x, box.x + box.w)); const ny = Math.max(box.y, Math.min(d.y, box.y + box.h)); return Math.hypot(d.x - nx, d.y - ny) > d.r + CS.HIT_PAD; }); })(), "the dog and leash box does not overlap another difference");
t(CS.hitTest([], 30, 208, S29.diffs, S29.decoys).diff.id === "dog" && CS.hitTest([], 100, 196, S29.diffs, S29.decoys).diff.id === "dog" && CS.drawScene("2026-12-29", "a").includes("#C4844A") && !CS.drawScene("2026-12-29", "b").includes("#C4844A"), "the dog, leash, and post count as one difference and are absent from the changed picture");
t(/env\.day === "2026-12-29"/.test(src) && /timer-fill/.test(src) && /timer-text/.test(src), "Dec 29 City Street paints the shared countdown timer bar");
t(CS.hitTest([], 14, 98, S29.diffs, S29.decoys).diff.id === "awning" && CS.hitTest([], 110, 98, S29.diffs, S29.decoys).diff.id === "awning" && CS.hitTest([], 62, 90, S29.diffs, S29.decoys).diff.id === "awning", "any tap on the changed left awning counts");
t(S29.decoys.every(box => CS.hitTest([], box.x + box.w / 2, box.y + box.h / 2, S29.diffs, S29.decoys).kind === "miss"), "each look-alike green awning stripe is a wrong tap");
t(S29.decoys.every(box => S29.diffs.every(d => !(d.box && box.x < d.box.x + d.box.w && box.x + box.w > d.box.x && box.y < d.box.y + d.box.h && box.y + box.h > d.box.y))), "green-stripe wrong-tap zones do not overlap the changed awning");
t(CS.scoreOf(1, 0, 40000, false, 1, 0) === 60 && CS.WRONG_COST === 40 && CS.WRONG_MS === 4000, "a wrong tap costs 40 points and 4 seconds, and the score stays at least 0");
t(CS.drawScene("2026-12-29", "a") !== CS.drawScene("2026-12-29", "b") && CS.drawScene("2026-12-29", "a").indexOf("MARKET") > 0 && CS.drawScene("2026-12-29", "a").indexOf("$2") > 0 && CS.drawScene("2026-12-29", "b").indexOf("$5") > 0 && S29.diffs.every(d => S29.diffEs[d.id]), "Farmers' Market pictures differ and every difference has Spanish copy");
t(CS.introFor("2026-12-29") === CS.INTRO_1229 && i18n.ES[CS.INTRO_1229] === CS.INTRO_ES_1229 && CS.dayPlan("2026-12-29").cap === 1000, "12/29 City Street intro has a Spanish version and is worth 1,000");

const lbSrc = fs.readFileSync(path.join(root, "leaderboard.js"), "utf8");
const lbSandbox = { console, document: { body: {}, documentElement: { lang: "en" }, getElementById() { return null; }, querySelector() { return null; }, createElement() { return { style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, addEventListener() {} }; }, addEventListener() {} }, location: { search: "", protocol: "file:", href: "file:///" }, localStorage: { getItem: () => null, setItem() {} }, addEventListener() {}, fetch() { return Promise.resolve({ json: async () => ({}) }); }, CityStreet: { on: key => key === "2026-11-30" }, ReactionTap: { on: key => key === "2026-11-29" }, EagleEye: { on: key => key === "2026-11-26" || key === "2026-11-27" || key === "2026-11-28" } };
lbSandbox.window = lbSandbox;
lbSandbox.BCDaily = { todayKey: () => "2026-11-30" };
vm.createContext(lbSandbox);
vm.runInContext(lbSrc, lbSandbox, { filename: "leaderboard.js" });
const lb = lbSandbox.DailyBoard;
t(lb.fifthName("2026-11-30") === "Think Fast", "11/30 board tab is Think Fast");
t(lb.fifthName("2026-11-29") === "Think Fast", "11/29 board tab is Think Fast");
t(lb.fifthName("2026-11-28") === "Think Fast" && lb.fifthName("2026-11-22") === "Think Fast", "board tabs use Think Fast for slot 5");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

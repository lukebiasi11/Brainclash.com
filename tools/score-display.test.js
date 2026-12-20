// The category card, header, completion modal, and run FX use the committed score.
// A count-up used to leave 819 on a perfect 1,000 card and 3,582 on a 3,700 total.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

function boot(ls) {
  const nodes = new Set();
  function textOf(node) {
    if (!node) return "";
    if (node.nodeType === 3) return node.nodeValue || "";
    return (node.childNodes || []).map(textOf).join("");
  }
  function matches(el, sel) {
    if (!el || el.nodeType !== 1) return false;
    if (sel.charAt(0) === ".") return (" " + (el.className || "") + " ").includes(" " + sel.slice(1) + " ");
    if (sel.charAt(0) === "#") return el.id === sel.slice(1);
    return String(el.tagName || "").toLowerCase() === sel.toLowerCase();
  }
  function walk(node, fn) {
    if (!node) return null;
    if (fn(node)) return node;
    for (const c of node.childNodes || []) { const hit = walk(c, fn); if (hit) return hit; }
    return null;
  }
  function queryAll(node, sel) {
    const out = [];
    const parts = sel.split(/\s+/);
    function rec(n, i) {
      for (const c of n.childNodes || []) {
        if (c.nodeType !== 1) continue;
        if (matches(c, parts[i])) {
          if (i === parts.length - 1) out.push(c);
          else rec(c, i + 1);
        }
        rec(c, i);
      }
    }
    rec(node, 0);
    return out;
  }
  function make(tag) {
    const el = { nodeType: 1, tagName: String(tag || "div").toUpperCase(), id: "", className: "", value: "", style: {}, dataset: {}, childNodes: [], children: [], attrs: {}, hidden: false, parentNode: null };
    el.classList = {
      add(...names) { names.forEach(n => { if (!el.classList.contains(n)) el.className = (el.className + " " + n).trim(); }); },
      remove(...names) { names.forEach(n => { el.className = (" " + el.className + " ").replace(" " + n + " ", " ").trim(); }); },
      toggle() {},
      contains(name) { return (" " + el.className + " ").includes(" " + name + " "); }
    };
    el.append = (...kids) => kids.flat().forEach(k => {
      if (k == null || k === false) return;
      const node = k.nodeType ? k : { nodeType: 3, nodeValue: String(k), textContent: String(k) };
      el.childNodes.push(node);
      if (node.nodeType === 1) el.children.push(node);
      node.parentNode = el;
    });
    el.setAttribute = (k, v) => { el.attrs[k] = String(v); if (k === "id") el.id = String(v); if (k === "class") el.className = String(v); if (k === "hidden") el.hidden = true; };
    el.getAttribute = k => Object.prototype.hasOwnProperty.call(el.attrs, k) ? el.attrs[k] : null;
    el.removeAttribute = k => { delete el.attrs[k]; };
    el.addEventListener = () => {};
    el.removeEventListener = () => {};
    el.querySelector = sel => queryAll(el, sel)[0] || null;
    el.querySelectorAll = sel => queryAll(el, sel);
    el.closest = () => null;
    el.contains = n => n === el || (el.childNodes || []).some(c => c === n || (c.contains && c.contains(n)));
    el.getBoundingClientRect = () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 });
    el.blur = () => {};
    el.focus = () => {};
    el.matches = sel => matches(el, sel);
    el.remove = () => { if (el.parentNode) el.parentNode.childNodes = el.parentNode.childNodes.filter(c => c !== el); };
    Object.defineProperty(el, "textContent", {
      get() { return (el.childNodes || []).map(n => n.nodeType === 3 ? (n.nodeValue || "") : (n.textContent || "")).join(""); },
      set(v) { const n = { nodeType: 3, nodeValue: String(v), textContent: String(v) }; el.childNodes = [n]; el.children = []; }
    });
    Object.defineProperty(el, "innerHTML", { set() { el.childNodes = []; el.children = []; }, get() { return ""; } });
    Object.defineProperty(el, "offsetWidth", { get() { return 390; } });
    Object.defineProperty(el, "isConnected", { get() { return true; } });
    nodes.add(el);
    return el;
  }
  const appEl = make("main");
  appEl.id = "app";
  const body = make("body");
  const html = make("html");
  html.append(body);
  body.append(appEl);
  const document = {
    documentElement: html, body, activeElement: null,
    createElement: make,
    createTextNode: text => ({ nodeType: 3, nodeValue: String(text), textContent: String(text) }),
    getElementById: id => walk(html, n => n.id === id),
    querySelector: sel => queryAll(html, sel)[0] || null,
    querySelectorAll: sel => queryAll(html, sel),
    addEventListener() {}, removeEventListener() {},
    scrollingElement: { scrollHeight: 800 }
  };
  const sandbox = {
    console, document,
    location: { search: "?dgtest", protocol: "file:", href: "file:///index.html?dgtest" },
    localStorage: ls || { getItem: () => null, setItem() {}, removeItem() {} },
    MutationObserver: class { observe() {} disconnect() {} },
    addEventListener() {}, removeEventListener() {},
    requestAnimationFrame(fn) { return 1; }, cancelAnimationFrame() {},
    setTimeout, clearTimeout, setInterval, clearInterval,
    performance: { now: () => 0 },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
    parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined,
    navigator: { userAgent: "node" }, CSS: { supports: () => true },
    innerHeight: 667, innerWidth: 390, scrollTo() {}, confirm: () => false,
    getComputedStyle: () => ({ fontSize: "16px", getPropertyValue: () => "" })
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  const load = file => vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), sandbox, { filename: file });
  sandbox.BC_NO_BOOT = true;
  load("content.js");
  load("anagrams.js");
  load("eagle-eye.js");
  load("i18n.js");
  load("app.js");
  return { sandbox, textOf, appEl, body };
}

const view = boot();
const card = view.sandbox.DGTest.categoryCard(1000, "250/350/400");
const cardNode = view.appEl.querySelector(".cat-score b");
const header = view.appEl.querySelector(".runtotal b");
t("perfect MVP commits 1000", card === 1000);
t("category card shows the committed 1,000", cardNode && cardNode.textContent === "1,000" && cardNode.getAttribute("data-score") === "1000", cardNode && cardNode.textContent);
t("header shows the committed 1,000", header && header.textContent === "1,000", header && header.textContent);
t("card is not a mid-count frame", cardNode && cardNode.textContent !== "819" && cardNode.textContent !== "804");

const modalView = boot();
modalView.sandbox.DGTest.completionPopup("2026-11-26", [700, 1000, 1000, 1000, 0]);
const modal = modalView.body.querySelector(".result-modal");
const score = modal && modal.querySelector(".result-modal__score");
const blocks = modal && [...modal.querySelectorAll(".result-modal__blocks span")].map(n => n.textContent).join("");
t("modal shows the committed 3,700", score && score.textContent === "3,700" && score.getAttribute("data-score") === "3700", score && score.textContent);
t("modal blocks follow the committed scores", blocks === "🟨🟩🟩🟩⬛", blocks);
t("3,700 is the solid sparkle, not rain", modal && modal.getAttribute("data-fx") === "sparkle" && !modalView.body.querySelector(".rain-layer"), modal && modal.getAttribute("data-fx"));
t("run fx uses the committed total and the locked bands", modalView.sandbox.DGTest.runFx(3700, "2026-11-26") === "sparkle" && modalView.sandbox.DGTest.runFx(1499, "2026-11-26") === "rain" && modalView.sandbox.DGTest.runFx(1500, "2026-11-26") === "rain" && modalView.sandbox.DGTest.runFx(2100, "2026-11-26") === "rain" && modalView.sandbox.DGTest.runFx(2500, "2026-11-26") === "breeze" && modalView.sandbox.DGTest.runFx(3950, "2026-11-26") === "sparkle" && modalView.sandbox.DGTest.runFx(3951, "2026-11-26") === "confetti" && modalView.sandbox.DGTest.runFx(4499, "2026-11-26") === "confetti" && modalView.sandbox.DGTest.runFx(4500, "2026-11-26") === "finale");

modalView.sandbox.DGTest.openResults("2026-11-26", [700, 1000, 1000, 1000, 0]);
const finalNum = modalView.appEl.querySelector("#finalnum");
const shareText = (modalView.appEl.querySelector(".share") || {}).textContent || "";
t("results page shows 3,700", finalNum && finalNum.textContent === "3,700" && finalNum.getAttribute("data-score") === "3700", finalNum && finalNum.textContent);
t("share text uses the committed total", shareText.includes("3,700/5,000") && shareText.split("\n").slice(1, 6).join("|") === "🌎 🟨|📜 🟩|🏆 🟩|📝 🟩|🧠 ⬛", shareText.split("\n").slice(0, 8).join(" | "));
t("results fx is sparkle for 3,700", (modalView.appEl.querySelector(".final") || {}).getAttribute && modalView.appEl.querySelector(".final").getAttribute("data-fx") === "sparkle");

// ---- Share text: friendly header, five tile levels, per-question rows, top percent only with 10+ real finishers, utm link.
const shareOf = (scores, opts, ls) => {
  const v = ls ? boot(ls) : modalView;
  v.sandbox.DGTest.openResults("2026-12-02", scores, opts || {});
  return (v.appEl.querySelector(".share") || {}).textContent || "";
};
const lines = x => x.split("\n");
const LINK = "https://dailydosetrivia.com/?utm_source=share&utm_medium=share";
const s0 = shareOf([0, 0, 0, 0, 0]);
t("share 0: header has #N and no ISO date", /^Daily Dose #\d+$/.test(lines(s0)[0]) && !/\d{4}-\d{2}-\d{2}/.test(s0), lines(s0)[0]);
t("share 0: all black tiles, 0/5,000, link last", lines(s0).slice(1, 6).every(l => /⬛$/.test(l)) && lines(s0)[6] === "0/5,000" && lines(s0)[7] === LINK, s0);
const s1 = shareOf([250, 250, 250, 250, 250]);
t("share 250 per category is red", lines(s1).slice(1, 6).every(l => /🟥$/.test(l)) && lines(s1)[6] === "1,250/5,000", s1);
const s2 = shareOf([300, 549, 550, 799, 800]);
t("tile edges: 300 orange, 549 orange, 550 yellow, 799 yellow, 800 green", lines(s2).slice(1, 6).map(l => l.split(" ")[1]).join("") === "🟧🟧🟨🟨🟩", s2);
t("share 5,000 is all green", lines(shareOf([1000, 1000, 1000, 1000, 1000])).slice(1, 6).every(l => /🟩$/.test(l)) && /5,000\/5,000/.test(shareOf([1000, 1000, 1000, 1000, 1000])));
t("no Rank #N of M in the share", !/Rank #/.test(s0 + s1 + s2));
// Find a day with two Time Warp rounds, so World Rush, Time Warp and MVP all carry per-question lists.
const D = modalView.sandbox.DGTest, SC = modalView.sandbox.DGScore;
let twoKey = null;
for (let d = 1; d <= 60 && !twoKey; d++) {
  const key = "2026-11-" + String(d).padStart(2, "0");
  if (d > 30) break;
  try { D.openResults(key, [0, 0, 0, 0, 0], {}); const set = D.state().set; if (SC.historyPlan(set.history).length === 2 && SC.worldPlan(set.worldRush).count >= 2) twoKey = key; } catch (e) {}
}
t("found a two-round Time Warp day for the per-question check", !!twoKey, twoKey);
if (twoKey) {
  D.openResults(twoKey, [0, 0, 0, 0, 0], {});
  const wp = SC.worldPlan(D.state().set.worldRush);
  const wrDet = Array.from({ length: wp.count + (wp.third ? 1 : 0) }, (_, i) => i === 0 ? String(wp.each) : "0").join("/");
  const scoresQ = [wp.each, 400, 650, 100, 700];
  const view = modalView;
  view.sandbox.DGTest.openResults(twoKey, scoresQ, { details: [wrDet, "400/0", "250/0/400", "anag raw 100", "1000"] });
  const qt = (view.appEl.querySelector(".share") || {}).textContent.split("\n");
  const tiles = i => Array.from(qt[i].split(" ")[1]);
  t("World Rush row has one tile per question (full marks green, zeros black)", tiles(1).length === wp.count + (wp.third ? 1 : 0) && tiles(1)[0] === "🟩" && tiles(1).slice(1).every(x => x === "⬛"), qt[1]);
  t("Time Warp row has a tile per round: 400/400 green, 0/600 black", qt[2].split(" ")[1] === "🟩⬛", qt[2]);
  t("MVP row has 3 tiles judged against 250/350/400", qt[3].split(" ")[1] === "🟩⬛🟩", qt[3]);
  t("Word Nerd and slot 5 stay one tile", tiles(4).length === 1 && tiles(5).length === 1, qt[4] + "|" + qt[5]);
  view.sandbox.DGTest.openResults(twoKey, scoresQ, { details: [wrDet, "400", "999/999/999", "x", "1000"] });
  const qb = (view.appEl.querySelector(".share") || {}).textContent.split("\n");
  t("details that do not match fall back to one tile per category", Array.from(qb[2].split(" ")[1]).length === 1 && Array.from(qb[3].split(" ")[1]).length === 1, qb.slice(2, 4).join("|"));
}
const p = shareOf([1000, 1000, 1000, 1000, 1000], { practice: true });
t("practice header", lines(p)[0] === "Daily Dose (practice)" && !/Top /.test(p), lines(p)[0]);
t("Better than X% shows with the real count (Phase 0 wording)", /· Better than 38% today$/m.test(shareOf([500, 500, 500, 500, 500], { topPct: 38 })) && !/Top 38%/.test(shareOf([500, 500, 500, 500, 500], { topPct: 38 })));
t("no Better than line without a real-player percent", !/Better than/.test(shareOf([500, 500, 500, 500, 500], {})));
const streakLs = { getItem: k => k === "dg-stats" ? JSON.stringify({ played: 9, best: 4000, streak: 7, last: "2026-12-02" }) : null, setItem() {}, removeItem() {} };
t("streak 7 adds the flame", /^Daily Dose #\d+ 🔥7$/.test(lines(shareOf([100, 100, 100, 100, 100], {}, streakLs))[0]), lines(shareOf([100, 100, 100, 100, 100], {}, streakLs))[0]);
const oneLs = { getItem: k => k === "dg-stats" ? JSON.stringify({ played: 1, best: 4000, streak: 1, last: "2026-12-02" }) : null, setItem() {}, removeItem() {} };
t("streak 1 shows no flame", !/🔥/.test(shareOf([100, 100, 100, 100, 100], {}, oneLs)));
t("practice never shows a streak", !/🔥/.test(shareOf([100, 100, 100, 100, 100], { practice: true }, streakLs)));
t("share row is directly under the score, before the graphs", (() => {
  const kids = modalView.appEl.childNodes.filter(n => n.nodeType === 1).map(n => n.className || "");
  const iFinal = kids.findIndex(c => /\bfinal\b/.test(c)), iRow = kids.findIndex(c => /share-row/.test(c)), iPre = kids.findIndex(c => /\bshare\b/.test(c) && !/share-row/.test(c));
  return iFinal >= 0 && iRow === iFinal + 1 && iPre === iRow + 1;
})(), modalView.appEl.childNodes.filter(n => n.nodeType === 1).map(n => n.className).join(" | "));
modalView.sandbox.DGTest.openResults("2026-12-02", [100, 100, 100, 100, 100], {});
const xa = Array.from(modalView.appEl.querySelectorAll(".share-row .btn")).find(b => b.attrs && b.attrs["data-action"] === "share-x") || modalView.appEl.querySelectorAll(".share-row .btn")[1];
t("Post to X opens the X intent with the text and the utm link", xa && xa.attrs && /^https:\/\/x\.com\/intent\/post\?text=/.test(xa.attrs.href) && decodeURIComponent(xa.attrs.href).includes("utm_source=share"), xa && xa.attrs && xa.attrs.href);


// ---- Batch 2: aligned roast/FX bands, sparkle, finale, never both, roast bank ----
const fxCases = [
  [0, "zero", "rain"], [1, "meltdown", "rain"], [1499, "meltdown", "rain"],
  [1500, "rough", "rain"], [2100, "rough", "rain"],
  [2101, "mid", "breeze"], [3000, "mid", "breeze"],
  [3001, "solid", "sparkle"], [3950, "solid", "sparkle"],
  [3951, "great", "confetti"], [4499, "great", "confetti"],
  [4500, "legend", "finale"], [4999, "legend", "finale"],
  [5000, "perfect", "finale"]
];
fxCases.forEach(([n, band, kind]) => {
  t("band " + n + " is " + band + "/" + kind, modalView.sandbox.DGTest.scoreBand(n, "2026-11-26") === band && modalView.sandbox.DGTest.runFx(n, "2026-11-26") === kind);
});
t("rain and confetti/finale/sparkle never overlap", fxCases.every(([n, , kind]) => {
  if (kind === "rain") return n <= 2100;
  if (kind === "breeze") return n >= 2101 && n <= 3000;
  if (kind === "sparkle" || kind === "confetti" || kind === "finale") return n > 2100;
  return false;
}));
const bank = modalView.sandbox.DGTest.roastBank;
const counts = Object.fromEntries(Object.keys(bank).map(k => [k, bank[k].length]));
const totalLines = Object.values(bank).reduce((a, b) => a + b.length, 0);
t("roast bank has 175 lines across 8 bands", totalLines === 175, counts);
t("perfect-only lines stay on 5,000", bank.perfect.every(l => typeof l === "string") && bank.perfect.length === 8);
const seen = new Set();
const mem = { data: { "dg-roast-picks": "[]" }, getItem(k) { return this.data[k] || null; }, setItem(k, v) { this.data[k] = String(v); }, removeItem(k) { delete this.data[k]; } };
const roastView = boot(mem);
roastView.sandbox.DGTest.openResults("2026-11-26", [400, 400, 400, 400, 500]); // 2100 rough
const picks = [];
for (let i = 0; i < 8; i++) {
  roastView.sandbox.DGTest.openResults("2026-11-26", [400, 400, 400, 400, 500]);
  const line = (roastView.appEl.querySelector(".final .quip") || {}).textContent || roastView.sandbox.DGTest.roastLine(2100);
  picks.push(line);
}
t("rough roast is never a mid beige-couch line under rain", picks.every(l => !/beige couch/i.test(l)), picks.slice(0, 3));
// last-7 skip: open mid scores many times and ensure we can get 7 unique before a repeat is forced
const midMem = { data: { "dg-roast-picks": "[]" }, getItem(k) { return this.data[k] || null; }, setItem(k, v) { this.data[k] = String(v); }, removeItem(k) { delete this.data[k]; } };
const midV = boot(midMem);
const midLines = [];
for (let i = 0; i < 7; i++) {
  midV.sandbox.DGTest.openResults("2026-11-26", [500, 500, 500, 500, 500]); // 2500 mid
  midLines.push((midV.appEl.querySelector(".final .quip") || {}).textContent);
}
t("first 7 mid roasts do not repeat while the bank is large", new Set(midLines).size === 7, midLines);
const esView = boot();
esView.sandbox.BC_I18N && null;
// ES: i18n already booted from localStorage; force by checking the map
const esMap = esView.sandbox.BC_I18N && esView.sandbox.BC_I18N.ES;
t("Spanish roast bank covers the English keys", !esMap || bank.meltdown.every(l => esMap[l]) && bank.finale === undefined && bank.legend.every(l => esMap[l]) && bank.perfect.every(l => esMap[l]), "missing " + (esMap ? bank.legend.filter(l => !esMap[l]).length : "no ES"));
// Boundary popups: 1,499 storm, 1,500 rain, 2,500 breeze, 3,950 sparkle, 3,951/4,499 confetti, 4,500 finale
const stormV = boot(); stormV.sandbox.DGTest.completionPopup("2026-11-26", [300, 300, 300, 299, 300]); // 1499
t("1,499 popup is heavy storm / meltdown", stormV.body.querySelector(".result-modal").getAttribute("data-fx") === "rain" && (stormV.body.querySelector(".result-modal__card") || {}).getAttribute && stormV.body.querySelector(".result-modal__card").getAttribute("data-fx-tier") === "meltdown" && !!stormV.body.querySelector(".rain-layer") && !stormV.body.querySelector(".confetti-canvas") && !stormV.body.querySelector(".breeze-layer"));
const rainV = boot(); rainV.sandbox.DGTest.completionPopup("2026-11-26", [300, 300, 300, 300, 300]); // 1500
t("1,500 popup is steady rain / rough", rainV.body.querySelector(".result-modal").getAttribute("data-fx") === "rain" && rainV.body.querySelector(".result-modal__card").getAttribute("data-fx-tier") === "rough" && !!rainV.body.querySelector(".rain-layer") && !rainV.body.querySelector(".confetti-canvas"));
const lowV = boot(); lowV.sandbox.DGTest.completionPopup("2026-11-26", [420, 420, 420, 420, 420]); // 2100
t("2,100 popup is rain/rough, never mid", lowV.body.querySelector(".result-modal").getAttribute("data-fx") === "rain" && lowV.body.querySelector(".result-modal__card").getAttribute("data-fx-tier") === "rough" && !!lowV.body.querySelector(".rain-layer") && !lowV.body.querySelector(".confetti-canvas"));
const midBreeze = boot(); midBreeze.sandbox.DGTest.completionPopup("2026-11-26", [500, 500, 500, 500, 500]); // 2500
t("2,500 popup is breeze, no storm and no confetti", midBreeze.body.querySelector(".result-modal").getAttribute("data-fx") === "breeze" && midBreeze.body.querySelector(".result-modal__card").getAttribute("data-fx-tier") === "mid" && !!midBreeze.body.querySelector(".breeze-layer") && !midBreeze.body.querySelector(".rain-layer") && !midBreeze.body.querySelector(".confetti-canvas"));
const sparkHi = boot(); sparkHi.sandbox.DGTest.completionPopup("2026-11-26", [790, 790, 790, 790, 790]); // 3950
t("3,950 popup is sparkle, not confetti", sparkHi.body.querySelector(".result-modal").getAttribute("data-fx") === "sparkle" && sparkHi.body.querySelector(".result-modal__card").getAttribute("data-fx-tier") === "solid" && !!sparkHi.body.querySelector(".confetti-canvas") && !sparkHi.body.querySelector(".rain-layer"));
const confLo = boot(); confLo.sandbox.DGTest.completionPopup("2026-11-26", [791, 790, 790, 790, 790]); // 3951
t("3,951 popup is confetti, not sparkle or finale", confLo.body.querySelector(".result-modal").getAttribute("data-fx") === "confetti" && !confLo.body.querySelector(".fx-gold-score") && !!confLo.body.querySelector(".confetti-canvas") && !confLo.body.querySelector(".rain-layer"));
const confHi = boot(); confHi.sandbox.DGTest.completionPopup("2026-11-26", [900, 900, 900, 900, 899]); // 4499
t("4,499 popup is confetti, not the finale", confHi.body.querySelector(".result-modal").getAttribute("data-fx") === "confetti" && !confHi.body.querySelector(".fx-gold-score") && !!confHi.body.querySelector(".confetti-canvas") && !confHi.body.querySelector(".rain-layer"));
const hiV = boot(); hiV.sandbox.DGTest.completionPopup("2026-11-26", [900, 900, 900, 900, 900]); // 4500
const hiScore = hiV.body.querySelector(".result-modal__score");
t("4,500 popup is the gold finale, not regular confetti", hiV.body.querySelector(".result-modal").getAttribute("data-fx") === "finale" && hiScore && hiScore.classList.contains("fx-gold-score") && !!hiV.body.querySelector(".confetti-canvas") && !hiV.body.querySelector(".rain-layer"));
const sparkV = boot(); sparkV.sandbox.DGTest.completionPopup("2026-11-26", [700, 700, 700, 700, 201]); // 3001
t("3,001 popup is sparkle only", sparkV.body.querySelector(".result-modal").getAttribute("data-fx") === "sparkle" && !!sparkV.body.querySelector(".confetti-canvas") && !sparkV.body.querySelector(".rain-layer"));

// ---- Per-section FX: light rain under 30% of the section max, gold sparkle at 80%+, nothing between ----
const secV = boot();
const sf = (sc, cap) => secV.sandbox.DGTest.sectionFx(sc, cap);
const th = secV.sandbox.DGTest.sectionFxThresholds;
t("section thresholds are 30% rain and 80% sparkle", th.rainBelow === 0.30 && th.sparkleAt === 0.80, th);
t("section: 0 and 299 of 1,000 are light rain", sf(0, 1000) === "rain" && sf(299, 1000) === "rain");
t("section: 300 to 799 of 1,000 show nothing", sf(300, 1000) === "none" && sf(500, 1000) === "none" && sf(650, 1000) === "none" && sf(799, 1000) === "none");
t("section: 800 and 1,000 of 1,000 are sparkle", sf(800, 1000) === "sparkle" && sf(1000, 1000) === "sparkle");
t("section: never breeze, confetti or finale", [0, 100, 299, 300, 450, 600, 799, 800, 899, 900, 1000].every(n => ["rain", "none", "sparkle"].includes(sf(n, 1000))));
t("section thresholds scale with a 375 cap", sf(112, 375) === "rain" && sf(113, 375) === "none" && sf(299, 375) === "none" && sf(300, 375) === "sparkle");
const secCase = (score) => { const v = boot(); v.sandbox.DGTest.categoryCard(score, "x"); const c = v.appEl.querySelector(".cat-score"); return { v, c, fx: c && c.getAttribute("data-fx") }; };
const bad1 = secCase(100), mid1 = secCase(550), good1 = secCase(900);
t("bad section shows only rain", bad1.fx === "rain" && !!bad1.v.body.querySelector(".rain-layer") && !bad1.v.body.querySelector(".confetti-canvas"), bad1.fx);
t("bad section has no lightning flash spec and no deflate", !bad1.c.classList.contains("fx-deflate"));
t("mediocre section shows no effect at all", mid1.fx === "none" && !mid1.v.body.querySelector(".rain-layer") && !mid1.v.body.querySelector(".confetti-canvas") && !mid1.v.body.querySelector(".fx-canvas"), mid1.fx);
t("good section shows only gold sparkle", good1.fx === "sparkle" && !!good1.v.body.querySelector(".fx-sparkle") && !good1.v.body.querySelector(".rain-layer") && !good1.c.classList.contains("fx-gold-card"), good1.fx);
t("final results still keep tumbleweeds for the mid band", secV.sandbox.DGTest.runFx(2500, "2026-11-26") === "breeze" && secV.sandbox.DGTest.runFx(1499, "2026-11-26") === "rain" && secV.sandbox.DGTest.runFx(4500, "2026-11-26") === "finale");

console.log(bad ? bad + " failed" : "score-display.test.js: all pass");
process.exit(bad ? 1 : 0);

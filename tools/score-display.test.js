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
t("3,700 does not rain", modal && modal.getAttribute("data-fx") === "none" && !modalView.body.querySelector(".rain-layer"), modal && modal.getAttribute("data-fx"));
t("run fx uses the committed total", modalView.sandbox.DGTest.runFx(3700, "2026-11-26") === "none" && modalView.sandbox.DGTest.runFx(2100, "2026-11-26") === "rain" && modalView.sandbox.DGTest.runFx(3950, "2026-11-26") === "confetti" && modalView.sandbox.DGTest.runFx(3591, "2026-11-26") === "none");

modalView.sandbox.DGTest.openResults("2026-11-26", [700, 1000, 1000, 1000, 0]);
const finalNum = modalView.appEl.querySelector("#finalnum");
const shareText = (modalView.appEl.querySelector(".share") || {}).textContent || "";
t("results page shows 3,700", finalNum && finalNum.textContent === "3,700" && finalNum.getAttribute("data-score") === "3700", finalNum && finalNum.textContent);
t("share text uses the committed total", shareText.includes("3,700/5,000") && shareText.split("\n").slice(1, 6).join("|") === "🌎 🟨|📜 🟩|🏆 🟩|📝 🟩|🧠 ⬛", shareText.split("\n").slice(0, 8).join(" | "));
t("results fx is none for 3,700", (modalView.appEl.querySelector(".final") || {}).getAttribute && modalView.appEl.querySelector(".final").getAttribute("data-fx") === "none");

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
t("Top X% shows with the real count", /· Top 38% today$/m.test(shareOf([500, 500, 500, 500, 500], { topPct: 38 })) || /Top 38% today/.test(shareOf([500, 500, 500, 500, 500], { topPct: 38 })));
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
const xa = modalView.appEl.querySelectorAll(".share-row .btn")[0];
t("Post to X opens the X intent with the text and the utm link", xa && xa.attrs && /^https:\/\/x\.com\/intent\/post\?text=/.test(xa.attrs.href) && decodeURIComponent(xa.attrs.href).includes("utm_source=share"), xa && xa.attrs && xa.attrs.href);

console.log(bad ? bad + " failed" : "score-display.test.js: all pass");
process.exit(bad ? 1 : 0);

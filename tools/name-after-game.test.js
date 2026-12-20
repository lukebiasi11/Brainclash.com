// Dec 4: Start asks nothing. A new player's birth year and name are asked together, once, right before the results.
// node tools/name-after-game.test.js
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pathToFileURL } = require("url");

const root = path.join(__dirname, "..");
const stub = path.join(os.tmpdir(), "bc-reconfirm-auth-stub.mjs");
fs.writeFileSync(stub, [
  "export function createClient() {",
  "  return { auth: {",
  "    async getSession() { return { data: { session: null } }; },",
  "    async signInAnonymously() { return { data: { session: { access_token: 'tok' } } }; }",
  "  } };",
  "}",
  ""
].join("\n"));

let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

const bag = {};
global.localStorage = {
  getItem: k => (k in bag ? bag[k] : null),
  setItem: (k, v) => { bag[k] = String(v); },
  removeItem: k => { delete bag[k]; },
  key: i => Object.keys(bag)[i] || null,
  get length() { return Object.keys(bag).length; }
};
const sbag = {};
global.sessionStorage = { getItem: k => (k in sbag ? sbag[k] : null), setItem: (k, v) => { sbag[k] = String(v); }, removeItem: k => { delete sbag[k]; } };
global.location = { pathname: "/index.html", search: "", href: "http://127.0.0.1/index.html" };
global.BC_NO_BOOT = false;
global.LEADERBOARD_ENABLED = true;
global.LEADERBOARD = {
  url: "https://board.example",
  publishableKey: "k",
  supabaseJs: pathToFileURL(stub).href
};
let day = "2026-12-05";
global.BCDaily = { todayKey: () => day };

function domNode(tag) {
  const node = {
    tagName: tag, children: [], parentNode: null, attrs: {}, className: "", _text: "", value: "", hidden: false, disabled: false, listeners: {},
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === "hidden") this.hidden = true; },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; },
    removeAttribute(k) { delete this.attrs[k]; if (k === "hidden") this.hidden = false; },
    append(...kids) {
      kids.forEach(kid => {
        if (kid == null || kid === false) return;
        if (typeof kid !== "object") { this._text += String(kid); return; }
        kid.parentNode = this;
        this.children.push(kid);
      });
    },
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
    removeEventListener() {},
    querySelector(sel) { const all = []; collect(this, all, false); return all.find(n => match(n, sel)) || null; },
    querySelectorAll(sel) { const all = []; collect(this, all, false); return all.filter(n => match(n, sel)); },
    contains(other) { if (other === this) return true; return this.children.some(k => k.contains && k.contains(other)); },
    remove() {
      if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(k => k !== this);
      this.parentNode = null;
    },
    insertBefore(node, before) {
      if (!node) return;
      node.parentNode = this;
      const at = this.children.indexOf(before);
      if (at < 0) this.children.unshift(node);
      else this.children.splice(at, 0, node);
    },
    get firstChild() { return this.children[0] || null; },
    focus() { global.document.activeElement = this; },
    scrollIntoView() {}
  };
  Object.defineProperty(node, "textContent", {
    get() {
      const nested = this.children.map(k => (k && k.textContent) || "").join("");
      return nested || this._text || "";
    },
    set(v) { this.children = []; this._text = v == null ? "" : String(v); }
  });
  return node;
}
function collect(node, out, includeSelf) {
  if (includeSelf) out.push(node);
  (node.children || []).forEach(kid => { if (kid && kid.children) collect(kid, out, true); });
}
function match(node, sel) {
  return String(sel).split(",").some(part => matchOne(node, part.trim()));
}
function matchOne(node, sel) {
  if (!sel) return false;
  if (sel.charAt(0) === "[") {
    const body = sel.slice(1, -1);
    const eq = body.indexOf("=");
    if (eq < 0) return node.getAttribute(body) != null;
    return node.getAttribute(body.slice(0, eq)) === body.slice(eq + 1).replace(/^["']|["']$/g, "");
  }
  if (sel.charAt(0) === ".") return String(node.className || "").split(/\s+/).indexOf(sel.slice(1)) >= 0;
  if (sel.charAt(0) === "#") return node.attrs.id === sel.slice(1);
  if (sel.indexOf(".") > 0) {
    const [tag, cls] = sel.split(".");
    return node.tagName === tag && matchOne(node, "." + cls);
  }
  return node.tagName === sel;
}

const body = domNode("body");
global.document = {
  body: body,
  activeElement: null,
  listeners: {},
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); },
  createElement: domNode,
  contains(node) { return body.contains(node); },
  querySelector(sel) { return body.querySelector(sel); },
  dispatchEvent(ev) { (this.listeners[ev.type] || []).forEach(fn => fn(ev)); return true; }
};
global.Event = function Event(type) { this.type = type; };

const calls = [];
let refreshCount = 0;
global.document.addEventListener("bc-board-refresh", () => { refreshCount += 1; });
global.fetch = async (url, opts) => {
  const parsed = opts && opts.body ? JSON.parse(opts.body) : null;
  calls.push({ url: String(url), body: parsed, method: opts && opts.method, headers: opts && opts.headers || {} });
  if (String(url).indexOf("/leaderboard/check") >= 0) {
    if (parsed && parsed.name === "Nico") return { ok: false, status: 400, async json() { return { ok: false, error: "name_rejected" }; } };
    return { ok: true, status: 200, async json() { return { ok: true, name: parsed.name }; } };
  }
  if (String(url).indexOf("/leaderboard/post") >= 0) {
    if (global.__failPost) throw new Error("offline");
    return { ok: true, status: 200, async json() { return { ok: true, token: "own-row" }; } };
  }
  return { ok: true, status: 200, async json() { return { ok: true, rows: [] }; } };
};

const Filter = require(path.join(root, "name-filter.js"));
let Board = require(path.join(root, "leaderboard.js"));
const i18n = require(path.join(root, "i18n.js"));
const ERR = "That name can't be used. Try a different nickname, or play without a name.";
const FIVE = [900, 800, 700, 600, 500];
const mk = () => ({ key: day, practice: false, scores: FIVE.slice() });
const posts = () => calls.filter(c => c.url.indexOf("/leaderboard/post") >= 0);

function reset() {
  Object.keys(bag).forEach(k => delete bag[k]);
  Object.keys(sbag).forEach(k => delete sbag[k]);
  calls.length = 0;
  refreshCount = 0;
  body.children = [];
  global.__failPost = false;
  global.location.search = "";
  global.document.listeners.keydown = [];
}
async function click(sel) {
  const node = global.document.querySelector(sel);
  const fns = node && node.listeners.click ? node.listeners.click.slice() : [];
  for (const fn of fns) await fn();
  return node;
}
const modal = () => global.document.querySelector("[data-board-end]");
const nameIn = () => global.document.querySelector("[data-board-name-input]");
const yearIn = () => global.document.querySelector("[data-board-year-input]");
function pressEscape() {
  const ev = { key: "Escape", shiftKey: false, preventDefault() {} };
  (global.document.listeners.keydown || []).slice().forEach(fn => fn(ev));
}
const tick = () => new Promise(r => setTimeout(r, 5));

(async () => {
  t("filter still rejects a blocked name", Filter.checkName("admin").ok === false && Filter.checkName("Daily Dose").ok === false && Filter.checkName("Luna").ok === true);
  const ES = i18n.ES;
  t("spanish end step copy", ["Before your results", "Add a name to join today's leaderboard.", "Only used to check you're 13 or older. Your birth year isn't saved.", "Leave it blank for an automatic name.", "See my results", "Saving…", "Join the leaderboard", "Change name"].every(k => typeof ES[k] === "string" && ES[k].length > 0));
  t("the stay-off skip copy is unused on the end step", !fs.readFileSync(path.join(root, "leaderboard.js"), "utf8").includes("Skip: stay off the leaderboard"));
  t("the stale results footer string is gone", !Object.prototype.hasOwnProperty.call(ES, "Add a nickname to appear on today's leaderboard."));

  // Start never asks
  reset();
  t("a new player is not asked at Start", (await Board.beforeStart({})) === true && !modal() && !body.querySelector("[data-board-modal]"));
  bag["bc-board-eligible"] = "yes";
  t("a signed-off player with no name is not asked at Start", (await Board.beforeStart({})) === true && !modal());
  bag["bc-board-name"] = "Luna";
  t("a saved name is not asked at Start", (await Board.beforeStart({})) === true && !modal() && bag["bc-board-name"] === "Luna");
  t("no go-live reconfirm any more", bag["bc_name_reconfirm_v2"] == null);
  reset();
  bag["bc-board-eligible"] = "no"; bag["sb-board-x"] = "1";
  t("under 13 at Start: nothing asked, stored ids dropped", (await Board.beforeStart({})) === true && !modal() && bag["sb-board-x"] == null);

  // New player: finish waits, then one combined step
  reset();
  let s = mk();
  t("a new player owes the step", Board.needsEnd(s) === true);
  await Board.noteFinish(s);
  t("the finish does not post before the step", posts().length === 0);
  let saved = 0;
  const run = Board.finishStep(s, { save() { saved += 1; } });
  await tick();
  t("one screen asks the birth year and the name together", !!modal() && !!yearIn() && !!nameIn() && !!global.document.querySelector("[data-board-save]") && !global.document.querySelector("[data-board-skip]"));
  t("nothing posted while the step is open", posts().length === 0 && saved === 0);
  yearIn().value = "1990";
  nameIn().value = "Luna";
  await click("[data-board-save]");
  const got = await run;
  await got.post;
  t("answer: flag yes, name saved, step closed, session marked", got.outcome === "answered" && bag["bc-board-eligible"] === "yes" && bag["bc-board-name"] === "Luna" && !modal() && s.endDone === true && saved === 1);
  const p1 = posts();
  t("then exactly one post under that name with the five scores", p1.length === 1 && p1[0].body.name === "Luna" && p1[0].body.day === day && p1[0].body.eligible === true && JSON.stringify(p1[0].body.scores) === JSON.stringify(FIVE));
  t("the birth year is never sent or stored", !calls.some(c => JSON.stringify(c.body || {}).indexOf("1990") >= 0 || /year|birth|age|dob/i.test(Object.keys(c.body || {}).join(","))) && !Object.keys(bag).some(k => String(bag[k]).indexOf("1990") >= 0));
  t("the entry is saved for the highlight", JSON.parse(bag["bc-board-entry"] || "null").token === "own-row" && refreshCount === 1);
  t("a second pass asks nothing and does not post again", !Board.needsEnd(s) && (await Board.finishStep(s, {})).outcome === "none" && posts().length === 1);

  // Blank name: automatic alias
  reset(); s = mk();
  let r = Board.finishStep(s, {}); await tick();
  yearIn().value = "1985";
  await click("[data-board-save]");
  let res = await r; await res.post;
  const auto = bag["bc-board-name"];
  t("blank name saves a filter-safe automatic name", res.outcome === "answered" && !bag["bc-board-name-skip"] && typeof auto === "string" && auto.length >= 3 && Filter.checkName(auto).ok === true && posts().length === 1 && posts()[0].body.name === auto);
  t("blank name does not store the birth year", !Object.keys(bag).some(k => String(bag[k]).indexOf("1985") >= 0));
  const firstAuto = auto;
  const prevDay = day;
  day = "2026-12-07";
  delete bag["bc-board-entry"];
  let later = mk();
  t("a later game with the saved auto name does not ask", Board.needsEnd(later) === false);
  await Board.noteFinish(later);
  t("the later game posts the same saved auto name", posts().length === 2 && posts()[1].body.name === firstAuto && posts()[1].body.day === "2026-12-07");
  day = prevDay;


  // Missing year: stays open, error, nothing posts
  reset(); s = mk();
  r = Board.finishStep(s, {}); await tick();
  nameIn().value = "Luna";
  await click("[data-board-save]");
  const yerr = global.document.querySelector("[data-board-year-error]");
  t("an empty year shows an inline error and the step stays", !!modal() && yerr && yerr.hidden === false && yerr.textContent === "Enter the year you were born." && posts().length === 0 && !bag["bc-board-eligible"]);
  yearIn().value = "abcd";
  await click("[data-board-save]");
  t("a non-year also errors", !!modal() && yerr.hidden === false && !bag["bc-board-eligible"]);
  yearIn().value = "1988"; nameIn().value = "Luna";
  await click("[data-board-save]");
  res = await r; await res.post;
  t("then the corrected answer goes through", res.outcome === "answered" && posts().length === 1 && posts()[0].body.name === "Luna");

  // Blocked name: inline error + retry on the same step, finish not posted
  reset(); s = mk();
  r = Board.finishStep(s, {}); await tick();
  yearIn().value = "1990"; nameIn().value = "admin";
  await click("[data-board-save]");
  let err = global.document.querySelector("[data-board-error]");
  t("a blocked name shows the inline error, keeps the step, posts nothing", !!modal() && err && err.hidden === false && err.textContent === ERR && posts().length === 0 && !bag["bc-board-name"] && bag["bc-board-eligible"] === "yes" && !yearIn());
  nameIn().value = "Nico";
  await click("[data-board-save]");
  err = global.document.querySelector("[data-board-error]");
  t("a server rejection errors too and still posts nothing", !!modal() && err.hidden === false && err.textContent === ERR && posts().length === 0 && !bag["bc-board-name"]);
  nameIn().value = "Luna";
  await click("[data-board-save]");
  res = await r; await res.post;
  t("a clean retry saves and posts under the name", res.outcome === "answered" && posts().length === 1 && posts()[0].body.name === "Luna");

  // Under 13
  reset(); s = mk(); bag["sb-board-keep"] = "1";
  r = Board.finishStep(s, {}); await tick();
  yearIn().value = "2020"; nameIn().value = "Luna";
  await click("[data-board-save]");
  res = await r; await res.post;
  t("under 13: flag no, nothing stored or posted, name never saved", res.outcome === "under13" && bag["bc-board-eligible"] === "no" && !bag["bc-board-name"] && calls.length === 0 && bag["sb-board-keep"] == null && !modal());

  // Close / escape: filler username, posted, not known under 13
  reset(); s = mk();
  r = Board.finishStep(s, {}); await tick();
  t("the end step has no stay-off skip", !global.document.querySelector("[data-board-skip]") && !(modal() && /stay off the leaderboard/i.test(modal().textContent)));
  pressEscape();
  res = await r; await res.post;
  const escapeAuto = bag["bc-board-name"];
  t("escape assigns a filler username and posts", res.outcome === "answered" && !modal() && !bag["bc-board-eligible"] && bag["bc-board-opt-in"] === "1" && !bag["bc-board-stay-off"] && typeof escapeAuto === "string" && Filter.checkName(escapeAuto).ok === true && posts().length === 1 && posts()[0].body.name === escapeAuto);
  t("escape is not asked again and a later game posts the same filler", !Board.needsEnd(mk()) && bag["bc-board-name"] === escapeAuto);
  reset(); s = mk();
  r = Board.finishStep(s, {}); await tick();
  yearIn().value = "1990"; nameIn().value = "Luna";
  await click("[data-board-close]");
  res = await r; await res.post;
  const closeAuto = bag["bc-board-name"];
  t("close drops what was typed, assigns a filler, and posts", res.outcome === "answered" && !modal() && !bag["bc-board-eligible"] && closeAuto !== "Luna" && typeof closeAuto === "string" && posts().length === 1 && posts()[0].body.name === closeAuto && !bag["bc-board-stay-off"]);

  // A device that previously chose stay-off is included on the next finish
  reset(); s = mk();
  bag["bc-board-stay-off"] = "1";
  t("a saved stay-off is migrated before the finish posts", Board.needsEnd(s) === false && Board.readStayOff() === false && typeof bag["bc-board-name"] === "string");
  await Board.noteFinish(s);
  t("the migrated stay-off player posts under the filler username", posts().length === 1 && posts()[0].body.name === bag["bc-board-name"]);

  // Leaving the age prompt unfinished still posts once
  reset(); s = mk();
  Board.finishStep(s, {}); await tick();
  nameIn().value = "Luna";
  t("the open prompt still has no stay-off skip", !global.document.querySelector("[data-board-skip]"));
  await Board.postUnfinishedAge(s);
  t("leaving with a typed name posts that name once", posts().length === 1 && posts()[0].body.name === "Luna" && bag["bc-board-name"] === "Luna" && bag["bc-board-eligible"] !== "no");
  yearIn().value = "1990";
  await click("[data-board-save]");
  await tick();
  t("finishing the prompt later does not post the same game again", posts().length === 1);

  reset(); s = mk();
  Board.finishStep(s, {}); await tick();
  const reopened = JSON.parse(JSON.stringify(s));
  body.children = [];
  bag["dg-" + day] = JSON.stringify(reopened);
  delete require.cache[require.resolve(path.join(root, "leaderboard.js"))];
  const Board2 = require(path.join(root, "leaderboard.js"));
  global.document.listeners.keydown = [];
  Board = Board2;
  t("tab closed on the step: the saved finish still owes the prompt", reopened.endDone !== true && Board2.needsEnd(reopened) === true);
  await Board2.catchUpUnfinishedAge();
  const leftAuto = bag["bc-board-name"];
  t("coming back after leaving posts a filler username", posts().length === 1 && typeof leftAuto === "string" && leftAuto.length >= 3 && posts()[0].body.name === leftAuto && bag["bc-board-eligible"] !== "yes");
  await Board2.catchUpUnfinishedAge();
  t("the unfinished-age catch-up does not post twice", posts().length === 1);
  const again = Board2.finishStep(reopened, {}); await tick();
  if (modal()) {
    yearIn().value = "1990";
    await click("[data-board-save]");
    res = await again; await res.post;
  }
  t("completing the prompt after that catch-up still posts only once", posts().length === 1);

  // Name-only step: a signed-off player who never chose a name
  reset(); s = mk(); bag["bc-board-eligible"] = "yes";
  r = Board.finishStep(s, {}); await tick();
  t("a signed-off player with no name sees the name only", !!modal() && !yearIn() && !!nameIn());
  pressEscape();
  res = await r; await res.post;
  t("closing it keeps the automatic alias and posts", res.outcome === "answered" && typeof bag["bc-board-name"] === "string" && bag["bc-board-name"].length >= 3 && posts().length === 1 && posts()[0].body.name === bag["bc-board-name"]);

  // Returning players
  reset(); s = mk(); bag["bc-board-eligible"] = "yes"; bag["bc-board-name"] = "Luna";
  t("a saved name never owes the step", Board.needsEnd(s) === false);
  await Board.noteFinish(s);
  t("a saved name posts the moment the last category ends", posts().length === 1 && posts()[0].body.name === "Luna");
  res = await Board.finishStep(s, {});
  t("and finishStep shows nothing", res.outcome === "none" && !modal() && posts().length === 1);
  reset(); s = mk(); bag["bc-board-eligible"] = "yes"; bag["bc-board-name-skip"] = "1";
  t("a returning skip never owes the step", Board.needsEnd(s) === false);
  await Board.noteFinish(s);
  t("and posts under a filler username at once", posts().length === 1 && typeof posts()[0].body.name === "string" && posts()[0].body.name.length >= 3 && !modal());
  reset(); s = mk(); bag["bc-board-eligible"] = "yes"; bag["bc-board-name"] = "Daily Dose";
  t("a saved name that no longer passes the filter is asked again", Board.needsEnd(s) === true && !bag["bc-board-name"]);
  r = Board.finishStep(s, {}); await tick();
  err = global.document.querySelector("[data-board-error]");
  t("with the note shown", !!modal() && err && err.hidden === false && err.textContent === ERR);
  await click("[data-board-close]"); await (await r).post;
  reset(); s = mk(); bag["bc-board-eligible"] = "no"; bag["bc-board-name"] = "Luna";
  t("under 13 owes nothing and posts nothing", Board.needsEnd(s) === false && (await Board.noteFinish(s)) === "skipped" && calls.length === 0);
  t("an unfinished age step still does not post an under-13 answer", (await Board.postUnfinishedAge(s)) === "skipped" && posts().length === 0);

  // Practice, preview, tester, unfinished
  reset(); s = mk(); s.practice = true;
  t("practice owes nothing", Board.needsEnd(s) === false);
  reset(); s = mk(); global.location.search = "?preview=2026-12-06";
  t("preview owes nothing and never posts", Board.needsEnd(s) === false && (await Board.finishStep(s, {})).outcome === "none" && calls.length === 0 && !modal());
  reset(); s = mk(); global.location.search = "?tester=1";
  t("tester owes nothing and never posts", Board.needsEnd(s) === false && (await Board.finishStep(s, {})).outcome === "none" && calls.length === 0 && !modal());
  global.location.search = "?tester=0"; Board.isTester(null); global.location.search = "";
  reset(); s = mk(); s.scores = [1, 2, 3];
  t("an unfinished run owes nothing", Board.needsEnd(s) === false);

  // Network failure never loses the finish
  reset(); s = mk(); bag["bc-board-eligible"] = "yes"; bag["bc-board-name"] = "Luna"; global.__failPost = true;
  const nf = await Board.noteFinish(s);
  t("post fails on the network: no entry, no crash", nf === "skipped" && !bag["bc-board-entry"], nf + " " + JSON.stringify(bag));
  global.__failPost = false;
  const rr = await Promise.all([Board.retryFinish(s), Board.retryFinish(s)]);
  t("a later visit retries once, with the same name", posts().length === 2 && posts().filter(c => c.body.name === "Luna").length === 2 && !!bag["bc-board-entry"], posts().length);
  const before = posts().length;
  await Board.retryFinish(s);
  t("and stops once the entry exists", posts().length === before);
  reset(); s = mk(); global.__failPost = true;
  r = Board.finishStep(s, {}); await tick();
  yearIn().value = "1990"; nameIn().value = "Luna";
  await click("[data-board-save]");
  res = await r; await res.post;
  t("network down during the step: answer and name kept, results open, no entry yet", res.outcome === "answered" && bag["bc-board-name"] === "Luna" && !bag["bc-board-entry"] && !modal());
  global.__failPost = false; calls.length = 0;
  await Board.retryFinish(s);
  t("when the network is back the finish posts under the name", posts().length === 1 && posts()[0].body.name === "Luna" && !!bag["bc-board-entry"]);

  // One dialog, unique ids
  reset(); s = mk();
  const a1 = Board.finishStep(s, {}); const a2 = Board.finishStep(s, {}); await tick();
  t("two calls open one dialog", body.querySelectorAll("[data-board-end]").length === 1);
  await click("[data-board-close]"); await (await a1).post; await a2;

  // Change name and Join the leaderboard (home + results)
  function mountCta() {
    const cta = global.document.createElement("div");
    cta.className = "cta";
    const primary = global.document.createElement("button");
    primary.className = "btn primary";
    cta.append(primary);
    body.append(cta);
    return cta;
  }
  reset();
  bag["bc-board-eligible"] = "yes"; bag["bc-board-name"] = "Luna";
  let cta = mountCta();
  Board.decorate(cta, {});
  t("home shows Change name for a saved name", !!cta.querySelector("[data-board-change]") && cta.querySelector("[data-board-current]").textContent === "Luna");
  const resultsBar = Board.nameBar({ placement: "results", session: mk() });
  t("results also shows Change name", !!(resultsBar && resultsBar.querySelector("[data-board-change]")) && resultsBar.getAttribute("data-board-name-bar") === "results");
  body.append(resultsBar);
  await click("[data-board-change]");
  nameIn().value = "admin";
  await click("[data-board-save]");
  t("Change name rejects a blocked name and keeps the old one", bag["bc-board-name"] === "Luna" && posts().length === 0);
  nameIn().value = "Mira";
  await click("[data-board-save]");
  t("Change name saves a clean name for future posts only", bag["bc-board-name"] === "Mira" && posts().length === 0);

  reset(); s = mk();
  r = Board.finishStep(s, {}); await tick();
  await click("[data-board-close]"); await (await r).post;
  cta = mountCta();
  Board.decorate(cta, { session: s });
  t("home shows Change name after closing with a filler username", !!cta.querySelector("[data-board-change]") && !cta.querySelector("[data-board-join]"));
  const closeBar = Board.nameBar({ placement: "results", session: s });
  t("results also shows Change name for the filler username", !!(closeBar && closeBar.querySelector("[data-board-change]")));
  body.append(closeBar);
  await click("[data-board-change]");
  nameIn().value = "Theo";
  await click("[data-board-save]");
  await tick();
  t("Change name replaces the filler for later posts", bag["bc-board-name"] === "Theo" && !bag["bc-board-stay-off"]);

  reset(); s = mk(); s.practice = true;
  t("practice results hide the name bar", Board.nameBar({ placement: "results", practice: true, session: s }) == null);
  reset(); s = mk(); global.location.search = "?preview=2026-12-06";
  t("preview results hide the name bar", Board.nameBar({ placement: "results", session: s }) == null);
  global.location.search = "";

  console.log(bad ? bad + " failures" : "name-after-game.test.js: all pass");
  process.exit(bad ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });

// A finish with no nickname and no skip still posts under the automatic name (same path as Skip), once per day.
// node tools/auto-name-finish.test.js
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pathToFileURL } = require("url");
const root = path.join(__dirname, "..");
const stub = path.join(os.tmpdir(), "bc-autofinish-auth-stub.mjs");
fs.writeFileSync(stub, "export function createClient(){return {auth:{async getSession(){return {data:{session:null}}},async signInAnonymously(){return {data:{session:{access_token:'tok'}}}}}}}\n");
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
global.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.location = { pathname: "/index.html", search: "", href: "http://127.0.0.1/index.html" };
global.BC_NO_BOOT = false;
global.LEADERBOARD_ENABLED = true;
global.LEADERBOARD = {
  url: "https://board.example",
  publishableKey: "k",
  supabaseJs: pathToFileURL(stub).href
};
let day = "2026-12-03";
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
const posts = [];
let delay = 0;
global.fetch = async (url, opts) => {
  const u = String(url);
  if (u.indexOf("/leaderboard/post") >= 0) {
    if (delay) await new Promise(r => setTimeout(r, delay));
    posts.push(JSON.parse(opts.body));
    return { ok: true, status: 200, async json() { return { ok: true, token: "own-" + posts.length }; } };
  }
  if (u.indexOf("/leaderboard/board") >= 0) return { ok: true, status: 200, async json() { return { ok: true, served: true, rows: [], total: 20, me: { found: true, rank: 7, total: 20 } }; } };
  return { ok: true, status: 200, async json() { return { ok: true }; } };
};
require(path.join(root, "name-filter.js"));
const Board = require(path.join(root, "leaderboard.js"));
const i18n = require(path.join(root, "i18n.js"));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FIVE = [800, 700, 600, 500, 400];
// endDone: the end-of-game step (Dec 4) has been answered or closed, so the finish may post. Without it a
// signed-off player with no name and no skip is still owed the step and the finish waits.
const base = () => ({ key: day, practice: false, scores: FIVE.slice(), endDone: true });
let dayN = 3;
function reset() { Object.keys(bag).forEach(k => delete bag[k]); posts.length = 0; delay = 0; global.location.search = ""; dayN += 1; day = "2026-12-" + String(dayN).padStart(2, "0"); }
const flagYes = () => { bag[Board.flagKey] = "yes"; };

(async () => {
  dayN = 2; reset(); flagYes();
  await Board.noteFinish(base()); await sleep(50);
  t("no nickname, no skip: the finish posts once, with a filler username and the five scores", posts.length === 1 && typeof posts[0].name === "string" && posts[0].name.length >= 3 && posts[0].day === day && posts[0].eligible === true && posts[0].scores.join(",") === FIVE.join(","), JSON.stringify(posts));
  t("the entry for today is saved from the post", JSON.parse(bag["bc-board-entry"] || "{}").day === day);
  t("a rank line is available for that finish", (await Board.rankPhrase()) === "Rank #7 of 20 today");
  await Board.noteFinish(base()); await sleep(50);
  t("a second finish call the same day does not post again", posts.length === 1);

  reset(); flagYes(); delay = 120;
  Board.noteFinish(base()); Board.noteFinish(base()); await sleep(300);
  t("two calls while the first is in flight make one post", posts.length === 1, posts.length);

  reset(); flagYes();
  await Board.noteFinish({ key: day, practice: false, scores: FIVE.slice() }); await sleep(50);
  t("the step still owed (no name, no skip, not answered): the finish waits and does not post", posts.length === 0);
  await Board.postUnfinishedAge({ key: day, practice: false, scores: FIVE.slice() }); await sleep(50);
  t("leaving the unfinished age step posts once under a filler username", posts.length === 1 && typeof posts[0].name === "string" && posts[0].name.length >= 3, JSON.stringify(posts));
  await Board.postUnfinishedAge({ key: day, practice: false, scores: FIVE.slice() }); await sleep(50);
  t("that unfinished-age post is not sent again", posts.length === 1);

  reset(); flagYes();
  global.location.search = "?preview=2026-12-06";
  await Board.noteFinish(base()); await sleep(50);
  t("preview mode never posts", posts.length === 0);

  reset(); flagYes();
  global.location.search = "?tester=1";
  await Board.noteFinish(base()); await sleep(50);
  global.location.search = "";
  t("?tester=1 never posts and stays opted out on later visits", posts.length === 0 && Board.isTester(null) === true);
  await Board.noteFinish(base()); await sleep(50);
  t("the sticky tester opt-out still blocks the post", posts.length === 0);
  global.location.search = "?tester=0"; Board.isTester(null); global.location.search = "";

  reset(); flagYes();
  await Board.noteFinish({ key: day, practice: true, scores: FIVE.slice() }); await sleep(50);
  t("practice runs never post", posts.length === 0);

  reset();
  await Board.noteFinish(base()); await sleep(50);
  t("without the age/eligibility answer nothing posts", posts.length === 0);

  reset(); flagYes();
  await Board.noteFinish({ key: day, practice: false, scores: [800, 700, 600] }); await sleep(50);
  t("an unfinished run does not post", posts.length === 0);

  reset(); flagYes(); bag["bc-board-entry"] = JSON.stringify({ day: day, token: "already" });
  await Board.noteFinish(base()); await sleep(50);
  t("a day that already has a posted entry is not posted again", posts.length === 0);

  reset(); flagYes(); Board.writeName("Luna");
  await Board.noteFinish(base()); await sleep(50);
  t("a saved nickname still posts under that name", posts.length === 1 && posts[0].name === "Luna", JSON.stringify(posts));

  reset(); flagYes(); bag["bc-board-name-skip"] = "1";
  await Board.noteFinish(base()); await sleep(50);
  t("a saved skip still posts once under a filler username", posts.length === 1 && typeof posts[0].name === "string" && posts[0].name.length >= 3, JSON.stringify(posts));

  console.log(bad ? bad + " failed" : "auto-name-finish: all pass");
  process.exit(bad ? 1 : 0);
})();

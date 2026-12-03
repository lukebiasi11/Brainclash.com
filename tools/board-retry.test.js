// Board load retries with backoff and, if it still fails, shows a visible tap-to-retry message (EN and ES).
// node tools/board-retry.test.js
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pathToFileURL } = require("url");
const root = path.join(__dirname, "..");
const stub = path.join(os.tmpdir(), "bc-retry-auth-stub.mjs");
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
let day = "2026-11-24";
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
const winListeners = {};
global.addEventListener = (type, fn) => { (winListeners[type] = winListeners[type] || []).push(fn); };
let mode = "ok";
let boardCalls = 0;
const okBody = { ok: true, served: true, rows: [{ rank: 1, name: "Luna", score: 3000 }], total: 1 };
global.fetch = async (url, opts) => {
  if (String(url).indexOf("/leaderboard/board") < 0) return { ok: true, status: 200, async json() { return { ok: true }; } };
  boardCalls += 1;
  if (mode === "ok") return { ok: true, status: 200, async json() { return okBody; } };
  if (mode === "off") return { ok: false, status: 503, async json() { return { error: "board_off" }; } };
  if (mode === "throw") throw new TypeError("Failed to fetch");
  if (mode === "500") return { ok: false, status: 500, async json() { return { ok: false }; } };
  if (mode === "flaky") { if (boardCalls < 3) throw new TypeError("Failed to fetch"); return { ok: true, status: 200, async json() { return okBody; } }; }
  throw new Error("mode");
};
require(path.join(root, "name-filter.js"));
const Board = require(path.join(root, "leaderboard.js"));
const i18n = require(path.join(root, "i18n.js"));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const q = (host, sel) => host.querySelector(sel);
async function settle(host, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { await sleep(50); } }

(async () => {
  t("spanish strings exist", i18n.ES["Tap to retry"] === "Toca para reintentar" && i18n.ES["Loading the leaderboard…"] === "Cargando la clasificación…" && !!i18n.ES["The leaderboard isn't available right now."]);

  mode = "ok"; boardCalls = 0;
  let host = Board.section();
  await settle(host, 200);
  t("healthy board paints rows, no retry button, one request", q(host, ".board-rows").children.length === 1 && q(host, ".board-retry").hidden === true && boardCalls === 1, boardCalls);

  mode = "flaky"; boardCalls = 0;
  host = Board.section();
  t("while loading a status line is shown, not a blank board", q(host, ".board-empty").hidden === false && q(host, ".board-empty").textContent === "Loading the leaderboard…");
  await settle(host, 3200);
  t("a board that fails twice then answers recovers on its own (3 requests, rows shown)", boardCalls === 3 && q(host, ".board-rows").children.length === 1 && q(host, ".board-retry").hidden === true, boardCalls);

  mode = "throw"; boardCalls = 0;
  host = Board.section();
  await settle(host, 3200);
  t("a dead network retries with backoff (3 tries) then shows the message and a tap-to-retry button", boardCalls === 3 && q(host, ".board-empty").hidden === false && q(host, ".board-empty").textContent === "The leaderboard isn't available right now." && q(host, ".board-retry").hidden === false && q(host, ".board-retry").textContent === "Tap to retry", boardCalls);

  mode = "ok";
  const before = boardCalls;
  const btn = q(host, ".board-retry");
  await (btn.listeners.click || []).reduce((p, fn) => p.then(() => fn()), Promise.resolve());
  await settle(host, 300);
  t("tapping retry reloads the board and clears the message", boardCalls === before + 1 && q(host, ".board-rows").children.length === 1 && q(host, ".board-retry").hidden === true && q(host, ".board-empty").hidden === true);

  mode = "500"; boardCalls = 0;
  host = Board.section();
  await settle(host, 3200);
  t("server 500s also end in the tap-to-retry message", boardCalls === 3 && q(host, ".board-retry").hidden === false);

  host.isConnected = true;
  t("precondition: the failed board shows retry", q(host, ".board-retry").hidden === false);
  mode = "ok";
  (winListeners.online || []).forEach(fn => fn());
  await settle(host, 300);
  t("coming back online reloads a failed board without a tap", q(host, ".board-retry").hidden === true && q(host, ".board-rows").children.length === 1);

  mode = "off"; boardCalls = 0;
  host = Board.section();
  await settle(host, 400);
  t("board_off stays hidden and is not retried", boardCalls === 1 && host.hidden === true);

  console.log(bad ? bad + " failed" : "board-retry: all pass");
  process.exit(bad ? 1 : 0);
})();

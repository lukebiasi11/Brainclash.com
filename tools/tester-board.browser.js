// Chrome check: a ?tester=1 device finishes a day with no board or field POST; a normal device still posts.
// Network to supabase.co is stubbed so this never writes to the live project.
// node tools/tester-board.browser.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const SCORES = [100, 200, 300, 400, 500];
let bad = 0;
const fail = (name, detail) => { bad++; console.log("FAIL", name, detail == null ? "" : typeof detail === "string" ? detail : JSON.stringify(detail)); };
const pass = name => console.log("ok", name);

function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "") || "index.html";
    const fp = path.normalize(path.join(ROOT, rel));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const ext = path.extname(fp);
    const type = { ".html": "text/html;charset=utf-8", ".js": "text/javascript;charset=utf-8", ".css": "text/css;charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp" }[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) {
    this.ws = ws; this.nextId = 0; this.pending = new Map();
    ws.addEventListener("message", ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const p = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message || JSON.stringify(msg.error))); else p.resolve(msg.result || {});
      }
    });
  }
  send(method, params = {}, ms = 30000) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { this.pending.delete(id); reject(new Error("timeout " + method)); }, ms);
      this.pending.set(id, { resolve: v => { clearTimeout(t); resolve(v); }, reject: e => { clearTimeout(t); reject(e); } });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}
function wsOpen(url) { const ws = new WebSocket(url); return new Promise((resolve, reject) => { ws.addEventListener("open", () => resolve(ws)); ws.addEventListener("error", () => reject(new Error("ws"))); }); }
async function evalJson(cdp, expression) {
  const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " " + ((r.exceptionDetails.exception || {}).description || ""));
  return r.result ? r.result.value : undefined;
}

const STUB = `(() => {
  window.__posts = [];
  const orig = window.fetch.bind(window);
  window.fetch = function(url, opts) {
    const u = String(url);
    if (/supabase\\.co|\\/functions\\/v1\\//.test(u)) {
      window.__posts.push({ url: u, method: (opts && opts.method) || "GET", body: opts && opts.body != null ? String(opts.body) : "" });
      const body = /\\/leaderboard\\/post/.test(u) ? { ok: true, token: "test-token" } : { ok: true };
      return Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } }));
    }
    return orig(url, opts);
  };
})();`;
const HUMAN = `(() => {
  try { Object.defineProperty(navigator, "webdriver", { configurable: true, get: () => false }); } catch (e) {}
  try { Object.defineProperty(navigator, "userAgent", { configurable: true, get: () => "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" }); } catch (e) {}
})();`;
const READY = `new Promise(resolve => { const start = Date.now(); const tick = () => { if (window.DailyBoard && window.FieldCompare && document.querySelector("#app")) resolve(true); else if (Date.now() - start > 8000) resolve(false); else setTimeout(tick, 40); }; tick(); })`;
const FINISH = ` (async () => {
  const auth = { getSession: async () => ({ data: { session: { access_token: "tok" } } }), signInAnonymously: async () => ({ data: { session: { access_token: "tok" } } }) };
  const client = () => ({ auth: auth });
  window.LEADERBOARD_ENABLED = true;
  window.LEADERBOARD = Object.assign({}, window.LEADERBOARD, { url: window.LEADERBOARD && window.LEADERBOARD.url || "https://example.supabase.co", publishableKey: "pk", createClient: client });
  window.FIELD_COMPARE_ENABLED = true;
  window.FIELD_COMPARE = Object.assign({}, window.FIELD_COMPARE, { url: window.FIELD_COMPARE && window.FIELD_COMPARE.url || "https://example.supabase.co", publishableKey: "pk", createClient: client });
  const session = { key: "2026-11-30", practice: false, scores: ${JSON.stringify(SCORES)} };
  const board = window.DailyBoard.noteFinish(session);
  if (board && typeof board.then === "function") await board;
  const field = window.FieldCompare.onFinish(session);
  if (field && typeof field.then === "function") await field;
  await new Promise(r => setTimeout(r, 80));
  const posts = (window.__posts || []).filter(p => /\\/leaderboard\\/post\\b|\\/field-compare\\//.test(p.url));
  return {
    tester: window.DailyBoard.isTester(session),
    flag: localStorage.getItem("bc-board-tester"),
    webdriver: navigator.webdriver === true,
    boardPosts: posts.filter(p => /\\/leaderboard\\/post\\b/.test(p.url)),
    fieldPosts: posts.filter(p => /\\/field-compare\\//.test(p.url)),
    all: posts
  };
})()`;

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-tester-board-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=9251", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let chromeLog = "";
  chrome.stderr.on("data", d => { chromeLog += d.toString(); });
  const port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("chrome\n" + chromeLog)), 20000);
    const watch = () => { const m = chromeLog.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } };
    chrome.stderr.on("data", watch); watch();
  });
  const pages = [];
  async function openPage(search, seed, afterClear) {
    const createdRes = await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent("about:blank"), { method: "PUT" });
    const created = JSON.parse(await createdRes.text());
    const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
    cdp.id = created.id;
    pages.push(cdp);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: seed + "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('bc-board-eligible','yes'); localStorage.setItem('bc-board-name','Luna');" + (afterClear || "") });
    await cdp.send("Page.navigate", { url: origin + "/index.html" + search });
    const ready = await evalJson(cdp, READY);
    if (!ready) throw new Error("app did not boot " + search);
    return cdp;
  }
  try {
    {
      const cdp = await openPage("?tester=1", HUMAN + STUB);
      const got = await evalJson(cdp, FINISH);
      if (!got.tester || got.flag !== "1" || got.boardPosts.length || got.fieldPosts.length) fail("tester=1 finish posts", got);
      else pass("tester=1 completes a day without a board or field POST");
    }
    {
      const setup = await openPage("?tester=1", HUMAN + STUB);
      const flagged = await evalJson(setup, "localStorage.getItem('bc-board-tester')");
      if (flagged !== "1") fail("sticky set", flagged); else pass("?tester=1 writes the sticky device flag");
      await fetch("http://127.0.0.1:" + port + "/json/close/" + setup.id).catch(() => {});
      const later = await openPage("", HUMAN + STUB, "localStorage.setItem('bc-board-tester','1');");
      const got = await evalJson(later, FINISH);
      if (!got.tester || got.flag !== "1" || got.boardPosts.length || got.fieldPosts.length) fail("sticky later posts", got);
      else pass("a later visit on a tester=1 device still does not post");
    }
    {
      const cdp = await openPage("?tester=0", HUMAN + STUB, "localStorage.setItem('bc-board-tester','1');");
      const got = await evalJson(cdp, FINISH);
      if (got.tester || got.flag || got.webdriver || got.boardPosts.length !== 1) fail("tester=0 then post", got);
      else pass("a normal device still posts after ?tester=0");
    }
    {
      const cdp = await openPage("", HUMAN + STUB);
      const got = await evalJson(cdp, FINISH);
      if (got.tester || got.flag || got.webdriver || got.boardPosts.length !== 1) fail("human device post", got);
      else pass("a normal device still posts a board finish");
    }
    {
      const cdp = await openPage("", STUB);
      const got = await evalJson(cdp, FINISH);
      if (!got.tester || got.boardPosts.length || got.fieldPosts.length) fail("native headless posts", got);
      else pass("native headless/webdriver completes a day without posting");
    }
    console.log(bad ? bad + " browser failures" : "tester-board.browser.js: all pass");
  } finally {
    for (const cdp of pages) fetch("http://127.0.0.1:" + port + "/json/close/" + cdp.id).catch(() => {});
    chrome.kill("SIGKILL");
    srv.close();
  }
  process.exit(bad ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });

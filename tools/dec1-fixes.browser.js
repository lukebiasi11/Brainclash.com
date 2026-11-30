// Layout checks for Dec 1 fixes: clue+timer visible, Shuffle, auto names, Brain Teaser load.
// Screenshots go to /workspace/pr-dec1-fixes/.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = "/workspace/pr-dec1-fixes";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = n => console.log("ok", n);

function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const file = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    const fp = path.normalize(path.join(ROOT, file));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const ext = path.extname(fp);
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp" }[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) { this.ws = ws; this.next = 0; this.pending = new Map();
    ws.addEventListener("message", ev => { const msg = JSON.parse(ev.data); if (msg.id && this.pending.has(msg.id)) { const p = this.pending.get(msg.id); this.pending.delete(msg.id); msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result || {}); } });
  }
  send(method, params = {}, ms = 20000) {
    const id = ++this.next;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { this.pending.delete(id); reject(new Error("timeout " + method)); }, ms);
      this.pending.set(id, { resolve: v => { clearTimeout(t); resolve(v); }, reject: e => { clearTimeout(t); reject(e); } });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}
function wsOpen(url) { const ws = new WebSocket(url); return new Promise((resolve, reject) => { ws.addEventListener("open", () => resolve(ws)); ws.addEventListener("error", () => reject(new Error("ws"))); }); }
async function ev(cdp, expression) {
  const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
  return r.result ? r.result.value : undefined;
}

const visExpr = `(() => {
  const vh = window.visualViewport ? window.visualViewport.height : innerHeight;
  const vw = window.visualViewport ? window.visualViewport.width : innerWidth;
  const top = window.visualViewport ? window.visualViewport.offsetTop : 0;
  const box = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const visible = r.width > 0 && r.height > 0 && r.bottom > top + 1 && r.top < top + vh - 1 && r.left < vw && r.right > 0;
    return { text: (el.textContent || "").trim().slice(0, 80), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom), visible };
  };
  const timer = document.querySelector(".game-head .timer, .game-head .timer-row .timer");
  const clue = document.querySelector(".clue-btn");
  const input = document.querySelector("form.answer .txt, form.answer input");
  const lock = document.querySelector("form.answer .btn.primary, form.answer button[type=submit]");
  const skip = document.querySelector(".skip-btn");
  const shuffle = document.querySelector(".shuffle-btn");
  const stage = document.querySelector(".ee-stage, .ee-arena, .ee-status, .prompt");
  const fallback = document.querySelector(".ee-fallback");
  return {
    vh: Math.round(vh), vw: Math.round(vw),
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    timer: box(timer), clue: box(clue), input: box(input), lock: box(lock),
    skip: skip ? box(skip) : null, shuffle: shuffle ? box(shuffle) : null,
    stage: box(stage), fallback: fallback ? box(fallback) : null,
    title: document.title, bodyClass: document.body.className,
    autoNames: [...document.querySelectorAll(".board-name")].map(n => ({ text: n.textContent, auto: n.classList.contains("board-auto"), you: !!(n.closest && n.closest(".board-row.you")) })),
    startBtn: (document.querySelector(".action-bar .btn, .game-body > .btn.big") || {}).textContent || ""
  };
})()`;

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-dec1-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=9366", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  chrome.stderr.on("data", d => { log += d; });
  chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const watch = () => { const m = log.match(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|\[::1\]):(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } };
    chrome.stderr.on("data", watch); chrome.stdout.on("data", watch); watch();
  });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent("about:blank"), { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  async function open(url, w, h) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true });
    await cdp.send("Page.navigate", { url: origin + url });
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => document.querySelector(".game-body, .hero, .board-rows") ? r(true) : Date.now() - t > 10000 ? r(false) : setTimeout(tick, 40); tick(); })`);
    await ev(cdp, "new Promise(r => setTimeout(r, 300))");
  }
  async function shot(name) {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    const fp = path.join(SHOTS, name);
    fs.writeFileSync(fp, Buffer.from(img.data, "base64"));
    console.log("shot", fp);
  }
  try {
    const sizes = [[360, 640, "360"], [375, 667, "375"], [390, 844, "390"]];
    for (const lang of ["en", "es"]) {
      for (const [w, h, tag] of sizes) {
        await open("/index.html?preview=demo&shot=reveal&lang=" + lang, w, h);
        const ready = await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => document.querySelector(".clue-btn, .reveal-clue") ? r(true) : Date.now() - t > 8000 ? r(false) : setTimeout(tick, 40); tick(); })`);
        if (!ready) { fail(lang + " reveal ready " + tag); continue; }
        await ev(cdp, "new Promise(r => setTimeout(r, 200))");
        let info = await ev(cdp, visExpr);
        const clueOk = info.clue && info.clue.visible && info.timer && info.timer.visible && info.input && info.input.visible && info.lock && info.lock.visible && info.overflowX <= 1;
        if (!clueOk) fail(lang + " clue+timer " + tag, info); else pass(lang + " clue+timer " + tag);
        const bigOk = info.clue && info.clue.h >= 52 && info.clue.w >= 120 && info.timer && info.timer.w >= 90 && info.clue.bottom <= info.timer.bottom + 20;
        if (!bigOk) fail(lang + " clue button size " + tag, info.clue); else pass(lang + " clue button size " + tag);
        if (tag === "375") await shot("clue-timer-" + lang + "-" + tag + ".png");

        // Simulate a short viewport like a keyboard covering the lower third.
        await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: Math.max(360, Math.round(h * 0.58)), deviceScaleFactor: 2, mobile: true });
        await ev(cdp, "new Promise(r => setTimeout(r, 250))");
        info = await ev(cdp, visExpr);
        const kbOk = info.clue && info.clue.visible && info.timer && info.timer.visible && info.input && info.input.visible;
        if (!kbOk) fail(lang + " clue+timer keyboard " + tag, info); else pass(lang + " clue+timer keyboard " + tag);
        if (tag === "375") await shot("clue-timer-kb-" + lang + "-" + tag + ".png");
      }
    }

    // Anagram Rush: jump to the format on a preview date.
    for (const lang of ["en", "es"]) {
      await open("/index.html?preview=2026-11-02&dgtest&lang=" + lang, 375, 667);
      const jumped = await ev(cdp, `new Promise(r => {
        const t = Date.now();
        const clickStart = () => {
          const b = document.querySelector(".action-bar .btn, .game-body > .btn.big, .btn.primary.big");
          if (b) b.click();
        };
        const go = () => {
          if (!window.DGTest) { if (Date.now() - t > 8000) return r(false); return setTimeout(go, 40); }
          DGTest.jump(3, "anag", "2026-11-02");
          const wait = () => {
            if (document.querySelector(".tiles, .shuffle-btn")) return r(true);
            if (document.querySelector(".action-bar .btn, .game-body > .btn.big")) clickStart();
            if (Date.now() - t > 8000) return r(false);
            setTimeout(wait, 80);
          };
          setTimeout(wait, 80);
        };
        go();
      })`);
      if (!jumped) { fail(lang + " anagram ready"); continue; }
      await ev(cdp, "new Promise(r => setTimeout(r, 250))");
      const info = await ev(cdp, visExpr);
      const shuffleOk = info.shuffle && info.shuffle.visible && !info.skip;
      if (!shuffleOk) fail(lang + " anagram shuffle", info); else pass(lang + " anagram shuffle");
      if (lang === "en") await shot("shuffle-anagram-en-375.png");
      if (lang === "es") {
        const label = (info.shuffle && info.shuffle.text) || "";
        if (!/Mezclar/i.test(label)) fail("es shuffle label", label); else pass("es shuffle label");
        await shot("shuffle-anagram-es-375.png");
      }
    }

    // Auto names on a painted board (no scores saved).
    await open("/index.html?preview=2026-11-30&lang=en", 375, 667);
    await ev(cdp, `(() => {
      const host = document.createElement("section");
      host.className = "board";
      host.innerHTML = '<ul class="board-rows"></ul><p class="board-empty" hidden></p>';
      document.getElementById("app").innerHTML = "";
      document.body.classList.remove("in-game");
      document.getElementById("app").append(host);
      const day = window.BCDaily && BCDaily.todayKey ? BCDaily.todayKey() : "2026-11-30";
      try { localStorage.setItem("bc-board-entry", JSON.stringify({ day: day, token: "mine" })); } catch (e) {}
      DailyBoard.paint(host, {
        served: true,
        rows: [
          { rank: 1, name: "Luna", score: 4200, token: "a" },
          { rank: 2, name: "", tag: 1456, score: 3900, token: "mine" },
          { rank: 3, name: "", tag: 4821, score: 3600, token: "c" }
        ],
        me: { rank: 2, name: "", tag: 1456, score: 3900, token: "mine" }
      });
      return true;
    })()`);
    const board = await ev(cdp, visExpr);
    const autos = (board.autoNames || []).filter(n => n.auto);
    const real = (board.autoNames || []).filter(n => !n.auto);
    const you = (board.autoNames || []).find(n => n.you);
    const noPlayer = (board.autoNames || []).every(n => !/^Player\\s|\\d{4}$/.test(n.text) || n.auto === false && n.text === "Luna");
    if (!(autos.length === 2 && real.length === 1 && real[0].text === "Luna" && you && you.auto && !/^Player/.test((autos[0] || {}).text))) {
      fail("auto names board", board.autoNames);
    } else pass("auto names board");
    await shot("leaderboard-auto-names-en-375.png");

    await ev(cdp, `document.documentElement.lang = "es"; DailyBoard.paint(document.querySelector(".board"), {
      served: true,
      rows: [
        { rank: 1, name: "Luna", score: 4200, token: "a" },
        { rank: 2, name: "", tag: 1456, score: 3900, token: "mine" },
        { rank: 3, name: "", tag: 4821, score: 3600, token: "c" }
      ],
      me: { rank: 2, name: "", tag: 1456, score: 3900, token: "mine" }
    });`);
    await shot("leaderboard-auto-names-es-375.png");

    // Brain Teaser load on a cups/dots preview date, EN and ES, phone widths.
    for (const lang of ["en", "es"]) {
      for (const [w, h, tag] of [[375, 667, "375"], [390, 844, "390"]]) {
        await open("/index.html?preview=2026-11-28&dgtest&lang=" + lang, w, h);
        const loaded = await ev(cdp, `new Promise(r => {
          const t = Date.now();
          const clickStart = () => {
            const b = [...document.querySelectorAll(".action-bar .btn, .game-body > .btn.big, .btn.primary.big")].pop();
            if (b) b.click();
          };
          const go = () => {
            if (!window.DGTest) return Date.now() - t > 8000 ? r(false) : setTimeout(go, 40);
            DGTest.at("2026-11-28", 4);
            const wait = () => {
              if (document.querySelector(".ee-fallback")) return r("fallback");
              if (document.querySelector(".ee-stage, .ee-status")) return r("ok");
              if (document.querySelector(".action-bar .btn, .game-body > .btn.big")) clickStart();
              if (Date.now() - t > 12000) return r(false);
              setTimeout(wait, 100);
            };
            setTimeout(wait, 80);
          };
          go();
        })`);
        if (loaded !== "ok") { fail(lang + " teaser load " + tag, loaded); continue; }
        await ev(cdp, "new Promise(r => setTimeout(r, 300))");
        const info = await ev(cdp, visExpr);
        if (info.fallback) fail(lang + " teaser fallback " + tag, info);
        else if (!(info.stage && info.stage.visible)) fail(lang + " teaser visible " + tag, info);
        else pass(lang + " teaser load " + tag);
        if (tag === "375" && lang === "en") await shot("brain-teaser-load-en-375.png");
        if (tag === "375" && lang === "es") await shot("brain-teaser-load-es-375.png");
      }
    }
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
  }
  console.log(bad ? bad + " dec1-fixes.browser.js failures" : "dec1-fixes.browser.js: all pass");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

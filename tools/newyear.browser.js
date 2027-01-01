// New Year theme in headless Chrome. Run: node tools/newyear.browser.js
const http = require("http"), fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
let bad = 0, n = 0;
const ok = (name, cond, d) => { n++; if (cond) console.log("ok", name); else { bad++; console.log("FAIL", name, d === undefined ? "" : JSON.stringify(d)); } };
const types = { ".html": "text/html;charset=utf-8", ".js": "text/javascript;charset=utf-8", ".css": "text/css;charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".json": "application/json" };
function server() { const s = http.createServer((q, r) => { const rel = decodeURIComponent((q.url || "/").split("?")[0]).replace(/^\/+/, "") || "index.html"; const fp = path.normalize(path.join(ROOT, rel)); if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { r.writeHead(404); return r.end("missing"); } r.writeHead(200, { "Content-Type": types[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" }); r.end(fs.readFileSync(fp)); }); return new Promise(res => s.listen(0, "127.0.0.1", () => res(s))); }
class CDP { constructor(ws) { this.ws = ws; this.n = 0; this.p = new Map(); this.ev = []; ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && this.p.has(m.id)) { const x = this.p.get(m.id); this.p.delete(m.id); m.error ? x.rej(new Error(m.error.message)) : x.res(m.result || {}); } else if (m.method) this.ev.forEach(f => f(m)); }); }
  send(method, params = {}) { const id = ++this.n; return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("timeout " + method)), 30000); this.p.set(id, { res: v => { clearTimeout(t); res(v); }, rej: e => { clearTimeout(t); rej(e); } }); this.ws.send(JSON.stringify({ id, method, params })); }); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function ev(c, expr) { const r = await c.send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " " + ((r.exceptionDetails.exception || {}).description || "")); return r.result && r.result.value; }
(async () => {
  const srv = await server(), origin = "http://127.0.0.1:" + srv.address().port, dir = fs.mkdtempSync("/tmp/bc-ny-");
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; chrome.stderr.on("data", d => log += d);
  const port = await new Promise((res, rej) => { const t0 = Date.now(), w = setInterval(() => { const m = log.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/); if (m) { clearInterval(w); res(+m[1]); } else if (Date.now() - t0 > 20000) { clearInterval(w); rej(new Error("chrome")); } }, 100); });
  const bad4xx = [];
  async function open(url, vp, o = {}) {
    const c = JSON.parse(await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).text());
    const ws = new WebSocket(c.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener("open", r));
    const cdp = new CDP(ws); cdp.id = c.id; cdp.writes = [];
    await cdp.send("Page.enable"); await cdp.send("Runtime.enable"); await cdp.send("Network.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", Object.assign({ deviceScaleFactor: 1, mobile: vp.width < 500 }, vp));
    if (o.reduce) await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
    cdp.ev.push(m => {
      if (m.method === "Fetch.requestPaused") { const r = m.params.request; if ((r.method !== "GET" && r.method !== "HEAD") || /supabase/.test(r.url)) { cdp.writes.push(r.method + " " + r.url); cdp.send("Fetch.failRequest", { requestId: m.params.requestId, errorReason: "BlockedByClient" }).catch(() => {}); } else cdp.send("Fetch.continueRequest", { requestId: m.params.requestId }).catch(() => {}); }
      if (m.method === "Network.responseReceived" && m.params.response.url.startsWith(origin) && m.params.response.status >= 400 && !/favicon/.test(m.params.response.url)) bad4xx.push(m.params.response.status + " " + m.params.response.url);
      if (m.method === "Runtime.exceptionThrown") (cdp.errors = cdp.errors || []).push(m.params.exceptionDetails.text + " " + ((m.params.exceptionDetails.exception || {}).description || "").slice(0, 160));
    });
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: "localStorage.clear();" });
    await cdp.send("Page.navigate", { url });
    await ev(cdp, `new Promise(r=>{const s=Date.now();const t=()=>{if(document.querySelector('#app')&&document.querySelector('#app').children.length)r(1);else if(Date.now()-s>8000)r(0);else setTimeout(t,40)};t()})`);
    return cdp;
  }
  const close = c => fetch(`http://127.0.0.1:${port}/json/close/${c.id}`).catch(() => {});
  const PH = { width: 390, height: 844 }, PH2 = { width: 375, height: 667 }, DT = { width: 1440, height: 900 };
  const home = "/index.html?theme=newyear&dgtest&lang=en";
  const preview = "/index.html?preview=2026-12-30&lang=en&theme=newyear&dgtest";
  try {
    c = await open(origin + "/index.html?preview=2026-12-30&lang=en&dgtest", PH);
    await sleep(800);
    const live = require("../newyear.js").scheduled(Date.now());
    ok("default page follows the live New Year schedule", await ev(c, live === "nye"
      ? "document.documentElement.classList.contains('nye') && !document.documentElement.classList.contains('xmas')"
      : live === "newyear"
        ? "document.documentElement.classList.contains('nyday') && !document.documentElement.classList.contains('xmas')"
        : "!document.documentElement.classList.contains('newyear') && !document.documentElement.classList.contains('xmas')"));
    await close(c);

    c = await open(origin + "/index.html?theme=off&dgtest&lang=en", PH);
    await sleep(700);
    ok("?theme=off turns the live New Year theme off", await ev(c, "!document.documentElement.classList.contains('newyear') && !document.documentElement.classList.contains('xmas') && !document.getElementById('ny-deco')"));
    await close(c);

    c = await open(origin + "/index.html?theme=xmas&theme=newyear&dgtest", PH);
    await sleep(900);
    ok("?theme=newyear replaces Christmas", await ev(c, "document.documentElement.classList.contains('nyday') && !document.documentElement.classList.contains('xmas') && !document.querySelector('.xm-hat,.xm-deco') && !document.getElementById('xm-snow')"));
    await close(c);

    c = await open(origin + "/index.html?theme=xmas&theme=nye&dgtest", PH);
    await sleep(900);
    ok("?theme=nye replaces Christmas", await ev(c, "document.documentElement.classList.contains('nye') && !document.documentElement.classList.contains('xmas') && !document.querySelector('.xm-hat,.xm-deco') && !document.getElementById('xm-snow')"));
    await close(c);

    for (const vp of [PH2, PH, DT]) {
      c = await open(origin + home, vp);
      await ev(c, "new Promise(r=>{const t=()=>window.DGTest&&document.querySelector('.ny-mark')?r(1):setTimeout(t,40);t();})");
      await sleep(800);
      const tag = vp.width + "x" + vp.height;
      ok(tag + " home scene", await ev(c, "new Promise(r=>{const s=Date.now();const t=()=>{if(document.documentElement.dataset.nyScene==='home'&&document.documentElement.classList.contains('newyear'))r(true);else if(Date.now()-s>4000)r(false);else setTimeout(t,50)};t()})"));
      ok(tag + " Day star and hello", await ev(c, "(()=>{const sun=document.querySelector('.ny-sun'), r=sun&&sun.getBoundingClientRect(); return !!document.querySelector('.ny-mark') && !!sun && !sun.classList.contains('ny-hide') && r.width>20 && /Happy New Year · 2027/.test((document.querySelector('.ny-hello')||{}).textContent||'') && !document.querySelector('.ny-count');})()"));
      ok(tag + " Day section cards stay solid and readable", await ev(c, "(()=>{const steps=[...document.querySelectorAll('.path .step')]; if(steps.length<5) return false; return steps.every(el=>{const cs=getComputedStyle(el); const bg=cs.backgroundColor; const name=el.querySelector('.nm b'); const ns=name&&getComputedStyle(name); return cs.opacity==='1' && bg!=='rgba(0, 0, 0, 0)' && ns && ns.color==='rgb(16, 32, 68)' && ns.opacity==='1';});})()"));
      ok(tag + " Day home champagne stays behind the page", await ev(c, "(()=>{const c=document.getElementById('ny-champ-home'); if(!c||getComputedStyle(c).display==='none'||getComputedStyle(c).pointerEvents!=='none') return false; return c.querySelectorAll('.ny-bottle').length===2 && !!c.querySelector('.ny-clink') && !!c.querySelector('.ny-cork');})()"));
      ok(tag + " canvas behind and not blocking", await ev(c, "(()=>{const s=document.getElementById('ny-fx');return !!s && getComputedStyle(s).pointerEvents==='none'})()"));
      const hit = sel => ev(c, `(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return 'missing';b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return b.contains(e)||e===b?'ok':'covered by '+(e&&e.className)})()`);
      ok(tag + " START clickable", (await hit(".cta .btn.primary.big")) === "ok", await hit(".cta .btn.primary.big"));
      ok(tag + " no horizontal overflow", await ev(c, "document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"));
      ok(tag + " no Christmas leftovers", await ev(c, "!document.documentElement.classList.contains('xmas') && !document.querySelector('.xm-hat,.xm-santa')"));
      await ev(c, "DGTest.at('2026-12-30', 0)"); await sleep(700);
      ok(tag + " intro", await ev(c, "document.documentElement.dataset.nyScene === 'intro'"));
      await ev(c, "document.querySelector('.btn.primary').click()"); await sleep(1200);
      ok(tag + " game scene quiet canvas", await ev(c, "document.documentElement.dataset.nyScene === 'game' && getComputedStyle(document.getElementById('ny-fx')).pointerEvents==='none' && BCNewYear.fxCount() < 8"));
      await ev(c, "DGTest.openResults('2026-12-30',[1000,1000,1000,1000,1000])"); await sleep(2800);
      ok(tag + " results + New Year line", await ev(c, "document.documentElement.dataset.nyScene === 'results' && /sky|firework|Midnight|5,000|Perfect|Flawless|toast|Confetti|countdown|year/i.test(document.querySelector('.final .quip').textContent)"));
      ok(tag + " Day results champagne", await ev(c, "(()=>{const c=document.getElementById('ny-champ-results'); return !!c && getComputedStyle(c).display!=='none' && getComputedStyle(c).pointerEvents==='none' && c.querySelectorAll('.ny-bottle').length===2;})()"));
      await close(c);
    }

    c = await open(origin + preview, PH);
    await sleep(1200);
    ok("dated preview URL keeps the New Year theme", await ev(c, "document.documentElement.classList.contains('newyear') && !document.documentElement.classList.contains('xmas')"));
    await close(c);

    c = await open(origin + home, PH);
    await sleep(2000);
    await ev(c, "new Promise((r,j)=>{const s=Date.now();const t=()=>window.DGTest?r(1):Date.now()-s>8000?j(new Error('no DGTest')):setTimeout(t,40);t();})");
    for (const cat of [0, 1, 2, 3, 4]) {
      await ev(c, "DGTest.at('2026-12-30'," + cat + ")"); await sleep(600);
      ok("section " + cat + " intro or game", await ev(c, "['intro','game'].includes(document.documentElement.dataset.nyScene)"));
    }
    await ev(c, "DGTest.openResults('2026-12-30',[800,720,640,700,680])"); await sleep(2000);
    ok("leaderboard present on home/results flow", await ev(c, "!!document.querySelector('.day-board,.final')"));
    await ev(c, "DGTest.categoryCard(850,'250/300/300')"); await sleep(1200);
    const cat = await ev(c, "document.querySelector('.cat-score .quip').textContent");
    const catLines = Object.values(require("../newyear-fx.js").CAT).flat().map(p => p[0]);
    ok("category card uses a New Year line", catLines.includes(cat), cat);
    ok("no writes", c.writes.length === 0, c.writes);
    ok("no script errors", !(c.errors && c.errors.length), c.errors);
    await close(c);

    c = await open(origin + "/index.html?theme=newyear&dgtest&lang=es", PH);
    await ev(c, "new Promise(r=>{const s=Date.now();const t=()=>window.DGTest&&document.querySelector('.ny-hello')?r(1):Date.now()-s>8000?r(0):setTimeout(t,40);t();})");
    ok("ES hello", await ev(c, "/Feliz Año Nuevo/.test((document.querySelector('.ny-hello')||{}).textContent||'')"));
    await ev(c, "DGTest.openResults('2026-12-30',[1000,1000,1000,1000,1000])"); await sleep(2800);
    const es = await ev(c, "document.querySelector('.final .quip').textContent");
    ok("ES perfect line", /Perfecto|5,000|Impecable|cielo|chispa|medianoche/i.test(es), es);
    await close(c);

    c = await open(origin + "/index.html?theme=nye&dgtest&lang=en", PH);
    await ev(c, "new Promise(r=>{const t=()=>window.DGTest&&document.querySelector('.ny-hat')?r(1):setTimeout(t,40);t();})");
    await sleep(800);
    ok("Eve hat, clock, countdown, hello, champagne", await ev(c, "(()=>{const clock=document.querySelector('.ny-clock'), r=clock&&clock.getBoundingClientRect(); return !!document.querySelector('.ny-hat') && !!clock && r.width>20 && !!document.querySelector('.ny-glasses-hero,.ny-glasses') && /Happy New Year's Eve/.test((document.querySelector('.ny-hello')||{}).textContent||'') && /Midnight in \\d/.test((document.querySelector('.ny-count')||{}).textContent||'');})()"));
    await ev(c, "DGTest.openResults('2026-12-30',[1000,1000,1000,1000,1000])"); await sleep(2800);
    ok("Eve results line", await ev(c, "document.documentElement.dataset.nyScene === 'results' && /sky|firework|Midnight|5,000|Perfect|Flawless|toast|Confetti|countdown|year/i.test(document.querySelector('.final .quip').textContent)"));
    ok("Eve final score is gold on the midnight card", await ev(c, "(()=>{const b=document.querySelector('.final b'); if(!b) return false; const cs=getComputedStyle(b); const card=getComputedStyle(b.parentElement); return cs.color==='rgb(242, 194, 48)' && card.backgroundColor==='rgb(21, 36, 84)';})()"));
    await ev(c, "DGTest.categoryCard(1000)"); await sleep(700);
    ok("Eve section score 1000 is gold, not navy", await ev(c, "(()=>{const b=document.querySelector('.cat-score b'); if(!b) return false; const cs=getComputedStyle(b); return /1,?000/.test(b.textContent) && cs.color==='rgb(242, 194, 48)' && cs.webkitTextFillColor==='rgb(242, 194, 48)';})()"));
    await close(c);

    c = await open(origin + "/index.html?theme=newyear&dgtest&lang=en", PH);
    await ev(c, "new Promise(r=>{const t=()=>window.DGTest?r(1):setTimeout(t,40);t();})");
    await ev(c, "DGTest.categoryCard(1000)"); await sleep(700);
    ok("Day section score stays gold on the midnight card", await ev(c, "(()=>{const b=document.querySelector('.cat-score b'); return !!b && getComputedStyle(b).color==='rgb(242, 194, 48)';})()"));
    await close(c);

    c = await open(origin + "/index.html?theme=off&dgtest&lang=en", PH);
    await ev(c, "new Promise(r=>{const t=()=>window.DGTest?r(1):setTimeout(t,40);t();})");
    await ev(c, "DGTest.categoryCard(1000)"); await sleep(700);
    ok("no-theme section score stays the default orange", await ev(c, "(()=>{const b=document.querySelector('.cat-score b'); return !!b && getComputedStyle(b).color==='rgb(232, 88, 42)';})()"));
    await close(c);

    c = await open(origin + home, PH, { reduce: true });
    await sleep(1200);
    ok("reduced motion: theme on, no canvas", await ev(c, "document.documentElement.classList.contains('newyear') && document.documentElement.classList.contains('newyear-still') && !document.getElementById('ny-fx')"));
    ok("reduced motion: Day star stays", await ev(c, "!!document.querySelector('.ny-mark')"));
    ok("reduced motion: static Day bottles, no pop animation", await ev(c, "(()=>{const b=document.querySelector('#ny-champ-home .ny-bottle'); const cork=b&&b.querySelector('.ny-cork'); return !!b && getComputedStyle(b).display!=='none' && cork && getComputedStyle(cork).animationName==='none';})()"));
    await close(c);
  } finally { chrome.kill(); srv.close(); }
  ok("no missing theme assets (4xx)", bad4xx.length === 0, bad4xx);
  console.log(n - bad + " passed, " + bad + " failed");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log("FAIL harness", e && e.stack || e); process.exit(1); });

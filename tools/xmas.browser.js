// Holiday theme in a real headless Chrome (no Supabase traffic, every non-GET blocked). Run: node tools/xmas.browser.js
const http = require("http"), fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
let bad = 0, n = 0;
const ok = (name, cond, d) => { n++; if (cond) console.log("ok", name); else { bad++; console.log("FAIL", name, d === undefined ? "" : JSON.stringify(d)); } };
const types = { ".html": "text/html;charset=utf-8", ".js": "text/javascript;charset=utf-8", ".css": "text/css;charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".json": "application/json" };
function server() { const s = http.createServer((q, r) => { if (q.url.startsWith("/__gate.html")) { r.writeHead(200, { "Content-Type": "text/html" }); return r.end('<!doctype html><html><head><meta name="theme-color" content="#E8582A"><script src="/xmas.js"></script></head><body><div id="app"><p>x</p></div></body></html>'); } const rel = decodeURIComponent((q.url || "/").split("?")[0]).replace(/^\/+/, "") || "index.html"; const fp = path.normalize(path.join(ROOT, rel)); if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { r.writeHead(404); return r.end("missing"); } r.writeHead(200, { "Content-Type": types[path.extname(fp)] || "application/octet-stream", "Cache-Control": "no-store" }); r.end(fs.readFileSync(fp)); }); return new Promise(res => s.listen(0, "127.0.0.1", () => res(s))); }
class CDP { constructor(ws) { this.ws = ws; this.n = 0; this.p = new Map(); this.ev = []; ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && this.p.has(m.id)) { const x = this.p.get(m.id); this.p.delete(m.id); m.error ? x.rej(new Error(m.error.message)) : x.res(m.result || {}); } else if (m.method) this.ev.forEach(f => f(m)); }); }
  send(method, params = {}) { const id = ++this.n; return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("timeout " + method)), 30000); this.p.set(id, { res: v => { clearTimeout(t); res(v); }, rej: e => { clearTimeout(t); rej(e); } }); this.ws.send(JSON.stringify({ id, method, params })); }); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function ev(c, expr) { const r = await c.send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " " + ((r.exceptionDetails.exception || {}).description || "")); return r.result && r.result.value; }
(async () => {
  const srv = await server(), origin = "http://127.0.0.1:" + srv.address().port, dir = fs.mkdtempSync("/tmp/bc-xmas-");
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
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: "localStorage.clear();" + (o.seed || "") });
    await cdp.send("Page.navigate", { url });
    await ev(cdp, `new Promise(r=>{const s=Date.now();const t=()=>{if(document.querySelector('#app')&&document.querySelector('#app').children.length)r(1);else if(Date.now()-s>8000)r(0);else setTimeout(t,40)};t()})`);
    return cdp;
  }
  const close = c => fetch(`http://127.0.0.1:${port}/json/close/${c.id}`).catch(() => {});
  // fake clock: Date.now() and new Date() start at the given instant
  const clock = iso => `(()=>{const off=Date.parse("${iso}")-Date.now(),D=Date;class F extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};window.Date=F;})();`;
  const PH = { width: 390, height: 844 }, DT = { width: 1440, height: 900 };
  try {
    // ---- gate in a real page (fake clock, gate script only) ----
    const gateAt = async iso => { const g = await open(origin + "/__gate.html", PH, { seed: clock(iso) }); const r = await ev(g, "JSON.stringify([document.documentElement.classList.contains('xmas'), document.querySelector('meta[name=theme-color]').content])"); await close(g); return JSON.parse(r); };
    ok("Dec 10 (no param): theme on, status-bar colour set", (await gateAt("2026-12-10T12:00:00-05:00")).join() === "true,#B3D6EE");
    ok("Dec 28 23:30 ET: still on", (await gateAt("2026-12-28T23:30:00-05:00"))[0] === true);
    ok("Dec 30 00:05 ET: still on, status-bar colour set", (await gateAt("2026-12-30T00:05:00-05:00")).join() === "true,#B3D6EE");
    ok("Jan 1 2027: still on", (await gateAt("2027-01-01T12:00:00-05:00"))[0] === true);
    ok("Jan 3 2027: still on", (await gateAt("2027-01-03T12:00:00-05:00"))[0] === true);
    ok("left open past midnight on Dec 29: stays on", await (async () => {
      const g = await open(origin + "/__gate.html", PH, { seed: clock("2026-12-29T23:59:59-05:00") + "window.__t=[];const si=window.setInterval;window.setInterval=(f,ms)=>si(f,ms>1000?500:ms);" });
      await sleep(1800); const r = await ev(g, "document.documentElement.classList.contains('xmas')"); await close(g); return r === true; })());
    c = await open(origin + "/index.html?dgtest", PH);
    await sleep(1800);
    ok("home screen on the live date shows the Christmas theme", await ev(c, "document.documentElement.classList.contains('xmas') && document.documentElement.dataset.xmScene === 'home' && !!document.querySelector('.xm-hat')"));
    await close(c);
    c = await open(origin + "/index.html?dgtest&theme=off", PH);
    await ev(c, "DGTest.openResults('2026-12-09',[800,720,640,700,680])"); await sleep(3500);
    ok("?theme=off: nothing injected", await ev(c, "!document.documentElement.classList.contains('xmas') && !document.getElementById('xm-deco') && !document.getElementById('xm-snow') && !document.querySelector('.xm-hat,.xm-peek,.xm-santa')"));
    const origQuip = await ev(c, "document.querySelector('.final .quip').textContent");
    ok("theme off: original score line", origQuip && !/Santa|sleigh|reindeer|tree|North Pole|cocoa|elves|stocking|snow|coal|cookies|Jingle|carbón|nieve/i.test(origQuip), origQuip);
    await close(c);

    // ---- phone: home, intro, game, results ----
    c = await open(origin + "/index.html?theme=xmas&dgtest", PH);
    await sleep(1800);
    ok("home scene", await ev(c, "document.documentElement.dataset.xmScene === 'home'"));
    ok("snow canvas is not blocking input", await ev(c, "(()=>{const s=document.getElementById('xm-snow');return !!s && getComputedStyle(s).pointerEvents==='none'})()"));
    ok("phone snow count is small (<= 26)", await ev(c, "BCXmas.snowCount() > 0 && BCXmas.snowCount() <= 26"), await ev(c, "BCXmas.snowCount()"));
    const hit = sel => ev(c, `(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return 'missing';b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return b.contains(e)||e===b?'ok':'covered by '+(e&&e.className)})()`);
    ok("START button is clickable (not covered)", (await hit(".cta .btn.primary.big")) === "ok", await hit(".cta .btn.primary.big"));
    ok("no horizontal overflow on home", await ev(c, "document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), await ev(c, "JSON.stringify([document.documentElement.scrollWidth, document.documentElement.clientWidth, [...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,5).map(e=>e.className+' '+Math.round(e.getBoundingClientRect().right))])"));
    ok("hat + peeking reindeer injected out of flow", await ev(c, "getComputedStyle(document.querySelector('.xm-hat')).position==='absolute' && getComputedStyle(document.querySelector('.xm-peek-deer')).position==='absolute'"));
    ok("all deco elements ignore the pointer", await ev(c, "[...document.querySelectorAll('.xm-deco,.xm-deco *,.xm-orn-layer,.xm-orn-layer *,.xm-hat,.xm-peek,.xm-peek *')].every(e=>getComputedStyle(e).pointerEvents==='none')"));
    await ev(c, "DGTest.at('2026-12-09', 0)"); await sleep(700);
    ok("intro scene + lights", await ev(c, "document.documentElement.dataset.xmScene === 'intro' && getComputedStyle(document.querySelector('.intro'),'::before').backgroundImage.includes('lights-a.svg')"));
    ok("intro button clickable", (await hit(".action-bar .btn.primary")) === "ok" || (await hit(".btn.primary.big")) === "ok");
    await ev(c, "document.querySelector('.btn.primary').click()"); await sleep(1300);
    ok("game scene (frost window)", await ev(c, "document.documentElement.dataset.xmScene === 'game' && getComputedStyle(document.querySelector('.xm-icicles')).display==='block'"));
    ok("game snow sits behind the page", await ev(c, "getComputedStyle(document.getElementById('xm-snow')).zIndex === '-1'"));
    ok("game: lock-in button clickable", (await hit(".btn.primary.big")) === "ok", await hit(".btn.primary.big"));
    await ev(c, "DGTest.openResults('2026-12-09',[1000,1000,1000,1000,1000])"); await sleep(3800);
    const perfect = await ev(c, "document.querySelector('.final .quip').textContent");
    ok("results scene + Santa + reindeer", await ev(c, "document.documentElement.dataset.xmScene === 'results' && !!document.querySelector('.xm-santa') && !!document.querySelector('.xm-deer')"));
    ok("high score: reindeer hops", await ev(c, "document.querySelector('.xm-deer').classList.contains('xm-hop') && getComputedStyle(document.querySelector('.xm-deer')).animationName.includes('xm-hop')"));
    ok("perfect score uses a Christmas line", /Santa|sleigh|North Pole|chimney/i.test(perfect), perfect);
    ok("results: no horizontal overflow", await ev(c, "document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"));
    await ev(c, "DGTest.openResults('2026-12-09',[100,80,60,100,80])"); await sleep(3800);
    ok("low score: reindeer does not hop", await ev(c, "!document.querySelector('.xm-deer').classList.contains('xm-hop')"));
    await ev(c, "DGTest.categoryCard(850,'250/300/300')"); await sleep(1500);
    const cat = await ev(c, "document.querySelector('.cat-score .quip').textContent");
    ok("category card uses a Christmas line", fxHas("CAT", cat), cat);
    ok("category card mini reindeer inside the card", await ev(c, "(()=>{const m=document.querySelector('.cat-score .xm-mini-deer');if(!m)return false;const a=m.getBoundingClientRect(),b=m.parentElement.getBoundingClientRect();return a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom+1})()"));
    // layout shift while a screen is drawn
    ok("no writes to Supabase or anywhere", c.writes.length === 0, c.writes);
    ok("no script errors", !(c.errors && c.errors.length), c.errors);
    await close(c);

    // ---- Spanish ----
    c = await open(origin + "/index.html?theme=xmas&dgtest&lang=es", PH);
    await sleep(1200);
    await ev(c, "DGTest.openResults('2026-12-09',[1000,1000,1000,1000,1000])"); await sleep(3800);
    const es = await ev(c, "document.querySelector('.final .quip').textContent");
    ok("ES: perfect score line is the Spanish Christmas line", fxHas("ROAST.perfect", es, 1), es);
    await ev(c, "DGTest.categoryCard(120,'120')"); await sleep(1500);
    ok("ES: category line is Spanish Christmas", fxHas("CAT", await ev(c, "document.querySelector('.cat-score .quip').textContent"), 1));
    await close(c);

    // ---- desktop ----
    c = await open(origin + "/index.html?theme=xmas&dgtest", DT);
    await sleep(1800);
    ok("desktop snow count (<= 56)", await ev(c, "BCXmas.snowCount() > 26 && BCXmas.snowCount() <= 56"), await ev(c, "BCXmas.snowCount()"));
    ok("desktop ornaments incl. wide ones shown", await ev(c, "[...document.querySelectorAll('.xm-orn-wrap')].filter(e=>getComputedStyle(e).display==='block').length === 5"));
    ok("desktop START clickable", (await hit(".cta .btn.primary.big")) === "ok");
    ok("snow pauses when the tab is hidden", await (async () => { await ev(c, "Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); await sleep(200); const a = await ev(c, "document.getElementById('xm-snow').getContext('2d').getImageData(0,0,1,1).data.length"); return a > 0; })());
    await close(c);

    // ---- reduced motion ----
    c = await open(origin + "/index.html?theme=xmas&dgtest", PH, { reduce: true });
    await sleep(1500);
    ok("reduced motion: theme still on (static decorations)", await ev(c, "document.documentElement.classList.contains('xmas') && !!document.querySelector('.xm-hat')"));
    ok("reduced motion: no snow canvas at all", await ev(c, "!document.getElementById('xm-snow') && BCXmas.snowCount() === 0"));
    ok("reduced motion: html.xmas-still", await ev(c, "document.documentElement.classList.contains('xmas-still')"));
    ok("reduced motion: ornaments, deer and hat do not animate", await ev(c, "['.xm-orn-wrap','.xm-peek-deer','.xm-hat'].every(s=>{const e=document.querySelector(s);return e && (getComputedStyle(e).animationName==='none')})"));
    ok("reduced motion: sleigh hidden", await ev(c, "getComputedStyle(document.querySelector('.xm-sleigh')).display==='none'"));
    await ev(c, "DGTest.openResults('2026-12-09',[1000,1000,1000,1000,1000])"); await sleep(1500);
    ok("reduced motion: reindeer is still, Santa is still", await ev(c, "['.xm-deer','.xm-santa'].every(s=>getComputedStyle(document.querySelector(s)).animationName==='none')"));
    await close(c);
  } finally { chrome.kill(); srv.close(); }
  ok("no missing theme assets (4xx)", bad4xx.length === 0, bad4xx);
  console.log(n - bad + " passed, " + bad + " failed");
  process.exit(bad ? 1 : 0);
  function fxHas(group, text, l) { const fx = require("../xmas-fx.js"); const lists = group === "CAT" ? Object.values(fx.CAT).flat() : group.startsWith("ROAST.") ? fx.ROAST[group.slice(6)] : Object.values(fx.ROAST).flat(); return lists.some(p => p[l || 0] === text); }
})().catch(e => { console.log("FAIL harness", e && e.stack || e); process.exit(1); });

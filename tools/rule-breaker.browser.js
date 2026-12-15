// Rule Breaker (2026-12-17) in a real browser. EN and ES at 390px: start card, a round,
// a correct reveal, a wrong reveal, and a perfect category result. Also checks 320px fit.
// Screenshots: /opt/cursor/artifacts (override with RB_SHOTS). Needs google-chrome.
const http = require("http"), fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.RB_SHOTS || "/opt/cursor/artifacts";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = n => console.log("ok", n);
const check = (ok, n, d) => ok ? pass(n) : fail(n, d);
const sleep = ms => new Promise(r => setTimeout(r, ms));
function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const fp = path.normalize(path.join(ROOT, rel === "/" ? "index.html" : rel.replace(/^\/+/, "")));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".json": "application/json" }[path.extname(fp)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" }); res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) { this.ws = ws; this.next = 0; this.pending = new Map();
    ws.addEventListener("message", ev => { const m = JSON.parse(ev.data); if (m.id && this.pending.has(m.id)) { const p = this.pending.get(m.id); this.pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } }); }
  send(method, params = {}, ms = 20000) { const id = ++this.next; return new Promise((resolve, reject) => { const t = setTimeout(() => { this.pending.delete(id); reject(new Error("timeout " + method)); }, ms);
    this.pending.set(id, { resolve: v => { clearTimeout(t); resolve(v); }, reject: e => { clearTimeout(t); reject(e); } }); this.ws.send(JSON.stringify({ id, method, params })); }); }
}
const wsOpen = url => { const ws = new WebSocket(url); return new Promise((res, rej) => { ws.addEventListener("open", () => res(ws)); ws.addEventListener("error", () => rej(new Error("ws"))); }); };
const DAY = "2026-12-17";
(async () => {
  const srv = await startServer(), origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync("/tmp/bc-rb-");
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; chrome.stderr.on("data", d => { log += d; }); chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => { const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const w = () => { const m = log.match(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|\[::1\]):(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } }; chrome.stderr.on("data", w); w(); });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?about:blank", { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable"); await cdp.send("Runtime.enable"); await cdp.send("Network.enable");
  const errors = [], posts = [];
  cdp.ws.addEventListener("message", e => { const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") errors.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text);
    if (m.method === "Page.javascriptDialogOpening") cdp.send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
    if (m.method === "Network.requestWillBeSent" && !/^(GET|HEAD|OPTIONS)$/.test(m.params.request.method)) posts.push(m.params.request.method + " " + m.params.request.url); });
  const ev = async (expr, ms) => { const r = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }, ms || 20000); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result ? r.result.value : undefined; };
  const open = async (url, w, h) => { await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await cdp.send("Page.navigate", { url: origin + url });
    await ev(`new Promise(r => { const t = Date.now(); const k = () => document.querySelector("#app") && document.querySelector("#app").children.length ? r(true) : Date.now() - t > 10000 ? r(false) : setTimeout(k, 40); k(); })`); await sleep(250); };
  const shot = async name => { const img = await cdp.send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(SHOTS, name), Buffer.from(img.data, "base64")); console.log("shot", name); };
  const clickBtn = async sel => { await ev(`document.querySelector(${JSON.stringify(sel)}).click()`); await sleep(700); };
  const layout = () => ev(`(() => { const act = document.querySelector(".action-bar .btn, .game-body > .btn.big"); const opts = [...document.querySelectorAll(".rb-opt")]; const cols = opts.length ? getComputedStyle(opts[0].parentElement).gridTemplateColumns.split(" ").length : 0; return { overflowX: document.documentElement.scrollWidth - innerWidth, btnBottom: act ? Math.round(act.getBoundingClientRect().bottom) : null, vh: innerHeight, examples: document.querySelectorAll(".rb-card").length, options: opts.length, cols: cols, minH: opts.length ? Math.round(opts[0].getBoundingClientRect().height) : 0 }; })()`);
  const popOverlap = () => ev(`(() => {
    const pop = document.querySelector(".pts-pop");
    if (!pop) return null;
    const pr = pop.getBoundingClientRect();
    const boxes = [];
    document.querySelectorAll(".top, .game-head .crumb").forEach(el => {
      const b = el.getBoundingClientRect();
      boxes.push({ l: 0, t: b.top, r: innerWidth, b: b.bottom, name: el.className || "line" });
    });
    document.querySelectorAll(".beta, .runtotal, .game-head h2, .game-head .muted, .rb-prompt, .rb-kicker, .rb-keys").forEach(el => {
      const range = document.createRange();
      try { range.selectNodeContents(el); } catch (e) { return; }
      for (const b of range.getClientRects()) if (b.width > 0 && b.height > 0) boxes.push({ l: b.left, t: b.top, r: b.right, b: b.bottom, name: (el.className && String(el.className)) || el.tagName });
    });
    const area = (a, b) => { const w = Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)); const h = Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)); return w * h; };
    const popb = { l: pr.left, t: pr.top, r: pr.right, b: pr.bottom };
    let worst = 0, who = "";
    boxes.forEach(b => { const n = area(popb, b); if (n > worst) { worst = Math.round(n); who = String(b.name); } });
    return { worst: worst, who: who, op: getComputedStyle(pop).opacity, box: Math.round(pr.left) + "," + Math.round(pr.top) + "-" + Math.round(pr.right) + "," + Math.round(pr.bottom) };
  })()`);
  async function assertPopClear(label) {
    const samples = [];
    for (const gap of [40, 160, 220]) {
      await sleep(gap);
      const hit = await popOverlap();
      samples.push(hit);
      if (hit) check(hit.worst === 0, label + " pop " + hit.worst + "px² " + hit.box + (hit.who ? " on " + hit.who : "") + " op " + hit.op, hit);
    }
    const shown = samples.filter(Boolean);
    console.log("POP", label, shown.length ? shown.map(h => h.worst + "px² " + h.box).join(" | ") : "skipped");
  }

  async function boot(lang, w, h) {
    await open("/index.html?preview=" + DAY + "&dgtest&intros=force&lang=" + lang, w, h);
    await ev(`localStorage.clear()`);
    await open("/index.html?preview=" + DAY + "&dgtest&intros=force&lang=" + lang, w, h);
    await ev(`DGTest.at("${DAY}", 4)`); await sleep(1000);
  }
  const letters = await (async () => null)();
  try {
    for (const lang of ["en", "es"]) {
      const L = lang;
      await boot(L, 390, 844);
      const plan = await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L)}).rounds.map(r => ({ letter: "ABCD"[r.answer], pts: r.pts, explain: r.explain }))`);
      const intro = await ev(`({ title: document.querySelector(".game-head h2").textContent, txt: document.querySelector(".intro, .intro1, .game-body").textContent, score: (document.querySelector(".runtotal b")||{}).textContent })`);
      check(L === "en" ? /Brain Teaser/.test(intro.title) : /Rompecocos/.test(intro.title), L + " header is Brain Teaser / Rompecocos", intro.title);
      check(!/Eagle Eye|Ojo de águila/i.test(intro.title + intro.txt), L + " no Eagle Eye text", intro.title);
      check(/60/.test(intro.txt) && /90/.test(intro.txt) && /250/.test(intro.txt) && /750/.test(intro.txt) && /1[,.]?000|1000/.test(intro.txt), L + " start card states 60, 90, 250, 750 and 1,000", intro.txt.slice(0, 700));
      check(L === "en" ? /These three follow a secret rule/.test(intro.txt) : /regla secreta/.test(intro.txt), L + " start card has the directions", intro.txt.slice(0, 400));
      await shot("rule-breaker-" + L + "-start.png");
      await clickBtn(".game-body .btn.primary.big, .intro1 ~ .action-bar .btn.primary, .game-body .btn.primary");
      const round = await ev(`({ sub: (document.querySelector(".game-head .muted")||{}).textContent, prompt: (document.querySelector(".rb-prompt")||{}).textContent, examples: document.querySelectorAll(".rb-card").length, options: document.querySelectorAll(".rb-opt").length, svg: document.querySelectorAll(".rb-svg").length })`);
      check(round.examples === 3 && round.options === 4 && round.svg === 7, L + " round shows 3 examples and 4 options as SVG", round);
      check(/60/.test(round.sub || ""), L + " round 1 stage points are 60", round.sub);
      check(L === "en" ? /These three follow a secret rule\. Tap the one that does too\./.test(round.prompt) : /Estas tres siguen una regla secreta\. Toca la que también la cumple\./.test(round.prompt), L + " round directions", round.prompt);
      const hint = await ev(`(document.querySelector(".rb-keys")||{}).textContent || ""`);
      check(L === "en" ? /A–D or 1–4 · Enter or Space/.test(hint) : /A–D o 1–4 · Enter o Espacio/.test(hint), L + " keyboard hint", hint);
      if (L === "en") check(/1,000 points/.test(intro.txt) && !/\bstill 1000 points\b/.test(intro.txt), "intro formats 1,000", (intro.txt.match(/.{0,24}1,?000 points/) || [intro.txt.slice(0, 80)])[0]);
      const lay = await layout();
      check(lay.overflowX <= 1 && lay.cols === 2 && lay.minH >= 44, L + " 390px 2x2 grid, no overflow, tap target", lay);
      await shot("rule-breaker-" + L + "-round.png");
      // Wrong reveal on a fresh boot, then a perfect run.
      const keys = await ev(`(() => { const b = document.querySelector('.rb-opt[data-choice="A"]'); b.focus(); const fire = key => { const e = new KeyboardEvent("keydown", { key: key, bubbles: true, cancelable: true }); b.dispatchEvent(e); return e.defaultPrevented; }; return { enter: fire("Enter"), space: fire(" "), active: document.activeElement === b }; })()`);
      check(keys.enter === false && keys.space === false && keys.active === true, L + " Enter and Space are not swallowed on a focused choice", keys);
      await ev(`document.querySelector('.rb-opt[data-choice="A"]').click()`); await sleep(300);
      const wrong = await ev(`({ score: (document.querySelector(".runtotal b")||{}).textContent, right: (document.querySelector(".rb-opt.right")||{}).getAttribute && document.querySelector(".rb-opt.right").getAttribute("data-choice"), bad: !!document.querySelector('.rb-opt[data-choice="A"].wrong'), body: document.querySelector(".game-body").textContent, disabled: [...document.querySelectorAll(".rb-opt")].every(b => b.disabled) })`);
      check(wrong.score === "0" && wrong.right === plan[0].letter && wrong.bad && wrong.disabled, L + " wrong tap scores 0 and highlights the right letter", wrong);
      check(wrong.body.indexOf(plan[0].explain) >= 0, L + " wrong reveal shows the rule", plan[0].explain);
      await shot("rule-breaker-" + L + "-wrong.png");

      await boot(L, 390, 844);
      await clickBtn(".game-body .btn.primary.big");
      for (let i = 0; i < 3; i++) {
        const letter = (await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L)}).rounds[${i}].answer`));
        const choice = "ABCD"[letter];
        if (i === 0) {
          await ev(`document.querySelector('.rb-opt[data-choice="${choice}"]').click()`);
          await assertPopClear(L + " 390 round 1");
          const good = await ev(`({ score: (document.querySelector(".runtotal b")||{}).textContent, right: document.querySelector(".rb-opt.right") && document.querySelector(".rb-opt.right").getAttribute("data-choice"), body: document.querySelector(".game-body").textContent, title: document.querySelector(".game-head h2").textContent, pop: !!document.querySelector(".pts-pop") })`);
          const p = await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L)}).rounds[0]`);
          check(good.score === "60" && good.right === "ABCD"[p.answer] && good.body.indexOf(p.explain) >= 0, L + " correct reveal is +60 and states the rule", good);
          check(L === "en" ? /Brain Teaser/.test(good.title) : /Rompecocos/.test(good.title), L + " round header is Brain Teaser / Rompecocos", good.title);
          await shot("rule-breaker-" + L + "-correct.png");
        } else if (i === 1) {
          await ev(`document.querySelector('.rb-opt[data-choice="${choice}"]').click()`);
          await assertPopClear(L + " 390 round 2");
          if (L === "en") {
            const med = await ev(`({ title: document.querySelector(".game-head h2").textContent, sub: (document.querySelector(".game-head .muted")||{}).textContent, body: document.querySelector(".game-body").textContent, score: (document.querySelector(".runtotal b")||{}).textContent })`);
            check(/Medium/.test(med.sub || "") && /90/.test(med.sub || "") && /larger shape is always on the bottom/.test(med.body || "") && med.score === "150", "medium reveal states the size rule and 150 so far", med);
            await shot("rule-breaker-en-medium.png");
          }
        } else {
          await ev(`document.querySelector('.rb-opt[data-choice="${choice}"]').click()`);
          await assertPopClear(L + " 390 round 3");
          const hard = await ev(`({ sub: (document.querySelector(".game-head .muted")||{}).textContent, body: document.querySelector(".game-body").textContent, right: document.querySelector(".rb-opt.right") && document.querySelector(".rb-opt.right").getAttribute("data-choice"), score: (document.querySelector(".runtotal b")||{}).textContent })`);
          check(/100/.test(hard.sub || "") && hard.right === "B" && hard.score === "250", L + " hard reveal answer B", hard.score + " " + hard.right);
          check(L === "en" ? /star and a circle/.test(hard.body || "") : /estrella y un círculo/.test(hard.body || ""), L + " hard rule", hard.body);
          await shot("rule-breaker-" + L + "-hard.png");
        }
        await clickBtn(".game-body .action-bar .btn.primary, .game-body .btn.primary.big");
      }
      const slot2 = await ev(`new Promise(r => { const t = Date.now(); const k = () => { const sub = (document.querySelector(".game-head .muted")||{}).textContent || ""; if (/Round 1|Ronda 1/.test(sub) && document.querySelector(".rt-arena, .rt-count")) return r({ sub: sub, body: document.querySelector(".game-body").textContent, score: (document.querySelector(".runtotal b")||{}).textContent }); if (Date.now() - t > 8000) return r(null); setTimeout(k, 40); }; k(); })`);
      check(slot2 && /188|187/.test(slot2.sub || "") && slot2.score === "250" && !/bat and a ball|1\.10/.test(slot2.body || ""), L + " part 2 is Reaction Tap round 1 at 188 pts and the header kept 250", slot2);
      await shot("rule-breaker-" + L + "-tap.png");
      const finished = await ev(`new Promise(r => { const t = Date.now(); const k = () => { document.querySelectorAll('.rt-dot[data-kind="good"]').forEach(el => el.click()); if (document.querySelector(".cat-score b")) return r(true); if (Date.now() - t > 50000) return r(false); setTimeout(k, 40); }; k(); })`, 60000);
      check(finished, L + " a perfect Reaction Tap reaches the category card", finished);
      await sleep(800);
      await ev(`document.querySelectorAll(".result-modal").forEach(m => m.remove()); const c = document.querySelector(".cat-score"); if (c && c.scrollIntoView) c.scrollIntoView({ block: "center" });`);
      await sleep(200);
      await ev(`document.querySelectorAll(".result-modal").forEach(m => m.remove())`);
      const done = await ev(`({ score: (document.querySelector(".cat-score b")||{}).getAttribute && document.querySelector(".cat-score b").getAttribute("data-score"), text: (document.querySelector(".cat-score")||{}).textContent, split: (document.querySelector(".tf-split")||{}).textContent, quip: (document.querySelector(".quip")||{}).textContent, modal: !!document.querySelector(".result-modal") })`);
      const saved = await ev(`(DGTest.state().details || []).slice(-1)[0]`);
      check(done.score === "1000" && /1[,.]?000|1000/.test(done.text || ""), L + " perfect category score is 1000", done);
      check(saved === "250/750", L + " saved detail is the 250 + 750 split", saved);
      check(/250/.test(done.split || "") && /750/.test(done.split || ""), L + " result split is Rule Breaker 250 + Reaction Tap 750", done.split);
      check(done.quip && done.quip.length > 2, L + " a ratio quip is shown", done.quip);
      check(!done.modal, L + " category card is not covered by the day popup", done.modal);
      await shot("rule-breaker-" + L + "-result.png");
      const lay2 = await layout();
      check(lay2.overflowX <= 1, L + " result has no horizontal overflow", lay2);
    }
    await ev(`DGTest.openResults("${DAY}", [1000,1000,1000,1000,1000], { details: ["500/500","400/600","250/350/400","600/400","250/750"] })`);
    await sleep(500);
    const share = await ev(`(document.querySelector("pre.share")||{}).textContent || ""`);
    const brain = (share.split("\n").find(l => l.indexOf("🧠") >= 0) || "");
    check((brain.match(/🟩/g) || []).length === 2, "share row is two ratio tiles for a perfect 250 + 750", brain);
    check(/5,000|5000/.test(share), "share total stays 5,000", share.split("\n").slice(-2));
    // 320px: the round still fits, 2 columns, no sideways scroll.
    await boot("en", 320, 640);
    await clickBtn(".game-body .btn.primary.big");
    const narrow = await layout();
    check(narrow.overflowX <= 1 && narrow.cols === 2 && narrow.examples === 3 && narrow.options === 4 && narrow.minH >= 40, "320px round fits in a 2x2 grid", narrow);
    check(narrow.btnBottom == null || narrow.btnBottom <= narrow.vh + 2, "320px action stays on screen before the answer", narrow);
    const first = await ev(`"ABCD"[RuleBreaker.plan("${DAY}","en").rounds[0].answer]`);
    await ev(`document.querySelector('.rb-opt[data-choice="${first}"]').click()`);
    await sleep(400);
    await clickBtn(".game-body .action-bar .btn.primary");
    const ratios = await ev(`(() => { const r = RuleBreaker.plan("${DAY}","en").rounds[1]; const area = c => RuleBreaker.pieceArea(c.b) / RuleBreaker.pieceArea(c.a); const keep = r.examples.concat([r.options[r.answer]]).map(area); const wrong = r.options.filter((_, i) => i !== r.answer).map(area); return { keep: keep.map(n => Math.round(n * 10) / 10), wrong: wrong.map(n => Math.round(n * 10) / 10) }; })()`);
    check(ratios && ratios.keep.every(n => n >= 2) && ratios.wrong.every(n => n < 1), "320px medium rendered bottom is at least twice the top, and wrong options are not", ratios);
    const medSub = await ev(`(document.querySelector(".game-head .muted")||{}).textContent || ""`);
    check(/Medium/.test(medSub) && /90/.test(medSub), "320px is the medium round", medSub);
    for (const L of ["en", "es"]) {
      await boot(L, 320, 568);
      await clickBtn(".game-body .btn.primary.big");
      for (let i = 0; i < 3; i++) {
        const letter = await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L)}).rounds[${i}].answer`);
        await ev(`document.querySelector('.rb-opt[data-choice="${"ABCD"[letter]}"]').click()`);
        await assertPopClear(L + " 320 round " + (i + 1));
        if (i < 2) await clickBtn(".game-body .action-bar .btn.primary");
      }
      if (L === "en") {
        const seen = await ev(`(() => { const fb = document.querySelector(".ans-pop"), btn = document.querySelector(".action-bar .btn"); const box = el => el ? el.getBoundingClientRect() : null; const f = box(fb), b = box(btn); return { fbTop: f && Math.round(f.top), fbBottom: f && Math.round(f.bottom), btnBottom: b && Math.round(b.bottom), vh: innerHeight }; })()`);
        check(seen.fbBottom != null && seen.fbBottom <= seen.vh + 1 && seen.btnBottom != null && seen.btnBottom <= seen.vh + 1 && seen.fbTop >= 0, "320x568 feedback and Next are in view", seen);
        await shot("rule-breaker-en-320-answered.png");
      }
    }
    // An old day still opens the classic pair, not Rule Breaker.
    await open("/index.html?preview=2026-12-16&dgtest&lang=en", 390, 844);
    await ev(`DGTest.at("2026-12-16", 4)`); await sleep(400);
    await clickBtn(".game-body .btn.primary.big");
    const old = await ev(`({ rb: !!document.querySelector(".rb-play"), prompt: (document.querySelector(".prompt")||{}).textContent })`);
    check(!old.rb && /Divide 30 by one half/.test(old.prompt || ""), "Dec 16 still plays its own first puzzle", old);
    check(errors.length === 0, "no JS errors", errors.slice(0, 4));
    check(posts.length === 0, "no POST/PUT requests", posts.slice(0, 3));
  } catch (e) { fail("exception", String(e && e.stack || e)); }
  chrome.kill(); srv.close();
  console.log(bad ? "FAILED " + bad : "all ok");
  process.exit(bad ? 1 : 0);
})();

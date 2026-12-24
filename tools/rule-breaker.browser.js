// Rule Breaker (2026-12-16, part 2 after the riddle) in a real browser. EN and ES at 390px: start card, a round,
// a correct reveal, a wrong reveal, and a perfect Rule Breaker result (750). The main loop uses ?skip=part1 (preview only) to start at
// Rule Breaker; the last section plays the whole slot: riddle (250) then Rule Breaker (750) = 1,000. Also checks 320px fit.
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
const DAY = "2026-12-16";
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

  async function boot(lang, w, h, full) {
    const q = "/index.html?preview=" + DAY + "&dgtest&intros=force" + (full ? "" : "&skip=part1") + "&lang=" + lang;
    await open(q, w, h);
    await ev(`localStorage.clear()`);
    await open(q, w, h);
    await ev(`DGTest.at("${DAY}", 4)`); await sleep(1000);
  }
  const letters = await (async () => null)();
  try {
    for (const lang of ["en", "es"]) {
      const L = lang;
      await boot(L, 390, 844);
      const plan = await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L)}).rounds.map(r => ({ letter: "ABCD"[r.answer], pts: r.pts, explain: r.explain }))`);
      const intro = await ev(`({ intro: !!document.querySelector(".intro, .intro1"), howto: !!document.querySelector(".rb-howto"), riddle: !!document.querySelector("input[type=text], textarea"), title: document.querySelector(".game-head h2").textContent, txt: document.querySelector(".intro, .intro1, .game-body").textContent, score: (document.querySelector(".runtotal b")||{}).textContent })`);
      check(L === "en" ? /Think Fast/.test(intro.title) : /Pensar Rápido/.test(intro.title), L + " header is Think Fast / Pensar Rápido", intro.title);
      check(!/Eagle Eye|Ojo de águila/i.test(intro.title + intro.txt), L + " no Eagle Eye text", intro.title);
      check(!intro.intro && intro.howto && !intro.riddle && !/keys but open no locks|teclas/.test(intro.txt), L + " Think Fast opens directly on the directions card: no intro screen, no riddle", intro);
      await shot("rule-breaker-" + L + "-start.png");
      const howto = await ev(`({ howto: !!document.querySelector(".rb-howto"), txt: document.querySelector(".game-body").textContent, ex: document.querySelectorAll(".rb-demo .rb-examples .rb-card").length, opts: document.querySelectorAll(".rb-demo-opt").length, right: (document.querySelector(".rb-demo-opt.right")||{}).getAttribute && document.querySelector(".rb-demo-opt.right").getAttribute("data-choice"), start: [...document.querySelectorAll("button")].some(b => /Start|Empezar/.test(b.textContent)), score: (document.querySelector(".runtotal b")||{}).textContent })`);
      check(howto.howto && howto.ex === 3 && howto.opts === 4 && howto.right === "C" && howto.start && howto.score === "0", L + " directions card with worked example (3 examples, 4 choices, C highlighted, Start) before round 1, worth 0", howto);
      check(L === "en" ? /Each round shows 3 example pictures that follow a secret rule. Look at the 4 choices and tap the one picture that follows the same rule. Later rounds are worth more./.test(howto.txt) && /Round 1: 100 . Round 2: 150 . Round 3: 200 . Round 4: 250 . Round 5: 300 = 1000/.test(howto.txt) && /25 seconds per round/.test(howto.txt) && /both shapes are blue/.test(howto.txt) : /Cada ronda muestra 3 imágenes de ejemplo que siguen una regla secreta. Mira las 4 opciones y toca la única imagen que sigue la misma regla. Las rondas posteriores valen más./.test(howto.txt) && /Ronda 1: 100 . Ronda 2: 150 . Ronda 3: 200 . Ronda 4: 250 . Ronda 5: 300 = 1000/.test(howto.txt) && /25 segundos por ronda/.test(howto.txt) && /las dos figuras son azules/.test(howto.txt), L + " directions card text, points and why in this language", howto.txt.slice(0, 500));
      await shot("rule-breaker-" + L + "-directions.png");
      await clickBtn(".game-body .action-bar .btn.primary, .game-body .btn.primary");
      const round = await ev(`({ sub: (document.querySelector(".game-head .muted")||{}).textContent, prompt: (document.querySelector(".rb-prompt")||{}).textContent, examples: document.querySelectorAll(".rb-card").length, options: document.querySelectorAll(".rb-opt").length, svg: document.querySelectorAll(".rb-svg").length })`);
      check(round.examples === 3 && round.options === 4 && round.svg === 7, L + " round shows 3 examples and 4 options as SVG", round);
      check(/Round 1 of 5|Ronda 1 de 5/.test(round.sub || "") && /100/.test(round.sub || ""), L + " Start on the directions card goes straight to round 1 of 5 (100)", round.sub);
      const tm = await ev(`({ timer: (document.querySelector(".rb-live .timer-text")||{}).textContent || "", rounds: document.querySelectorAll(".rb-opt").length })`);
      check(/2[0-5]s/.test(tm.timer), L + " round 1 shows the 25 s countdown", tm);
      check(L === "en" ? /These three follow a secret rule\. Tap the one that does too\./.test(round.prompt) : /Estas tres siguen una regla secreta\. Toca la que también la cumple\./.test(round.prompt), L + " round directions", round.prompt);
      const hint = await ev(`(document.querySelector(".rb-keys")||{}).textContent || ""`);
      check(L === "en" ? /A–D or 1–4 · Enter or Space/.test(hint) : /A–D o 1–4 · Enter o Espacio/.test(hint), L + " keyboard hint", hint);
      // (the 1,000 cap is not on the Rule Breaker intro any more: the riddle is 250 and Rule Breaker 750)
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
      await clickBtn(".game-body .action-bar .btn.primary");
      for (let i = 0; i < 5; i++) {
        const letter = (await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L)}).rounds[${i}].answer`));
        const choice = "ABCD"[letter];
        if (i === 0) {
          await ev(`document.querySelector('.rb-opt[data-choice="${choice}"]').click()`);
          await assertPopClear(L + " 390 round 1");
          const good = await ev(`({ score: (document.querySelector(".runtotal b")||{}).textContent, right: document.querySelector(".rb-opt.right") && document.querySelector(".rb-opt.right").getAttribute("data-choice"), body: document.querySelector(".game-body").textContent, title: document.querySelector(".game-head h2").textContent, pop: !!document.querySelector(".pts-pop") })`);
          const p = await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L)}).rounds[0]`);
          check(good.score === "100" && good.right === "ABCD"[p.answer] && good.body.indexOf(p.explain) >= 0, L + " correct reveal is +100 and states the rule", good);
          check(L === "en" ? /Think Fast/.test(good.title) : /Pensar Rápido/.test(good.title), L + " round header is Think Fast / Pensar Rápido", good.title);
          await shot("rule-breaker-" + L + "-correct.png");
        } else if (i === 3) {
          await ev(`document.querySelector('.rb-opt[data-choice="${choice}"]').click()`);
          await assertPopClear(L + " 390 round 4");
          const m4 = await ev(`({ sub: (document.querySelector(".game-head .muted")||{}).textContent, body: document.querySelector(".game-body").textContent, right: document.querySelector(".rb-opt.right") && document.querySelector(".rb-opt.right").getAttribute("data-choice"), score: (document.querySelector(".runtotal b")||{}).textContent })`);
          check(/250/.test(m4.sub || "") && /of 5|de 5/.test(m4.sub || "") && m4.right === "B" && m4.score === "700", L + " round 4 reveal answer B, 700 so far", m4.score + " " + m4.right + " " + m4.sub);
          check(L === "en" ? /outline shape is on top and the filled shape is on the bottom/.test(m4.body || "") : /contorno está arriba/.test(m4.body || ""), L + " round 4 rule", m4.body);
          await shot("rule-breaker-" + L + "-round4.png");
        } else if (i === 2) {
          await ev(`document.querySelector('.rb-opt[data-choice="${choice}"]').click()`);
          await assertPopClear(L + " 390 round 3");
          const m3 = await ev(`({ sub: (document.querySelector(".game-head .muted")||{}).textContent, body: document.querySelector(".game-body").textContent, right: document.querySelector(".rb-opt.right") && document.querySelector(".rb-opt.right").getAttribute("data-choice"), score: (document.querySelector(".runtotal b")||{}).textContent })`);
          check(/200/.test(m3.sub || "") && m3.right === "A" && m3.score === "450", L + " round 3 reveal answer A, 450 so far", m3.score + " " + m3.right + " " + m3.sub);
          check(L === "en" ? /bigger shape is always on top/.test(m3.body || "") : /más grande siempre está arriba/.test(m3.body || ""), L + " round 3 rule", m3.body);
          await shot("rule-breaker-" + L + "-round3.png");
        } else if (i === 1) {
          await ev(`document.querySelector('.rb-opt[data-choice="${choice}"]').click()`);
          await assertPopClear(L + " 390 round 2");
          if (L === "en") {
            const med = await ev(`({ title: document.querySelector(".game-head h2").textContent, sub: (document.querySelector(".game-head .muted")||{}).textContent, body: document.querySelector(".game-body").textContent, score: (document.querySelector(".runtotal b")||{}).textContent })`);
            check(/Medium/.test(med.sub || "") && /150/.test(med.sub || "") && /outline shape has more dots/.test(med.body || "") && med.score === "250", "medium reveal states the size rule and 450 so far", med);
            await shot("rule-breaker-en-medium.png");
          }
        } else {
          await ev(`document.querySelector('.rb-opt[data-choice="${choice}"]').click()`);
          await assertPopClear(L + " 390 round 3");
          const hard = await ev(`({ sub: (document.querySelector(".game-head .muted")||{}).textContent, body: document.querySelector(".game-body").textContent, right: document.querySelector(".rb-opt.right") && document.querySelector(".rb-opt.right").getAttribute("data-choice"), score: (document.querySelector(".runtotal b")||{}).textContent })`);
          check(/300/.test(hard.sub || "") && hard.right === "D" && hard.score === "1000" || hard.score === "1,000", L + " hard reveal answer D, 1,000", hard.score + " " + hard.right);
          check(L === "en" ? /point the same way and have the same number of dots/.test(hard.body || "") : /apuntan hacia el mismo lado y tienen la misma cantidad de puntos/.test(hard.body || ""), L + " hard rule", hard.body);
          await shot("rule-breaker-" + L + "-hard.png");
        }
        await clickBtn(".game-body .action-bar .btn.primary, .game-body .btn.primary.big");
      }
      const finished = await ev(`new Promise(r => { const t = Date.now(); const k = () => { if (document.querySelector(".cat-score b")) return r(true); if (Date.now() - t > 8000) return r(false); setTimeout(k, 40); }; k(); })`, 12000);
      check(finished, L + " the last round goes straight to the category card (no second game)", finished);
      await sleep(800);
      await ev(`document.querySelectorAll(".result-modal").forEach(m => m.remove()); const c = document.querySelector(".cat-score"); if (c && c.scrollIntoView) c.scrollIntoView({ block: "center" });`);
      await sleep(200);
      await ev(`document.querySelectorAll(".result-modal").forEach(m => m.remove())`);
      const done = await ev(`({ score: (document.querySelector(".cat-score b")||{}).getAttribute && document.querySelector(".cat-score b").getAttribute("data-score"), text: (document.querySelector(".cat-score")||{}).textContent, split: (document.querySelector(".tf-split")||{}).textContent, rounds: (document.querySelector(".rb-rounds")||{}).textContent, quip: (document.querySelector(".quip")||{}).textContent, modal: !!document.querySelector(".result-modal") })`);
      const saved = await ev(`(DGTest.state().details || []).slice(-1)[0]`);
      check(done.score === "1000" && /1,?000/.test(done.text || ""), L + " perfect Rule Breaker scores 1,000", done);
      check(saved == null || saved === "" || /^1000/.test(String(saved)), L + " saved detail has no riddle split", saved);
      check(!/Riddle|Acertijo|Adivinanza/i.test(done.split || "") && /(Round|Ronda) 1: 100\/100/.test(done.rounds || ""), L + " result has no riddle split and lists the rounds", [done.split, done.rounds]);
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
    check((brain.match(/🟩/g) || []).length === 1, "share row is one tile for a perfect Rule Breaker 1,000 (no riddle split)", brain);
    check(/5,000|5000/.test(share), "share total stays 5,000", share.split("\n").slice(-2));
    // 320px: the round still fits, 2 columns, no sideways scroll.
    await boot("en", 320, 640);
    await clickBtn(".game-body .action-bar .btn.primary");
    const narrow = await layout();
    check(narrow.overflowX <= 1 && narrow.cols === 2 && narrow.examples === 3 && narrow.options === 4 && narrow.minH >= 40, "320px round fits in a 2x2 grid", narrow);
    check(narrow.btnBottom == null || narrow.btnBottom <= narrow.vh + 2, "320px action stays on screen before the answer", narrow);
    const first = await ev(`"ABCD"[RuleBreaker.plan("${DAY}","en").rounds[0].answer]`);
    await ev(`document.querySelector('.rb-opt[data-choice="${first}"]').click()`);
    await sleep(400);
    await clickBtn(".game-body .action-bar .btn.primary");
    const ratios = await ev(`(() => { const r = RuleBreaker.plan("${DAY}","en").rounds[1]; const ok = c => RuleBreaker.passes("outlineHasMoreDots", c); return { ex: r.examples.map(ok), opts: r.options.map(ok), n: r.options.length }; })()`);
    check(ratios && ratios.ex.every(Boolean) && ratios.opts.filter(Boolean).length === 1 && ratios.n === 4, "320px medium round: examples follow the dots rule, exactly one of four options does", ratios);
    const medSub = await ev(`(document.querySelector(".game-head .muted")||{}).textContent || ""`);
    check(/Medium/.test(medSub) && /150/.test(medSub), "320px is the medium round", medSub);
    for (const L of ["en", "es"]) {
      await boot(L, 320, 568);
      await clickBtn(".game-body .action-bar .btn.primary");
      for (let i = 0; i < 5; i++) {
        const letter = await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L)}).rounds[${i}].answer`);
        await ev(`document.querySelector('.rb-opt[data-choice="${"ABCD"[letter]}"]').click()`);
        await assertPopClear(L + " 320 round " + (i + 1));
        if (i < 4) await clickBtn(".game-body .action-bar .btn.primary");
      }
      if (L === "en") {
        const seen = await ev(`(() => { const fb = document.querySelector(".ans-pop"), btn = document.querySelector(".action-bar .btn"); const box = el => el ? el.getBoundingClientRect() : null; const f = box(fb), b = box(btn); return { fbTop: f && Math.round(f.top), fbBottom: f && Math.round(f.bottom), btnBottom: b && Math.round(b.bottom), vh: innerHeight }; })()`);
        check(seen.fbBottom != null && seen.fbBottom <= seen.vh + 1 && seen.btnBottom != null && seen.btnBottom <= seen.vh + 1 && seen.fbTop >= 0, "320x568 feedback and Next are in view", seen);
        await shot("rule-breaker-en-320-answered.png");
      }
    }
    // The whole slot without skip=part1, EN and ES at 390px: no riddle, Think Fast opens on the directions card, Start goes to round 1. Five rounds = 1,000.
    for (const L2 of ["en", "es"]) {
      await boot(L2, 390, 844, true);
      const how2 = await ev(`({ howto: !!document.querySelector(".rb-howto"), intro: !!document.querySelector(".intro, .intro1"), riddle: !!document.querySelector("input[type=text], textarea") || /keys but open no locks|Tengo teclas/.test(document.body.textContent), ex: document.querySelectorAll(".rb-demo .rb-examples .rb-card").length, opts: document.querySelectorAll(".rb-demo-opt").length, score: (document.querySelector(".runtotal b")||{}).textContent, timer: !!document.querySelector(".rb-live .timer") })`);
      check(how2.howto && !how2.intro && !how2.riddle && how2.ex === 3 && how2.opts === 4 && how2.score === "0" && !how2.timer, L2 + " without skip=part1 Think Fast opens directly on the directions card with the worked example, no riddle, no intro, timer not started", how2);
      await shot("rule-breaker-" + L2 + "-directions-noskip.png");
      await clickBtn(".game-body .action-bar .btn.primary");
      const r1 = await ev(`({ sub: (document.querySelector(".game-head .muted")||{}).textContent, timer: (document.querySelector(".rb-live .timer-text")||{}).textContent || "", howto: !!document.querySelector(".rb-howto") })`);
      check(!r1.howto && /Round 1 of 5|Ronda 1 de 5/.test(r1.sub || "") && /2[0-5]s/.test(r1.timer), L2 + " pressing Start goes straight to round 1 of 5 with the 25 s timer", r1);
      for (let i = 0; i < 5; i++) {
        const letter = await ev(`RuleBreaker.plan("${DAY}", ${JSON.stringify(L2)}).rounds[${i}].answer`);
        await ev(`document.querySelector('.rb-opt[data-choice="${"ABCD"[letter]}"]').click()`);
        await sleep(700);
        if (i === 0) { const sc = await ev(`(document.querySelector(".runtotal b")||{}).textContent`); check(sc === "100", L2 + " round 1 scores 100 (no riddle)", sc); }
        await clickBtn(".game-body .action-bar .btn.primary, .game-body .btn.primary.big");
      }
      await ev(`new Promise(r => { const t = Date.now(); const k = () => { if (document.querySelector(".cat-score b") || Date.now() - t > 8000) return r(true); setTimeout(k, 40); }; k(); })`, 12000);
      await sleep(600);
      await ev(`document.querySelectorAll(".result-modal").forEach(m => m.remove())`);
      const whole = await ev(`({ score: (document.querySelector(".cat-score b")||{}).getAttribute && document.querySelector(".cat-score b").getAttribute("data-score"), split: (document.querySelector(".tf-split")||{}).textContent })`);
      const savedWhole = await ev(`(DGTest.state().details || []).slice(-1)[0]`);
      check(whole.score === "1000" && !/Riddle|Adivinanza/i.test(whole.split || ""), L2 + " five Rule Breaker rounds = 1,000, no riddle split", { whole, savedWhole });
      await shot("rule-breaker-" + L2 + "-whole-slot.png");
    }
    // Dec 15 (the day before) and Dec 17 (nothing pinned) are not Rule Breaker days.
    await open("/index.html?preview=2026-12-15&dgtest&lang=en", 390, 844);
    check(await ev(`RuleBreaker.on("2026-12-15") === false && RuleBreaker.on("2026-12-17") === false`), "Dec 15 and Dec 17 are not Rule Breaker days");
    check(errors.length === 0, "no JS errors", errors.slice(0, 4));
    check(posts.length === 0, "no POST/PUT requests", posts.slice(0, 3));
  } catch (e) { fail("exception", String(e && e.stack || e)); }
  chrome.kill(); srv.close();
  console.log(bad ? "FAILED " + bad : "all ok");
  process.exit(bad ? 1 : 0);
})();

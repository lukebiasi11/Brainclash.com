/* Balance Scale, PROTOTYPE slot-5 Brain Teaser (Dec 2026). Not scheduled on any day.
   Opens only from index.html?proto=balance (practice run: nothing is saved or posted).

   Three rounds of rising difficulty. Each round shows one or two balanced scales
   that set up weight rules between shapes, then a question scale:
   "How many circles balance one square?" Four tap options, exactly one correct.

   Puzzles are data (the hidden weights are never stored). solve() brute-forces every
   positive whole-number weighting of the shapes (1..MAX_W) that keeps all the
   given scales level, and the answer is the circle count every one of those weightings
   agrees on. tools/balance-scale.test.js checks that every bank puzzle has exactly one
   answer and that exactly one option matches it.

   SCORING (cap 1,000, the day stays 5,000):
     Round points 250 / 350 / 400.
     Correct  = 70% of the round + up to 30% speed bonus.
     Speed    = full bonus if answered within FAST_MS (5 s), falling in a straight line
                to 0 at the round's time limit (20 s / 30 s / 40 s).
     Wrong or out of time = 0 for that round. One tap per round.
   A perfect fast game is 1,000. */
(function (root) {
  "use strict";
  const ID = "balance";
  const NAME = "Balance Scale";
  const CAP = 1000;
  const BASE_SHARE = 0.7;
  const FAST_MS = 5000;
  const MAX_W = 20;
  const ROUNDS = [
    { pts: 250, time: 20000 },
    { pts: 350, time: 30000 },
    { pts: 400, time: 40000 }
  ];
  const SHAPES = {
    c: { id: "c", en: "circle", es: "círculo", color: "#1E88E5" },
    t: { id: "t", en: "triangle", es: "triángulo", color: "#E8582A" },
    s: { id: "s", en: "square", es: "cuadrado", color: "#0E7A3E" },
    r: { id: "r", en: "star", es: "estrella", color: "#C98A0B" }
  };
  // Each scale is [leftPan, rightPan] as shape strings: "ttc" = two triangles and a circle.
  // q is the left pan of the question scale. The right pan is always circles.
  // traps: tempting wrong counts (common slips). explain: shown after the round.
  const BANK = [
    [ // round 1, one rule
      { scales: [["s", "ccc"]], q: "ss", traps: [3, 5, 4],
        explain: "1 square = 3 circles, so 2 squares = 2 × 3 = 6 circles.",
        explain_es: "1 cuadrado = 3 círculos, así que 2 cuadrados = 2 × 3 = 6 círculos." },
      { scales: [["t", "cccc"]], q: "tt", traps: [4, 6, 10],
        explain: "1 triangle = 4 circles, so 2 triangles = 2 × 4 = 8 circles.",
        explain_es: "1 triángulo = 4 círculos, así que 2 triángulos = 2 × 4 = 8 círculos." },
      { scales: [["ss", "cccccc"]], q: "s", traps: [6, 2, 4],
        explain: "2 squares = 6 circles, so 1 square = 6 ÷ 2 = 3 circles.",
        explain_es: "2 cuadrados = 6 círculos, así que 1 cuadrado = 6 ÷ 2 = 3 círculos." }
    ],
    [ // round 2, chain two rules
      { scales: [["s", "tt"], ["t", "ccc"]], q: "s", traps: [5, 3, 2],
        explain: "1 square = 2 triangles, and each triangle = 3 circles. So 1 square = 2 × 3 = 6 circles.",
        explain_es: "1 cuadrado = 2 triángulos, y cada triángulo = 3 círculos. Entonces 1 cuadrado = 2 × 3 = 6 círculos." },
      { scales: [["r", "ss"], ["s", "cccc"]], q: "r", traps: [6, 4, 2],
        explain: "1 star = 2 squares, and each square = 4 circles. So 1 star = 2 × 4 = 8 circles.",
        explain_es: "1 estrella = 2 cuadrados, y cada cuadrado = 4 círculos. Entonces 1 estrella = 2 × 4 = 8 círculos." },
      { scales: [["s", "ttt"], ["tc", "ccc"]], q: "s", traps: [9, 3, 7],
        explain: "1 triangle + 1 circle = 3 circles, so 1 triangle = 2 circles. 1 square = 3 triangles = 3 × 2 = 6 circles.",
        explain_es: "1 triángulo + 1 círculo = 3 círculos, así que 1 triángulo = 2 círculos. 1 cuadrado = 3 triángulos = 3 × 2 = 6 círculos." }
    ],
    [ // round 3, substitute one rule into the other
      { scales: [["s", "tc"], ["tt", "scc"]], q: "s", traps: [3, 5, 2],
        explain: "Swap the square on the right scale for triangle + circle: 2 triangles = 1 triangle + 3 circles, so 1 triangle = 3 circles. 1 square = 3 + 1 = 4 circles.",
        explain_es: "Cambia el cuadrado de la segunda balanza por triángulo + círculo: 2 triángulos = 1 triángulo + 3 círculos, así que 1 triángulo = 3 círculos. 1 cuadrado = 3 + 1 = 4 círculos." },
      { scales: [["sc", "ttt"], ["ss", "ttttcc"]], q: "s", traps: [6, 4, 2],
        explain: "Double the first scale: 2 squares + 2 circles = 6 triangles. The second says 2 squares = 4 triangles + 2 circles. So 2 triangles = 4 circles: 1 triangle = 2 circles, and 1 square = 3 × 2 − 1 = 5 circles.",
        explain_es: "Duplica la primera balanza: 2 cuadrados + 2 círculos = 6 triángulos. La segunda dice 2 cuadrados = 4 triángulos + 2 círculos. Entonces 2 triángulos = 4 círculos: 1 triángulo = 2 círculos, y 1 cuadrado = 3 × 2 − 1 = 5 círculos." },
      { scales: [["r", "ttc"], ["rcc", "ttt"]], q: "r", traps: [6, 5, 9],
        explain: "Swap the star on the second scale for 2 triangles + 1 circle: 2 triangles + 3 circles = 3 triangles, so 1 triangle = 3 circles. 1 star = 2 × 3 + 1 = 7 circles.",
        explain_es: "Cambia la estrella de la segunda balanza por 2 triángulos + 1 círculo: 2 triángulos + 3 círculos = 3 triángulos, así que 1 triángulo = 3 círculos. 1 estrella = 2 × 3 + 1 = 7 círculos." }
    ]
  ];
  const HOW = [
    "Each balanced scale is a rule: both pans weigh the same.",
    "Use the rules to work out how many circles balance the last scale, then tap your answer.",
    "Three rounds, one tap each. Faster right answers earn more."
  ];
  const INTRO = "Three rounds of balance puzzles. The level scales show what weighs the same as what. Work out how many circles balance the question scale and tap one of four answers. One tap per round. Rounds are worth 250, 350 and 400: 70% for a right answer and up to 30% more for speed. Up to 1,000 points.";
  const CARD = { tag: "Make the scale balance.", rule: "Level scales are rules. Work out how many circles balance the last one. One tap per round.", chips: ["3 rounds", "⏱ 20–40 s"] };
  const DESC = "3 rounds · balance the shapes";
  const ES = {
    "Balance Scale": "La Balanza",
    "3 rounds · balance the shapes": "3 rondas · equilibra las figuras",
    "Make the scale balance.": "Equilibra la balanza.",
    "Level scales are rules. Work out how many circles balance the last one. One tap per round.": "Cada balanza nivelada es una pista. Calcula cuántos círculos equilibran la última. Un solo toque por ronda.",
    "3 rounds": "3 rondas",
    "⏱ 20–40 s": "⏱ 20–40 s",
    "Each balanced scale is a rule: both pans weigh the same.": "Cada balanza nivelada es una pista: los dos platos pesan lo mismo.",
    "Use the rules to work out how many circles balance the last scale, then tap your answer.": "Usa las pistas para calcular cuántos círculos equilibran la última balanza y toca tu respuesta.",
    "Three rounds, one tap each. Faster right answers earn more.": "Tres rondas, un toque en cada una. Si aciertas más rápido, ganas más.",
    [INTRO]: "Tres rondas de acertijos de balanza. Las balanzas niveladas muestran qué pesa lo mismo que qué. Calcula cuántos círculos equilibran la balanza de la pregunta y toca una de cuatro respuestas. Un solo toque por ronda. Las rondas valen 250, 350 y 400: 70% por acertar y hasta 30% más por rapidez. Hasta 1,000 puntos.",
    "Round {0} of 3 · {1} pts": "Ronda {0} de 3 · {1} pts",
    "How many circles balance {0}?": "¿Cuántos círculos equilibran {0}?",
    "Rules": "Pistas",
    "Question": "Pregunta",
    "Right! +{0}": "¡Correcto! +{0}",
    "Not quite. It's {0}.": "No exactamente. Son {0}.",
    "Time's up. It's {0}.": "Se acabó el tiempo. Son {0}.",
    "Next round →": "Siguiente ronda →",
    "Balance Scale · +{0}": "La Balanza · +{0}",
    "Round {0}": "Ronda {0}",
    "Score {0}": "Puntos {0}",
    "{0} circles": "{0} círculos",
    "Balanced: both pans weigh the same.": "Nivelada: los dos platos pesan lo mismo.",
    "Up to {0} points": "Hasta {0} puntos",
    "Start": "Empezar",
    "1 square": "1 cuadrado", "2 squares": "2 cuadrados", "1 triangle": "1 triángulo", "2 triangles": "2 triángulos",
    "1 star": "1 estrella", "2 stars": "2 estrellas"
  };

  // ---------- logic (pure, tested) ----------
  function count(str) {
    const n = { c: 0, t: 0, s: 0, r: 0 };
    for (const ch of String(str)) if (n[ch] != null) n[ch]++;
    return n;
  }
  function shapesIn(p) {
    const set = new Set();
    p.scales.forEach(sc => (sc[0] + sc[1]).split("").forEach(ch => set.add(ch)));
    p.q.split("").forEach(ch => set.add(ch));
    set.add("c");
    return Array.from(set).sort();
  }
  function weigh(str, w) { let n = 0; for (const ch of String(str)) n += w[ch]; return n; }
  // Every weighting 1..MAX_W that keeps all scales level. Returns the distinct
  // question answers (question weight / circle weight) those weightings give.
  function solve(p, maxW) {
    const ids = shapesIn(p);
    const lim = maxW || MAX_W;
    const answers = new Set();
    let solutions = 0;
    const w = {};
    (function rec(i) {
      if (i === ids.length) {
        for (const sc of p.scales) if (weigh(sc[0], w) !== weigh(sc[1], w)) return;
        solutions++;
        answers.add(weigh(p.q, w) / w.c);
        return;
      }
      for (let v = 1; v <= lim; v++) { w[ids[i]] = v; rec(i + 1); }
    })(0);
    return { solutions: solutions, answers: Array.from(answers).sort((a, b) => a - b) };
  }
  function answerOf(p) {
    const s = solve(p);
    return s.answers.length === 1 && Number.isInteger(s.answers[0]) ? s.answers[0] : null;
  }
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s);
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function rngFor(seed) {
    let a = hashStr(seed) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rnd) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // Four options: the answer plus three distinct positive wrong counts (traps first, then neighbours).
  function optionsFor(p, answer, rnd) {
    const wrong = [];
    const add = v => { if (Number.isInteger(v) && v > 0 && v !== answer && wrong.indexOf(v) < 0 && wrong.length < 3) wrong.push(v); };
    (p.traps || []).forEach(add);
    [answer + 1, answer - 1, answer + 2, answer - 2, answer * 2, answer + 3].forEach(add);
    return shuffle([answer].concat(wrong), rnd);
  }
  function seedFor(key) { return "balancescale|" + key; }
  // Deterministic plan for a seed: one bank puzzle per round, its answer and four shuffled options.
  function plan(seed) {
    const rnd = rngFor(seed);
    return BANK.map((tier, i) => {
      const p = tier[Math.floor(rnd() * tier.length)];
      const answer = answerOf(p);
      return { index: i, pts: ROUNDS[i].pts, time: ROUNDS[i].time, puzzle: p, answer: answer, options: optionsFor(p, answer, rnd) };
    });
  }
  function scoreRound(correct, ms, pts, limit) {
    if (!correct) return 0;
    const base = Math.round(pts * BASE_SHARE);
    const span = Math.max(1, limit - FAST_MS);
    const k = Math.max(0, Math.min(1, (limit - Math.max(FAST_MS, Number(ms) || 0)) / span));
    return base + Math.round((pts - base) * k);
  }
  function scoreTotal(parts) { let n = 0; parts.forEach(p => { n += Number(p) || 0; }); return Math.max(0, Math.min(CAP, Math.round(n))); }

  // ---------- drawing ----------
  const NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k]));
    return e;
  }
  function shapeNode(id, cx, cy, r) {
    const color = SHAPES[id].color;
    const common = { fill: color, stroke: "#120B2E", "stroke-width": "1.6", "stroke-linejoin": "round" };
    if (id === "c") return svgEl("circle", Object.assign({ cx: cx, cy: cy, r: r * 0.9 }, common));
    if (id === "s") return svgEl("rect", Object.assign({ x: cx - r * 0.85, y: cy - r * 0.85, width: r * 1.7, height: r * 1.7, rx: 2 }, common));
    if (id === "t") return svgEl("polygon", Object.assign({ points: [cx, cy - r, cx + r, cy + r * 0.8, cx - r, cy + r * 0.8].join(",") }, common));
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * 0.45 : r * 1.05; pts.push((cx + rr * Math.cos(a)).toFixed(1), (cy + rr * Math.sin(a)).toFixed(1)); }
    return svgEl("polygon", Object.assign({ points: pts.join(",") }, common));
  }
  function iconSvg(id, size) {
    const s = svgEl("svg", { viewBox: "0 0 20 20", width: size, height: size, "aria-hidden": "true", class: "bs-ico" });
    s.append(shapeNode(id, 10, 10, 8));
    return s;
  }
  // A level scale. left/right are shape strings; right may be "?" for the question pan.
  function scaleSvg(left, right, label) {
    const W = 200, H = 118, beamY = 20, panY = 100, ax = 46, bx = 154, half = 36;
    const s = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "bs-scale", role: "img", "aria-label": label || "" });
    s.append(svgEl("polygon", { points: "88,116 112,116 100,26", fill: "#1F2C7A", stroke: "#120B2E", "stroke-width": "2", "stroke-linejoin": "round" }));
    s.append(svgEl("rect", { x: 22, y: beamY - 3, width: 156, height: 6, rx: 3, fill: "#120B2E" }));
    s.append(svgEl("circle", { cx: 100, cy: beamY, r: 5, fill: "#F2C230", stroke: "#120B2E", "stroke-width": "2" }));
    [[ax, left], [bx, right]].forEach(pan => {
      const x = pan[0];
      s.append(svgEl("line", { x1: x, y1: beamY, x2: x - half + 4, y2: panY, stroke: "#120B2E", "stroke-width": "1.4" }));
      s.append(svgEl("line", { x1: x, y1: beamY, x2: x + half - 4, y2: panY, stroke: "#120B2E", "stroke-width": "1.4" }));
      s.append(svgEl("path", { d: "M" + (x - half) + " " + panY + " Q" + x + " " + (panY + 12) + " " + (x + half) + " " + panY + " Z", fill: "#FFF6E8", stroke: "#120B2E", "stroke-width": "2" }));
      if (pan[1] === "?") {
        const t = svgEl("text", { x: x, y: panY - 10, "text-anchor": "middle", class: "bs-q" });
        t.textContent = "?";
        s.append(t);
        return;
      }
      const items = String(pan[1]).split("");
      const perRow = items.length > 4 ? 3 : Math.min(items.length, 4) > 2 ? 2 : items.length;
      const r = items.length > 4 ? 8.5 : 10;
      const gap = r * 2.2;
      items.forEach((id, i) => {
        const row = Math.floor(i / perRow), col = i % perRow;
        const inRow = Math.min(perRow, items.length - row * perRow);
        const cx = x + (col - (inRow - 1) / 2) * gap;
        const cy = panY - r - 1 - row * gap;
        s.append(shapeNode(id, cx, cy, r));
      });
    });
    return s;
  }

  // ---------- UI ----------
  const CSS = ".bs-play{display:flex;flex-direction:column;gap:6px;touch-action:manipulation;user-select:none;-webkit-user-select:none}" +
    ".bs-hud{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}" +
    ".bs-chip{padding:5px 10px;border-radius:99px;background:var(--cream,#FFF6E8);color:var(--navy,#1F2C7A);border:2px solid var(--navy,#1F2C7A);font:800 14px var(--body),system-ui,sans-serif;font-variant-numeric:tabular-nums;line-height:1.1;white-space:nowrap}" +
    ".bs-chip.bs-round{background:var(--bolt,#F2C230)}.bs-chip.bs-time{min-width:3.4em;text-align:center;background:var(--navy,#1F2C7A);color:#FFF6E8}" +
    ".bs-chip.bs-time.low{background:#B3122E;border-color:#7d1419}" +
    ".bs-panel{background:#FFF6E8;border:2px solid #120B2E;border-radius:14px;padding:6px 8px;box-shadow:0 3px 0 rgba(18,11,46,.55);color:#120B2E}" +
    ".bs-label{font:800 12px var(--body),system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#1F2C7A;margin:0 0 2px}" +
    ".bs-rules{display:flex;gap:6px;justify-content:center}.bs-rules .bs-scale{flex:1 1 0;min-width:0;max-width:220px;height:auto}" +
    ".bs-ask{display:flex;align-items:center;gap:8px}.bs-ask .bs-scale{flex:0 0 48%;max-width:230px;height:auto}" +
    ".bs-prompt{flex:1;margin:0;font:800 17px/1.25 var(--body),system-ui,sans-serif;color:#120B2E}" +
    ".bs-q{font:900 34px var(--display),Impact,sans-serif;fill:#E8582A}" +
    ".bs-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    ".bs-opts .opt{display:flex;align-items:center;justify-content:center;gap:8px;font-size:24px;min-height:54px;padding:6px 10px}" +
    ".bs-opts .opt .bs-ico{flex:none}" +
    ".bs-msg{min-height:22px;text-align:center;font:800 15px var(--body),system-ui,sans-serif;color:#FFF6E8;text-shadow:0 1px 0 rgba(18,11,46,.45)}" +
    ".bs-explain{margin:0;font:600 15px/1.35 var(--body),system-ui,sans-serif}" +
    ".bs-explain b{display:block;font-weight:800;margin-bottom:2px}" +
    ".bs-summary{display:flex;flex-direction:column;gap:4px;margin-top:6px}.bs-summary .bs-stat{display:flex;justify-content:space-between;background:#FFF6E8;color:#120B2E;border:2px solid #120B2E;border-radius:10px;padding:6px 10px;font-weight:700}" +
    "@media (max-height:700px){.bs-rules .bs-scale{max-height:92px}.bs-ask .bs-scale{max-height:100px}.bs-opts .opt{min-height:46px;font-size:21px}.bs-prompt{font-size:15px}}";
  function injectCss() {
    if (typeof document === "undefined" || document.getElementById("bs-css")) return;
    const st = document.createElement("style");
    st.id = "bs-css";
    st.textContent = CSS;
    document.head.append(st);
  }
  function registerEs() {
    const I = root.BC_I18N;
    if (!I || !I.ES) return;
    Object.keys(ES).forEach(k => { if (!Object.prototype.hasOwnProperty.call(I.ES, k)) I.ES[k] = ES[k]; });
  }
  function node(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function connected(el) { return !!(el && el.isConnected !== false); }
  function rawNow() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
  // Clock that stands still while the page is hidden.
  function makeClock() {
    let off = 0, hidAt = null;
    const hidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";
    const sync = () => { const t = rawNow(); if (hidden()) { if (hidAt == null) hidAt = t; } else if (hidAt != null) { off += t - hidAt; hidAt = null; } };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", sync);
    return {
      now() { sync(); return (hidAt != null ? hidAt : rawNow()) - off; },
      stop() { if (typeof document !== "undefined") document.removeEventListener("visibilitychange", sync); }
    };
  }
  function lang() { return root.BC_I18N && root.BC_I18N.LANG === "es" ? "es" : "en"; }
  function qPhrase(env, q) {
    const n = count(q);
    const id = Object.keys(n).find(k => n[k] > 0);
    const k = n[id];
    return env.tr(k + " " + SHAPES[id].en + (k > 1 ? "s" : ""));
  }

  async function howto(env) {
    if (env.skipHowto) return;
    const body = env.screen(env.tr(NAME), env.tr("Up to {0} points", "1,000"));
    const p = node("p", "prompt", HOW.map(l => env.tr(l)).join(" "));
    body.append(p);
    if (env.scheduleFit) env.scheduleFit();
    await new Promise(res => env.nextBtn(env.actionBar(body), env.tr("Start"), res));
  }

  function playRound(env, r, parts) {
    return new Promise(resolve => {
      const tr = env.tr;
      const body = env.screen(tr(NAME), tr("Round {0} of 3 · {1} pts", String(r.index + 1), String(r.pts)));
      const box = node("div", "bs-play");
      box.setAttribute("data-bs-round", String(r.index + 1));
      const hud = node("div", "bs-hud");
      const roundEl = node("span", "bs-chip bs-round", tr("Round {0}", String(r.index + 1)) + "/3");
      const timeEl = node("span", "bs-chip bs-time", Math.ceil(r.time / 1000) + "s");
      const scoreEl = node("span", "bs-chip", tr("Score {0}", String(scoreTotal(parts))));
      hud.append(roundEl, timeEl, scoreEl);
      const rules = node("div", "bs-panel");
      rules.append(node("p", "bs-label", tr("Rules")));
      const row = node("div", "bs-rules");
      r.puzzle.scales.forEach(sc => row.append(scaleSvg(sc[0], sc[1], tr("Balanced: both pans weigh the same."))));
      rules.append(row);
      const ask = node("div", "bs-panel");
      ask.append(node("p", "bs-label", tr("Question")));
      const askRow = node("div", "bs-ask");
      const prompt = node("p", "bs-prompt", tr("How many circles balance {0}?", qPhrase(env, r.puzzle.q)));
      askRow.append(scaleSvg(r.puzzle.q, "?", prompt.textContent), prompt);
      ask.append(askRow);
      const opts = node("div", "bs-opts");
      const msg = node("div", "bs-msg");
      msg.setAttribute("aria-live", "polite");
      box.append(hud, rules, ask, opts, msg);
      body.append(box);
      const clock = makeClock();
      const started = clock.now();
      let done = false, timer = 0;
      const buttons = r.options.map(v => {
        const b = node("button", "opt");
        b.type = "button";
        b.dataset.v = String(v);
        b.setAttribute("aria-label", tr("{0} circles", String(v)));
        b.append(node("span", null, String(v)), iconSvg("c", 22));
        let lastPointer = 0;
        b.addEventListener("pointerdown", ev => { if (ev.button > 0) return; lastPointer = rawNow(); ev.preventDefault(); pick(v); });
        b.addEventListener("click", () => { if (rawNow() - lastPointer < 800) return; pick(v); });
        opts.append(b);
        return b;
      });
      function finish(v, ms) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        clock.stop();
        const ok = v === r.answer;
        const pts = scoreRound(ok, ms, r.pts, r.time);
        buttons.forEach(b => {
          b.disabled = true;
          const bv = Number(b.dataset.v);
          if (bv === r.answer) b.classList.add("right");
          else if (bv === v) b.classList.add("wrong");
        });
        timeEl.classList.remove("low");
        if (env.onRound) env.onRound(scoreTotal(parts.concat([pts])));
        scoreEl.textContent = tr("Score {0}", String(scoreTotal(parts.concat([pts]))));
        const head = ok ? tr("Right! +{0}", String(pts)) : v == null ? tr("Time's up. It's {0}.", String(r.answer)) : tr("Not quite. It's {0}.", String(r.answer));
        const ex = node("div", "bs-panel");
        const exp = node("p", "bs-explain");
        exp.setAttribute("aria-live", "polite");
        exp.append(node("b", null, head), document.createTextNode(lang() === "es" ? r.puzzle.explain_es : r.puzzle.explain));
        ex.append(exp);
        ask.replaceWith(ex);
        if (env.scheduleFit) env.scheduleFit();
        resolve({ pts: pts, ok: ok, ms: Math.round(ms), pick: v, body: body, box: box });
      }
      function pick(v) { if (!done) finish(v, clock.now() - started); }
      const tick = () => {
        if (done) return;
        if (!connected(body)) { done = true; clock.stop(); resolve(null); return; }
        const left = Math.max(0, r.time - (clock.now() - started));
        const secs = Math.ceil(left / 1000);
        timeEl.textContent = secs + "s";
        timeEl.classList.toggle("low", secs <= 5);
        if (left <= 0) { finish(null, r.time); return; }
        timer = setTimeout(tick, 200);
      };
      tick();
      if (env.scheduleFit) env.scheduleFit();
    });
  }

  async function runInner(env) {
    injectCss();
    registerEs();
    await howto(env);
    const rounds = plan(String(env.seed || seedFor(env.day || "proto")));
    const parts = [];
    const log = [];
    let last = null;
    for (let i = 0; i < rounds.length; i++) {
      const res = await playRound(env, rounds[i], parts);
      if (!res) return scoreTotal(parts);
      parts.push(res.pts);
      log.push((res.ok ? "Y" : "N") + ":" + (res.pick == null ? "-" : res.pick) + ":" + res.ms);
      last = res;
      if (i < rounds.length - 1) await new Promise(go => env.nextBtn(env.actionBar(res.body), env.tr("Next round →"), go));
    }
    const total = scoreTotal(parts);
    const sum = node("div", "bs-summary");
    parts.forEach((p, i) => {
      const row = node("div", "bs-stat");
      row.append(node("span", null, env.tr("Round {0}", String(i + 1))), node("b", null, "+" + p + " / " + ROUNDS[i].pts));
      sum.append(row);
    });
    last.box.append(sum);
    if (env.onDone && connected(last.body)) env.onDone(total, log.join("|"), last.body);
    return total;
  }
  async function run(env) {
    try { return await runInner(env); }
    catch (err) {
      try { console.error("BalanceScale.run", err); } catch (e) {}
      if (env && typeof env.onError === "function") env.onError(err);
      throw err;
    }
  }

  const api = {
    ID: ID, NAME: NAME, CAP: CAP, ROUNDS: ROUNDS, BANK: BANK, SHAPES: SHAPES, FAST_MS: FAST_MS, BASE_SHARE: BASE_SHARE, MAX_W: MAX_W,
    HOW: HOW, INTRO: INTRO, CARD: CARD, DESC: DESC, ES: ES,
    solve: solve, answerOf: answerOf, optionsFor: optionsFor, plan: plan, seedFor: seedFor, rngFor: rngFor,
    scoreRound: scoreRound, scoreTotal: scoreTotal, count: count, run: run
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BalanceScale = api;
  // Prototype registry read by app.js for ?proto=<ID>. Never tied to a date.
  root.BC_PROTO_GAMES = root.BC_PROTO_GAMES || {};
  root.BC_PROTO_GAMES[ID] = api;
})(typeof window !== "undefined" ? window : globalThis);

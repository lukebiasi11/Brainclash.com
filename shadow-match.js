/* Shadow Match, PROTOTYPE slot-5 Brain Teaser (Dec 2026). Not scheduled on any day.
   Opens only from index.html?proto=shadow (practice run: nothing is saved or posted).

   Five rounds. Each shows a small block build in 3D (isometric SVG) and asks for its
   shadow from one stated direction: straight above (top view), from the front, or from
   the right side. The faces that point at the viewer are tinted and an eye arrow marks
   the direction. Four silhouette options; exactly one is right.

   Every silhouette is computed from the block model (projection), so the right answer
   cannot drift from the drawing. Wrong options are near-misses generated from the right
   one: its mirror image, the build seen from another side, or one square moved. A wrong
   option is never the right one turned (any of 4 rotations), and no two options are the
   same shape turned, so exactly one option fits even if a player rotates in their head.
   tools/shadow-match.test.js checks all of this for every model and many seeds.

   SCORING (cap 1,000, the day stays 5,000):
     Round points 150 / 175 / 200 / 225 / 250, 20 s each.
     Correct = 70% of the round + up to 30% speed bonus (full within 4 s, falling in a
     straight line to 0 at 20 s). Wrong or out of time = 0. One tap per round.
   A perfect fast game is 1,000. */
(function (root) {
  "use strict";
  const ID = "shadow";
  const NAME = "Shadow Match";
  const CAP = 1000;
  const BASE_SHARE = 0.7;
  const FAST_MS = 4000;
  const ROUNDS = [
    { pts: 150, time: 20000, view: "top" },
    { pts: 175, time: 20000, view: "top" },
    { pts: 200, time: 20000, view: "front" },
    { pts: 225, time: 20000, view: "side" },
    { pts: 250, time: 20000, view: "top" }
  ];
  // Blocks are [x, y, z]. z is up. On screen x runs down-right, y runs down-left.
  // "front" looks from +y toward -y (the lower-left faces); "side" looks from +x (the lower-right faces).
  const BANK = [
    [ // round 1: top, flat, 4 blocks
      [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0]],
      [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0]]
    ],
    [ // round 2: top, a stack hides part of the footprint
      [[0, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [2, 2, 0], [0, 0, 1]],
      [[1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [1, 2, 0], [1, 1, 1]]
    ],
    [ // round 3: front
      [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [0, 0, 2], [2, 0, 1], [1, 1, 0]],
      [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [1, 0, 1], [1, 0, 2], [3, 0, 1], [0, 1, 0]]
    ],
    [ // round 4: right side
      [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 2, 1], [1, 0, 0], [1, 1, 0], [0, 1, 1], [0, 1, 2]],
      [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 0, 1], [0, 1, 0], [0, 1, 1], [0, 1, 2], [1, 1, 0], [0, 2, 0]]
    ],
    [ // round 5: top, bigger with stacks
      [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0], [1, 2, 1], [1, 2, 2]],
      [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [3, 2, 0], [0, 0, 1], [3, 1, 1]]
    ]
  ];
  const HOW = [
    "Each round shows a block build and asks for its shadow from one side: top, front, or right.",
    "The tinted faces and the eye arrow show where you're looking from. Tap the matching shadow.",
    "Five rounds, one tap each. Faster right answers earn more."
  ];
  const INTRO = "Five rounds. Each shows a block build in 3D. Pick the shadow it casts from the side the prompt names: from above, from the front, or from the right. The tinted faces and the eye arrow show the side. Watch for mirror images and one block out of place. One tap per round. Rounds are worth 150 to 250: 70% for a right answer and up to 30% more for speed. Up to 1,000 points.";
  const CARD = { tag: "Find the right shadow.", rule: "Look at the build from the side shown and tap the shadow it makes. Watch for mirror images.", chips: ["5 rounds", "⏱ 20 s each"] };
  const DESC = "5 rounds · match the shadow";
  const PROMPTS = {
    top: "Which shadow does it cast from straight above?",
    front: "Which shadow does it cast seen from the front?",
    side: "Which shadow does it cast seen from the right side?"
  };
  const ES = {
    "Shadow Match": "Adivina la Sombra",
    "5 rounds · match the shadow": "5 rondas · encuentra la sombra",
    "Find the right shadow.": "Encuentra la sombra correcta.",
    "Look at the build from the side shown and tap the shadow it makes. Watch for mirror images.": "Mira la figura desde el lado indicado y toca la sombra que proyecta. Cuidado con las imágenes en espejo.",
    "5 rounds": "5 rondas",
    "⏱ 20 s each": "⏱ 20 s cada una",
    "Each round shows a block build and asks for its shadow from one side: top, front, or right.": "En cada ronda ves una figura de bloques y te pedimos su sombra desde un lado: arriba, frente o derecha.",
    "The tinted faces and the eye arrow show where you're looking from. Tap the matching shadow.": "Las caras de color y la flecha con el ojo muestran desde dónde miras. Toca la sombra que coincide.",
    "Five rounds, one tap each. Faster right answers earn more.": "Cinco rondas, un toque en cada una. Si aciertas más rápido, ganas más.",
    [INTRO]: "Cinco rondas. En cada una ves una figura de bloques en 3D. Elige la sombra que proyecta desde el lado que indica la pregunta: desde arriba, de frente o desde la derecha. Las caras de color y la flecha con el ojo marcan el lado. Cuidado con las imágenes en espejo y con un bloque fuera de lugar. Un solo toque por ronda. Las rondas valen de 150 a 250: 70% por acertar y hasta 30% más por rapidez. Hasta 1,000 puntos.",
    "Which shadow does it cast from straight above?": "¿Qué sombra proyecta vista desde arriba?",
    "Which shadow does it cast seen from the front?": "¿Qué sombra proyecta vista de frente?",
    "Which shadow does it cast seen from the right side?": "¿Qué sombra proyecta vista desde la derecha?",
    "TOP": "ARRIBA", "FRONT": "FRENTE", "RIGHT": "DERECHA",
    "Round {0} of 5 · {1} pts": "Ronda {0} de 5 · {1} pts",
    "Round {0}": "Ronda {0}",
    "Score {0}": "Puntos {0}",
    "Right! +{0}": "¡Correcto! +{0}",
    "Not quite. The green one is right.": "No exactamente. La verde es la correcta.",
    "Time's up. The green one is right.": "Se acabó el tiempo. La verde es la correcta.",
    "That one is the mirror image.": "Esa es la imagen en espejo.",
    "That one is the build seen from another side.": "Esa es la figura vista desde otro lado.",
    "That one has a square out of place.": "Esa tiene un cuadro fuera de lugar.",
    "Next round →": "Siguiente ronda →",
    "Option {0}": "Opción {0}",
    "Block build": "Figura de bloques",
    "Up to {0} points": "Hasta {0} puntos",
    "Start": "Empezar"
  };

  // ---------- logic (pure, tested) ----------
  const key2 = c => c[0] + "," + c[1];
  function norm(cells) {
    if (!cells.length) return [];
    let mu = Infinity, mv = Infinity;
    cells.forEach(c => { mu = Math.min(mu, c[0]); mv = Math.min(mv, c[1]); });
    const seen = new Set(), out = [];
    cells.forEach(c => { const n = [c[0] - mu, c[1] - mv]; const k = key2(n); if (!seen.has(k)) { seen.add(k); out.push(n); } });
    return out.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  const sig = cells => norm(cells).map(key2).join(";");
  // u runs left to right as the viewer sees it, v runs bottom to top (top view: v runs away from the viewer).
  function project(blocks, view) {
    if (view === "top") return norm(blocks.map(b => [b[0], b[1]]));
    if (view === "front") return norm(blocks.map(b => [b[0], b[2]]));
    return norm(blocks.map(b => [-b[1], b[2]])); // side: from +x, +y runs to the viewer's left
  }
  const rot = cells => norm(cells.map(c => [c[1], -c[0]]));
  const mirror = cells => norm(cells.map(c => [-c[0], c[1]]));
  function rotations(cells) {
    const out = [norm(cells)];
    for (let i = 1; i < 4; i++) out.push(rot(out[i - 1]));
    return out;
  }
  const sameTurned = (a, b) => { const s = sig(b); return rotations(a).some(r => sig(r) === s); };
  function connected4(cells) {
    if (!cells.length) return false;
    const set = new Set(cells.map(key2));
    const seen = new Set([key2(cells[0])]);
    const stack = [cells[0]];
    while (stack.length) {
      const c = stack.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
        const k = (c[0] + d[0]) + "," + (c[1] + d[1]);
        if (set.has(k) && !seen.has(k)) { seen.add(k); stack.push([c[0] + d[0], c[1] + d[1]]); }
      });
    }
    return seen.size === set.size;
  }
  // Side and front shadows stand on the ground: every square above the bottom row sits on one.
  function grounded(cells) {
    const set = new Set(cells.map(key2));
    return cells.every(c => c[1] === 0 || set.has(c[0] + "," + (c[1] - 1)));
  }
  // Every one-square move of a silhouette: lift one square and drop it next to the rest.
  function moveOneVariants(cells, upright) {
    const out = [];
    const seen = new Set();
    cells.forEach((c, i) => {
      const rest = cells.filter((_, j) => j !== i);
      const restSet = new Set(rest.map(key2));
      rest.forEach(r => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
        const n = [r[0] + d[0], r[1] + d[1]];
        if (restSet.has(key2(n)) || key2(n) === key2(c)) return;
        if (upright && n[1] < 0) return;
        const cand = rest.concat([n]);
        if (!connected4(cand)) return;
        if (upright && !grounded(norm(cand))) return;
        const s = sig(cand);
        if (seen.has(s)) return;
        seen.add(s);
        out.push(norm(cand));
      }));
    });
    return out;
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
  // The right shadow plus three near-miss wrong ones. kind says what each wrong one is.
  function optionsFor(blocks, view, rnd) {
    const right = project(blocks, view);
    const upright = view !== "top";
    const picked = [{ cells: right, kind: "right" }];
    const fits = cells => connected4(cells) && (!upright || grounded(cells)) &&
      picked.every(p => !sameTurned(p.cells, cells));
    const tryAdd = (cells, kind) => { if (picked.length < 4 && fits(cells)) picked.push({ cells: norm(cells), kind: kind }); };
    tryAdd(mirror(right), "mirror");
    const others = view === "top" ? [] : view === "front" ? ["side"] : ["front"];
    others.forEach(v => tryAdd(project(blocks, v), "view"));
    shuffle(moveOneVariants(right, upright), rnd).forEach(c => tryAdd(c, "moved"));
    return shuffle(picked, rnd);
  }
  function seedFor(key) { return "shadowmatch|" + key; }
  function plan(seed) {
    const rnd = rngFor(seed);
    return BANK.map((tier, i) => {
      const blocks = tier[Math.floor(rnd() * tier.length)];
      const spec = ROUNDS[i];
      const options = optionsFor(blocks, spec.view, rnd);
      return { index: i, pts: spec.pts, time: spec.time, view: spec.view, blocks: blocks, options: options, answer: options.findIndex(o => o.kind === "right") };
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
  // Isometric screen point (unit cube edge = 1). A block one step along (1,1,1) lands on the same spot.
  function isoPoint(x, y, z) { return [(x - y) * 0.866, (x + y) * 0.5 - z]; }
  function hexOf(b) {
    const [x, y, z] = b;
    return [isoPoint(x, y, z + 1), isoPoint(x + 1, y, z + 1), isoPoint(x + 1, y, z), isoPoint(x + 1, y + 1, z), isoPoint(x, y + 1, z), isoPoint(x, y + 1, z + 1)];
  }
  function inPoly(pt, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // Share of a block's drawn outline not covered by blocks nearer the viewer (larger x+y+z), by sampling.
  function visibleShare(blocks, b) {
    const hex = hexOf(b);
    const nearer = blocks.filter(o => o[0] + o[1] + o[2] > b[0] + b[1] + b[2]).map(hexOf);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    hex.forEach(p => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    let inside = 0, shown = 0;
    const N = 24;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const pt = [minX + (i + 0.5) * (maxX - minX) / N, minY + (j + 0.5) * (maxY - minY) / N];
      if (!inPoly(pt, hex)) continue;
      inside++;
      if (!nearer.some(h => inPoly(pt, h))) shown++;
    }
    return inside ? shown / inside : 0;
  }
  // Every block is either clearly visible (at least 15% of it shows) or holds up a block
  // right above it (a column), so nothing that changes a shadow is hidden from the player.
  function allVisible(blocks, minShare) {
    const set = new Set(blocks.map(b => b.join(",")));
    const lim = minShare == null ? 0.15 : minShare;
    const ok = b => visibleShare(blocks, b) >= lim || (set.has(b[0] + "," + b[1] + "," + (b[2] + 1)) && ok([b[0], b[1], b[2] + 1]));
    return blocks.every(ok);
  }

  // ---------- drawing ----------
  const NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k]));
    return e;
  }
  const FACE = { top: "#F7F0E1", left: "#B9C3E8", right: "#7F8FD1", hi: "#F2C230", line: "#120B2E" };
  function isoSvg(blocks, view, tr) {
    const a = 26, k = a * 0.866;
    const P = (x, y, z) => [(x - y) * k, (x + y) * a / 2 - z * a];
    const pts = [];
    blocks.forEach(b => { for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) pts.push(P(b[0] + dx, b[1] + dy, b[2] + dz)); });
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(p => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    const pad = 46;
    const vb = [minX - pad, minY - pad * 0.9, maxX - minX + pad * 2, maxY - minY + pad * 1.8];
    const s = svgEl("svg", { viewBox: vb.map(n => n.toFixed(1)).join(" "), class: "sm-iso", role: "img", "aria-label": tr("Block build") });
    const poly = (list, fill) => svgEl("polygon", { points: list.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "), fill: fill, stroke: FACE.line, "stroke-width": "1.6", "stroke-linejoin": "round" });
    const sorted = blocks.slice().sort((p, q) => (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]) || p[2] - q[2]);
    sorted.forEach(b => {
      const [x, y, z] = b;
      s.append(poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], view === "top" ? FACE.hi : FACE.top));
      s.append(poly([P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z), P(x + 1, y, z)], view === "side" ? FACE.hi : FACE.right));
      s.append(poly([P(x, y + 1, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z), P(x, y + 1, z)], view === "front" ? FACE.hi : FACE.left));
    });
    // Eye arrow pointing at the build from the named side.
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    let from, to, label, lx, ly;
    if (view === "top") { from = [cx, minY - pad * 0.85]; to = [cx, minY - 6]; label = tr("TOP"); lx = cx + 26; ly = minY - pad * 0.45; }
    else if (view === "front") { from = [minX - pad * 0.7, maxY + pad * 0.35]; to = [minX + 4, maxY - 18]; label = tr("FRONT"); lx = minX - pad * 0.55; ly = maxY + pad * 0.8; }
    else { from = [maxX + pad * 0.7, maxY + pad * 0.35]; to = [maxX - 4, maxY - 18]; label = tr("RIGHT"); lx = maxX + pad * 0.55; ly = maxY + pad * 0.8; }
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const head = [[to[0], to[1]], [to[0] - 10 * Math.cos(ang - 0.45), to[1] - 10 * Math.sin(ang - 0.45)], [to[0] - 10 * Math.cos(ang + 0.45), to[1] - 10 * Math.sin(ang + 0.45)]];
    s.append(svgEl("line", { x1: from[0], y1: from[1], x2: to[0], y2: to[1], stroke: "#E8582A", "stroke-width": "4", "stroke-linecap": "round" }));
    s.append(poly(head, "#E8582A"));
    const eye = svgEl("text", { x: from[0], y: from[1] + 6, "text-anchor": "middle", class: "sm-eye" });
    eye.textContent = "👁";
    s.append(eye);
    const t = svgEl("text", { x: lx, y: ly, "text-anchor": view === "top" ? "start" : "middle", class: "sm-tag" });
    t.textContent = label;
    s.append(t);
    return s;
  }
  function silhouetteSvg(cells, cell, upright) {
    const size = 100;
    let w = 0, h = 0;
    cells.forEach(c => { w = Math.max(w, c[0] + 1); h = Math.max(h, c[1] + 1); });
    const ox = (size - w * cell) / 2, oy = (size - h * cell) / 2;
    const s = svgEl("svg", { viewBox: "0 0 " + size + " " + size, class: "sm-sil", "aria-hidden": "true" });
    cells.forEach(c => s.append(svgEl("rect", { x: (ox + c[0] * cell).toFixed(1), y: (oy + (h - 1 - c[1]) * cell).toFixed(1), width: cell.toFixed(1), height: cell.toFixed(1), fill: "#120B2E", stroke: "#3a3360", "stroke-width": "1" })));
    if (upright) s.append(svgEl("line", { x1: 6, x2: size - 6, y1: (oy + h * cell + 1).toFixed(1), y2: (oy + h * cell + 1).toFixed(1), stroke: "#8a7f6a", "stroke-width": "3", "stroke-linecap": "round" }));
    return s;
  }

  // ---------- UI ----------
  const CSS = ".sm-play{display:flex;flex-direction:column;gap:6px;touch-action:manipulation;user-select:none;-webkit-user-select:none}" +
    ".sm-hud{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}" +
    ".sm-chip{padding:5px 10px;border-radius:99px;background:var(--cream,#FFF6E8);color:var(--navy,#1F2C7A);border:2px solid var(--navy,#1F2C7A);font:800 14px var(--body),system-ui,sans-serif;font-variant-numeric:tabular-nums;line-height:1.1;white-space:nowrap}" +
    ".sm-chip.sm-round{background:var(--bolt,#F2C230)}.sm-chip.sm-time{min-width:3.4em;text-align:center;background:var(--navy,#1F2C7A);color:#FFF6E8}.sm-chip.sm-time.low{background:#B3122E;border-color:#7d1419}" +
    ".sm-stage{background:#FFF6E8;border:2px solid #120B2E;border-radius:14px;box-shadow:0 3px 0 rgba(18,11,46,.55);display:flex;justify-content:center;padding:4px}" +
    ".sm-iso{width:100%;max-width:300px;height:clamp(140px,26vh,220px)}" +
    ".sm-eye{font-size:20px}.sm-tag{font:900 13px var(--body),system-ui,sans-serif;fill:#E8582A;letter-spacing:.06em}" +
    ".sm-prompt{margin:0;text-align:center;font:800 17px/1.25 var(--body),system-ui,sans-serif;color:#FFF6E8;text-shadow:0 1px 0 rgba(18,11,46,.45)}" +
    ".sm-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    ".sm-opts .opt{display:flex;align-items:center;justify-content:center;padding:6px;min-height:0;background:#FFF6E8;border:2px solid #120B2E;color:#120B2E}" +
    ".sm-opts .opt .sm-sil{width:100%;max-width:120px;height:clamp(64px,12vh,104px)}" +
    ".sm-opts .opt.right{background:#D7F5E1;border:3px solid #0E7A3E}.sm-opts .opt.wrong{background:#FFD9DE;border:3px solid #B3122E}" +
    ".sm-msg{min-height:22px;text-align:center;font:800 15px var(--body),system-ui,sans-serif;color:#FFF6E8;text-shadow:0 1px 0 rgba(18,11,46,.45)}" +
    ".sm-summary{display:flex;flex-direction:column;gap:4px;margin-top:6px}.sm-summary .sm-stat{display:flex;justify-content:space-between;background:#FFF6E8;color:#120B2E;border:2px solid #120B2E;border-radius:10px;padding:6px 10px;font-weight:700}" +
    "@media (max-height:700px){.sm-iso{height:130px}.sm-opts .opt .sm-sil{height:60px}.sm-prompt{font-size:15px}}";
  function injectCss() {
    if (typeof document === "undefined" || document.getElementById("sm-css")) return;
    const st = document.createElement("style");
    st.id = "sm-css";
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

  async function howto(env) {
    if (env.skipHowto) return;
    const body = env.screen(env.tr(NAME), env.tr("Up to {0} points", "1,000"));
    body.append(node("p", "prompt", HOW.map(l => env.tr(l)).join(" ")));
    if (env.scheduleFit) env.scheduleFit();
    await new Promise(res => env.nextBtn(env.actionBar(body), env.tr("Start"), res));
  }

  function playRound(env, r, parts) {
    return new Promise(resolve => {
      const tr = env.tr;
      const body = env.screen(tr(NAME), tr("Round {0} of 5 · {1} pts", String(r.index + 1), String(r.pts)));
      const box = node("div", "sm-play");
      box.setAttribute("data-sm-round", String(r.index + 1));
      box.setAttribute("data-sm-view", r.view);
      const hud = node("div", "sm-hud");
      const timeEl = node("span", "sm-chip sm-time", Math.ceil(r.time / 1000) + "s");
      const scoreEl = node("span", "sm-chip", tr("Score {0}", String(scoreTotal(parts))));
      hud.append(node("span", "sm-chip sm-round", tr("Round {0}", String(r.index + 1)) + "/5"), timeEl, scoreEl);
      const stage = node("div", "sm-stage");
      stage.append(isoSvg(r.blocks, r.view, tr));
      const prompt = node("p", "sm-prompt", tr(PROMPTS[r.view]));
      const opts = node("div", "sm-opts");
      const msg = node("div", "sm-msg");
      msg.setAttribute("aria-live", "polite");
      box.append(hud, stage, prompt, opts, msg);
      body.append(box);
      let maxDim = 1;
      r.options.forEach(o => o.cells.forEach(c => { maxDim = Math.max(maxDim, c[0] + 1, c[1] + 1); }));
      const cell = Math.min(24, 84 / maxDim);
      const clock = makeClock();
      const started = clock.now();
      let done = false, timer = 0;
      const buttons = r.options.map((o, i) => {
        const b = node("button", "opt");
        b.type = "button";
        b.dataset.i = String(i);
        b.dataset.kind = o.kind; // test hook only, not shown
        b.setAttribute("aria-label", tr("Option {0}", String(i + 1)));
        b.append(silhouetteSvg(o.cells, cell, r.view !== "top"));
        let lastPointer = 0;
        b.addEventListener("pointerdown", ev => { if (ev.button > 0) return; lastPointer = rawNow(); ev.preventDefault(); pick(i); });
        b.addEventListener("click", () => { if (rawNow() - lastPointer < 800) return; pick(i); });
        opts.append(b);
        return b;
      });
      function finish(i, ms) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        clock.stop();
        const ok = i === r.answer;
        const pts = scoreRound(ok, ms, r.pts, r.time);
        buttons.forEach((b, j) => { b.disabled = true; if (j === r.answer) b.classList.add("right"); else if (j === i) b.classList.add("wrong"); });
        timeEl.classList.remove("low");
        const total = scoreTotal(parts.concat([pts]));
        if (env.onRound) env.onRound(total);
        scoreEl.textContent = tr("Score {0}", String(total));
        let line = ok ? tr("Right! +{0}", String(pts)) : i == null ? tr("Time's up. The green one is right.") : tr("Not quite. The green one is right.");
        if (!ok && i != null) {
          const kind = r.options[i].kind;
          line += " " + tr(kind === "mirror" ? "That one is the mirror image." : kind === "view" ? "That one is the build seen from another side." : "That one has a square out of place.");
        }
        msg.textContent = line;
        if (env.scheduleFit) env.scheduleFit();
        resolve({ pts: pts, ok: ok, ms: Math.round(ms), pick: i == null ? "-" : r.options[i].kind, body: body, box: box });
      }
      function pick(i) { if (!done) finish(i, clock.now() - started); }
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
    const parts = [], log = [];
    let last = null;
    for (let i = 0; i < rounds.length; i++) {
      const res = await playRound(env, rounds[i], parts);
      if (!res) return scoreTotal(parts);
      parts.push(res.pts);
      log.push((res.ok ? "Y" : "N") + ":" + res.pick + ":" + res.ms);
      last = res;
      if (i < rounds.length - 1) await new Promise(go => env.nextBtn(env.actionBar(res.body), env.tr("Next round →"), go));
    }
    const total = scoreTotal(parts);
    const sum = node("div", "sm-summary");
    parts.forEach((p, i) => {
      const row = node("div", "sm-stat");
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
      try { console.error("ShadowMatch.run", err); } catch (e) {}
      if (env && typeof env.onError === "function") env.onError(err);
      throw err;
    }
  }

  const api = {
    ID: ID, NAME: NAME, CAP: CAP, ROUNDS: ROUNDS, BANK: BANK, FAST_MS: FAST_MS, BASE_SHARE: BASE_SHARE,
    HOW: HOW, INTRO: INTRO, CARD: CARD, DESC: DESC, PROMPTS: PROMPTS, ES: ES,
    project: project, norm: norm, sig: sig, mirror: mirror, rotations: rotations, sameTurned: sameTurned,
    connected4: connected4, grounded: grounded, moveOneVariants: moveOneVariants, allVisible: allVisible, visibleShare: visibleShare,
    optionsFor: optionsFor, plan: plan, seedFor: seedFor, rngFor: rngFor, scoreRound: scoreRound, scoreTotal: scoreTotal, run: run
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ShadowMatch = api;
  root.BC_PROTO_GAMES = root.BC_PROTO_GAMES || {};
  root.BC_PROTO_GAMES[ID] = api;
})(typeof window !== "undefined" ? window : globalThis);

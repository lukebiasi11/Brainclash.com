/* Slice It, Think Fast part 2 on 2026-12-20 (draft).
   Interactive visual guesstimate: drag a straight line across an odd shape to split
   its area into two equal halves. Three escalating rounds, 180 + 270 + 300 = 750.

   INTERACTION (Luke, Dec 19, 6:32 PM ET):
   The player places and adjusts the line as many times as they want, including
   after lifting a finger. Releasing a finger or mouse does NOT submit the cut.
   The cut counts only when the player clicks the Confirm button.

   SCORING (same curve as the Dec 17 Slice It demo):
     deviation = |one half's share − 50|
     deviation ≤ 2  → full points for the round
     2 < deviation ≤ 8 → round(roundPts × (8 − deviation) / 6)
     deviation > 8  → 0
   A skip or a line that does not split the shape scores 0 for that round. */
(function (root) {
  "use strict";
  const DAYS = ["2026-12-20"];
  const NAME = "Slice It";
  const PTS = [180, 270, 300];
  const CAP = 750;
  const LEVELS = ["Easy", "Medium", "Hard"];
  const LEVELS_ES = ["Fácil", "Media", "Difícil"];
  // Prototype shapes: an L-block, a stepped wedge, a lopsided polygon.
  const SHAPES = [
    [[0, 0], [6, 0], [6, 2], [2.5, 2], [2.5, 5], [0, 5]],
    [[0, 0], [7, 0], [7, 1.6], [4.6, 1.6], [4.6, 4.2], [2.2, 4.2], [2.2, 2.6], [0, 2.6]],
    [[0, 1], [2, 0], [5.5, 0.6], [6.2, 2.4], [4.4, 2.2], [4.8, 4], [3, 5.2], [1.2, 4.4], [2.2, 3], [0.4, 2.8]]
  ];
  const W = 100, H = 78, SC = 11, OX = 10, OY = 8;
  const MIN_LEN = 0.4;

  function on(key) { return DAYS.indexOf(key) >= 0; }
  function polyArea(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      a += p[i][0] * q[1] - q[0] * p[i][1];
    }
    return Math.abs(a) / 2;
  }
  function clipHalf(poly, a, b) {
    const side = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i], prev = poly[(i + poly.length - 1) % poly.length];
      const sc = side(cur), sp = side(prev);
      const inter = () => { const t = sp / (sp - sc); return [prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])]; };
      if (sc >= 0) { if (sp < 0) out.push(inter()); out.push(cur); }
      else if (sp >= 0) out.push(inter());
    }
    return out;
  }
  function splitOf(poly, a, b) {
    if (!a || !b) return null;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < MIN_LEN) return null;
    const total = polyArea(poly);
    if (!(total > 0)) return null;
    const h1 = clipHalf(poly, a, b), h2 = clipHalf(poly, b, a);
    const a1 = polyArea(h1), a2 = polyArea(h2);
    const p1 = (a1 / total) * 100, p2 = 100 - p1;
    if (p1 < 0.5 || p2 < 0.5 || a1 + a2 < total * 0.98) return null;
    return { p1: p1, p2: p2, h1: h1, h2: h2, total: total };
  }
  function scoreSplit(p1, roundPts) {
    const dev = Math.abs(p1 - 50);
    if (dev <= 2) return { pts: roundPts, ok: true, dev: dev };
    if (dev <= 8) return { pts: Math.round((roundPts * (8 - dev)) / 6), ok: "partial", dev: dev };
    return { pts: 0, ok: false, dev: dev };
  }
  function scoreCut(poly, a, b, roundPts) {
    const split = splitOf(poly, a, b);
    if (!split) return { pts: 0, ok: false, split: null, p1: null, p2: null };
    const s = scoreSplit(split.p1, roundPts);
    return { pts: s.pts, ok: s.ok, split: split, p1: split.p1, p2: split.p2, dev: s.dev };
  }
  function toSvg(p) { return [OX + p[0] * SC, OY + p[1] * SC]; }
  function fromSvg(x, y) { return [(x - OX) / SC, (y - OY) / SC]; }
  function extend(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return [[a[0] - (dx / L) * 30, a[1] - (dy / L) * 30], [a[0] + (dx / L) * 30, a[1] + (dy / L) * 30]];
  }
  function distToSeg(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    if (L2 < 1e-9) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
  }

  // Pointer-up never confirms. Tests call this to prove the cut stays open.
  function pointerUpKeepsOpen(state) {
    return !!(state && state.confirmed !== true);
  }

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function svgEl(name, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs || {}).forEach(k => el.setAttribute(k, attrs[k]));
    return el;
  }

  function play(env) {
    const tr = env.tr || (s => s);
    const es = !!(env.lang === "es" || (typeof document !== "undefined" && document.documentElement && document.documentElement.lang === "es"));
    const levels = es ? LEVELS_ES : LEVELS;
    const cap = Number(env.gamePts) > 0 ? Math.round(env.gamePts) : CAP;
    const scale = cap / CAP;
    const roundPts = PTS.map(p => Math.round(p * scale));
    // Keep the three rounds adding up to the day's part-2 cap.
    const drift = cap - roundPts.reduce((a, b) => a + b, 0);
    roundPts[2] += drift;

    return new Promise(resolve => {
      let round = 0, total = 0;
      const earned = [];

      const finishAll = body => {
        const g = Math.max(0, Math.min(cap, Math.round(total)));
        if (env.onDone) env.onDone(g, earned.map((p, i) => p + "/" + roundPts[i]).join(" · "), body);
        resolve(g);
      };

      const roundScreen = () => {
        const poly = SHAPES[round];
        const body = env.screen("🧠 " + tr("Think Fast"), tr("Round {0} of {1} · {2} · {3} pts", round + 1, 3, tr(levels[round]), roundPts[round]));
        body.classList.add("si-live");
        const playBox = node("div", "si-play");
        playBox.append(node("p", "prompt si-prompt", tr("Drag a line across the shape to split it into two equal halves. You can move the line as many times as you want. Lifting your finger does not lock it in.")));
        const hud = node("p", "si-hud");
        hud.textContent = tr("Round {0}", round + 1) + " · " + tr(levels[round]) + " · " + roundPts[round] + " · " + tr("Score {0} / {1}", total, cap);
        playBox.append(hud);

        const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "si-svg", role: "img", "aria-label": tr("Shape to split") });
        svg.style.touchAction = "none";
        playBox.append(svg);
        const hint = node("p", "si-hint muted");
        hint.textContent = tr("Place the line, adjust it, then tap Confirm.");
        playBox.append(hint);
        const result = node("div", "si-result");
        result.hidden = true;
        playBox.append(result);
        body.append(playBox);

        let a = null, b = null, drag = null, confirmed = false, locked = null;

        const paint = () => {
          while (svg.firstChild) svg.removeChild(svg.firstChild);
          const path = pts => pts.map(q => toSvg(q).join(",")).join(" ");
          if (!locked) {
            svg.append(svgEl("polygon", { points: path(poly), fill: "#7c5cbf", stroke: "#4c2d91", "stroke-width": "1.2", "stroke-linejoin": "round" }));
          } else {
            svg.append(svgEl("polygon", { points: path(locked.h1), fill: "#3b82f6", stroke: "#1d4ed8", "stroke-width": "0.8", "stroke-linejoin": "round" }));
            svg.append(svgEl("polygon", { points: path(locked.h2), fill: "#f59e0b", stroke: "#b45309", "stroke-width": "0.8", "stroke-linejoin": "round" }));
          }
          if (a && b && Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.05) {
            const ext = extend(a, b);
            const p0 = toSvg(ext[0]), p1 = toSvg(ext[1]);
            svg.append(svgEl("line", {
              x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1],
              stroke: locked ? "#1a1033" : "#f43f5e",
              "stroke-width": locked ? "1.4" : "1.3",
              "stroke-dasharray": locked ? "" : "3 2",
              "stroke-linecap": "round"
            }));
            if (!locked) {
              [a, b].forEach(pt => {
                const s = toSvg(pt);
                svg.append(svgEl("circle", { cx: s[0], cy: s[1], r: "2.4", fill: "#fff", stroke: "#f43f5e", "stroke-width": "1.1" }));
              });
            }
          }
        };

        const fromEvent = e => {
          const r = svg.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
          return fromSvg(x, y);
        };

        const confirmBtnState = () => {
          const btn = body.querySelector(".si-confirm");
          if (btn) btn.disabled = confirmed || !splitOf(poly, a, b);
        };

        const onDown = e => {
          if (confirmed) return;
          const p = fromEvent(e);
          if (!p) return;
          e.preventDefault();
          try { svg.setPointerCapture(e.pointerId); } catch (err) {}
          if (a && b) {
            const da = Math.hypot(p[0] - a[0], p[1] - a[1]), db = Math.hypot(p[0] - b[0], p[1] - b[1]);
            if (da <= 0.7) { drag = "a"; return; }
            if (db <= 0.7) { drag = "b"; return; }
            if (distToSeg(p, a, b) <= 0.55) { drag = { kind: "move", ox: p[0], oy: p[1], a0: a.slice(), b0: b.slice() }; return; }
          }
          a = p; b = p; drag = "draw";
          paint(); confirmBtnState();
        };
        const onMove = e => {
          if (!drag || confirmed) return;
          const p = fromEvent(e);
          if (!p) return;
          e.preventDefault();
          if (drag === "draw" || drag === "b") b = p;
          else if (drag === "a") a = p;
          else if (drag && drag.kind === "move") {
            const dx = p[0] - drag.ox, dy = p[1] - drag.oy;
            a = [drag.a0[0] + dx, drag.a0[1] + dy];
            b = [drag.b0[0] + dx, drag.b0[1] + dy];
          }
          paint(); confirmBtnState();
        };
        // Releasing a finger or mouse keeps the line adjustable. It never scores.
        const onUp = e => {
          if (!drag) return;
          drag = null;
          if (e && e.preventDefault) e.preventDefault();
          if (a && b && Math.hypot(b[0] - a[0], b[1] - a[1]) < MIN_LEN) { a = null; b = null; }
          paint(); confirmBtnState();
          hint.textContent = splitOf(poly, a, b)
            ? tr("Adjust the line if you want, then tap Confirm.")
            : tr("Place the line, adjust it, then tap Confirm.");
        };

        svg.addEventListener("pointerdown", onDown);
        svg.addEventListener("pointermove", onMove);
        svg.addEventListener("pointerup", onUp);
        svg.addEventListener("pointercancel", onUp);

        const showResult = (cut, skipped) => {
          confirmed = true;
          locked = cut && cut.split ? cut.split : null;
          paint();
          const pts = skipped || !cut ? 0 : cut.pts;
          earned[round] = pts;
          total += pts;
          if (env.onRound) env.onRound(total);
          result.hidden = false;
          result.className = "si-result " + (pts === roundPts[round] ? "good" : pts > 0 ? "mid" : "bad");
          const r1 = cut && cut.p1 != null ? Math.round(cut.p1) : null;
          const r2 = r1 == null ? null : 100 - r1;
          const splitTxt = r1 == null ? tr("No split.") : (r1 + "% / " + r2 + "%");
          const why = skipped ? tr("Skipped.")
            : !cut || !cut.split ? tr("That line did not split the shape.")
            : cut.ok === true ? tr("Nearly perfect split!")
            : cut.ok === "partial" ? tr("Close. Partial points for getting near 50/50.")
            : tr("Too uneven for points. Full points need each half within 2% of 50.");
          result.textContent = "+" + pts + " · " + splitTxt + " · " + why;
          hint.textContent = "";
          const bar = env.actionBar(body);
          const last = round >= 2;
          env.nextBtn(bar, last ? tr("See score") : tr("Next round →"), () => {
            if (last) finishAll(body);
            else { round++; roundScreen(); }
          });
          if (env.scheduleFit) env.scheduleFit();
        };

        const confirm = () => {
          if (confirmed) return;
          const split = splitOf(poly, a, b);
          if (!split) return;
          showResult(scoreCut(poly, a, b, roundPts[round]), false);
        };
        const skip = () => {
          if (confirmed) return;
          showResult(null, true);
        };

        const bar = env.actionBar(body);
        const confirmBtn = node("button", "btn primary big si-confirm", tr("Confirm"));
        confirmBtn.type = "button";
        confirmBtn.disabled = true;
        confirmBtn.addEventListener("click", confirm);
        bar.append(confirmBtn);
        if (env.skipBtn) bar.append(env.skipBtn(skip));
        else {
          const sk = node("button", "btn skip-btn", tr("Skip"));
          sk.type = "button";
          sk.addEventListener("click", skip);
          bar.append(sk);
        }

        paint();
        if (env.scheduleFit) setTimeout(env.scheduleFit, 200);

        // Test hooks for this round. Confirm is the only path that scores.
        body._slice = {
          get line() { return a && b ? { a: a.slice(), b: b.slice() } : null; },
          get confirmed() { return confirmed; },
          setLine(na, nb) { a = na; b = nb; paint(); confirmBtnState(); },
          release() { onUp({ preventDefault() {} }); },
          confirm: confirm
        };
      };

      roundScreen();
    });
  }

  function run(env) {
    if (!env || !on(env.day)) return Promise.resolve(0);
    return play(env);
  }

  const api = {
    DAYS: DAYS, NAME: NAME, PTS: PTS, CAP: CAP, SHAPES: SHAPES, MIN_LEN: MIN_LEN,
    on: on, polyArea: polyArea, clipHalf: clipHalf, splitOf: splitOf, scoreSplit: scoreSplit, scoreCut: scoreCut,
    pointerUpKeepsOpen: pointerUpKeepsOpen, run: run
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SliceIt = api;
})(typeof window !== "undefined" ? window : globalThis);

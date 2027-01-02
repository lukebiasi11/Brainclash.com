/* Crowd Guess, Think Fast part 2 on Tuesday 2026-12-22.
   Four estimation rounds after the 250-point stairs riddle. 150 + 175 + 200 + 225 = 750.
   Live play on 2026-12-22 turns this on. Dec 16 Rule Breaker is untouched.

   Each round flashes a crowd of crisp, non-overlapping dots for 2.6–3.5 seconds, then hides
   the dots. The player guesses with a slider that always starts at 0. Scoring is proximity:
   full points within 5% of the true count, sliding to 0 at 50% off. */
(function (root) {
  "use strict";
  const DAY = "2026-12-22";
  const NAME = "Crowd Guess";
  const PTS = [150, 175, 200, 225];
  const CAP = 750;
  const GUESS_SECS = 20;
  const FULL_WITHIN = 0.05;
  const ZERO_AT = 0.5;
  const INK = {
    teal: { fill: "#0f9d8e", stroke: "#0b6b61", en: "teal", es: "turquesas" },
    orange: { fill: "#ea580c", stroke: "#9a3412", en: "orange", es: "naranjas" },
    purple: { fill: "#7c3aed", stroke: "#5b21b6", en: "purple", es: "morados" },
    blue: { fill: "#1d4ed8", stroke: "#1e3a8a", en: "blue", es: "azules" },
    red: { fill: "#dc2626", stroke: "#991b1b", en: "red", es: "rojos" },
    gold: { fill: "#ca8a04", stroke: "#854d0e", en: "gold", es: "dorados" },
    green: { fill: "#16a34a", stroke: "#166534", en: "green", es: "verdes" }
  };
  // Distinct rounds: whole single-color, 2-color target, larger whole single-color, 3-color target.
  const ROUNDS = [
    { id: "whole-teal", kind: "whole", counts: { teal: 26 }, target: null, flashMs: 3500, max: 60, seed: 2201, tier: "Easy" },
    { id: "orange-of-two", kind: "color", counts: { orange: 42, purple: 21 }, target: "orange", flashMs: 3200, max: 80, seed: 2202, tier: "Medium" },
    { id: "whole-blue", kind: "whole", counts: { blue: 48 }, target: null, flashMs: 2900, max: 90, seed: 2203, tier: "Hard" },
    { id: "red-of-three", kind: "color", counts: { red: 29, gold: 17, green: 12 }, target: "red", flashMs: 2600, max: 70, seed: 2204, tier: "Expert" }
  ];
  const DEMO = { counts: { orange: 7, purple: 4 }, target: "orange", seed: 2299, flashMs: 1800 };

  function on(key) { return key === DAY; }
  function fastFlash() {
    const search = ((root && root.location) || {}).search || "";
    return /[?&]cgfast\b/.test(search);
  }
  function mulberry(seed) {
    let s = seed | 0;
    return function () {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function totalOf(counts) {
    return Object.keys(counts).reduce((n, k) => n + counts[k], 0);
  }
  function answerOf(round) {
    if (!round) return 0;
    if (round.kind === "color" && round.target) return round.counts[round.target] || 0;
    return totalOf(round.counts);
  }
  function colorList(counts, seed) {
    const colors = [];
    Object.keys(counts).forEach(c => { for (let i = 0; i < counts[c]; i++) colors.push(c); });
    const rnd = mulberry(seed + 17);
    for (let i = colors.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = colors[i]; colors[i] = colors[j]; colors[j] = tmp;
    }
    return colors;
  }
  function radiusFor(n) {
    if (n <= 12) return 4.2;
    if (n <= 30) return 3.35;
    if (n <= 50) return 2.7;
    return 2.25;
  }
  function overlaps(pts, minD) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) < minD - 1e-6) return true;
      }
    }
    return false;
  }
  function layoutDots(counts, seed) {
    const colors = colorList(counts, seed);
    const n = colors.length;
    const r = radiusFor(n);
    const pad = r + 1.4;
    const minD = r * 2 + 0.85;
    const rnd = mulberry(seed);
    const pts = [];
    for (let i = 0; i < n; i++) {
      let placed = false;
      for (let t = 0; t < 900 && !placed; t++) {
        const x = pad + rnd() * (100 - 2 * pad);
        const y = pad + rnd() * (100 - 2 * pad);
        if (pts.every(p => Math.hypot(p.x - x, p.y - y) >= minD)) {
          pts.push({ x: x, y: y, r: r, color: colors[i] });
          placed = true;
        }
      }
      if (!placed) {
        const cols = Math.ceil(Math.sqrt(n * 1.35));
        const rows = Math.ceil(n / cols);
        const gx = (100 - 2 * pad) / Math.max(1, cols - 1 || 1);
        const gy = (100 - 2 * pad) / Math.max(1, rows - 1 || 1);
        const col = i % cols, row = Math.floor(i / cols);
        pts.push({
          x: pad + col * gx + (rnd() - 0.5) * Math.min(1.2, gx * 0.2),
          y: pad + row * gy + (rnd() - 0.5) * Math.min(1.2, gy * 0.2),
          r: r, color: colors[i]
        });
      }
    }
    return pts;
  }
  function scoreGuess(guess, answer, roundPts) {
    const max = Math.max(0, Math.round(Number(roundPts) || 0));
    if (typeof guess !== "number" || !isFinite(guess) || !isFinite(answer) || answer === 0) return 0;
    const err = Math.abs(guess - answer) / Math.abs(answer);
    if (err <= FULL_WITHIN + 1e-9) return max;
    if (err >= ZERO_AT) return 0;
    return Math.max(0, Math.min(max, Math.round(max * (ZERO_AT - err) / (ZERO_AT - FULL_WITHIN))));
  }
  function plan(lang) {
    const es = lang === "es";
    return {
      day: DAY, name: NAME, cap: CAP, guessSecs: GUESS_SECS,
      rounds: ROUNDS.map((r, i) => ({
        id: r.id, kind: r.kind, counts: r.counts, target: r.target,
        flashMs: r.flashMs, max: r.max, seed: r.seed, pts: PTS[i],
        answer: answerOf(r),
        total: totalOf(r.counts),
        colors: Object.keys(r.counts),
        tier: r.tier,
        prompt: promptOf(r, es),
        colorName: r.target ? (es ? INK[r.target].es : INK[r.target].en) : null
      }))
    };
  }
  function promptOf(round, es) {
    if (round.kind === "color" && round.target) {
      const name = es ? INK[round.target].es : INK[round.target].en;
      return es ? "¿Cuántos puntos " + name + " hay?" : "How many " + name + " dots are there?";
    }
    return es ? "¿Cuántos puntos hay en toda la multitud?" : "How many dots are in the whole crowd?";
  }
  function audit() {
    const bad = [];
    if (PTS.reduce((a, b) => a + b, 0) !== CAP) bad.push("points");
    if (ROUNDS.length !== 4) bad.push("rounds");
    ROUNDS.forEach((r, i) => {
      const n = totalOf(r.counts);
      const colors = Object.keys(r.counts);
      if (r.flashMs < 2500 || r.flashMs > 3500) bad.push("flash " + i);
      if (r.kind === "whole" && colors.length !== 1) bad.push("whole colors " + i);
      if (r.kind === "color" && (colors.length < 2 || colors.length > 3 || !r.target || !r.counts[r.target])) bad.push("color mix " + i);
      if (answerOf(r) < 1 || r.max <= answerOf(r)) bad.push("slider max " + i);
      const pts = layoutDots(r.counts, r.seed);
      if (pts.length !== n) bad.push("layout count " + i);
      const minD = pts[0] ? pts[0].r * 2 + 0.85 : 0;
      if (overlaps(pts, minD)) bad.push("overlap " + i);
      const seen = {};
      pts.forEach(p => { seen[p.color] = (seen[p.color] || 0) + 1; });
      colors.forEach(c => { if (seen[c] !== r.counts[c]) bad.push("color count " + i + " " + c); });
    });
    if (ROUNDS[0].kind !== "whole" || ROUNDS[1].kind !== "color" || ROUNDS[2].kind !== "whole" || ROUNDS[3].kind !== "color") bad.push("mix order");
    if (totalOf(ROUNDS[2].counts) <= totalOf(ROUNDS[0].counts)) bad.push("round 3 not larger");
    return bad;
  }

  function injectStyles() {
    if (typeof document === "undefined" || document.getElementById("cg-style")) return;
    const s = document.createElement("style");
    s.id = "cg-style";
    s.textContent = [
      ".cg-play{width:100%;max-width:440px;margin:0 auto}",
      ".cg-prompt{font-size:clamp(16px,4.2vw,20px);line-height:1.3;margin:0 0 8px;text-align:center;font-weight:800}",
      ".cg-chip{display:inline-flex;align-items:center;gap:8px;margin:0 auto 8px;padding:6px 12px;border-radius:999px;background:#fff;border:2px solid #1F2C7A;font-weight:800}",
      ".cg-swatch{width:18px;height:18px;border-radius:50%;border:2px solid #120B2E;display:inline-block}",
      ".cg-stage{position:relative;width:100%;aspect-ratio:1/0.92;max-height:min(42vh,280px);margin:0 auto;border-radius:18px;background:radial-gradient(circle at 30% 20%,#fffdf8,#f3efe4);border:3px solid #1F2C7A;overflow:hidden}",
      ".cg-live.cg-guessing .cg-stage{max-height:min(28vh,190px)}",
      ".cg-live.cg-answered .cg-stage{max-height:min(30vh,210px)}",
      "body.in-game .cg-live .action-bar,.cg-live .action-bar{position:sticky;bottom:0;z-index:5;background:linear-gradient(180deg,rgba(232,244,255,0),#e8f4ff 28%)}",
      ".cg-svg{width:100%;height:100%;display:block}",
      ".cg-hide{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#1F2C7A;color:#fff;font-weight:800;font-size:18px;text-align:center;padding:16px}",
      ".cg-hide[hidden],.cg-svg[hidden]{display:none!important}",
      ".cg-hud{margin:8px 0 0;text-align:center;font-weight:800;font-size:13px}",
      ".cg-flashbar{height:8px;border-radius:8px;background:#dbe3ff;overflow:hidden;margin:8px 0 0}",
      ".cg-flashbar>i{display:block;height:100%;width:100%;background:#E8582A;transform-origin:left center}",
      ".cg-guess{margin-top:8px}",
      ".cg-result{margin-top:8px;border-radius:12px;padding:8px 10px;font-weight:800;text-align:center}",
      ".cg-result.good{background:#dcfce7;color:#166534}",
      ".cg-result.mid{background:#fef3c7;color:#92400e}",
      ".cg-result.bad{background:#fee2e2;color:#991b1b}",
      ".cg-dirs{margin:0 0 8px;font-weight:700;line-height:1.35}",
      ".cg-pts{margin:6px 0 0;text-align:center;font-weight:800;font-size:13px}",
      ".cg-howto .intro1{gap:10px}",
      ".cg-howto .intro1__ic{display:none}",
      ".cg-howto .intro1__tag{font-size:clamp(28px,7.2vw,38px);line-height:1.12}",
      ".cg-howto .intro1__rule{font-size:19px;line-height:1.4;font-weight:800}",
      ".cg-howto-lines{width:100%;max-width:520px;margin:0;text-align:left}",
      ".cg-howto-line{margin:0 0 10px;font-weight:800;line-height:1.42;font-size:18px}",
      ".cg-example{width:100%;max-width:260px;margin:2px auto 0;padding:6px 8px 4px;border:2px solid #1F2C7A;border-radius:16px;background:#fff}",
      ".cg-example-kicker{margin:0 0 2px;text-align:center;font-weight:800;font-size:12px;letter-spacing:.08em;text-transform:uppercase}",
      ".cg-example-stage{max-height:72px;aspect-ratio:1/0.55}",
      ".cg-example .cg-prompt{font-size:14px;margin:4px 0 0}",
      ".cg-example .slider-readout{margin:0}",
      ".cg-example .slider-val{font-size:24px}",
      ".cg-example .slider-range{pointer-events:none;margin:0;height:32px;min-height:32px}",
      "@media (max-width:420px){.cg-stage{max-height:min(40vh,260px)}.cg-live.cg-guessing .cg-stage{max-height:min(26vh,170px)}.cg-live.cg-answered .cg-stage{max-height:min(28vh,190px)}}",
      "@media (max-height:820px){.cg-stage{max-height:min(36vh,240px)}.cg-live.cg-guessing .cg-stage{max-height:min(24vh,160px)}.cg-live.cg-answered .cg-stage{max-height:min(26vh,180px)}.cg-prompt{margin:0 0 4px}.cg-chip{margin:0 auto 4px}.cg-example-stage{max-height:64px}.cg-howto-line{font-size:18px}}",
      "@media (max-width:420px){.cg-example{max-width:230px}.cg-example-stage{max-height:60px}.cg-howto-line{font-size:18px}}"
    ].join("");
    document.head.appendChild(s);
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
  function paintCrowd(svg, dots) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    dots.forEach(d => {
      const ink = INK[d.color] || INK.teal;
      svg.append(svgEl("circle", {
        cx: d.x.toFixed(2), cy: d.y.toFixed(2), r: d.r.toFixed(2),
        fill: ink.fill, stroke: ink.stroke, "stroke-width": "0.45"
      }));
    });
  }
  function flashMsOf(round) {
    return fastFlash() ? 700 : round.flashMs;
  }

  function play(env) {
    injectStyles();
    const tr = env.tr || (s => s);
    const langEs = !!(root.BC_I18N && root.BC_I18N.LANG === "es") || env.lang === "es";
    const p = plan(langEs ? "es" : "en");
    const cap = env.gamePts || CAP;
    const earned = [];
    let i = 0;
    let flashTimer = 0, guessTimer = 0, raf = 0;

    const stopClocks = () => {
      if (flashTimer) { clearTimeout(flashTimer); flashTimer = 0; }
      if (guessTimer) { clearInterval(guessTimer); guessTimer = 0; }
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };

    const directions = () => {
      stopClocks();
      const body = env.screen(null, tr("Crowd Guess · {0} pts", cap));
      body.classList.add("cg-live", "cg-howto");
      const card = node("div", "intro intro1 cg-intro howto-card");
      card.setAttribute("data-intro-type", "think:crowd-guess");
      card.append(node("div", "big-ic intro1__ic", "🧠"));
      card.append(node("p", "intro1__tag", tr("How to play")));
      card.append(node("p", "intro1__rule", tr("Watch the flash. Then guess.")));
      const lines = node("div", "cg-howto-lines");
      [
        tr("There are 4 rounds."),
        tr("Each crowd flashes for 2.5–3.5 seconds, then hides."),
        tr("Guess how many dots you saw. Some rounds ask for every dot. Other rounds ask for one color."),
        tr("Drag the slider to your guess. It starts at 0. Then lock it in."),
        tr("Closer guesses score more, up to {0} points.", cap)
      ].forEach(text => lines.append(node("p", "cg-howto-line", text)));
      card.append(lines);
      const chips = node("div", "intro1__chips");
      chips.append(node("span", "wg-chip", tr("4 rounds")));
      chips.append(node("span", "wg-chip", tr("⏱ 2.5–3.5 s flash")));
      chips.append(node("span", "wg-chip", tr("Up to {0} pts", cap)));
      card.append(chips);
      const example = node("div", "cg-example howto-example");
      example.append(node("p", "cg-example-kicker", tr("Example")));
      const stage = node("div", "cg-stage cg-example-stage");
      const svg = svgEl("svg", { class: "cg-svg", role: "img", "aria-label": tr("Example crowd") });
      paintCrowd(svg, layoutDots(DEMO.counts, DEMO.seed));
      stage.append(svg);
      example.append(stage);
      const colorName = langEs ? INK[DEMO.target].es : INK[DEMO.target].en;
      example.append(node("p", "cg-prompt", tr("How many {0} dots are there?", colorName)));
      const readout = node("p", "slider-readout");
      readout.append(node("b", "slider-val", "0"));
      const range = document.createElement("input");
      range.className = "slider-range";
      range.type = "range";
      range.min = "0";
      range.max = "20";
      range.step = "1";
      range.value = String(DEMO.counts[DEMO.target]);
      range.disabled = true;
      range.setAttribute("aria-label", tr("Example answer"));
      readout.querySelector(".slider-val").textContent = String(DEMO.counts[DEMO.target]);
      example.append(readout, range);
      example.append(node("p", "cg-result good", tr("Correct. {0} {1} dots.", String(DEMO.counts[DEMO.target]), colorName)));
      const panel = node("div", "howto-example__panel");
      panel.hidden = true;
      while (example.firstChild) panel.append(example.firstChild);
      const fold = node("button", "howto-fold");
      fold.type = "button";
      fold.setAttribute("aria-expanded", "false");
      const mark = node("span", "howto-fold__mark", "+");
      mark.setAttribute("aria-hidden", "true");
      fold.append(mark, node("span", "howto-fold__label", tr("Tap to see an example")));
      fold.onclick = () => {
        const open = fold.getAttribute("aria-expanded") !== "true";
        fold.setAttribute("aria-expanded", open ? "true" : "false");
        panel.hidden = !open;
        example.classList.toggle("is-open", open);
      };
      example.classList.add("is-folded");
      example.append(fold, panel);
      card.append(example);
      body.append(card);
      env.nextBtn(env.actionBar(body), tr("Start →"), () => roundScreen());
      if (env.scheduleFit) setTimeout(env.scheduleFit, 200);
    };

    const roundScreen = () => {
      stopClocks();
      const round = p.rounds[i];
      const dots = layoutDots(round.counts, round.seed);
      const body = env.screen(null, tr("Round {0} of {1} · {2} · {3} pts", i + 1, p.rounds.length, tr(round.tier), round.pts));
      body.classList.add("cg-live");
      const playBox = node("div", "cg-play");
      playBox.append(node("p", "cg-prompt", round.prompt));
      if (round.kind === "color") {
        const chip = node("div", "cg-chip");
        const sw = node("span", "cg-swatch");
        sw.style.background = INK[round.target].fill;
        chip.append(sw, document.createTextNode(tr("Count the {0} dots", round.colorName)));
        playBox.append(chip);
      } else {
        const chip = node("div", "cg-chip");
        const sw = node("span", "cg-swatch");
        sw.style.background = INK[round.colors[0]].fill;
        chip.append(sw, document.createTextNode(tr("Count every dot")));
        playBox.append(chip);
      }
      const stage = node("div", "cg-stage");
      const svg = svgEl("svg", { class: "cg-svg", role: "img", "aria-label": round.prompt });
      paintCrowd(svg, dots);
      const hide = node("div", "cg-hide", tr("Crowd hidden. Make your guess."));
      hide.hidden = true;
      stage.append(svg, hide);
      playBox.append(stage);
      const bar = node("div", "cg-flashbar");
      const fill = node("i");
      bar.append(fill);
      playBox.append(bar);
      playBox.append(node("p", "cg-hud", tr("Look now. The crowd hides in a moment.")));
      body.append(playBox);
      if (env.scheduleFit) setTimeout(env.scheduleFit, 120);

      const ms = flashMsOf(round);
      const t0 = performance.now();
      const tick = now => {
        const left = Math.max(0, 1 - (now - t0) / ms);
        fill.style.transform = "scaleX(" + left + ")";
        if (left > 0) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      flashTimer = setTimeout(() => guessScreen(body, round, dots), ms);

      body._crowd = {
        phase: "flash",
        round: i,
        answer: round.answer,
        slider: 0,
        dots: dots.length
      };
    };

    const guessScreen = (prevBody, round, dots) => {
      stopClocks();
      const body = env.screen(null, tr("Round {0} of {1} · {2} · {3} pts", i + 1, p.rounds.length, tr(round.tier), round.pts));
      body.classList.add("cg-live", "cg-guessing");
      const playBox = node("div", "cg-play");
      playBox.append(node("p", "cg-prompt", round.prompt));
      if (round.kind === "color") {
        const chip = node("div", "cg-chip");
        const sw = node("span", "cg-swatch");
        sw.style.background = INK[round.target].fill;
        chip.append(sw, document.createTextNode(tr("Count the {0} dots", round.colorName)));
        playBox.append(chip);
      }
      const stage = node("div", "cg-stage");
      const svg = svgEl("svg", { class: "cg-svg", hidden: true });
      paintCrowd(svg, dots);
      const hide = node("div", "cg-hide", tr("Crowd hidden. Make your guess."));
      stage.append(svg, hide);
      playBox.append(stage);

      let valueNow = 0;
      const readout = node("p", "slider-readout");
      const val = node("b", "slider-val", "0");
      readout.append(val);
      const range = document.createElement("input");
      range.className = "slider-range";
      range.type = "range";
      range.min = "0";
      range.max = String(round.max);
      range.step = "1";
      range.value = "0";
      range.setAttribute("aria-label", round.prompt);
      range.setAttribute("aria-valuemin", "0");
      range.setAttribute("aria-valuemax", String(round.max));
      range.setAttribute("aria-valuenow", "0");
      const show = n => {
        const snapped = Math.max(0, Math.min(round.max, Math.round(Number(n) || 0)));
        valueNow = snapped;
        range.value = String(snapped);
        val.textContent = String(snapped);
        range.setAttribute("aria-valuenow", String(snapped));
        if (body._crowd) body._crowd.slider = snapped;
      };
      range.addEventListener("input", () => show(+range.value));
      range.addEventListener("change", () => show(+range.value));
      playBox.append(readout, range);
      playBox.append(node("p", "muted slider-hint", tr("The slider starts at 0. Drag or tap to set your guess, then lock it in.")));
      const hud = node("p", "cg-hud", tr("{0} seconds to guess", GUESS_SECS));
      playBox.append(hud);
      body.append(playBox);

      let over = false;
      let left = GUESS_SECS;
      guessTimer = setInterval(() => {
        left -= 1;
        hud.textContent = tr("{0} seconds to guess", Math.max(0, left));
        if (left <= 0) finish(true);
      }, 1000);

      const bar = env.actionBar(body);
      const lock = node("button", "btn primary big", tr("Lock in"));
      lock.type = "button";
      lock.addEventListener("click", () => finish(false));
      bar.append(lock);

      body._crowd = {
        phase: "guess",
        round: i,
        answer: round.answer,
        slider: 0,
        setGuess: n => show(n),
        lock: () => finish(false)
      };
      if (env.scheduleFit) setTimeout(env.scheduleFit, 120);

      function finish(timedOut) {
        if (over) return;
        over = true;
        stopClocks();
        range.disabled = true;
        lock.remove();
        const guess = timedOut ? null : valueNow;
        const pts = guess == null ? 0 : scoreGuess(guess, round.answer, round.pts);
        earned[i] = pts;
        const soFar = earned.reduce((a, b) => a + (b || 0), 0);
        if (env.onRound) env.onRound(soFar);
        hide.hidden = true;
        hide.setAttribute("hidden", "");
        svg.hidden = false;
        svg.removeAttribute("hidden");
        body.classList.remove("cg-guessing");
        body.classList.add("cg-answered");
        const hint = playBox.querySelector(".slider-hint");
        if (hint) hint.remove();
        hud.remove();
        const off = guess == null ? null : Math.abs(guess - round.answer);
        const result = node("div", "cg-result " + (pts === round.pts ? "good" : pts > 0 ? "mid" : "bad"));
        if (timedOut) result.textContent = tr("Time's up. Answer: {0}. +0", round.answer);
        else if (off === 0) result.textContent = tr("Exact. Answer: {0}. +{1}", round.answer, pts);
        else result.textContent = tr("Off by {0}. Answer: {1}. +{2}", off, round.answer, pts);
        playBox.append(result);
        const last = i >= p.rounds.length - 1;
        env.nextBtn(env.actionBar(body), last ? tr("See score") : tr("Next round →"), () => {
          if (last) finishAll(body, soFar);
          else { i++; roundScreen(); }
        });
        if (body._crowd) body._crowd.phase = "result";
        if (env.scheduleFit) setTimeout(env.scheduleFit, 120);
      }
    };

    const finishAll = (body, game) => {
      stopClocks();
      const g = Math.max(0, Math.min(cap, Math.round(game)));
      env.onDone(g, earned.map(n => n || 0).join("/"), body);
      const card = body.querySelector && body.querySelector(".cat-score");
      const line = p.rounds.map((r, n) => tr("Round {0}", n + 1) + ": " + (earned[n] || 0) + "/" + r.pts).join(" · ");
      if (card && card.after) card.after(node("p", "muted cg-rounds", line));
    };

    directions();
  }

  function run(env) {
    if (!env || !on(env.day)) return Promise.resolve(0);
    try { play(env); return Promise.resolve(true); }
    catch (e) { return Promise.reject(e); }
  }

  const api = {
    DAY: DAY, NAME: NAME, PTS: PTS, CAP: CAP, GUESS_SECS: GUESS_SECS, ROUNDS: ROUNDS, INK: INK,
    on: on, plan: plan, layoutDots: layoutDots, scoreGuess: scoreGuess, answerOf: answerOf,
    totalOf: totalOf, audit: audit, overlaps: overlaps, run: run
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CrowdGuess = api;
})(typeof window !== "undefined" ? window : globalThis);

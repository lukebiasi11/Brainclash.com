/* Count Flash: PROTOTYPE Brain Teaser for slot 5. Not scheduled on any day.
   Open alone with index.html?proto=countflash (add &lang=es for Spanish). Practice only; nothing saves.
   Five rounds, 200 points each, 1,000 max. A cluster of dots flashes for 1 second, then you type
   how many you saw on a number pad (12 seconds to answer).
   Dot sizes vary, and the total ink area is drawn at random per round (not from the count),
   so how much of the board is covered does not give the count away.
   Scoring per round (n = real count, g = guess, err = |g − n| / n):
     exact            → 200
     err ≤ 10%        → 160 − 600·err   (160 down to 100)
     10% < err ≤ 20%  → 100 − 1000·(err − 0.10)   (100 down to 0)
     err > 20% or no answer → 0
   The total is the rounded sum, capped at 1,000. */
(function (root) {
  "use strict";
  const K = root.TeaserKit || (typeof require === "function" ? require("./teaser-kit.js") : null);
  const NAME = "Count Flash";
  const ROUNDS = [
    { min: 7, max: 11 },
    { min: 13, max: 19 },
    { min: 21, max: 29 },
    { min: 31, max: 41 },
    { min: 44, max: 58 }
  ];
  const PTS = 200;
  const CAP = 1000;
  const FLASH_MS = 1000;
  const ANSWER_MS = 12000;
  const MAX_GUESS = 199;
  const VB = 300; // the board is a 300 × 300 viewBox, scaled to fit
  const AREA_MIN = 0.07, AREA_MAX = 0.17; // ink fraction of the board, random per round
  const HOW = [
    "Dots flash for one second.",
    "Type how many you saw. Exact is 200; close still scores."
  ];
  const INTRO = "Five rounds. A cluster of dots flashes for one second, then you type how many there were. Exact is 200 points. Within 10% still scores, and a little credit is left up to 20% off. The counts get bigger every round. Up to 1,000 points.";
  const CARD = { tag: "Count the flash.", rule: "Dots show for one second. Type how many you saw. Closer is more points.", chips: ["5 rounds", "⏱ 1 s flash"] };
  const DESC = "5 rounds · 1-second flash";
  const ES = {
    "Count Flash": "Conteo Flash",
    "Dots flash for one second.": "Los puntos aparecen un segundo.",
    "Type how many you saw. Exact is 200; close still scores.": "Escribe cuántos viste. Exacto vale 200; si te acercas, también sumas.",
    [INTRO]: "Cinco rondas. Un grupo de puntos aparece un segundo y luego escribes cuántos había. Exacto vale 200 puntos. Si fallas por 10% o menos, igual sumas, y queda un poco de crédito hasta 20%. Cada ronda hay más puntos. Hasta 1.000 puntos.",
    "Count the flash.": "Cuenta el destello.",
    "Dots show for one second. Type how many you saw. Closer is more points.": "Los puntos se ven un segundo. Escribe cuántos viste. Mientras más cerca, más puntos.",
    "5 rounds": "5 rondas",
    "⏱ 1 s flash": "⏱ 1 s de destello",
    [DESC]: "5 rondas · destello de 1 segundo",
    "Round {0} of 5 · 200 pts": "Ronda {0} de 5 · 200 pts",
    "Get ready…": "Prepárate…",
    "Watch!": "¡Mira!",
    "How many dots?": "¿Cuántos puntos?",
    "Lock in": "Confirmar",
    "Delete": "Borrar",
    "There were {0}. You said {1}. +{2}": "Había {0}. Dijiste {1}. +{2}",
    "There were {0}. No answer. +0": "Había {0}. Sin respuesta. +0",
    "Exact!": "¡Exacto!",
    "Round {0} · +{1}": "Ronda {0} · +{1}",
    "Count Flash · +{0}": "Conteo Flash · +{0}",
    "Your guess": "Tu respuesta",
    "Dots on the board": "Puntos en el tablero",
    "Score {0}": "Puntos {0}",
    "{0}s": "{0} s"
  };
  if (K) K.addEs(ES);

  function countFor(seed, index) {
    const spec = ROUNDS[index];
    const rng = K.rngFor(seed, "cf-count" + index);
    return spec.min + Math.floor(rng() * (spec.max - spec.min + 1));
  }
  // Scattered, non-overlapping dots of mixed sizes. The ink area is picked at random first, so a
  // bigger count does not mean more ink.
  function planDots(seed, index) {
    const n = countFor(seed, index);
    const rng = K.rngFor(seed, "cf-dots" + index);
    const frac = AREA_MIN + rng() * (AREA_MAX - AREA_MIN);
    const meanR = Math.max(4.5, Math.min(20, Math.sqrt(frac * VB * VB / (n * Math.PI))));
    for (let shrink = 1; shrink > 0.3; shrink *= 0.9) {
      const radii = [];
      for (let i = 0; i < n; i++) radii.push(Math.max(3.5, Math.min(26, meanR * shrink * (0.5 + rng()))));
      radii.sort((a, b) => b - a);
      const dots = [];
      let ok = true;
      for (const r of radii) {
        let placed = null;
        for (let tries = 0; tries < 600 && !placed; tries++) {
          const x = r + 4 + rng() * (VB - 2 * r - 8);
          const y = r + 4 + rng() * (VB - 2 * r - 8);
          if (dots.every(d => Math.hypot(d.x - x, d.y - y) >= d.r + r + 3)) placed = { x: x, y: y, r: r };
        }
        if (!placed) { ok = false; break; }
        dots.push(placed);
      }
      if (ok) {
        const ink = dots.reduce((s, d) => s + Math.PI * d.r * d.r, 0) / (VB * VB);
        return { n: n, dots: dots, ink: ink, size: VB };
      }
    }
    throw new Error("Count Flash could not place " + n + " dots");
  }
  function scoreGuess(n, guess) {
    if (guess == null || guess === "" || !isFinite(Number(guess))) return 0;
    const g = Math.round(Number(guess));
    if (g === n) return PTS;
    const err = Math.abs(g - n) / n;
    if (err <= 0.10) return Math.max(0, Math.round(160 - 600 * err));
    if (err <= 0.20) return Math.max(0, Math.round(100 - 1000 * (err - 0.10)));
    return 0;
  }
  function scoreTotal(parts) {
    let s = 0;
    for (const p of parts) s += Number(p) || 0;
    return Math.max(0, Math.min(CAP, Math.round(s)));
  }

  const SVGNS = "http://www.w3.org/2000/svg";
  function drawDots(svg, plan, cls) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    plan.dots.forEach(d => {
      const c = document.createElementNS(SVGNS, "circle");
      c.setAttribute("cx", d.x.toFixed(1)); c.setAttribute("cy", d.y.toFixed(1)); c.setAttribute("r", d.r.toFixed(1));
      c.setAttribute("class", cls || "cf-dot");
      svg.append(c);
    });
  }

  function openPlay(env) {
    const body = env.screen(env.tr(NAME), env.tr("Round {0} of 5 · 200 pts", "1"));
    const wrap = K.node("div", "tz-play cf-play");
    const hud = K.node("div", "mm-hud");
    const score = K.node("span", "mm-chip mm-pairs", env.tr("Score {0}", "0"));
    const time = K.node("span", "mm-chip mm-time", "—");
    hud.append(score, time);
    const arena = K.node("div", "rt-arena cf-arena");
    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + VB + " " + VB);
    svg.setAttribute("class", "cf-svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", env.tr("Dots on the board"));
    const mask = K.node("div", "cf-mask", "?");
    mask.setAttribute("aria-hidden", "true");
    arena.append(svg, mask);
    const status = K.node("div", "rt-status cf-status", env.tr("Get ready…"));
    status.setAttribute("aria-live", "polite");
    const pad = K.node("div", "cf-pad");
    wrap.append(hud, arena, status, pad);
    body.append(wrap);
    if (env.scheduleFit) env.scheduleFit();
    return { body, wrap, hud, score, time, arena, svg, mask, status, pad };
  }

  // Number pad: tap digits, ⌫ deletes, ✓ locks in. Desktop keyboards work too.
  function askCount(env, ui, clock) {
    return new Promise(resolve => {
      ui.pad.innerHTML = "";
      const shown = K.node("div", "cf-entry");
      shown.setAttribute("aria-label", env.tr("Your guess"));
      shown.setAttribute("role", "status");
      const keys = K.node("div", "cf-keys");
      let val = "";
      let done = false;
      const lockBtn = K.node("button", "cf-key cf-ok", "✓");
      lockBtn.type = "button";
      lockBtn.setAttribute("aria-label", env.tr("Lock in"));
      const paint = () => {
        shown.textContent = val || "—";
        shown.classList.toggle("empty", !val);
        lockBtn.disabled = !val;
      };
      const offs = [];
      const finish = () => {
        if (done) return;
        done = true;
        offs.forEach(f => f());
        document.removeEventListener("keydown", onKey);
        keys.querySelectorAll("button").forEach(b => { b.disabled = true; });
        resolve(val === "" ? null : Number(val));
      };
      const press = k => {
        if (done) return;
        if (k === "del") val = val.slice(0, -1);
        else if (k === "ok") { if (val) finish(); return; }
        else if (val.length < 3 && !(val === "" && k === "0")) {
          const next = val + k;
          if (Number(next) <= MAX_GUESS) val = next;
        }
        paint();
      };
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"].forEach(k => {
        let b;
        if (k === "ok") b = lockBtn;
        else {
          b = K.node("button", "cf-key" + (k === "del" ? " cf-del" : ""), k === "del" ? "⌫" : k);
          b.type = "button";
          if (k === "del") b.setAttribute("aria-label", env.tr("Delete"));
        }
        offs.push(K.bindTap(b, ev => { if (ev && ev.preventDefault) ev.preventDefault(); press(k); }));
        keys.append(b);
      });
      function onKey(ev) {
        if (/^[0-9]$/.test(ev.key)) { ev.preventDefault(); press(ev.key); }
        else if (ev.key === "Backspace") { ev.preventDefault(); press("del"); }
        else if (ev.key === "Enter") { ev.preventDefault(); press("ok"); }
      }
      document.addEventListener("keydown", onKey);
      ui.pad.append(shown, keys);
      paint();
      if (env.scheduleFit) env.scheduleFit();
      const end = clock.now() + ANSWER_MS;
      const tick = () => {
        if (done) return;
        if (!K.connected(ui.pad)) { finish(); return; }
        const left = Math.max(0, end - clock.now());
        ui.time.textContent = env.tr("{0}s", String(Math.ceil(left / 1000)));
        ui.time.classList.toggle("low", left <= 4000);
        if (left <= 0) { finish(); return; }
        setTimeout(tick, 100);
      };
      tick();
    });
  }

  async function run(env) {
    try { return await runInner(env); }
    catch (err) {
      try { if (typeof console !== "undefined" && console.error) console.error("CountFlash.run", err); } catch (e) {}
      if (env && typeof env.onError === "function") env.onError(err);
      throw err;
    }
  }
  async function runInner(env) {
    const seed = String((env && env.seed) || "countflash|proto");
    await K.howto(env, NAME, HOW);
    const ui = openPlay(env);
    const clock = K.makeClock();
    const parts = [];
    const log = [];
    try {
      for (let i = 0; i < ROUNDS.length; i++) {
        if (!K.connected(ui.body)) return scoreTotal(parts);
        K.setSub(env.tr("Round {0} of 5 · 200 pts", String(i + 1)));
        const plan = planDots(seed, i);
        ui.arena.dataset.cfRound = String(i + 1);
        ui.arena.classList.remove("cf-reveal");
        ui.pad.innerHTML = "";
        ui.time.textContent = "—";
        ui.time.classList.remove("low");
        ui.status.textContent = env.tr("Get ready…");
        while (ui.svg.firstChild) ui.svg.removeChild(ui.svg.firstChild);
        ui.mask.hidden = true;
        await K.countdown(ui.arena, clock, i === 0 ? 550 : 420);
        if (!K.connected(ui.body)) return scoreTotal(parts);
        ui.status.textContent = env.tr("Watch!");
        drawDots(ui.svg, plan);
        await K.playSleep(clock, FLASH_MS);
        while (ui.svg.firstChild) ui.svg.removeChild(ui.svg.firstChild);
        ui.mask.hidden = false;
        ui.status.textContent = env.tr("How many dots?");
        const guess = await askCount(env, ui, clock);
        ui.time.textContent = "—";
        ui.time.classList.remove("low");
        const pts = scoreGuess(plan.n, guess);
        parts[i] = pts;
        log.push(plan.n + ":" + (guess == null ? "-" : guess));
        // Show the board again so the player sees what they missed.
        ui.mask.hidden = true;
        ui.arena.classList.add("cf-reveal");
        drawDots(ui.svg, plan, "cf-dot cf-dot-after");
        const line = guess == null
          ? env.tr("There were {0}. No answer. +0", String(plan.n))
          : (guess === plan.n ? env.tr("Exact!") + " " : "") + env.tr("There were {0}. You said {1}. +{2}", String(plan.n), String(guess), String(pts));
        ui.status.textContent = line;
        ui.score.textContent = env.tr("Score {0}", K.fmtN(scoreTotal(parts)));
        K.showToast(env.tr("Round {0} · +{1}", String(i + 1), String(pts)));
        if (env.onRound) env.onRound(scoreTotal(parts));
        await K.playSleep(clock, 1900);
      }
    } finally { clock.stop(); }
    const total = scoreTotal(parts);
    ui.pad.remove();
    ui.status.textContent = env.tr("Count Flash · +{0}", String(total));
    if (env.onDone && K.connected(ui.body)) env.onDone(total, log.join("|"), ui.body);
    return total;
  }

  const api = { NAME, DESC, INTRO, CARD, HOW, ES, ROUNDS, PTS, CAP, FLASH_MS, ANSWER_MS, AREA_MIN, AREA_MAX, VB,
    countFor, planDots, scoreGuess, scoreTotal, run };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CountFlash = api;
})(typeof window !== "undefined" ? window : globalThis);

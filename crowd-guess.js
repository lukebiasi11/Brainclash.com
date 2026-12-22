/* Crowd Guess, Think Fast part 2. Reusable: add a date to DAYS with its own round
   config (counts, flash times, slider range, scoring bands, layout). Wednesday
   2026-12-23 is the first scheduled day: Easy 180 + Medium 270 + Hard 300 = 750,
   after the day's 250-point part 1. The Think Fast category stays 1,000 and the
   day stays 5,000.

   Each round: Ready (Flash Dots) → Flash (dots appear briefly) → Guess (slider
   + Lock In) → Reveal (dots return, exact count vs guess, points, Next).

   Dot layouts are deterministic. The seed is the day key plus the round index,
   so every player on that date sees the same three fields. */
(function (root) {
  "use strict";
  const NAME = "Crowd Guess";
  const CAP = 750;
  const PTS = [180, 270, 300];
  const FIELD_W = 340, FIELD_H = 250;
  const DOT_COLORS = ["#7c3aed", "#ec4899", "#0ea5e9", "#f59e0b"];
  const LEVELS = ["Easy", "Medium", "Hard"];
  const LEVELS_ES = ["Fácil", "Media", "Difícil"];

  // Data-driven rounds. A later date can reuse Crowd Guess with different
  // counts, flash times, slider ranges, scoring bands, layouts, or seeds.
  const DEFAULT_ROUNDS = [
    { count: 24, ms: 1800, min: 10, max: 50, tight: 2, zero: 12, pts: 180, tier: "easy", layout: "uniform", sizes: "uniform" },
    { count: 47, ms: 1500, min: 20, max: 90, tight: 3, zero: 18, pts: 270, tier: "medium", layout: "uniform", sizes: "two" },
    { count: 74, ms: 1200, min: 30, max: 130, tight: 4, zero: 26, pts: 300, tier: "hard", layout: "clusters", sizes: "varied" }
  ];
  const DAYS = {
    "2026-12-23": { rounds: DEFAULT_ROUNDS }
  };

  function on(key) { return !!(key && DAYS[key]); }
  function specFor(key) { return (key && DAYS[key]) || null; }
  function roundsFor(key) {
    const spec = specFor(key);
    const src = spec && Array.isArray(spec.rounds) && spec.rounds.length ? spec.rounds : DEFAULT_ROUNDS;
    return src.map((r, i) => Object.assign({}, DEFAULT_ROUNDS[i] || {}, r));
  }

  function hashStr(s) {
    let h = 2166136261;
    const str = String(s || "");
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function seedFor(day, round) {
    const spec = specFor(day);
    if (spec && Array.isArray(spec.seeds) && spec.seeds[round] != null) return spec.seeds[round] >>> 0;
    return hashStr("crowd-guess|" + String(day || "") + "|" + String(round));
  }
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeDots(roundCfg, seed) {
    const count = roundCfg.count;
    const rand = rng(seed);
    const dots = [];
    const pad = 12;
    const centers = [[90, 80], [240, 90], [160, 180]];
    let guard = 0;
    while (dots.length < count && guard++ < 200000) {
      let r;
      if (roundCfg.sizes === "uniform") r = 7;
      else if (roundCfg.sizes === "two") r = rand() < 0.5 ? 5.5 : 8;
      else r = 4.5 + rand() * 6;
      let x, y;
      if (roundCfg.layout === "clusters") {
        const c = centers[Math.floor(rand() * centers.length)];
        const ang = rand() * Math.PI * 2;
        const dist = Math.pow(rand(), 0.7) * 78;
        x = c[0] + Math.cos(ang) * dist;
        y = c[1] + Math.sin(ang) * dist * 0.8;
      } else {
        x = pad + rand() * (FIELD_W - 2 * pad);
        y = pad + rand() * (FIELD_H - 2 * pad);
      }
      if (x < r + 4 || x > FIELD_W - r - 4 || y < r + 4 || y > FIELD_H - r - 4) continue;
      if (dots.some(d => Math.hypot(d.x - x, d.y - y) < d.r + r + 3)) continue;
      dots.push({ x: x, y: y, r: r });
    }
    return dots;
  }

  function scoreGuess(roundCfg, guess) {
    const pts = roundCfg.pts;
    if (typeof guess !== "number" || !isFinite(guess)) return 0;
    const off = Math.abs(guess - roundCfg.count);
    if (off <= roundCfg.tight) return pts;
    if (off >= roundCfg.zero) return 0;
    return Math.round(pts * (roundCfg.zero - off) / (roundCfg.zero - roundCfg.tight));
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
    const day = env.day;
    const roundsCfg = roundsFor(day);
    const cap = Number(env.gamePts) > 0 ? Math.round(env.gamePts) : CAP;
    const scale = cap / CAP;
    const roundPts = roundsCfg.map(r => Math.round(r.pts * scale));
    const drift = cap - roundPts.reduce((a, b) => a + b, 0);
    roundPts[roundPts.length - 1] += drift;
    const rounds = roundsCfg.length;

    return new Promise(resolve => {
      let round = 0, total = 0, flashTimer = null;
      const earned = [];

      const clearFlash = () => { if (flashTimer) { clearTimeout(flashTimer); flashTimer = null; } };

      const finishAll = body => {
        clearFlash();
        const g = Math.max(0, Math.min(cap, Math.round(total)));
        if (env.onDone) env.onDone(g, earned.map((p, i) => p + "/" + roundPts[i]).join(" · "), body);
        resolve(g);
      };

      const roundScreen = () => {
        clearFlash();
        const cfg = roundsCfg[round];
        const ptsMax = roundPts[round];
        const dots = makeDots(cfg, seedFor(day, round));
        const body = env.screen("🧠 " + tr("Think Fast"), tr("Round {0} of {1} · {2} · {3} pts", round + 1, rounds, tr(levels[round]), ptsMax));
        body.classList.add("cg-live");
        const playBox = node("div", "cg-play");
        playBox.append(node("p", "prompt cg-prompt", tr("Flash the dots, then slide to guess how many there were. Closer guesses earn more points.")));
        const hud = node("p", "cg-hud");
        hud.textContent = tr("Round {0}", round + 1) + " · " + tr(levels[round]) + " · " + ptsMax + " · " + tr("Score {0} / {1}", total, cap);
        playBox.append(hud);

        const field = node("div", "cg-field");
        const svg = svgEl("svg", { viewBox: "0 0 " + FIELD_W + " " + FIELD_H, class: "cg-svg", role: "img", "aria-label": tr("Dot field") });
        field.append(svg);
        const overlay = node("div", "cg-overlay");
        field.append(overlay);
        const badge = node("div", "cg-badge");
        badge.hidden = true;
        field.append(badge);
        playBox.append(field);

        const guessBox = node("div", "cg-guess");
        guessBox.hidden = true;
        const guessLabel = node("div", "cg-guess-label", tr("Your guess"));
        const guessNum = node("div", "cg-guess-num");
        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = String(cfg.min);
        slider.max = String(cfg.max);
        slider.step = "1";
        slider.className = "cg-slider";
        slider.setAttribute("aria-label", tr("Guess how many dots"));
        const ends = node("div", "cg-ends");
        ends.append(node("span", "", String(cfg.min)), node("span", "", String(cfg.max)));
        guessBox.append(guessLabel, guessNum, slider, ends);
        playBox.append(guessBox);

        const result = node("div", "cg-result");
        result.hidden = true;
        playBox.append(result);
        body.append(playBox);

        let phase = "ready";
        let guess = Math.round((cfg.min + cfg.max) / 2);
        slider.value = String(guess);
        guessNum.textContent = String(guess);

        const paintDots = show => {
          while (svg.firstChild) svg.removeChild(svg.firstChild);
          if (!show) return;
          dots.forEach((d, i) => {
            svg.append(svgEl("circle", {
              cx: d.x, cy: d.y, r: d.r,
              fill: DOT_COLORS[i % DOT_COLORS.length],
              stroke: "#0003", "stroke-width": "1"
            }));
          });
        };

        const setOverlay = () => {
          overlay.innerHTML = "";
          overlay.hidden = phase === "flash" || phase === "done";
          badge.hidden = true;
          badge.className = "cg-badge";
          if (phase === "ready") {
            overlay.append(node("p", "cg-ready-line", tr("Dots show for {0} seconds.", (cfg.ms / 1000).toFixed(1))));
            const flashBtn = node("button", "btn primary big cg-flash", tr("Flash Dots"));
            flashBtn.type = "button";
            flashBtn.addEventListener("click", startFlash);
            overlay.append(flashBtn);
          } else if (phase === "guess") {
            overlay.append(node("p", "cg-ask", tr("How many dots did you see?")));
          } else if (phase === "flash") {
            badge.hidden = false;
            badge.classList.add("cg-look");
            badge.textContent = tr("Look!");
          } else if (phase === "done") {
            badge.hidden = false;
            badge.classList.add("cg-actual");
            badge.textContent = tr("Actual: {0}", cfg.count);
          }
        };

        const startFlash = () => {
          if (phase !== "ready") return;
          phase = "flash";
          paintDots(true);
          setOverlay();
          guessBox.hidden = true;
          flashTimer = setTimeout(() => {
            flashTimer = null;
            phase = "guess";
            paintDots(false);
            setOverlay();
            guessBox.hidden = false;
            showLock();
            if (env.scheduleFit) env.scheduleFit();
          }, cfg.ms);
          if (env.scheduleFit) env.scheduleFit();
        };

        const showLock = () => {
          body.querySelectorAll(".cg-lock, .action-bar").forEach(n => n.remove());
          const bar = env.actionBar(body);
          const lockBtn = node("button", "btn primary big cg-lock", tr("Lock In"));
          lockBtn.type = "button";
          lockBtn.addEventListener("click", lockIn);
          bar.append(lockBtn);
        };

        const lockIn = () => {
          if (phase !== "guess") return;
          phase = "done";
          slider.disabled = true;
          const pts = scoreGuess(Object.assign({}, cfg, { pts: ptsMax }), guess);
          earned[round] = pts;
          total += pts;
          if (env.onRound) env.onRound(total);
          paintDots(true);
          setOverlay();
          const off = Math.abs(guess - cfg.count);
          const why = off === 0 ? tr("spot on!") : tr("off by {0}.", off);
          const credit = pts === ptsMax ? tr("Tight guess, full points!") : pts > 0 ? tr("Close, partial credit.") : tr("Too far off for points.");
          result.hidden = false;
          result.className = "cg-result " + (pts === ptsMax ? "good" : pts > 0 ? "mid" : "bad");
          result.textContent = "+" + pts + " · " + tr("There were {0} dots. You guessed {1} — {2} {3}", cfg.count, guess, why, credit);
          hud.textContent = tr("Round {0}", round + 1) + " · " + tr(levels[round]) + " · " + ptsMax + " · " + tr("Score {0} / {1}", total, cap);
          body.querySelectorAll(".cg-lock, .action-bar").forEach(n => n.remove());
          const bar = env.actionBar(body);
          const last = round >= rounds - 1;
          env.nextBtn(bar, last ? tr("See score") : tr("Next round →"), () => {
            if (last) finishAll(body);
            else { round++; roundScreen(); }
          });
          if (env.scheduleFit) env.scheduleFit();
        };

        slider.addEventListener("input", () => {
          if (phase !== "guess") return;
          guess = Number(slider.value);
          guessNum.textContent = String(guess);
        });

        paintDots(false);
        setOverlay();
        if (env.scheduleFit) setTimeout(env.scheduleFit, 200);

        body._crowd = {
          get phase() { return phase; },
          get round() { return round; },
          get guess() { return guess; },
          get count() { return cfg.count; },
          get dots() { return dots.length; },
          flash: startFlash,
          setGuess(n) { guess = Number(n); slider.value = String(guess); guessNum.textContent = String(guess); },
          lock: lockIn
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
    DAYS: DAYS, NAME: NAME, PTS: PTS, CAP: CAP, FIELD_W: FIELD_W, FIELD_H: FIELD_H,
    DEFAULT_ROUNDS: DEFAULT_ROUNDS, on: on, specFor: specFor, roundsFor: roundsFor,
    seedFor: seedFor, makeDots: makeDots, scoreGuess: scoreGuess, run: run
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CrowdGuess = api;
})(typeof window !== "undefined" ? window : globalThis);

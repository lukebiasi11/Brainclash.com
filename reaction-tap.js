/* Reaction Tap, played as the fifth category on scheduled days.
   Three rounds. Circles spawn and shrink away. Tap the blue ones. Red decoys cost points.
   2026-11-29 (standard):
   Round 1: 12 targets, 900 ms life, every 650 ms, 60 px, 250 pts.
   Round 2: 14 targets, 750 ms life, every 550 ms, 48 px, 2 red, 375 pts.
   Round 3: 16 targets, 600 ms life, every 450 ms, 38 px, 4 red, 375 pts.
   2026-12-03 (relaxed): about 10% more target life and about 10% longer spawn
   intervals than standard, same counts, sizes, reds, and scoring.
   Round 1: 12 targets, 990 ms life, every 715 ms, 60 px, 250 pts.
   Round 2: 14 targets, 825 ms life, every 605 ms, 48 px, 2 red, 375 pts.
   Round 3: 16 targets, 660 ms life, every 495 ms, 38 px, 4 red, 375 pts.
   A round is hits/targets × round points, minus 10% of that round's points per red tap, floored at 0.
   The category total is the rounded sum, max 1,000. The day total stays 5,000.
   2026-11-26 through 2026-11-28 stay on Cup Shuffle and Track the Dot.

   Feel matches the practice Page Luke played: a 400 ms lead before the first
   circle, decoys occupy evenly spaced spawn slots (they are not wedged into
   the gaps), the visible circle shrinks to 35% of its radius (not to nothing),
   and the tap target stays at the full starting size for the whole lifetime.
   Nominal lives, spawn intervals, sizes, and scoring stay as listed under standard.

   TIMING.gentle is an opt-in for a future day only: it multiplies lifetimes
   by 1.18 and leaves spawn intervals alone. Set it in DAY_TIMING. It is not
   used on 2026-11-29 or 2026-12-03. Saved scores are never rewritten.
   TIMING.relaxed multiplies both lifetimes and spawn intervals by 1.1.
   It is used on 2026-12-03 only. */
(function (root) {
  "use strict";
  const DAY = "2026-11-29";
  const ROUNDS = [
    { targets: 12, life: 900, every: 650, size: 60, decoys: 0, pts: 250 },
    { targets: 14, life: 750, every: 550, size: 48, decoys: 2, pts: 375 },
    { targets: 16, life: 600, every: 450, size: 38, decoys: 4, pts: 375 }
  ];
  const MIN_TOUCH = 36;
  const LEAD_MS = 400; // practice Page: first circle appears 400 ms after Go
  const VIS_MIN = 0.35; // practice Page: shrinks to 35% of radius, never to 0
  const VIS_FLOOR = 8; // 4 px radius, same floor as the Page
  // "standard" is the Page feel. "gentle" is +18% lifetimes for a future day.
  // "relaxed" is +10% lifetimes and +10% spawn intervals, used on 2026-12-03.
  const TIMING = {
    standard: { id: "standard", lifeScale: 1, everyScale: 1 },
    gentle: { id: "gentle", lifeScale: 1.18, everyScale: 1 },
    relaxed: { id: "relaxed", lifeScale: 1.1, everyScale: 1.1 }
  };
  const DAY_TIMING = {
    "2026-11-29": "standard",
    "2026-12-03": "relaxed",
    "2026-12-07": "standard",
    "2026-12-10": "standard", // riddle day: Reaction Tap is worth the slot minus the riddle (750), see env.gamePts
    "2026-12-13": "standard" // guesstimate day: Reaction Tap is worth the slot minus the guesstimate (750), see env.gamePts
    ,"2026-12-18": "standard" // DRAFT: Reaction Tap alone, worth the full 1,000 (no part 1), like Dec 17 Memory Match
    ,"2026-12-26": "standard" // locked by Luke: Reaction Tap alone, worth the full 1,000 (no part 1). Light twist below; earlier dates stay on ROUNDS.
    ,"2027-01-02": "standard" // draft: Reaction Tap alone, worth the full 1,000 (no part 1). Standard rounds; the Dec 26 twist stays on Dec 26.
    // Example for a later date: "2026-12-06": "gentle"
  };
  const DAYS = Object.keys(DAY_TIMING);
  const HOW = [
    "Tap each blue circle before it shrinks away.",
    "Leave the red circles alone. They cost points."
  ];
  const HOW_ES = [
    "Toca cada círculo azul antes de que se encoja.",
    "No toques los círculos rojos. Restan puntos."
  ];
  const INTRO = "Three rounds. Circles pop up and shrink to nothing. Tap each blue one before it vanishes. A few red circles are decoys: tapping one costs points. Up to 1,000 points.";
  // Drifting targets (opt-in per day; Dec 18, 2026 demo):
  // Round 1 stays static (0 px/s). Round 2 drifts smoothly across the board (95 px/s).
  // Round 3 speeds up (165 px/s; red decoys 175 px/s aimed across blue target paths).
  // Drift stays active under prefers-reduced-motion so gameplay and scoring stay fair; toasts still respect it.
  const DRIFT = {
    arcade: {
      id: "arcade",
      speeds: [0, 95, 165],
      decoySpeeds: [0, 95, 175],
      crossDecoys: [false, false, true],
      touchSlop: 8
    }
  };
  const DAY_DRIFT = {
    "2026-12-18": "arcade"
  };
  const DRIFT_INTRO = "Three rounds. Circles pop up and shrink to nothing. Tap each blue one before it vanishes. In rounds 2 and 3 they start drifting, and red decoys cross their path: tapping red costs points. Up to 1,000 points.";
  // 2026-12-26 only. Same blue counts, sizes, and 250/375/375 scoring as standard.
  // Same dec26f structure, with a slight ease: a little more life and slightly
  // gentler spawn/stagger gaps. Reds from Round 1, staggered doubles and triples.
  // At most 3 targets are live at once.
  const PAIR_GAP = 280;
  const PAIR_LIFE_BONUS = 180;
  const TRIPLE_LIFE_BONUS = 280;
  const SINGLE_CLEAR = 50;
  const TWIST_BURST = {
    bb: ["good", "good"],
    br: ["good", "bad"],
    rr: ["bad", "bad"],
    bbb: ["good", "good", "good"],
    bbr: ["good", "good", "bad"]
  };
  const TWIST_ROUNDS = [
    { targets: 12, life: 840, every: 600, size: 60, decoys: 3, pts: 250, pairGap: 280, tripleGap: 280, pairLifeBonus: 180, tripleLifeBonus: 240, clear: 50, seq: ["good", "good", "good", "bb", "good", "bad", "bb", "good", "br", "good", "bad", "good"] },
    { targets: 14, life: 720, every: 520, size: 48, decoys: 5, pts: 375, pairGap: 270, tripleGap: 280, pairLifeBonus: 180, tripleLifeBonus: 280, clear: 50, seq: ["good", "good", "good", "bb", "bad", "br", "good", "bbr", "good", "bb", "rr", "good", "good"] },
    { targets: 16, life: 600, every: 440, size: 38, decoys: 7, pts: 375, pairGap: 250, tripleGap: 260, pairLifeBonus: 160, tripleLifeBonus: 300, clear: 40, seq: ["good", "good", "good", "bb", "bbb", "rr", "br", "good", "good", "bbr", "good", "bb", "rr", "bad"] }
  ];
  function twistOn(key) { return key === "2026-12-26"; }
  function roundsFor(key) { return twistOn(key) ? TWIST_ROUNDS : ROUNDS; }

  // Current-format fallback (fallback-day.js) can schedule Reaction Tap on a date that is not in DAYS.
  function fbOn(key) { return !!(root.FallbackDay && typeof root.FallbackDay.game === "function" && root.FallbackDay.game(key) === "reaction"); }
  // Friday 2026-12-25 is Path Recall alone. Saturday 2026-12-26 is Reaction Tap alone. Saturday 2027-01-02 is Reaction Tap alone.
  function on(key) { if (key === "2026-12-25" || key === "2027-01-01") return false; return DAYS.indexOf(key) >= 0 || fbOn(key); }
  // Riddle days pass env.gamePts (for example 750): every round's points scale by gamePts / 1,000 (250/375/375 -> 187.5/281.25/281.25).
  // Any other day has no gamePts and keeps the full 1,000.
  const FULL = 1000;
  function scaleOf(env) { const g = Number(env && env.gamePts); return g > 0 && g < FULL ? g / FULL : 1; }
  function roundPts(env, index) { return ROUNDS[index].pts * scaleOf(env); }
  function onEpoch(day) { return on(new Date(day * 864e5).toISOString().slice(0, 10)); }
  function dayPlan(key) {
    if (!on(key)) return null;
    const rounds = roundsFor(key).map(r => r.pts);
    return { rounds: rounds, cap: rounds.reduce((a, b) => a + b, 0), dayTotal: null, hard: true };
  }
  function timingFor(key) {
    const id = DAY_TIMING[key] || "standard";
    return TIMING[id] || TIMING.standard;
  }
  function lifeFor(spec, timing) {
    const scale = (timing && timing.lifeScale) || 1;
    return Math.round(spec.life * scale);
  }
  function everyFor(spec, timing) {
    const scale = timing && timing.everyScale != null ? timing.everyScale : 1;
    return Math.round(spec.every * scale);
  }
  // Remaining-life fraction k (1 at spawn, 0 at expiry) → visible diameter in px.
  function visualSize(size, k) {
    const remain = Math.max(0, Math.min(1, Number(k) || 0));
    return Math.max(VIS_FLOOR, size * (VIS_MIN + (1 - VIS_MIN) * remain));
  }
  function hitSize(size) {
    return Math.max(MIN_TOUCH, Number(size) || 0);
  }
  function driftFor(key) {
    const id = DAY_DRIFT[key];
    return id ? (DRIFT[id] || null) : null;
  }
  function driftOn(key) { return !!driftFor(key); }
  function introFor(key) { return driftOn(key) ? DRIFT_INTRO : INTRO; }
  function driftSpeedFor(index, kind, drift) {
    if (!drift) return 0;
    const arr = kind === "bad" ? drift.decoySpeeds : drift.speeds;
    return Number(arr && arr[index]) || 0;
  }
  function hitSizeFor(circle, drift) {
    const base = hitSize(circle && circle.size);
    if (drift && circle && circle.kind === "good" && (Number(circle.speed) || 0) > 0) {
      return base + (Number(drift.touchSlop) || 0);
    }
    return base;
  }
  // Elastic reflection along one axis, closed-form in elapsed seconds so motion is frame-rate independent
  // and circles never drift outside [min, max].
  function bounceAxis(p0, v, dtSec, min, max) {
    const clamped = Math.max(min, Math.min(max, p0));
    const span = max - min;
    if (span <= 0 || !v || dtSec <= 0) return clamped;
    const period = 2 * span;
    let m = (((clamped - min) + v * dtSec) % period + period) % period;
    if (m > span) m = period - m;
    return min + m;
  }
  function posAt(circle, ageMs, width, height, pad) {
    const dt = Math.max(0, Number(ageMs) || 0) / 1000;
    const r = pad != null ? pad : (circle.r != null ? circle.r : (Number(circle.size) || 0) / 2);
    const minX = Math.min(r, width / 2);
    const maxX = Math.max(minX, width - minX);
    const minY = Math.min(r, height / 2);
    const maxY = Math.max(minY, height - minY);
    return {
      x: bounceAxis(circle.x, circle.vx || 0, dt, minX, maxX),
      y: bounceAxis(circle.y, circle.vy || 0, dt, minY, maxY)
    };
  }
  function playFor(key) {
    const plan = dayPlan(key);
    if (!plan) return null;
    const timing = timingFor(key);
    return {
      key: key,
      rounds: roundsFor(key).map(r => Object.assign({}, r, { life: lifeFor(r, timing), every: r.every == null ? null : everyFor(r, timing) })),
      cap: plan.cap,
      dayTotal: null,
      timing: timing.id
    };
  }
  function scoreRound(hits, targets, reds, pts) {
    const t = targets > 0 ? targets : 1;
    const h = Math.max(0, Math.min(t, Number(hits) || 0));
    const penalty = 0.1 * pts * Math.max(0, Number(reds) || 0);
    return Math.max(0, (h / t) * pts - penalty);
  }
  function scoreTotal(parts) {
    let n = 0;
    for (let i = 0; i < parts.length; i++) n += Number(parts[i]) || 0;
    return Math.round(n);
  }

  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function rngFor(seed, name) { return mulberry32(xmur3(String(seed) + "|" + name)()); }

  function twistBurstLife(spec, kind, step) {
    if (kind !== "good") return spec.life;
    if (step === "bbb" || step === "bbr") return spec.life + (spec.tripleLifeBonus || TRIPLE_LIFE_BONUS);
    if (step === "bb" || step === "br") return spec.life + (spec.pairLifeBonus || PAIR_LIFE_BONUS);
    return spec.life;
  }
  function twistBurstGap(spec, step) {
    if (step === "bbb" || step === "bbr") return spec.tripleGap || spec.pairGap || PAIR_GAP;
    return spec.pairGap || PAIR_GAP;
  }
  function twistSpawns(spec) {
    const out = [];
    let t = LEAD_MS;
    const seq = spec.seq || [];
    const clear = spec.clear != null ? spec.clear : SINGLE_CLEAR;
    seq.forEach((step, i) => {
      const burst = TWIST_BURST[step];
      if (burst) {
        const gap = twistBurstGap(spec, step);
        burst.forEach((kind, n) => {
          out.push({ kind: kind, at: t + n * gap, life: twistBurstLife(spec, kind, step), pair: step });
        });
        const last = out[out.length - 1];
        t = last.at + last.life + clear;
      } else {
        out.push({ kind: step, at: t, life: spec.life, pair: null });
        const next = seq[i + 1];
        if (next && TWIST_BURST[next]) t = t + spec.life + clear;
        else t = t + (spec.every || (spec.life + clear));
      }
    });
    return out;
  }
  function placeCircles(spawns, spec, w, h, rng, pairGap) {
    const placed = [];
    const rad = spec.size / 2;
    const hit = hitSize(spec.size);
    spawns.forEach(s => {
      let best = null;
      let bestClash = Infinity;
      let bestDist = -1;
      for (let attempt = 0; attempt < 96; attempt++) {
        const x = rad + rng() * (w - spec.size);
        const y = rad + rng() * (h - spec.size);
        let clash = 0;
        let nearest = Infinity;
        for (let p = 0; p < placed.length; p++) {
          const other = placed[p];
          const overlaps = s.at < other.at + other.life && other.at < s.at + s.life;
          if (!overlaps) continue;
          const dist = Math.hypot(other.x - x, other.y - y);
          const need = pairGap ? (hit / 2 + hitSize(other.size) / 2 + 44) : (rad + other.r + 8);
          if (dist < need) clash += need - dist;
          if (dist < nearest) nearest = dist;
        }
        if (clash < bestClash || (clash === bestClash && nearest > bestDist)) {
          bestClash = clash;
          bestDist = nearest;
          best = { x: x, y: y };
        }
        if (clash === 0 && (!pairGap || nearest >= hit + 52 || nearest === Infinity)) break;
      }
      placed.push({
        kind: s.kind, at: s.at, life: s.life, size: spec.size, r: rad,
        x: best.x, y: best.y, pair: s.pair || null
      });
    });
    return placed;
  }
  function planRound(seed, index, width, height, timing, drift, day) {
    const twist = twistOn(day);
    const spec = (twist ? TWIST_ROUNDS : ROUNDS)[index];
    if (!spec) return null;
    const usedTiming = timing || TIMING.standard;
    const life = lifeFor(spec, usedTiming);
    const every = spec.every == null ? null : everyFor(spec, usedTiming);
    const w = Math.max(spec.size, Number(width) || 340);
    const h = Math.max(spec.size, Number(height) || 280);
    const rad = spec.size / 2;
    const rng = rngFor(seed, "round" + index);
    if (twist) {
      const spawns = twistSpawns(spec);
      const placed = placeCircles(spawns, spec, w, h, rng, true);
      return { index: index, spec: spec, width: w, height: h, life: life, every: every, timing: usedTiming.id, drift: null, twist: true, circles: placed };
    }
    const total = spec.targets + spec.decoys;
    // Same cadence as the practice Page: decoys take evenly spaced slots,
    // and the first two circles are never red.
    const redSlots = new Set();
    while (redSlots.size < spec.decoys) redSlots.add(2 + Math.floor(rng() * Math.max(1, total - 2)));
    const spawns = [];
    for (let i = 0; i < total; i++) {
      spawns.push({ kind: redSlots.has(i) ? "bad" : "good", at: LEAD_MS + i * every });
    }
    const placed = [];
    spawns.forEach(s => {
      let best = null;
      let bestClash = Infinity;
      for (let attempt = 0; attempt < 48; attempt++) {
        const x = rad + rng() * (w - spec.size);
        const y = rad + rng() * (h - spec.size);
        let clash = 0;
        for (let p = 0; p < placed.length; p++) {
          const other = placed[p];
          const overlaps = s.at < other.at + life && other.at < s.at + life;
          if (!overlaps) continue;
          const dist = Math.hypot(other.x - x, other.y - y);
          const need = rad + other.r + 8;
          if (dist < need) clash += need - dist;
        }
        if (clash < bestClash) { bestClash = clash; best = { x: x, y: y }; }
        if (clash === 0) break;
      }
      placed.push({
        kind: s.kind, at: s.at, life: life, size: spec.size, r: rad,
        x: best.x, y: best.y
      });
    });
    if (drift) {
      const drng = rngFor(seed, "drift" + index);
      const blueSpeed = driftSpeedFor(index, "good", drift);
      const decoySpeed = driftSpeedFor(index, "bad", drift);
      const cross = !!(drift.crossDecoys && drift.crossDecoys[index]);
      const bluePad = (hitSize(spec.size) + (blueSpeed > 0 ? (Number(drift.touchSlop) || 0) : 0)) / 2;
      const decoyPad = hitSize(spec.size) / 2;
      // Assign straight-line velocities to all blue targets first (and to red decoys if not crossing).
      for (let i = 0; i < placed.length; i++) {
        const c = placed[i];
        const spd = c.kind === "bad" ? decoySpeed : blueSpeed;
        if (spd <= 0) {
          c.vx = 0; c.vy = 0; c.speed = 0;
        } else if (c.kind === "good" || !cross) {
          const ang = drng() * Math.PI * 2;
          c.vx = Math.cos(ang) * spd;
          c.vy = Math.sin(ang) * spd;
          c.speed = spd;
          // Ensure initial spawn stays inside the hit-box bounce margin.
          const pad = c.kind === "good" ? bluePad : decoyPad;
          c.x = Math.max(Math.min(pad, w / 2), Math.min(Math.max(Math.min(pad, w / 2), w - pad), c.x));
          c.y = Math.max(Math.min(pad, h / 2), Math.min(Math.max(Math.min(pad, h / 2), h - pad), c.y));
        }
      }
      // Round 3 arcade twist: aim each red decoy across the path of an overlapping blue target.
      if (cross && decoySpeed > 0) {
        for (let i = 0; i < placed.length; i++) {
          const d = placed[i];
          if (d.kind !== "bad") continue;
          let targetIdx = -1;
          let bestScore = Infinity;
          for (let j = 0; j < placed.length; j++) {
            const b = placed[j];
            if (b.kind !== "good") continue;
            const ovStart = Math.max(d.at, b.at);
            const ovEnd = Math.min(d.at + d.life, b.at + b.life);
            if (ovEnd <= ovStart) continue;
            // Prefer an upcoming blue target so the red decoy sweeps across its path as it appears.
            const upcoming = b.at > d.at ? 0 : 10000;
            const gap = Math.abs(b.at - d.at);
            if (upcoming + gap < bestScore) { bestScore = upcoming + gap; targetIdx = j; }
          }
          if (targetIdx >= 0) {
            const b = placed[targetIdx];
            const ovStart = Math.max(d.at, b.at);
            const ovEnd = Math.min(d.at + d.life, b.at + b.life);
            const tCross = (ovStart + ovEnd) / 2;
            const bp = posAt(b, tCross - b.at, w, h, bluePad);
            const travel = decoySpeed * Math.max(0.08, (tCross - d.at) / 1000);
            const bAng = Math.atan2(b.vy || 0, b.vx || 1);
            const minX = Math.min(decoyPad, w / 2), maxX = Math.max(minX, w - minX);
            const minY = Math.min(decoyPad, h / 2), maxY = Math.max(minY, h - minY);
            let chosen = null;
            for (let attempt = 0; attempt < 24; attempt++) {
              const side = attempt % 2 === 0 ? 1 : -1;
              const crossAng = bAng + side * (Math.PI / 3 + drng() * (Math.PI / 3));
              const sx = bp.x - Math.cos(crossAng) * travel;
              const sy = bp.y - Math.sin(crossAng) * travel;
              if (sx < minX || sx > maxX || sy < minY || sy > maxY) continue;
              let clashes = false;
              for (let p = 0; p < placed.length; p++) {
                if (p === i) continue;
                const other = placed[p];
                if (d.at < other.at || d.at >= other.at + other.life) continue;
                const op = posAt(other, d.at - other.at, w, h, other.kind === "good" ? bluePad : decoyPad);
                if (Math.hypot(op.x - sx, op.y - sy) < decoyPad + (other.kind === "good" ? bluePad : decoyPad) + 8) {
                  clashes = true; break;
                }
              }
              if (!clashes) { chosen = { x: sx, y: sy }; break; }
            }
            if (chosen) { d.x = chosen.x; d.y = chosen.y; }
            const dx = bp.x - d.x, dy = bp.y - d.y;
            const dist = Math.hypot(dx, dy);
            const ang = dist > 1 ? Math.atan2(dy, dx) : drng() * Math.PI * 2;
            d.vx = Math.cos(ang) * decoySpeed;
            d.vy = Math.sin(ang) * decoySpeed;
            d.speed = decoySpeed;
            d.crosses = targetIdx;
          } else {
            const ang = drng() * Math.PI * 2;
            d.vx = Math.cos(ang) * decoySpeed;
            d.vy = Math.sin(ang) * decoySpeed;
            d.speed = decoySpeed;
          }
        }
      }
    }
    return { index: index, spec: spec, width: w, height: h, life: life, every: every, timing: usedTiming.id, drift: drift ? drift.id : null, circles: placed };
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // Play clock: performance.now() that stands still while the page is hidden (app switch, lock
  // screen, another tab) and skips any long freeze where the browser suspended the page without
  // an event. Circles never spawn or expire while the player cannot see them.
  const FREEZE_MS = 1000;
  function rawNow() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
  function pageHidden() { return typeof document !== "undefined" && document.visibilityState === "hidden"; }
  function makeClock() {
    let off = 0, hidAt = null, last = rawNow();
    if (pageHidden()) hidAt = last;
    function sync() {
      const t = rawNow();
      if (pageHidden()) { if (hidAt == null) hidAt = t; }
      else if (hidAt != null) { off += t - hidAt; hidAt = null; }
      last = t;
    }
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", sync);
    return {
      now() {
        const t = rawNow();
        if (hidAt != null) { if (pageHidden()) return hidAt - off; sync(); return t - off; }
        if (pageHidden()) { sync(); return t - off; }
        if (t - last > FREEZE_MS) off += t - last - 50;
        last = t;
        return t - off;
      },
      paused() { return hidAt != null || pageHidden(); },
      stop() { if (typeof document !== "undefined" && document.removeEventListener) document.removeEventListener("visibilitychange", sync); }
    };
  }
  // A wait that only counts time the page is visible.
  function playSleep(clock, ms) {
    const end = clock.now() + ms;
    return new Promise(res => {
      const check = () => {
        const left = end - clock.now();
        if (left <= 0) { res(); return; }
        setTimeout(check, Math.min(100, Math.max(16, left)));
      };
      setTimeout(check, Math.min(100, Math.max(16, ms)));
    });
  }
  // One frame later, or 100 ms later if the browser stops delivering frames (some in-app browsers and
  // WebViews). Gameplay clocks must never depend on requestAnimationFrame alone.
  function nextFrame(fn) {
    let called = false, timer = 0;
    const go = () => { if (called) return; called = true; clearTimeout(timer); fn(); };
    timer = setTimeout(go, 100);
    try { return requestAnimationFrame(go); } catch (e) { return 0; }
  }
  function reducedMotion() {
    try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (e) { return false; }
  }
  function node(tag, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }
  function connected(el) { return !!(el && el.isConnected !== false); }
  function showToast(text) {
    if (typeof document === "undefined") return;
    const el = node("div", "toast rt-toast" + (reducedMotion() ? " rt-still" : ""));
    el.setAttribute("role", "status");
    el.textContent = text;
    document.body.append(el);
    setTimeout(() => { if (el.isConnected) el.classList.add("out"); }, 1000);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 1400);
  }
  function bindTap(el, fn) {
    const pending = [];
    const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
    const onPointer = ev => { pending.push(now()); fn(ev); };
    const onClick = ev => {
      const t = now();
      const i = pending.findIndex(at => t - at < 350);
      if (i >= 0) { pending.splice(i, 1); if (ev && ev.preventDefault) ev.preventDefault(); return; }
      fn(ev);
    };
    el.addEventListener("pointerdown", onPointer);
    el.addEventListener("click", onClick);
    return () => { el.removeEventListener("pointerdown", onPointer); el.removeEventListener("click", onClick); };
  }

  async function howto(env) {
    if (env && env.skipHowto) return null; // first-time intro card (or an already-seen one) covers the rules
    const body = env.screen(env.tr("Reaction Tap"), env.tr("Up to {0} points", Math.round(FULL * scaleOf(env)).toLocaleString("en-US")));
    const p = node("p", "prompt");
    p.textContent = HOW.map(line => env.tr(line)).join(" ");
    body.append(p);
    if (env.scheduleFit) env.scheduleFit();
    await new Promise(res => env.nextBtn(env.actionBar(body), env.tr("Start"), res));
    return body;
  }

  async function countdown(box, clock) {
    const count = node("div", "rt-count");
    count.setAttribute("aria-live", "polite");
    box.append(count);
    for (const n of ["3", "2", "1"]) {
      if (!connected(box)) return;
      count.textContent = n;
      await (clock ? playSleep(clock, 600) : sleep(600));
    }
    count.remove();
  }

  function openPlay(env) {
    const body = env.screen(env.tr("Reaction Tap"), env.tr("Round {0} of 3 · {1} pts", "1", String(Math.round(roundPts(env, 0)))));
    const arena = node("div", "rt-arena");
    arena.setAttribute("role", "application");
    arena.setAttribute("aria-label", env.tr("Reaction Tap"));
    const status = node("div", "rt-status");
    status.textContent = env.tr("Tap the blue circles.");
    body.append(arena, status);
    if (env.scheduleFit) env.scheduleFit();
    return { body: body, arena: arena, status: status };
  }

  function setRoundHead(env, index) {
    const sub = document.querySelector(".game-head .muted");
    const spec = ROUNDS[index];
    if (sub) sub.textContent = env.tr("Round {0} of 3 · {1} pts", String(index + 1), String(Math.round(roundPts(env, index))));
  }

  async function playRound(env, ui, index, seed, clockIn) {
    const clock = clockIn || makeClock();
    const spec = roundsFor(env && env.day)[index];
    setRoundHead(env, index);
    const arena = ui.arena;
    if (!connected(arena)) return { hits: 0, reds: 0, raw: 0 };
    await new Promise(r => nextFrame(() => nextFrame(r)));
    const width = arena.clientWidth || arena.getBoundingClientRect().width || 340;
    const height = arena.clientHeight || arena.getBoundingClientRect().height || 280;
    const drift = driftFor(env && env.day);
    const plan = planRound(seed, index, width, height, timingFor(env && env.day), drift, env && env.day);
    const liveSpec = plan.spec || spec;
    // Re-measured every frame: rotating the phone or the address bar resizing the arena moves
    // the circles with it, so none end up clipped outside the arena.
    let curW = width, curH = height;
    const measure = () => {
      const w = arena.clientWidth, h = arena.clientHeight;
      if (w > 0 && h > 0) { curW = w; curH = h; }
    };
    arena.setAttribute("data-rt-round", String(index + 1));
    arena.setAttribute("data-rt-targets", String(liveSpec.targets));
    arena.setAttribute("data-rt-decoys", String(liveSpec.decoys));
    arena.setAttribute("data-rt-drift", drift ? drift.id : "");
    arena.setAttribute("data-rt-speed", String(driftSpeedFor(index, "good", drift)));
    let hits = 0;
    let reds = 0;
    const live = [];
    const started = clock.now();
    let spawned = 0;
    let frame = 0;
    let finishAt = plan.circles.reduce((m, c) => Math.max(m, c.at + c.life), 0) + 40;

    function report() {
      if (!env.onRound) return;
      const soFar = env._rtParts ? env._rtParts.slice() : [];
      soFar[index] = scoreRound(hits, liveSpec.targets, reds, roundPts(env, index));
      let sum = 0;
      for (let i = 0; i < soFar.length; i++) sum += Number(soFar[i]) || 0;
      env.onRound(sum);
    }
    function place(dot, remain, age) {
      const hit = hitSizeFor(dot, drift);
      const vis = visualSize(dot.size, remain);
      const half = hit / 2;
      const p = dot.speed > 0 ? posAt(dot, age || 0, plan.width, plan.height, half) : dot;
      const x = Math.max(half, Math.min(curW - half, p.x * (curW / plan.width)));
      const y = Math.max(half, Math.min(curH - half, p.y * (curH / plan.height)));
      // The button stays at full size (+ small touch slop on drifting blue targets) so the tap target
      // stays fair on 360-375px phones. Only the inner disc shrinks, down to 35% like the practice Page.
      dot.el.style.width = hit + "px";
      dot.el.style.height = hit + "px";
      if (dot.speed > 0) {
        dot.el.style.left = "0px";
        dot.el.style.top = "0px";
        dot.el.style.transform = "translate3d(" + (x - half).toFixed(2) + "px," + (y - half).toFixed(2) + "px,0)";
      } else {
        dot.el.style.left = (x - half) + "px";
        dot.el.style.top = (y - half) + "px";
      }
      if (dot.vis) {
        dot.vis.style.width = vis + "px";
        dot.vis.style.height = vis + "px";
        dot.vis.style.opacity = String(0.55 + 0.45 * Math.max(0, Math.min(1, remain)));
      }
    }
    function take(dot, kind) {
      if (!dot || dot.done) return;
      dot.done = true;
      dot.el.dataset.hit = "1";
      dot.el.disabled = true;
      if (kind === "bad") { reds++; dot.el.classList.add("rt-no"); ui.status.textContent = env.tr("Red circle. That costs points."); }
      else { hits++; dot.el.classList.add("rt-yes"); }
      report();
      setTimeout(() => { if (dot.el.parentNode) dot.el.remove(); }, 120);
    }

    let stopped = false;
    await new Promise(res => {
      const done = () => { if (stopped) return; stopped = true; if (frame && typeof cancelAnimationFrame === "function") try { cancelAnimationFrame(frame); } catch (e) {} res(); };
      const step = () => {
        if (stopped || !connected(arena)) { done(); return; }
        if (clock.paused()) { frame = nextFrame(step); return; }
        const t = clock.now() - started;
        measure();
        while (spawned < plan.circles.length && plan.circles[spawned].at <= t) {
          const c = plan.circles[spawned++];
          const el = node("button", "rt-dot");
          el.type = "button";
          el.dataset.kind = c.kind;
          el.dataset.rt = "live";
          el.setAttribute("aria-label", c.kind === "bad" ? env.tr("Red circle. Don't tap.") : env.tr("Blue circle. Tap."));
          const vis = node("span", "rt-dot-vis");
          vis.setAttribute("aria-hidden", "true");
          el.append(vis);
          // A circle drawn late (slow phone, busy frame) still gets its whole lifetime on screen.
          const bornAt = Math.max(c.at, t);
          if (bornAt + c.life + 40 > finishAt) finishAt = bornAt + c.life + 40;
          const dot = { el: el, vis: vis, x: c.x, y: c.y, vx: c.vx || 0, vy: c.vy || 0, speed: c.speed || 0, r: c.r, size: c.size, at: bornAt, life: c.life, kind: c.kind, done: false };
          if (dot.speed > 0) el.style.willChange = "transform";
          place(dot, 1, 0);
          const off = bindTap(el, ev => {
            if (ev && ev.preventDefault) ev.preventDefault();
            if (ev && ev.stopPropagation) ev.stopPropagation();
            take(dot, c.kind);
          });
          el.addEventListener("keydown", ev => {
            if (ev.key !== "Enter" && ev.key !== " ") return;
            ev.preventDefault();
            take(dot, c.kind);
          });
          dot.off = off;
          arena.append(el);
          live.push(dot);
        }
        for (let i = 0; i < live.length; i++) {
          const dot = live[i];
          if (dot.done) continue;
          const age = t - dot.at;
          const remain = age >= dot.life ? 0 : 1 - age / dot.life;
          if (remain <= 0) { dot.done = true; if (dot.off) dot.off(); dot.el.remove(); }
          else place(dot, remain, age);
        }
        if (t >= finishAt && spawned >= plan.circles.length) { done(); return; }
        frame = nextFrame(step);
      };
      frame = nextFrame(step);
    });
    if (!clockIn) clock.stop();
    live.forEach(dot => { if (dot.off) dot.off(); });
    arena.querySelectorAll(".rt-dot").forEach(el => el.remove());
    const raw = scoreRound(hits, liveSpec.targets, reds, roundPts(env, index));
    return { hits: hits, reds: reds, raw: raw, targets: liveSpec.targets };
  }

  function toastLine(env, index, result) {
    const shown = Math.round(result.raw);
    if (result.reds > 0) return env.tr("Round {0} · {1} of {2} · red {3} · +{4}", String(index + 1), String(result.hits), String(result.targets), String(result.reds), String(shown));
    return env.tr("Round {0} · {1} of {2} · +{3}", String(index + 1), String(result.hits), String(result.targets), String(shown));
  }

  async function run(env) {
    try { return await runInner(env); }
    catch (err) {
      try { if (typeof console !== "undefined" && console.error) console.error("ReactionTap.run", err); } catch (e) {}
      if (env && typeof env.onError === "function") env.onError(err);
      throw err;
    }
  }
  async function runInner(env) {
    const seed = String((env && env.seed) || ("reaction|" + ((env && env.day) || DAY)));
    env._rtParts = [];
    await howto(env);
    if (typeof document !== "undefined" && !document.querySelector(".game-body")) return 0;
    const ui = openPlay(env);
    const parts = [];
    const log = [];
    const clock = makeClock();
    try {
    for (let i = 0; i < ROUNDS.length; i++) {
      if (!connected(ui.body)) return scoreTotal(parts);
      setRoundHead(env, i);
      await countdown(ui.arena, clock);
      if (!connected(ui.body)) return scoreTotal(parts);
      ui.status.textContent = env.tr("Tap the blue circles.");
      const result = await playRound(env, ui, i, seed, clock);
      parts[i] = result.raw;
      env._rtParts = parts.slice();
      log.push(result.hits + "/" + result.targets + "/" + result.reds);
      if (env.onRound) env.onRound(parts.reduce((a, b) => a + (Number(b) || 0), 0));
      const line = toastLine(env, i, result);
      ui.status.textContent = line;
      showToast(line);
      if (i < ROUNDS.length - 1) await playSleep(clock, 1100);
    }
    } finally { clock.stop(); }
    const total = scoreTotal(parts);
    ui.arena.remove();
    ui.status.textContent = env.tr("Reaction Tap · +{0}", String(total));
    if (env.onDone && connected(ui.body)) env.onDone(total, log.join("|"), ui.body);
    return total;
  }

  const api = {
    DAY: DAY, DAYS: DAYS, ROUNDS: ROUNDS, MIN_TOUCH: MIN_TOUCH,
    LEAD_MS: LEAD_MS, VIS_MIN: VIS_MIN, VIS_FLOOR: VIS_FLOOR,
    TIMING: TIMING, DAY_TIMING: DAY_TIMING,
    DRIFT: DRIFT, DAY_DRIFT: DAY_DRIFT, DRIFT_INTRO: DRIFT_INTRO,
    HOW: HOW, HOW_ES: HOW_ES, INTRO: INTRO,
    TWIST_ROUNDS: TWIST_ROUNDS, PAIR_GAP: PAIR_GAP, PAIR_LIFE_BONUS: PAIR_LIFE_BONUS,
    TRIPLE_LIFE_BONUS: TRIPLE_LIFE_BONUS, TWIST_BURST: TWIST_BURST,
    twistOn: twistOn, roundsFor: roundsFor, twistSpawns: twistSpawns,
    on: on, onEpoch: onEpoch, dayPlan: dayPlan, playFor: playFor, scaleOf: scaleOf, roundPts: roundPts,
    timingFor: timingFor, driftFor: driftFor, driftOn: driftOn, driftSpeedFor: driftSpeedFor, introFor: introFor,
    lifeFor: lifeFor, everyFor: everyFor, visualSize: visualSize, hitSize: hitSize, hitSizeFor: hitSizeFor,
    bounceAxis: bounceAxis, posAt: posAt,
    scoreRound: scoreRound, scoreTotal: scoreTotal,
    rngFor: rngFor, planRound: planRound, makeClock: makeClock, run: run
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ReactionTap = api;
})(typeof window !== "undefined" ? window : globalThis);

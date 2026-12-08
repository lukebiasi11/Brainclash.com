/* Memory Match, a 4x4 flip-the-cards memory game for slot 5.
   8 pairs of bold object icons, face down. Every player gets the same board:
   the deal is seeded by the date ("memorymatch|YYYY-MM-DD").
   Flow: the board is shown face up for PEEK_MS (1.5 s), then flipped. The
   60-second clock starts when the cards flip down. Tap two cards. A match
   stays up. A miss flips back after MISS_MS (700 ms).

   SCORING (clamped 0-1,000, the category is worth 1,000, the day stays 5,000):
     pairs      = 100 x pairs found                       (max 800)
     timeBonus  = only if all 8 pairs are found:
                  200 x min(1, timeLeft / (60 s - 15 s))   (max 200)
                  i.e. proportional to time left, and full 200 when the board
                  is cleared with 45 s or more left (a fast perfect game).
     misses     = 15 x max(0, mismatched turns - 4)       (first 4 are free)
     score      = clamp(pairs + timeBonus - misses, 0, 1000)
   A perfect fast game (8 pairs, 4 or fewer misses, done in 15 s) is 1,000.
   The score can never go below 0.

   SLOT-5 SCHEDULE. Add dates to DAYS to play Memory Match on another day.
   Leave a date in the list after it has been played so stored results keep
   the Memory Match name. */
(function (root) {
  "use strict";
  const DAYS = ["2026-12-01", "2026-12-05", "2026-12-09"];
  const NAME = "Memory Match";
  const PAIRS = 8;
  const COLS = 4;
  const TIME_MS = 60000;
  const PEEK_MS = 1500;
  const PEEK_LEAD_MS = 450;
  const MISS_MS = 700;
  const MATCH_MS = 260;
  const PAIR_PTS = 100;
  const TIME_BONUS = 200;
  const FULL_BONUS_MS = 15000; // clear the board inside 15 s for the whole 200
  const FREE_MISSES = 4;
  const MISS_COST = 15;
  const CAP = 1000;
  const REVEAL_MS = 1600;
  const URGENT_S = 10; // the timer may pulse gently only in the last 10 seconds
  const TAP_DEBOUNCE_MS = 120;

  // One theme: everyday objects. Bold, colorful, easy to tell apart on a phone.
  const ICONS = [
    { id: "guitar", e: "🎸", c: "#E8582A" },
    { id: "rocket", e: "🚀", c: "#1F2C7A" },
    { id: "pizza", e: "🍕", c: "#F2C230" },
    { id: "balloon", e: "🎈", c: "#D7263D" },
    { id: "key", e: "🔑", c: "#C98A0B" },
    { id: "gem", e: "💎", c: "#1E88E5" },
    { id: "cactus", e: "🌵", c: "#0E7A3E" },
    { id: "melon", e: "🍉", c: "#E0457B" },
    { id: "dice", e: "🎲", c: "#B3122E" },
    { id: "magnet", e: "🧲", c: "#7B1FA2" },
    { id: "hat", e: "🎩", c: "#120B2E" },
    { id: "clock", e: "⏰", c: "#FF7A00" }
  ];
  const HOW = [
    "16 cards hide 8 pairs. All cards show for 1.5 seconds, then flip over.",
    "Tap two cards to find a pair. You have 60 seconds.",
    "Each pair is 100 points. Clear the board to earn up to 200 more for time left. After 4 free misses, each miss costs 15."
  ];
  const HOW_ES = [
    "16 cartas esconden 8 parejas. Todas se muestran 1.5 segundos y luego se voltean.",
    "Toca dos cartas para encontrar una pareja. Tienes 60 segundos.",
    "Cada pareja vale 100 puntos. Si limpias el tablero, ganas hasta 200 más por el tiempo que te sobre. Después de 4 fallos gratis, cada fallo resta 15."
  ];
  // Peek callout for the intro card (Luke, Nov 30: the 1.5 s peek must stand out in EN and ES).
  const PEEK_HEAD = "Heads up:";
  const PEEK_HEAD_ES = "Atención:";
  const PEEK_LINE = "you get 1.5 seconds to see every card before they flip. Memorize fast!";
  const PEEK_LINE_ES = "tienes 1.5 segundos para ver todas las cartas antes de que se volteen. ¡Memoriza rápido!";
  const INTRO = "16 face-down cards hide 8 pairs. You get a 1.5-second peek at the whole board, then the cards flip and the 60-second clock starts. Tap two cards at a time. Each pair is 100 points. Clear the board to earn up to 200 more for time left. Your first 4 misses are free; after that each miss costs 15. Up to 1,000 points.";
  const INTRO_ES = "16 cartas boca abajo esconden 8 parejas. Verás todo el tablero 1.5 segundos; luego las cartas se voltean y empieza el reloj de 60 segundos. Toca dos cartas a la vez. Cada pareja vale 100 puntos. Si limpias el tablero, ganas hasta 200 más por el tiempo que te sobre. Tus primeros 4 fallos son gratis; después, cada fallo resta 15. Hasta 1,000 puntos.";

  function on(key) { return DAYS.indexOf(key) >= 0; }
  function onEpoch(day) { return on(new Date(day * 864e5).toISOString().slice(0, 10)); }
  function dayPlan(key) {
    if (!on(key)) return null;
    return { cap: CAP, dayTotal: null, pairs: PAIRS, time: TIME_MS };
  }

  // Deterministic deal. Same seed, same board for everyone.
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
  function deal(seed) {
    const rnd = rngFor(seed);
    const picks = shuffle(ICONS, rnd).slice(0, PAIRS);
    const cards = [];
    picks.forEach(p => { cards.push(p.id); cards.push(p.id); });
    // Re-deal (still seeded) until no pair sits side by side or stacked, so the board is never a giveaway.
    let out = shuffle(cards, rnd);
    for (let n = 0; n < 200 && hasNeighbourPair(out); n++) out = shuffle(cards, rnd);
    return out;
  }
  function hasNeighbourPair(cards) {
    for (let i = 0; i < cards.length; i++) {
      if (i % COLS < COLS - 1 && cards[i] === cards[i + 1]) return true;
      if (i + COLS < cards.length && cards[i] === cards[i + COLS]) return true;
    }
    return false;
  }
  function seedFor(key) { return "memorymatch|" + key; }
  function playFor(key) {
    const plan = dayPlan(key);
    if (!plan) return null;
    return { key: key, cap: plan.cap, dayTotal: null, cards: deal(seedFor(key)), time: TIME_MS };
  }
  function iconOf(id) { return ICONS.find(x => x.id === id) || null; }

  function clampScore(n) { return Math.max(0, Math.min(CAP, Math.round(Number(n) || 0))); }
  function timeBonus(leftMs, allFound) {
    if (!allFound) return 0;
    const left = Math.max(0, Math.min(TIME_MS, Number(leftMs) || 0));
    return Math.round(Math.min(1, left / (TIME_MS - FULL_BONUS_MS)) * TIME_BONUS);
  }
  function missPenalty(misses) { return Math.max(0, (Number(misses) || 0) - FREE_MISSES) * MISS_COST; }
  function scoreOf(pairs, misses, leftMs, allFound) {
    const p = Math.max(0, Math.min(PAIRS, Number(pairs) || 0));
    return clampScore(p * PAIR_PTS + timeBonus(leftMs, !!allFound && p >= PAIRS) - missPenalty(misses));
  }

  // Pure turn logic, shared by the UI and the tests.
  // state: { cards, up:[idx], matched:Set-like array, busy, ended, misses, moves }
  function canFlip(state, i) {
    if (!state || state.ended || state.busy || state.peeking) return false;
    if (i < 0 || i >= state.cards.length) return false;
    if (state.matched.indexOf(i) >= 0) return false;
    if (state.up.indexOf(i) >= 0) return false;
    if (state.up.length >= 2) return false;
    return true;
  }
  function flip(state, i) {
    if (!canFlip(state, i)) return { kind: "ignored" };
    state.up.push(i);
    if (state.up.length < 2) return { kind: "first", i: i };
    state.moves += 1;
    const a = state.up[0], b = state.up[1];
    if (state.cards[a] === state.cards[b]) {
      state.matched.push(a, b);
      return { kind: "match", a: a, b: b, done: state.matched.length >= state.cards.length };
    }
    state.misses += 1;
    state.busy = true;
    return { kind: "miss", a: a, b: b };
  }
  function settle(state) { state.up = []; state.busy = false; }
  function newState(cards) {
    return { cards: cards.slice(), up: [], matched: [], busy: false, peeking: false, ended: false, misses: 0, moves: 0 };
  }

  function node(tag, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }
  function nowMs() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
  // Like setTimeout, but only time the page is visible counts (and a silent freeze counts as at
  // most 200 ms). Used for "Get ready" and the 1.5 s peek, so switching apps or locking the phone
  // never uses up the peek before the player has seen the board.
  function visibleTimeout(ms, fn) {
    let left = ms, last = nowMs();
    const hidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";
    const tick = () => {
      const t = nowMs();
      if (!hidden()) left -= Math.min(200, Math.max(0, t - last));
      last = t;
      if (left <= 0) { fn(); return; }
      setTimeout(tick, Math.min(50, Math.max(16, left)));
    };
    setTimeout(tick, Math.min(50, Math.max(16, ms)));
  }
  function connected(el) { return !!(el && el.isConnected !== false); }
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

  function play(env) {
    return new Promise(resolve => {
      const tr = env.tr || (s => s);
      const body = env.screen(tr(NAME), tr("Find 8 pairs · 60 seconds"));
      const box = node("div", "mm-play");
      const hud = node("div", "mm-hud");
      const pairsEl = node("div", "mm-chip mm-pairs");
      const movesEl = node("div", "mm-chip mm-moves");
      const timeEl = node("div", "mm-chip mm-time");
      const scoreEl = node("div", "mm-chip mm-score");
      const msgEl = node("div", "mm-msg");
      msgEl.setAttribute("aria-live", "polite");
      // The page header already shows the live category score; a standalone page can ask for it here too.
      hud.append(pairsEl, movesEl, timeEl);
      if (env.showScore) hud.append(scoreEl);
      const wrap = node("div", "mm-wrap");
      const grid = node("div", "mm-grid");
      grid.setAttribute("role", "grid");
      wrap.append(grid);
      box.append(hud, msgEl, wrap);
      body.append(box);

      const cards = deal(env.seed || seedFor(env.day));
      const state = newState(cards);
      state.left = TIME_MS;
      const els = [];
      let started = 0, raf = 0, missTimer = 0, lastTap = { i: -1, t: 0 };

      cards.forEach((id, i) => {
        const ico = iconOf(id);
        const b = node("button", "mm-card");
        b.type = "button";
        b.dataset.i = String(i);
        b.setAttribute("aria-label", tr("Card {0}", String(i + 1)));
        const inner = node("span", "mm-inner");
        const back = node("span", "mm-back");
        back.textContent = "⚡";
        const face = node("span", "mm-face");
        face.style.setProperty("--mm-c", ico ? ico.c : "#1F2C7A");
        const em = node("span", "mm-emoji");
        em.textContent = ico ? ico.e : "?";
        face.append(em);
        inner.append(back, face);
        b.append(inner);
        grid.append(b);
        els.push(b);
      });

      // One handler for touch, pen and mouse. pointerdown flips at once (snappy on phones);
      // the click that follows the same pointer is swallowed. Keyboard Enter/Space still clicks.
      let lastPointer = 0;
      grid.addEventListener("pointerdown", ev => {
        if (ev.button != null && ev.button > 0) return;
        const b = ev.target && ev.target.closest ? ev.target.closest(".mm-card") : null;
        if (!b) return;
        lastPointer = nowMs();
        if (ev.preventDefault) ev.preventDefault();
        onTap(Number(b.dataset.i));
      });
      grid.addEventListener("click", ev => {
        if (lastPointer && nowMs() - lastPointer < 800) return;
        const b = ev.target && ev.target.closest ? ev.target.closest(".mm-card") : null;
        if (b) onTap(Number(b.dataset.i));
      });

      function paint() {
        els.forEach((b, i) => {
          const showUp = state.peeking || state.ended || state.up.indexOf(i) >= 0 || state.matched.indexOf(i) >= 0;
          b.classList.toggle("up", showUp);
          b.classList.toggle("matched", state.matched.indexOf(i) >= 0);
          b.classList.toggle("missed-end", state.ended && state.matched.indexOf(i) < 0);
          b.setAttribute("aria-disabled", state.ended ? "true" : "false"); // not .disabled: Chrome greys disabled buttons out
        });
      }
      function liveScore() { return scoreOf(state.matched.length / 2, state.misses, state.left, false); }
      function finalScore() { return scoreOf(state.matched.length / 2, state.misses, state.left, state.matched.length >= cards.length); }
      function paintHud() {
        const pairs = state.matched.length / 2;
        pairsEl.textContent = tr("Pairs {0} of {1}", String(pairs), String(PAIRS));
        movesEl.textContent = tr("Moves {0}", String(state.moves));
        const secs = Math.max(0, Math.ceil(state.left / 1000));
        timeEl.textContent = secs + "s";
        // The only urgency effect: a gentle timer glow in the final 10 seconds.
        timeEl.classList.toggle("low", !state.ended && !!started && secs <= URGENT_S);
        box.classList.toggle("mm-urgent", !state.ended && !!started && secs <= URGENT_S);
        scoreEl.textContent = tr("Score {0}", String(state.ended ? finalScore() : liveScore()));
        const sub = document.querySelector(".game-head .muted");
        if (sub && !state.ended) sub.textContent = state.peeking ? tr("Memorize the board…") : tr("Pairs {0} of 8 · {1}s left", String(pairs), String(secs));
      }
      function report() { if (env.onRound) env.onRound(state.ended ? finalScore() : liveScore()); }
      // Luke, Nov 30: nothing on the board may shrink, pulse or blink during normal play.
      // The grid size is set once for the viewport and only changes when the viewport itself changes
      // (rotation, desktop window resize), never because a message, the HUD or the end summary appears.
      let sizedFor = "", sizeLocked = false; // settles while the face-down board says "Get ready…", then locks
      function layout() {
        const vpKey = (window.innerWidth || 0) + "x" + (window.innerHeight || 0);
        if (sizeLocked && sizedFor === vpKey) return;
        sizedFor = vpKey;
        // Fit the square grid into whatever is left under the HUD, so phones never scroll.
        const w = wrap.clientWidth || box.clientWidth || 340;
        const avail = (box.clientHeight || 0) - hud.offsetHeight - msgEl.offsetHeight - 6;
        let size = Math.min(w, 480);
        if (avail > 160) size = Math.min(size, avail);
        grid.style.width = size + "px";
        grid.style.height = size + "px";
        grid.style.fontSize = Math.round(size / 9.5) + "px";
      }

      function onTap(i) {
        const t = nowMs();
        if (i === lastTap.i && t - lastTap.t < TAP_DEBOUNCE_MS) return; // double tap on one card
        lastTap = { i: i, t: t };
        const res = flip(state, i);
        if (res.kind === "ignored") return;
        paint();
        if (res.kind === "match") {
          msgEl.textContent = "+" + PAIR_PTS;
          msgEl.className = "mm-msg good";
          state.busy = true;
          window.setTimeout(() => { settle(state); if (res.done) finish(); else paint(); }, MATCH_MS);
          paintHud(); report();
          return;
        }
        if (res.kind === "miss") {
          const over = state.misses > FREE_MISSES;
          msgEl.textContent = over ? tr("Miss −{0}", String(MISS_COST)) : tr("Miss · {0} free left", String(Math.max(0, FREE_MISSES - state.misses)));
          msgEl.className = "mm-msg bad";
          missTimer = window.setTimeout(() => { missTimer = 0; if (state.ended) return; settle(state); paint(); }, MISS_MS);
        }
        paintHud(); report();
      }

      function finish() {
        if (state.ended) return;
        state.ended = true;
        cancelAnimationFrame(raf);
        if (missTimer) { clearTimeout(missTimer); missTimer = 0; }
        if (started) state.left = Math.max(0, TIME_MS - (nowMs() - started));
        state.up = []; state.busy = false;
        box.classList.add("mm-ended");
        const pairs = state.matched.length / 2;
        const all = pairs >= PAIRS;
        const bonus = timeBonus(state.left, all);
        const pen = missPenalty(state.misses);
        const total = finalScore();
        msgEl.textContent = all ? tr("Board cleared!") : tr("Time! Here's the board.");
        msgEl.className = "mm-msg " + (all ? "good" : "bad");
        paint(); paintHud(); report();
        timeEl.classList.remove("low"); box.classList.remove("mm-urgent");
        const summary = node("div", "mm-summary");
        const rows = [
          [tr("Pairs"), "+" + (pairs * PAIR_PTS) + " (" + pairs + "/" + PAIRS + ")"],
          [tr("Time bonus"), "+" + bonus],
          [tr("Misses"), (pen ? "−" + pen : "0") + " (" + state.misses + ", " + tr("{0} free", String(FREE_MISSES)) + ")"]
        ];
        rows.forEach(r => { const row = node("div", "mm-stat"); const a = node("span"); a.textContent = r[0]; const b = node("b"); b.textContent = r[1]; row.append(a, b); summary.append(row); });
        summary.hidden = true;
        box.append(summary);
        const detail = pairs + "/8|moves:" + state.moves + "|miss:" + state.misses + "|bonus:" + bonus + "|left:" + Math.round(state.left / 1000);
        // Show the whole board for a moment, then hand off to the normal category-done flow.
        // The board keeps its size during the reveal. At hand-off it is swapped (no animation) for the breakdown.
        window.setTimeout(() => {
          if (connected(body)) { wrap.hidden = true; summary.hidden = false; if (env.scheduleFit) env.scheduleFit(); }
          if (env.onDone && connected(body)) env.onDone(total, detail, body);
          resolve(total);
        }, REVEAL_MS);
      }

      if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(layout); ro.observe(box); }
      else window.addEventListener("resize", layout);

      // Peek, then flip down and start the clock. Taps are locked until the clock starts.
      state.peeking = false;
      state.busy = true;
      paint(); paintHud(); layout(); report();
      if (env.scheduleFit) env.scheduleFit();
      msgEl.textContent = tr("Get ready…");
      msgEl.className = "mm-msg";
      visibleTimeout(reducedMotion() ? 200 : PEEK_LEAD_MS, () => {
        if (!connected(body)) return;
        layout(); sizeLocked = true;
        state.peeking = true;
        msgEl.textContent = tr("Memorize the board…");
        paint(); paintHud();
        visibleTimeout(PEEK_MS, () => {
          if (!connected(body)) return;
          state.peeking = false;
          state.busy = false;
          msgEl.textContent = tr("Go!");
          paint();
          started = nowMs();
          const tick = () => {
            if (state.ended || !connected(body)) return;
            state.left = Math.max(0, TIME_MS - (nowMs() - started));
            paintHud();
            if (state.left <= 0) { finish(); return; }
            raf = nextFrame(tick);
          };
          raf = nextFrame(tick);
        });
      });
    });
  }

  function run(env) {
    if (!env || !on(env.day)) return Promise.resolve(0);
    return play(env);
  }

  const api = {
    DAYS: DAYS, DAY: DAYS[0], NAME: NAME, PAIRS: PAIRS, COLS: COLS, TIME_MS: TIME_MS, PEEK_MS: PEEK_MS,
    MISS_MS: MISS_MS, PAIR_PTS: PAIR_PTS, TIME_BONUS: TIME_BONUS, FULL_BONUS_MS: FULL_BONUS_MS,
    URGENT_S: URGENT_S, FREE_MISSES: FREE_MISSES, MISS_COST: MISS_COST, CAP: CAP, REVEAL_MS: REVEAL_MS,
    ICONS: ICONS, PEEK_HEAD: PEEK_HEAD, PEEK_HEAD_ES: PEEK_HEAD_ES, PEEK_LINE: PEEK_LINE, PEEK_LINE_ES: PEEK_LINE_ES, HOW: HOW, HOW_ES: HOW_ES, INTRO: INTRO, INTRO_ES: INTRO_ES,
    on: on, onEpoch: onEpoch, dayPlan: dayPlan, playFor: playFor, deal: deal, seedFor: seedFor, rngFor: rngFor,
    clampScore: clampScore, timeBonus: timeBonus, missPenalty: missPenalty, scoreOf: scoreOf,
    newState: newState, hasNeighbourPair: hasNeighbourPair, canFlip: canFlip, flip: flip, settle: settle, iconOf: iconOf, run: run
  };
  // Always attach to the global, even under CommonJS (the eagle-eye UMD bug in #143 skipped this).
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.MemoryMatch = api;
})(typeof window !== "undefined" ? window : globalThis);

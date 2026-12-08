/* Slide Path: PROTOTYPE Brain Teaser for slot 5 (Rush Hour-style sliding blocks). Not scheduled on any day.
   Open alone with index.html?proto=slidepath (add &lang=es for Spanish). Practice only; nothing saves.
   Two puzzles on a 6 × 6 grid: easy (400 pts, par 5, 75 s) then medium (600 pts, par 11, 120 s).
   Drag a block along its own direction. Free the gold tile out of the exit on the right of row 3.
   One move = sliding one block any distance. Par is the BFS-optimal move count
   (tools/proto-teasers.test.js re-solves both boards and checks it).
   Score for a solved puzzle = points × (0.75 × moveFactor + 0.25 × timeFactor)
     moveFactor = min(1, par / moves)
     timeFactor = 1 up to the fast mark (easy 20 s, medium 45 s), then falls in a straight line to 0 at the limit.
   At the time limit the puzzle ends on its own with 0 for that puzzle (cap-safe give-up; no Skip).
   The total is the rounded sum, capped at 1,000. */
(function (root) {
  "use strict";
  const K = root.TeaserKit || (typeof require === "function" ? require("./teaser-kit.js") : null);
  const NAME = "Slide Path";
  const SIZE = 6;
  const EXIT_ROW = 2;
  const CAP = 1000;
  // Piece 0 is always the gold tile (horizontal, length 2, on the exit row).
  // h: true slides left/right, false slides up/down. r, c are the top-left cell.
  const PUZZLES = [
    { id: "easy", pts: 400, par: 5, limit: 75000, fast: 20000, pieces: [
      { r: 2, c: 0, len: 2, h: true },
      { r: 4, c: 2, len: 3, h: true },
      { r: 5, c: 2, len: 3, h: true },
      { r: 2, c: 4, len: 2, h: false },
      { r: 1, c: 1, len: 2, h: true },
      { r: 3, c: 5, len: 3, h: false },
      { r: 0, c: 0, len: 3, h: true },
      { r: 1, c: 3, len: 3, h: false }
    ] },
    { id: "medium", pts: 600, par: 11, limit: 120000, fast: 45000, pieces: [
      { r: 2, c: 0, len: 2, h: true },
      { r: 1, c: 3, len: 3, h: false },
      { r: 2, c: 4, len: 2, h: false },
      { r: 4, c: 4, len: 2, h: false },
      { r: 1, c: 4, len: 2, h: true },
      { r: 3, c: 0, len: 2, h: false },
      { r: 0, c: 1, len: 2, h: false },
      { r: 3, c: 2, len: 2, h: false },
      { r: 3, c: 5, len: 2, h: false },
      { r: 1, c: 2, len: 2, h: false }
    ] }
  ];
  const HUES = ["#3D8BFF", "#1FB58A", "#C86BFA", "#FF7A59", "#2EC4D6", "#8E7CFF", "#5DBB63", "#FF5C8A", "#4F6BED", "#E08E2A", "#20A39E"];
  const HOW = [
    "Slide the blocks along their own direction.",
    "Free the gold tile out the exit in as few moves as you can."
  ];
  const INTRO = "Two sliding-block puzzles: easy for 400 points, then medium for 600. Drag a block along its own direction (sideways blocks move sideways, upright blocks move up and down). Clear a path and slide the gold tile out of the exit on the right. Fewer moves and a quicker finish score more; matching par is full move credit. If the clock runs out, that puzzle scores 0 and the game moves on. Up to 1,000 points.";
  const CARD = { tag: "Free the gold tile.", rule: "Drag blocks along their own direction to clear a path to the exit. Fewer moves score more.", chips: ["2 puzzles"] };
  const DESC = "2 puzzles · free the gold tile";
  const ES = {
    "Slide Path": "Camino Deslizante",
    "Slide the blocks along their own direction.": "Desliza los bloques en su propia dirección.",
    "Free the gold tile out the exit in as few moves as you can.": "Saca la ficha dorada por la salida con la menor cantidad de movimientos.",
    [INTRO]: "Dos rompecabezas de bloques: fácil por 400 puntos y luego medio por 600. Arrastra un bloque en su propia dirección (los horizontales van de lado a lado y los verticales de arriba abajo). Abre camino y saca la ficha dorada por la salida de la derecha. Menos movimientos y más rapidez dan más puntos; igualar el par da todo el crédito por movimientos. Si se acaba el tiempo, ese rompecabezas vale 0 y el juego sigue. Hasta 1.000 puntos.",
    "Free the gold tile.": "Libera la ficha dorada.",
    "Drag blocks along their own direction to clear a path to the exit. Fewer moves score more.": "Arrastra los bloques en su dirección para abrir camino a la salida. Menos movimientos, más puntos.",
    "2 puzzles": "2 rompecabezas",
    [DESC]: "2 rompecabezas · libera la ficha dorada",
    "Puzzle {0} of 2 · {1} pts": "Rompecabezas {0} de 2 · {1} pts",
    "Easy": "Fácil",
    "Medium": "Medio",
    "Moves {0} · Par {1}": "Movimientos {0} · Par {1}",
    "{0}s": "{0} s",
    "EXIT": "SALIDA",
    "Reset": "Reiniciar",
    "Drag a block. Get the gold tile to the exit.": "Arrastra un bloque. Lleva la ficha dorada a la salida.",
    "Solved in {0} moves (par {1}) · {2}s · +{3}": "Resuelto en {0} movimientos (par {1}) · {2} s · +{3}",
    "Time's up. +0": "Se acabó el tiempo. +0",
    "Puzzle {0} · +{1}": "Rompecabezas {0} · +{1}",
    "Slide Path · +{0}": "Camino Deslizante · +{0}",
    "Gold tile": "Ficha dorada",
    "Block, slides sideways": "Bloque, se mueve de lado",
    "Block, slides up and down": "Bloque, se mueve arriba y abajo",
    "Sliding block board. Use arrow keys on a selected block.": "Tablero de bloques. Usa las flechas en un bloque seleccionado.",
    "Next puzzle →": "Siguiente rompecabezas →"
  };
  if (K) K.addEs(ES);

  // ---- pure board logic (also used by the solver test) ----
  function clonePieces(pieces) { return pieces.map(p => ({ r: p.r, c: p.c, len: p.len, h: p.h })); }
  function cellsOf(p) {
    const out = [];
    for (let k = 0; k < p.len; k++) out.push(p.h ? [p.r, p.c + k] : [p.r + k, p.c]);
    return out;
  }
  function gridOf(pieces) {
    const g = new Array(SIZE * SIZE).fill(-1);
    pieces.forEach((p, i) => cellsOf(p).forEach(([r, c]) => { g[r * SIZE + c] = i; }));
    return g;
  }
  function validBoard(pieces) {
    const g = new Array(SIZE * SIZE).fill(-1);
    if (!pieces.length || !pieces[0].h || pieces[0].r !== EXIT_ROW || pieces[0].len !== 2) return false;
    for (let i = 0; i < pieces.length; i++) {
      for (const [r, c] of cellsOf(pieces[i])) {
        if (r < 0 || c < 0 || r >= SIZE || c >= SIZE || g[r * SIZE + c] !== -1) return false;
        g[r * SIZE + c] = i;
      }
      if (i > 0 && pieces[i].h && pieces[i].r === EXIT_ROW) return false; // only the gold tile rides the exit row sideways
    }
    return true;
  }
  // How far piece i can slide: [min offset, max offset] from where it is now.
  function range(pieces, i) {
    const g = gridOf(pieces), p = pieces[i];
    let lo = 0, hi = 0;
    const free = (r, c) => r >= 0 && c >= 0 && r < SIZE && c < SIZE && g[r * SIZE + c] === -1;
    if (p.h) {
      while (free(p.r, p.c + lo - 1)) lo--;
      while (free(p.r, p.c + p.len + hi)) hi++;
    } else {
      while (free(p.r + lo - 1, p.c)) lo--;
      while (free(p.r + p.len + hi, p.c)) hi++;
    }
    return [lo, hi];
  }
  function solved(pieces) { return pieces[0].c + pieces[0].len === SIZE; }
  // Breadth-first search over block positions. Returns the optimal move count and one solution.
  function solve(pieces) {
    const start = pieces.map(p => p.h ? p.c : p.r);
    const key = s => s.join(",");
    const prev = new Map([[key(start), null]]);
    let frontier = [start];
    const occ = s => {
      const g = new Array(SIZE * SIZE).fill(-1);
      pieces.forEach((p, i) => { for (let k = 0; k < p.len; k++) { const r = p.h ? p.r : s[i] + k, c = p.h ? s[i] + k : p.c; g[r * SIZE + c] = i; } });
      return g;
    };
    while (frontier.length) {
      const next = [];
      for (const s of frontier) {
        if (s[0] + pieces[0].len === SIZE) {
          const path = [];
          let k = key(s);
          while (prev.get(k)) { const st = prev.get(k); path.unshift(st.move); k = st.from; }
          return { par: path.length, path: path, states: prev.size };
        }
        const g = occ(s);
        pieces.forEach((p, i) => {
          for (const dir of [-1, 1]) {
            let v = s[i];
            for (;;) {
              v += dir;
              if (v < 0 || v + p.len > SIZE) break;
              const cell = dir < 0 ? v : v + p.len - 1;
              const r = p.h ? p.r : cell, c = p.h ? cell : p.c;
              if (g[r * SIZE + c] !== -1) break;
              const ns = s.slice(); ns[i] = v;
              const nk = key(ns);
              if (!prev.has(nk)) { prev.set(nk, { from: key(s), move: [i, v - s[i]] }); next.push(ns); }
            }
          }
        });
      }
      frontier = next;
    }
    return null;
  }
  function scorePuzzle(puzzle, solvedIt, moves, ms) {
    if (!solvedIt) return 0;
    const m = Math.max(1, Number(moves) || 0);
    const moveF = Math.min(1, puzzle.par / m);
    const t = Math.max(0, Number(ms) || 0);
    const timeF = t <= puzzle.fast ? 1 : Math.max(0, 1 - (t - puzzle.fast) / (puzzle.limit - puzzle.fast));
    return Math.max(0, Math.min(puzzle.pts, puzzle.pts * (0.75 * moveF + 0.25 * timeF)));
  }
  function scoreTotal(parts) {
    let s = 0;
    for (const p of parts) s += Number(p) || 0;
    return Math.max(0, Math.min(CAP, Math.round(s)));
  }

  // ---- UI ----
  function openBoard(env, idx) {
    const pz = PUZZLES[idx];
    const body = env.screen(env.tr(NAME), env.tr("Puzzle {0} of 2 · {1} pts", String(idx + 1), String(pz.pts)));
    const wrap = K.node("div", "tz-play sp-play");
    const hud = K.node("div", "mm-hud");
    const lvl = K.node("span", "mm-chip", env.tr(idx === 0 ? "Easy" : "Medium"));
    const moves = K.node("span", "mm-chip mm-pairs", env.tr("Moves {0} · Par {1}", "0", String(pz.par)));
    const time = K.node("span", "mm-chip mm-time", env.tr("{0}s", String(Math.round(pz.limit / 1000))));
    hud.append(lvl, moves, time);
    const stage = K.node("div", "sp-stage");
    const board = K.node("div", "sp-board");
    board.setAttribute("role", "application");
    board.setAttribute("aria-label", env.tr("Sliding block board. Use arrow keys on a selected block."));
    for (let i = 0; i < SIZE * SIZE; i++) board.append(K.node("i", "sp-cell"));
    const exit = K.node("div", "sp-exit", env.tr("EXIT"));
    exit.style.setProperty("--row", String(EXIT_ROW));
    stage.append(board, exit);
    const status = K.node("div", "rt-status sp-status", env.tr("Drag a block. Get the gold tile to the exit."));
    status.setAttribute("aria-live", "polite");
    const tools = K.node("div", "sp-tools");
    const reset = K.node("button", "btn sp-reset", "↺ " + env.tr("Reset"));
    reset.type = "button";
    tools.append(reset);
    wrap.append(hud, stage, status, tools);
    body.append(wrap);
    if (env.scheduleFit) env.scheduleFit();
    return { body, wrap, board, stage, moves, time, status, reset };
  }

  function playPuzzle(env, idx, clock) {
    const pz = PUZZLES[idx];
    const ui = openBoard(env, idx);
    const pieces = clonePieces(pz.pieces);
    let moves = 0, done = false, winning = false;
    const els = [];
    const cellPx = () => ui.board.clientWidth / SIZE;
    const place = (i, offPx) => {
      const p = pieces[i], el = els[i];
      el.style.setProperty("--r", String(p.r));
      el.style.setProperty("--c", String(p.c));
      el.style.transform = offPx ? (p.h ? "translateX(" + offPx + "px)" : "translateY(" + offPx + "px)") : "";
    };
    const paintMoves = () => { ui.moves.textContent = env.tr("Moves {0} · Par {1}", String(moves), String(pz.par)); };
    return new Promise(resolve => {
      const started = clock.now();
      const finish = (won) => {
        if (done) return;
        done = true;
        els.forEach(el => { el.disabled = true; });
        ui.reset.disabled = true;
        resolve({ ui, won, moves, ms: clock.now() - started });
      };
      const commit = (i, delta) => {
        if (!delta) return;
        const p = pieces[i];
        if (p.h) p.c += delta; else p.r += delta;
        moves++;
        paintMoves();
        place(i, 0);
        if (solved(pieces)) {
          ui.board.classList.add("sp-won");
          els[0].classList.add("sp-out");
          winning = true;
          ui.reset.disabled = true;
          setTimeout(() => finish(true), K.reducedMotion() ? 50 : 420);
        }
      };
      pieces.forEach((p, i) => {
        const el = K.node("button", "sp-block" + (i === 0 ? " sp-gold" : "") + (p.h ? " sp-h" : " sp-v"));
        el.type = "button";
        el.style.setProperty("--len", String(p.len));
        if (i > 0) el.style.setProperty("--hue", HUES[(i - 1) % HUES.length]);
        if (i === 0) el.append(K.node("span", "sp-star", "★"));
        el.setAttribute("aria-label", env.tr(i === 0 ? "Gold tile" : p.h ? "Block, slides sideways" : "Block, slides up and down"));
        el.dataset.piece = String(i);
        els.push(el);
        ui.board.append(el);
        place(i, 0);
        let drag = null;
        el.addEventListener("pointerdown", ev => {
          if (done || winning || (ev.button != null && ev.button > 0)) return;
          ev.preventDefault();
          try { el.setPointerCapture(ev.pointerId); } catch (e) {}
          const [lo, hi] = range(pieces, i);
          drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, lo, hi, px: cellPx(), off: 0 };
          el.classList.add("sp-drag");
        });
        el.addEventListener("pointermove", ev => {
          if (!drag || ev.pointerId !== drag.id) return;
          ev.preventDefault();
          const raw = p.h ? ev.clientX - drag.x : ev.clientY - drag.y;
          drag.off = Math.max(drag.lo * drag.px, Math.min(drag.hi * drag.px, raw));
          place(i, drag.off);
        });
        const end = ev => {
          if (!drag || (ev && ev.pointerId !== drag.id)) return;
          const d = drag; drag = null;
          el.classList.remove("sp-drag");
          if (done || winning) { place(i, 0); return; }
          const cells = Math.max(d.lo, Math.min(d.hi, Math.round(d.off / d.px)));
          place(i, 0);
          commit(i, cells);
        };
        el.addEventListener("pointerup", end);
        el.addEventListener("pointercancel", end);
        el.addEventListener("lostpointercapture", end);
        el.addEventListener("keydown", ev => {
          if (done || winning) return;
          const dir = { ArrowLeft: [-1, true], ArrowRight: [1, true], ArrowUp: [-1, false], ArrowDown: [1, false] }[ev.key];
          if (!dir || dir[1] !== p.h) return;
          ev.preventDefault();
          const [lo, hi] = range(pieces, i);
          const step = dir[0];
          if (step < 0 ? lo < 0 : hi > 0) commit(i, step);
        });
      });
      ui.reset.addEventListener("click", () => {
        if (done || winning) return;
        // Reset puts the blocks back. Moves and the clock keep counting, so it never helps the score.
        pz.pieces.forEach((q, i) => { pieces[i].r = q.r; pieces[i].c = q.c; place(i, 0); });
      });
      const tick = () => {
        if (done) return;
        if (!K.connected(ui.board)) { finish(false); return; }
        const left = Math.max(0, pz.limit - (clock.now() - started));
        ui.time.textContent = env.tr("{0}s", String(Math.ceil(left / 1000)));
        ui.time.classList.toggle("low", left <= 10000);
        if (left <= 0 && !winning) { finish(false); return; }
        setTimeout(tick, 200);
      };
      tick();
      if (env.scheduleFit) env.scheduleFit();
    });
  }

  async function run(env) {
    try { return await runInner(env); }
    catch (err) {
      try { if (typeof console !== "undefined" && console.error) console.error("SlidePath.run", err); } catch (e) {}
      if (env && typeof env.onError === "function") env.onError(err);
      throw err;
    }
  }
  async function runInner(env) {
    await K.howto(env, NAME, HOW);
    const clock = K.makeClock();
    const parts = [];
    const log = [];
    let last = null;
    try {
      for (let i = 0; i < PUZZLES.length; i++) {
        if (i > 0) {
          if (!K.connected(last.ui.body)) return scoreTotal(parts);
          await new Promise(res => env.nextBtn(env.actionBar(last.ui.body), env.tr("Next puzzle →"), res));
        }
        const res = await playPuzzle(env, i, clock);
        last = res;
        const pz = PUZZLES[i];
        const pts = scorePuzzle(pz, res.won, res.moves, res.ms);
        parts[i] = pts;
        log.push((res.won ? res.moves : "x") + "/" + pz.par + "/" + Math.round(res.ms / 1000));
        res.ui.status.textContent = res.won
          ? env.tr("Solved in {0} moves (par {1}) · {2}s · +{3}", String(res.moves), String(pz.par), String(Math.round(res.ms / 1000)), String(Math.round(pts)))
          : env.tr("Time's up. +0");
        K.showToast(env.tr("Puzzle {0} · +{1}", String(i + 1), String(Math.round(pts))));
        if (env.onRound) env.onRound(scoreTotal(parts));
        if (!K.connected(res.ui.body)) return scoreTotal(parts);
      }
    } finally { clock.stop(); }
    const total = scoreTotal(parts);
    last.ui.reset.remove();
    if (env.onDone && K.connected(last.ui.body)) env.onDone(total, log.join("|"), last.ui.body);
    return total;
  }

  const api = { NAME, DESC, INTRO, CARD, HOW, ES, SIZE, EXIT_ROW, CAP, PUZZLES,
    clonePieces, cellsOf, gridOf, validBoard, range, solved, solve, scorePuzzle, scoreTotal, run };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SlidePath = api;
})(typeof window !== "undefined" ? window : globalThis);

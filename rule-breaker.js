/* Rule Breaker, Think Fast part 2 on 2026-12-16 (after the Dec 16 riddle).
   Luke approved this format. Three rounds (easy, medium, hard): three example
   pictures that share one hidden rule, then four choices. Exactly one choice
   follows the rule. One tap each, partial credit per correct round.
   Part 1 is the riddle at 250. Part 2 is Rule Breaker alone at 750, scored
   180 + 270 + 300 (three times the 60 / 90 / 100 it had as a 250 part). The
   Think Fast category stays 1,000 and the day stays 5,000 (dayTotal null).
   Past days are not in DAY_SCORE, so they render exactly as before. Saved
   results are never rewritten.
   Pictures are drawn as SVG (no image files). Rules are logic only: no numbers,
   counting, math, or letters.
   Dec 15, 9:16 PM: Luke asked for harder rounds. The rounds now use orientation
   (which way a triangle, star or heart points) and inner dots, and every round
   has four choices (A-D).
   Dec 15, 9:47-9:48 PM: Luke asked for 4 rounds, later rounds worth more:
   100 / 150 / 200 / 300 = 750. Round 3 is new (bigger shape on top); the old
   round 3 (same direction and same dots) is now round 4.
   Dec 15, 10:17 PM: Luke approved (lock in tomorrow's game): no riddle on Dec 16.
   Think Fast is Rule Breaker alone, five rounds worth the full 1,000:
   100 / 150 / 200 / 250 / 300. Round 4 is new (outline on top, filled below);
   the old hardest round is now round 5. 25 seconds per round. Approved by Luke Dec 15. */
(function (root) {
  "use strict";
  const DAY = "2026-12-16";
  const SHAPES = ["circle", "square", "triangle", "star", "heart"];
  const COLORS = ["red", "blue", "yellow", "green"];
  const SIZE_RANK = { sm: 1, md: 2, lg: 3 };
  const ROUND = { circle: 1 }; // a round shape is a circle. A heart is its own shape.
  const CORNERED = { square: 1, triangle: 1, star: 1 };
  const INK = {
    red: { fill: "#e10600", stroke: "#9a0400" },
    blue: { fill: "#1565e0", stroke: "#0c3f96" },
    yellow: { fill: "#f5c400", stroke: "#8a6d00" },
    green: { fill: "#1b8a3e", stroke: "#0d5a26" }
  };
  const R = { sm: 12, md: 20, lg: 36 };
  // Rule Breaker alone is Think Fast on Dec 16 (1,000 = 100 / 150 / 200 / 250 / 300, five rounds, no riddle). slot2 is 0: there is no second game.
  const DAY_SCORE = {
    "2026-12-16": { rounds: [100, 150, 200, 250, 300], slot2: 0, cap: 1000, dayTotal: null },
    // Tuesday 2026-12-22 preview: same five rounds as Dec 16, scaled to 750 after the 250-point riddle.
    // Tuesday 2026-12-22 preview: four hard rounds, 150 / 175 / 200 / 225 = 750, after the 250-point riddle.
    "2026-12-22": { rounds: [150, 175, 200, 225], slot2: 0, cap: 750, dayTotal: null }
  };
  const ROUND_SECS = 25; // Luke, Dec 15, 10:17 PM: 25 seconds per round. Dec 16 stays on this clock.
  const ROUND_SECS_1222 = 30; // Luke, Dec 22: 30 seconds per round on the Tuesday preview only.
  const TIERS = ["easy", "medium", "medium-hard", "medium-hard", "hard"];
  const TIERS_1222 = ["medium-hard", "hard", "hard", "hard"];
  const TIER_EN = { easy: "Easy", medium: "Medium", "medium-hard": "Medium-hard", hard: "Hard" };
  const TIER_ES = { easy: "Fácil", medium: "Media", "medium-hard": "Media-difícil", hard: "Difícil" };
  const WORD = {
    en: {
      circle: "circle", square: "square", triangle: "triangle", star: "star", heart: "heart",
      diamond: "diamond", hex: "hexagon", plus: "plus",
      red: "red", blue: "blue", yellow: "yellow", green: "green",
      sm: "small", md: "medium", lg: "large",
      filled: "filled", outline: "outline",
      stripes: "horizontal stripes", diag: "diagonal stripes", bars: "vertical bars",
      cross: "a cross", dots: "dots", rings: "rings", plain: "plain",
      left: "On the left", right: "On the right", top: "On top", bottom: "On the bottom"
    },
    es: {
      circle: "círculo", square: "cuadrado", triangle: "triángulo", star: "estrella", heart: "corazón",
      diamond: "rombo", hex: "hexágono", plus: "cruz",
      red: "rojo", blue: "azul", yellow: "amarillo", green: "verde",
      sm: "chico", md: "mediano", lg: "grande",
      filled: "relleno", outline: "contorno",
      stripes: "rayas horizontales", diag: "rayas diagonales", bars: "barras verticales",
      cross: "una cruz", dots: "puntos", rings: "anillos", plain: "liso",
      left: "A la izquierda", right: "A la derecha", top: "Arriba", bottom: "Abajo"
    }
  };
  const SHAPES_1222 = SHAPES.concat(["diamond", "hex", "plus"]);
  const PATTERNS = ["plain", "stripes", "diag", "bars", "cross", "dots", "rings"];
  const MOTIF_PAIR = { stripes: "bars", bars: "stripes", diag: "cross", cross: "diag", dots: "rings", rings: "dots" };

  // rot: degrees clockwise (0 = points up; a heart's point is down at 0). dots: small inner dots (drawn in a row).
  const POINTED = { triangle: 1, star: 1, heart: 1 };
  function piece(shape, fill, color, size, rot, dots, pattern) { return { shape: shape, fill: !!fill, color: color, size: size, rot: rot || 0, dots: dots || 0, pattern: pattern || "plain" }; }
  function motifOf(p) { return (p && p.pattern) || "plain"; }
  function card(layout, a, b) { return { layout: layout, a: a, b: b }; }

  // The three rules. Each predicate is true for every example and for exactly one option.
  function sameColor(c) { return !!c && c.a.color === c.b.color; }
  function largerOnBottom(c) {
    if (!c || c.layout !== "stack") return false;
    return SIZE_RANK[c.b.size] > SIZE_RANK[c.a.size];
  }
  function starWithRound(c) {
    if (!c) return false;
    const shapes = [c.a.shape, c.b.shape];
    return shapes.indexOf("star") >= 0 && shapes.indexOf("circle") >= 0;
  }
  // Harder rules (Dec 15). Orientation only counts for pointed shapes.
  // The way the point faces on screen: a heart's point is down when rot is 0, a triangle or star points up.
  function facing(p) { return (((p.rot || 0) + (p.shape === "heart" ? 180 : 0)) % 360 + 360) % 360; }
  function sameDirection(c) { return !!c && !!POINTED[c.a.shape] && !!POINTED[c.b.shape] && facing(c.a) === facing(c.b); }
  function outlineHasMoreDots(c) {
    if (!c || c.a.fill === c.b.fill) return false;
    const out = c.a.fill ? c.b : c.a, fil = c.a.fill ? c.a : c.b;
    return (out.dots || 0) > (fil.dots || 0);
  }
  // New round 3 (Luke, Dec 15): size and position, no direction or dots.
  function biggerOnTop(c) { return !!c && c.layout === "stack" && SIZE_RANK[c.a.size] > SIZE_RANK[c.b.size]; }
  function sameDirectionAndSameDots(c) { return sameDirection(c) && (c.a.dots || 0) === (c.b.dots || 0); }
  const RULES = { sameColor: sameColor, largerOnBottom: largerOnBottom, starWithRound: starWithRound,
    sameDirection: sameDirection, outlineHasMoreDots: outlineHasMoreDots, biggerOnTop: biggerOnTop, topOutlineBottomFilled: topOutlineBottomFilled, sameDirectionAndSameDots: sameDirectionAndSameDots };

  // Tuesday 2026-12-22 preview rules. Fresh and harder than the Dec 16 starter set.
  function sameMotif(c) { return !!c && motifOf(c.a) !== "plain" && motifOf(c.a) === motifOf(c.b); }
  function outlineRingsFilledDiag(c) {
    if (!c || c.a.fill === c.b.fill) return false;
    const out = c.a.fill ? c.b : c.a, fil = c.a.fill ? c.a : c.b;
    return motifOf(out) === "rings" && motifOf(fil) === "diag";
  }
  function largerHasCross(c) {
    if (!c || c.a.size === c.b.size) return false;
    const big = SIZE_RANK[c.a.size] > SIZE_RANK[c.b.size] ? c.a : c.b;
    const small = big === c.a ? c.b : c.a;
    return motifOf(big) === "cross" && motifOf(small) !== "cross";
  }
  function pairedMotifs(c) { return !!c && MOTIF_PAIR[motifOf(c.a)] === motifOf(c.b); }
  RULES.sameMotif = sameMotif;
  RULES.outlineRingsFilledDiag = outlineRingsFilledDiag;
  RULES.largerHasCross = largerHasCross;
  RULES.pairedMotifs = pairedMotifs;

  // Fresh rules (not the ones already played: red on top / blue below, same shape,
  // top filled / bottom outline, side by side in different colors, cornered left / round right).
  // Harder rounds (Luke, Dec 15): orientation and inner dots, near-miss distractors, four choices each.
  const ROUNDS = [
    {
      id: "same-direction", rule: "sameDirection", tier: "easy",
      explain: { en: "Both shapes point the same way.", es: "Las dos figuras apuntan hacia el mismo lado." },
      examples: [
        card("row", piece("triangle", true, "red", "md", 90), piece("star", false, "blue", "lg", 90)),
        card("stack", piece("heart", false, "green", "lg", 0), piece("triangle", true, "yellow", "md", 180)),
        card("row", piece("star", true, "blue", "sm", 270), piece("heart", true, "red", "md", 90))
      ],
      options: [
        card("stack", piece("triangle", false, "green", "lg", 0), piece("star", true, "red", "md", 180)),
        card("row", piece("heart", true, "blue", "md", 90), piece("triangle", false, "yellow", "lg", 270)),
        card("row", piece("star", false, "yellow", "md", 90), piece("heart", false, "green", "lg", 180)),
        card("stack", piece("triangle", true, "blue", "sm", 180), piece("triangle", false, "red", "lg", 90))
      ],
      answer: 1
    },
    {
      id: "outline-more-dots", rule: "outlineHasMoreDots", tier: "medium",
      explain: { en: "The outline shape has more dots inside it than the filled shape.", es: "La figura de contorno tiene más puntos adentro que la figura rellena." },
      examples: [
        card("row", piece("circle", false, "red", "lg", 0, 3), piece("square", true, "blue", "md", 0, 0)),
        card("stack", piece("triangle", true, "green", "md", 0, 0), piece("heart", false, "yellow", "lg", 0, 3)),
        card("row", piece("star", true, "yellow", "lg", 0, 1), piece("circle", false, "blue", "md", 0, 3))
      ],
      options: [
        card("row", piece("square", false, "green", "md", 0, 0), piece("circle", true, "red", "lg", 0, 3)),
        card("stack", piece("heart", true, "blue", "lg", 0, 0), piece("star", true, "red", "md", 0, 3)),
        card("row", piece("triangle", true, "yellow", "md", 0, 0), piece("square", false, "blue", "lg", 0, 3)),
        card("stack", piece("circle", false, "red", "lg", 0, 2), piece("triangle", false, "green", "md", 0, 0))
      ],
      answer: 2
    },
    {
      id: "bigger-on-top", rule: "biggerOnTop", tier: "medium-hard",
      explain: { en: "The bigger shape is always on top.", es: "La figura más grande siempre está arriba." },
      examples: [
        card("stack", piece("square", true, "red", "lg"), piece("circle", false, "blue", "sm")),
        card("stack", piece("circle", false, "green", "lg"), piece("triangle", true, "yellow", "md")),
        card("stack", piece("square", false, "blue", "md"), piece("square", true, "green", "sm"))
      ],
      options: [
        card("stack", piece("circle", true, "yellow", "lg"), piece("square", false, "red", "md")),
        card("stack", piece("square", false, "green", "sm"), piece("circle", true, "blue", "lg")),
        card("row", piece("circle", true, "red", "lg"), piece("square", false, "yellow", "sm")),
        card("stack", piece("circle", false, "blue", "md"), piece("circle", true, "red", "md"))
      ],
      answer: 0
    },
    {
      id: "outline-on-top", rule: "topOutlineBottomFilled", tier: "medium-hard",
      explain: { en: "The outline shape is on top and the filled shape is on the bottom.", es: "La figura de contorno está arriba y la figura rellena está abajo." },
      examples: [
        card("stack", piece("circle", false, "yellow", "md"), piece("square", true, "blue", "lg")),
        card("stack", piece("triangle", false, "red", "lg"), piece("heart", true, "green", "md")),
        card("stack", piece("star", false, "green", "md"), piece("circle", true, "yellow", "sm"))
      ],
      options: [
        card("stack", piece("square", true, "red", "md"), piece("triangle", false, "blue", "lg")),
        card("stack", piece("heart", false, "blue", "lg"), piece("square", true, "yellow", "md")),
        card("row", piece("circle", false, "green", "lg"), piece("star", true, "red", "md")),
        card("stack", piece("triangle", false, "yellow", "md"), piece("heart", false, "red", "lg"))
      ],
      answer: 1
    },
    {
      id: "same-direction-same-dots", rule: "sameDirectionAndSameDots", tier: "hard",
      explain: { en: "Both shapes point the same way and have the same number of dots inside.", es: "Las dos figuras apuntan hacia el mismo lado y tienen la misma cantidad de puntos adentro." },
      examples: [
        card("row", piece("triangle", true, "blue", "md", 0, 1), piece("star", false, "red", "lg", 0, 1)),
        card("stack", piece("heart", false, "yellow", "lg", 270, 2), piece("triangle", true, "green", "md", 90, 2)),
        card("row", piece("star", true, "red", "sm", 180, 0), piece("heart", true, "blue", "md", 0, 0))
      ],
      options: [
        card("row", piece("triangle", false, "green", "md", 270, 1), piece("heart", true, "red", "lg", 90, 2)),
        card("stack", piece("star", true, "yellow", "md", 90, 1), piece("triangle", false, "blue", "lg", 270, 1)),
        card("row", piece("heart", true, "blue", "md", 180, 2), piece("star", false, "green", "lg", 180, 2)),
        card("stack", piece("triangle", true, "red", "lg", 90, 0), piece("heart", false, "yellow", "md", 270, 0))
      ],
      answer: 3
    }
  ];

  // Tuesday 2026-12-22 preview: four hard rounds, richer cards, 30 seconds each.
  const ROUNDS_1222 = [
    {
      id: "same-motif", rule: "sameMotif", tier: "medium-hard",
      explain: { en: "Both shapes carry the same motif.", es: "Las dos figuras llevan el mismo motivo." },
      examples: [
        card("row", piece("diamond", true, "red", "md", 0, 0, "stripes"), piece("hex", false, "blue", "lg", 0, 0, "stripes")),
        card("stack", piece("plus", false, "yellow", "lg", 0, 0, "dots"), piece("triangle", true, "green", "md", 0, 0, "dots")),
        card("row", piece("star", true, "blue", "sm", 90, 0, "rings"), piece("circle", false, "red", "md", 0, 0, "rings"))
      ],
      options: [
        card("row", piece("diamond", false, "green", "lg", 0, 0, "bars"), piece("hex", true, "red", "md", 0, 0, "stripes")),
        card("stack", piece("plus", true, "blue", "md", 0, 0, "dots"), piece("star", false, "yellow", "lg", 180, 0, "rings")),
        card("row", piece("triangle", true, "yellow", "md", 0, 0, "stripes"), piece("square", false, "green", "lg", 0, 0, "stripes")),
        card("stack", piece("circle", false, "red", "lg", 0, 0, "cross"), piece("diamond", true, "blue", "sm", 0, 0, "diag"))
      ],
      answer: 2
    },
    {
      id: "outline-rings-filled-diag", rule: "outlineRingsFilledDiag", tier: "hard",
      explain: { en: "The outline shape has rings, and the filled shape has diagonal stripes.", es: "La figura de contorno tiene anillos, y la figura rellena tiene rayas diagonales." },
      examples: [
        card("row", piece("diamond", false, "red", "lg", 0, 0, "rings"), piece("hex", true, "blue", "md", 0, 0, "diag")),
        card("stack", piece("plus", true, "green", "md", 0, 0, "diag"), piece("star", false, "yellow", "lg", 0, 0, "rings")),
        card("row", piece("circle", false, "yellow", "md", 0, 0, "rings"), piece("triangle", true, "red", "lg", 0, 0, "diag"))
      ],
      options: [
        card("stack", piece("hex", false, "blue", "lg", 0, 0, "rings"), piece("diamond", true, "green", "sm", 0, 0, "diag")),
        card("row", piece("plus", false, "red", "md", 0, 0, "diag"), piece("circle", true, "yellow", "lg", 0, 0, "rings")),
        card("stack", piece("star", true, "blue", "lg", 0, 0, "diag"), piece("triangle", true, "green", "md", 0, 0, "rings")),
        card("row", piece("square", false, "yellow", "md", 0, 0, "rings"), piece("diamond", false, "red", "lg", 0, 0, "diag"))
      ],
      answer: 0
    },
    {
      id: "larger-has-cross", rule: "largerHasCross", tier: "hard",
      explain: { en: "The larger shape has a cross, and the smaller shape does not.", es: "La figura más grande tiene una cruz, y la más chica no." },
      examples: [
        card("row", piece("diamond", true, "red", "lg", 0, 0, "cross"), piece("hex", false, "blue", "sm", 0, 0, "stripes")),
        card("stack", piece("plus", false, "yellow", "sm", 0, 0, "bars"), piece("triangle", true, "green", "lg", 0, 0, "cross")),
        card("row", piece("star", true, "blue", "lg", 0, 0, "cross"), piece("circle", false, "red", "md", 0, 0, "rings"))
      ],
      options: [
        card("row", piece("hex", true, "green", "lg", 0, 0, "stripes"), piece("diamond", false, "yellow", "sm", 0, 0, "cross")),
        card("stack", piece("plus", true, "red", "md", 0, 0, "cross"), piece("star", false, "blue", "md", 0, 0, "cross")),
        card("row", piece("circle", false, "yellow", "sm", 0, 0, "dots"), piece("triangle", true, "red", "lg", 0, 0, "bars")),
        card("stack", piece("diamond", true, "blue", "lg", 0, 0, "cross"), piece("hex", false, "green", "sm", 0, 0, "dots"))
      ],
      answer: 3
    },
    {
      id: "paired-motifs", rule: "pairedMotifs", tier: "hard",
      explain: { en: "The two motifs are a pair: stripes with bars, diagonals with a cross, or dots with rings.", es: "Los dos motivos forman pareja: rayas con barras, diagonales con una cruz, o puntos con anillos." },
      examples: [
        card("row", piece("diamond", true, "red", "md", 0, 0, "stripes"), piece("hex", false, "blue", "lg", 0, 0, "bars")),
        card("stack", piece("plus", false, "yellow", "lg", 0, 0, "diag"), piece("triangle", true, "green", "md", 0, 0, "cross")),
        card("row", piece("star", true, "blue", "sm", 0, 0, "dots"), piece("circle", false, "red", "md", 0, 0, "rings"))
      ],
      options: [
        card("row", piece("hex", true, "green", "lg", 0, 0, "stripes"), piece("diamond", false, "yellow", "md", 0, 0, "dots")),
        card("stack", piece("plus", false, "red", "md", 0, 0, "cross"), piece("star", true, "blue", "lg", 0, 0, "diag")),
        card("row", piece("circle", true, "yellow", "md", 0, 0, "bars"), piece("triangle", false, "green", "lg", 0, 0, "bars")),
        card("stack", piece("diamond", false, "blue", "lg", 0, 0, "rings"), piece("hex", true, "red", "sm", 0, 0, "stripes"))
      ],
      answer: 1
    }
  ];

  // Directions card before round 1 (Luke, Dec 15, 9:50 PM): a worked example with a very simple rule.
  // It is not a round and never scores. Its pictures are not used in any round.
  const DEMO = {
    rule: { en: "Both shapes are the same color.", es: "Las dos figuras son del mismo color." },
    examples: [
      card("row", piece("circle", true, "red", "md"), piece("square", false, "red", "lg")),
      card("stack", piece("star", false, "blue", "lg"), piece("heart", true, "blue", "md")),
      card("row", piece("triangle", true, "green", "md"), piece("circle", true, "green", "sm"))
    ],
    options: [
      card("row", piece("heart", true, "red", "md"), piece("star", false, "blue", "md")),
      card("stack", piece("square", false, "yellow", "lg"), piece("triangle", true, "green", "md")),
      card("row", piece("circle", false, "blue", "md"), piece("square", true, "blue", "sm")),
      card("stack", piece("star", true, "green", "md"), piece("heart", false, "yellow", "lg"))
    ],
    answer: 2,
    why: { en: "C is right: both shapes are blue, the same color.", es: "La C es correcta: las dos figuras son azules, del mismo color." }
  };
  const DEMO_1222 = {
    rule: { en: "Both shapes are the same color.", es: "Las dos figuras son del mismo color." },
    examples: [
      card("row", piece("diamond", true, "red", "md", 0, 0, "stripes"), piece("hex", false, "red", "lg", 0, 0, "dots")),
      card("stack", piece("plus", false, "blue", "lg", 0, 0, "rings"), piece("triangle", true, "blue", "md", 0, 0, "cross")),
      card("row", piece("star", true, "green", "md", 0, 0, "diag"), piece("circle", true, "green", "sm", 0, 0, "bars"))
    ],
    options: [
      card("row", piece("hex", true, "red", "md", 0, 0, "bars"), piece("diamond", false, "blue", "md", 0, 0, "stripes")),
      card("stack", piece("plus", false, "yellow", "lg", 0, 0, "dots"), piece("star", true, "green", "md", 0, 0, "rings")),
      card("row", piece("circle", false, "blue", "md", 0, 0, "cross"), piece("diamond", true, "blue", "sm", 0, 0, "diag")),
      card("stack", piece("triangle", true, "green", "md", 0, 0, "stripes"), piece("hex", false, "yellow", "lg", 0, 0, "bars"))
    ],
    answer: 2,
    why: { en: "C is right: both shapes are blue, the same color.", es: "La C es correcta: las dos figuras son azules, del mismo color." }
  };
  function demo(lang, key) {
    const es = lang === "es";
    const src = key === "2026-12-22" ? DEMO_1222 : DEMO;
    return { rule: es ? src.rule.es : src.rule.en, why: es ? src.why.es : src.why.en, examples: src.examples, options: src.options, answer: src.answer };
  }

  function previewDec22() {
    const loc = (root && root.location) || {};
    const search = loc.search || "";
    const path = loc.pathname || "";
    return /[?&]preview=2026-12-22\b/.test(search) || /admin\.html$/i.test(path);
  }
  function on(key) {
    if (key === "2026-12-22") return previewDec22() && !!DAY_SCORE[key];
    return !!DAY_SCORE[key];
  }
  function specFor(key) {
    if (key === "2026-12-22" && !previewDec22()) return null;
    return DAY_SCORE[key] || null;
  }
  function roundsFor(key) { return key === "2026-12-22" ? ROUNDS_1222 : ROUNDS; }
  function roundSecs(key) { return key === "2026-12-22" ? ROUND_SECS_1222 : ROUND_SECS; }
  function plan(key, lang) {
    const spec = specFor(key);
    if (!spec) return null;
    const es = lang === "es";
    const src = roundsFor(key);
    const rounds = src.map((r, i) => ({
      id: r.id, rule: r.rule, tier: r.tier,
      tierName: es ? TIER_ES[r.tier] : TIER_EN[r.tier],
      pts: spec.rounds[i],
      explain: es ? r.explain.es : r.explain.en,
      explainEn: r.explain.en, explainEs: r.explain.es,
      examples: r.examples, options: r.options, answer: r.answer
    }));
    const slot1 = spec.rounds.reduce((a, b) => a + b, 0);
    return {
      key: key, rounds: rounds, slot1: slot1, slot2: spec.slot2,
      cap: spec.cap, dayTotal: spec.dayTotal || null,
      tiers: rounds.map(r => r.tier),
      roundSecs: roundSecs(key)
    };
  }
  function passes(rule, c) { return !!(RULES[rule] && RULES[rule](c)); }
  const clampPart = (n, max) => {
    const v = Math.round(Number(n) || 0);
    if (!Number.isFinite(v)) return 0;
    return Math.max(0, Math.min(max, v));
  };
  // Round points, then the part-2 game. Each part is held inside its own max.
  function score(key, roundPts, slot2Pts) {
    const spec = specFor(key);
    if (!spec) return clampPart(slot2Pts, 1000);
    const rounds = (roundPts || []).map((n, i) => clampPart(n, spec.rounds[i] || 0));
    const slot2 = clampPart(slot2Pts, spec.slot2);
    return Math.min(spec.cap, rounds.reduce((a, b) => a + b, 0) + slot2);
  }
  function detail(key, roundPts, slot2Pts) {
    const spec = specFor(key);
    if (!spec) return String(clampPart(slot2Pts, 1000));
    const rounds = spec.rounds.map((max, i) => clampPart((roundPts || [])[i], max));
    const part1 = rounds.reduce((a, b) => a + b, 0);
    return part1 + "/" + clampPart(slot2Pts, spec.slot2);
  }
  function maxes(key) {
    const spec = specFor(key);
    if (!spec) return null;
    return [spec.rounds.reduce((a, b) => a + b, 0), spec.slot2];
  }

  function placeName(layout, index, lang) {
    const w = WORD[lang === "es" ? "es" : "en"];
    if (layout === "row") return index === 0 ? w.left : w.right;
    return index === 0 ? w.top : w.bottom;
  }
  const FEMININE = { star: 1, plus: 1 };
  const ES_COLOR = {
    m: { red: "rojo", blue: "azul", yellow: "amarillo", green: "verde" },
    f: { red: "roja", blue: "azul", yellow: "amarilla", green: "verde" }
  };
  const ES_SIZE = {
    m: { sm: "chico", md: "mediano", lg: "grande" },
    f: { sm: "chica", md: "mediana", lg: "grande" }
  };
  const DIR = { en: { 0: "up", 90: "right", 180: "down", 270: "left" }, es: { 0: "arriba", 90: "la derecha", 180: "abajo", 270: "la izquierda" } };
  const DOTWORD = { en: ["no dots", "one dot", "two dots", "three dots"], es: ["sin puntos", "un punto", "dos puntos", "tres puntos"] };
  function extra(p, lang) {
    let out = "";
    if (POINTED[p.shape]) out += lang === "es" ? ", apunta hacia " + DIR.es[facing(p)] : ", pointing " + DIR.en[facing(p)];
    if (p.dots) out += ", " + DOTWORD[lang][p.dots];
    if (motifOf(p) !== "plain") out += lang === "es" ? ", con " + WORD.es[motifOf(p)] : ", with " + WORD.en[motifOf(p)];
    return out;
  }
  function pieceLine(layout, index, p, lang) {
    const w = WORD[lang === "es" ? "es" : "en"];
    const place = placeName(layout, index, lang);
    if (lang === "es") {
      const g = FEMININE[p.shape] ? "f" : "m";
      const fill = p.fill ? (g === "f" ? "rellena" : "relleno") : "contorno";
      return place + ": " + w[p.shape] + " " + ES_COLOR[g][p.color] + " " + ES_SIZE[g][p.size] + ", " + fill + extra(p, "es") + ".";
    }
    const fill = p.fill ? w.filled : w.outline;
    return place + ": " + w[p.size] + " " + w[p.color] + " " + w[p.shape] + ", " + fill + extra(p, "en") + ".";
  }
  function describe(c, lang) {
    if (!c) return "";
    return pieceLine(c.layout, 0, c.a, lang) + " " + pieceLine(c.layout, 1, c.b, lang);
  }

  function starCoords(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? r * 0.45 : r;
      pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }
    return pts;
  }
  function starPoints(cx, cy, r) {
    return starCoords(cx, cy, r).map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  }
  // Two lobes and a point, as wide as the circle of the same size (diameter 2r).
  function heartCurves(cx, cy, r) {
    const start = [cx, cy + r * 0.85];
    return {
      start: start,
      curves: [
        [start, [cx, cy + r * 0.4], [cx - r, cy + r * 0.1], [cx - r, cy - r * 0.22]],
        [[cx - r, cy - r * 0.22], [cx - r, cy - r * 0.9], [cx - r * 0.1, cy - r * 0.95], [cx, cy - r * 0.32]],
        [[cx, cy - r * 0.32], [cx + r * 0.1, cy - r * 0.95], [cx + r, cy - r * 0.9], [cx + r, cy - r * 0.22]],
        [[cx + r, cy - r * 0.22], [cx + r, cy + r * 0.1], [cx, cy + r * 0.4], start]
      ]
    };
  }
  function cubicPoint(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
    ];
  }
  function heartCoords(cx, cy, r) {
    const spec = heartCurves(cx, cy, r);
    const pts = [];
    spec.curves.forEach(c => {
      for (let i = 0; i <= 8; i++) pts.push(cubicPoint(c[0], c[1], c[2], c[3], i / 8));
    });
    return pts;
  }
  // Horizontal span of the shape as drawn. A circle is its diameter. A heart is the width of heartPath.
  function drawnWidth(p) {
    const r = R[p.size];
    if (!r) return 0;
    if (p.shape === "circle") return 2 * r;
    if (p.shape === "heart") {
      const xs = heartCoords(0, 0, r).map(pt => pt[0]);
      return Math.max.apply(null, xs) - Math.min.apply(null, xs);
    }
    return 0;
  }
  function heartPath(cx, cy, r) {
    const spec = heartCurves(cx, cy, r);
    const n = p => p[0].toFixed(1) + " " + p[1].toFixed(1);
    let d = "M " + n(spec.start);
    spec.curves.forEach(c => { d += " C " + n(c[1]) + ", " + n(c[2]) + ", " + n(c[3]); });
    return d + " Z";
  }
  function triangleCoords(cx, cy, r) {
    // Base and height both 2r, so a large triangle outweighs a medium square.
    return [[cx, cy - r], [cx + r, cy + r], [cx - r, cy + r]];
  }
  function shoelace(pts) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      sum += pts[i][0] * pts[j][1] - pts[j][0] * pts[i][1];
    }
    return Math.abs(sum) / 2;
  }
  // Filled area of the shape as drawn, in square pixels of the SVG. Size labels are not the measure.
  function pieceArea(p) {
    const r = R[p.size];
    if (!r) return 0;
    if (p.shape === "circle") return Math.PI * r * r;
    if (p.shape === "square") return 4 * r * r;
    if (p.shape === "triangle") return shoelace(triangleCoords(0, 0, r));
    if (p.shape === "star") return shoelace(starCoords(0, 0, r));
    if (p.shape === "heart") return shoelace(heartCoords(0, 0, r));
    return 0;
  }
  function hexCoords(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 3;
      pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
    }
    return pts;
  }
  function diamondCoords(cx, cy, r) {
    return [[cx, cy - r], [cx + r * 0.78, cy], [cx, cy + r], [cx - r * 0.78, cy]];
  }
  function plusPath(cx, cy, r) {
    const a = r * 0.38, b = r;
    return "M " + (cx - a) + " " + (cy - b) + " H " + (cx + a) + " V " + (cy - a) + " H " + (cx + b) + " V " + (cy + a) + " H " + (cx + a) + " V " + (cy + b) + " H " + (cx - a) + " V " + (cy + a) + " H " + (cx - b) + " V " + (cy - a) + " H " + (cx - a) + " Z";
  }
  function shapeNode(doc, p, cx, cy) {
    const r = R[p.size];
    const NS = "http://www.w3.org/2000/svg";
    let el;
    if (p.shape === "circle") {
      el = doc.createElementNS(NS, "circle");
      el.setAttribute("cx", cx); el.setAttribute("cy", cy); el.setAttribute("r", r);
    } else if (p.shape === "square") {
      el = doc.createElementNS(NS, "rect");
      el.setAttribute("x", cx - r); el.setAttribute("y", cy - r);
      el.setAttribute("width", r * 2); el.setAttribute("height", r * 2); el.setAttribute("rx", 3);
    } else if (p.shape === "heart") {
      el = doc.createElementNS(NS, "path");
      el.setAttribute("d", heartPath(cx, cy, r));
    } else if (p.shape === "plus") {
      el = doc.createElementNS(NS, "path");
      el.setAttribute("d", plusPath(cx, cy, r));
    } else {
      el = doc.createElementNS(NS, "polygon");
      const pts = p.shape === "triangle" ? triangleCoords(cx, cy, r) : p.shape === "star" ? starCoords(cx, cy, r) : p.shape === "diamond" ? diamondCoords(cx, cy, r) : hexCoords(cx, cy, r);
      el.setAttribute("points", pts.map(pt => pt[0].toFixed(1) + "," + pt[1].toFixed(1)).join(" "));
    }
    return el;
  }
  let clipSeq = 0;
  function drawMotif(doc, p, cx, cy, clipId) {
    const motif = motifOf(p);
    if (motif === "plain") return null;
    const NS = "http://www.w3.org/2000/svg";
    const r = R[p.size];
    const ink = p.fill ? "#ffffff" : INK[p.color].stroke;
    const g = doc.createElementNS(NS, "g");
    g.setAttribute("clip-path", "url(#" + clipId + ")");
    const stroke = (x1, y1, x2, y2, w) => {
      const line = doc.createElementNS(NS, "line");
      line.setAttribute("x1", x1.toFixed(1)); line.setAttribute("y1", y1.toFixed(1));
      line.setAttribute("x2", x2.toFixed(1)); line.setAttribute("y2", y2.toFixed(1));
      line.setAttribute("stroke", ink); line.setAttribute("stroke-width", w || 2.4);
      line.setAttribute("stroke-linecap", "round");
      g.append(line);
    };
    if (motif === "stripes") {
      for (let y = cy - r + 4; y <= cy + r - 3; y += 6) stroke(cx - r, y, cx + r, y, 2.2);
    } else if (motif === "diag") {
      for (let k = -r; k <= r; k += 6) stroke(cx - r, cy + k, cx + r, cy + k - r * 0.9, 2.2);
    } else if (motif === "bars") {
      for (let x = cx - r + 4; x <= cx + r - 3; x += 6) stroke(x, cy - r, x, cy + r, 2.2);
    } else if (motif === "cross") {
      stroke(cx - r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55, 3.2);
      stroke(cx + r * 0.55, cy - r * 0.55, cx - r * 0.55, cy + r * 0.55, 3.2);
    } else if (motif === "dots") {
      [[-0.38, -0.28], [0.38, -0.28], [0, 0.08], [-0.38, 0.38], [0.38, 0.38]].forEach(pt => {
        const d = doc.createElementNS(NS, "circle");
        d.setAttribute("cx", (cx + pt[0] * r).toFixed(1));
        d.setAttribute("cy", (cy + pt[1] * r).toFixed(1));
        d.setAttribute("r", Math.max(2.4, r * 0.13).toFixed(1));
        d.setAttribute("fill", ink);
        g.append(d);
      });
    } else if (motif === "rings") {
      [0.62, 0.34].forEach(scale => {
        const ring = doc.createElementNS(NS, "circle");
        ring.setAttribute("cx", cx); ring.setAttribute("cy", cy);
        ring.setAttribute("r", (r * scale).toFixed(1));
        ring.setAttribute("fill", "none");
        ring.setAttribute("stroke", ink);
        ring.setAttribute("stroke-width", 2.4);
        g.append(ring);
      });
    }
    return g;
  }
  function drawPiece(doc, p, cx, cy) {
    const el = drawShape(doc, p, cx, cy);
    const rot = p.rot || 0, dots = p.dots || 0, motif = motifOf(p);
    if (!rot && !dots && motif === "plain") return el;
    const NS = "http://www.w3.org/2000/svg";
    const g = doc.createElementNS(NS, "g");
    if (rot) g.setAttribute("transform", "rotate(" + rot + " " + cx + " " + cy + ")");
    g.append(el);
    if (motif !== "plain") {
      const clipId = "rbclip" + (++clipSeq);
      const defs = doc.createElementNS(NS, "defs");
      const clip = doc.createElementNS(NS, "clipPath");
      clip.setAttribute("id", clipId);
      clip.append(shapeNode(doc, p, cx, cy));
      defs.append(clip);
      g.append(defs);
      const overlay = drawMotif(doc, p, cx, cy, clipId);
      if (overlay) g.append(overlay);
    }
    if (dots) {
      const r = R[p.size];
      const dr = Math.max(5.2, r * 0.26), gap = dr * 2.2;
      // Dots sit in a row across the middle; on a pointed shape they follow the shape's turn.
      const dy = p.shape === "triangle" ? r * 0.3 : p.shape === "heart" ? -r * 0.15 : 0;
      for (let i = 0; i < dots; i++) {
        const d = doc.createElementNS(NS, "circle");
        d.setAttribute("cx", (cx + (i - (dots - 1) / 2) * gap).toFixed(1));
        d.setAttribute("cy", (cy + dy).toFixed(1));
        d.setAttribute("r", dr.toFixed(1));
        d.setAttribute("class", "rb-dot");
        d.setAttribute("fill", p.fill ? "#ffffff" : INK[p.color].stroke);
        g.append(d);
      }
    }
    return g;
  }
  function drawShape(doc, p, cx, cy) {
    const ink = INK[p.color];
    const el = shapeNode(doc, p, cx, cy);
    el.setAttribute("fill", p.fill ? ink.fill : "#ffffff");
    el.setAttribute("stroke", p.fill ? ink.stroke : ink.fill);
    el.setAttribute("stroke-width", p.fill ? "2.5" : "4");
    el.setAttribute("stroke-linejoin", "round");
    return el;
  }
  // Neutral generated picture. No image file. Returns null outside a browser.
  function svg(c) {
    const doc = root.document;
    if (!doc || !doc.createElementNS || !c) return null;
    const NS = "http://www.w3.org/2000/svg";
    const el = doc.createElementNS(NS, "svg");
    el.setAttribute("viewBox", "0 0 160 150");
    el.setAttribute("class", "rb-svg");
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("focusable", "false");
    const spots = c.layout === "row" ? [[40, 75], [120, 75]] : [[80, 40], [80, 110]];
    el.append(drawPiece(doc, c.a, spots[0][0], spots[0][1]), drawPiece(doc, c.b, spots[1][0], spots[1][1]));
    return el;
  }

  function cardKey(c) {
    const p = x => [x.shape, x.fill ? 1 : 0, x.color, x.size, x.rot || 0, x.dots || 0, motifOf(x)].join(".");
    return c.layout + "|" + p(c.a) + "|" + p(c.b);
  }
  function differentColors(c) { return c.a.color !== c.b.color; }
  function sameShape(c) { return c.a.shape === c.b.shape; }
  function bothFilled(c) { return c.a.fill && c.b.fill; }
  function bothOutline(c) { return !c.a.fill && !c.b.fill; }
  function exactlyOneOutline(c) { return c.a.fill !== c.b.fill; }
  function topFilledBottomOutline(c) { return c.layout === "stack" && c.a.fill && !c.b.fill; }
  function topOutlineBottomFilled(c) { return c.layout === "stack" && !c.a.fill && c.b.fill; }
  function largerOnTop(c) { return c.layout === "stack" && SIZE_RANK[c.a.size] > SIZE_RANK[c.b.size]; }
  function sameSize(c) { return c.a.size === c.b.size; }
  function largerOnLeft(c) { return c.layout === "row" && SIZE_RANK[c.a.size] > SIZE_RANK[c.b.size]; }
  function largerOnRight(c) { return c.layout === "row" && SIZE_RANK[c.b.size] > SIZE_RANK[c.a.size]; }
  function stacked(c) { return c.layout === "stack"; }
  function sideBySide(c) { return c.layout === "row"; }
  function outlineOnLeft(c) { return c.layout === "row" && !c.a.fill && c.b.fill; }
  function outlineOnRight(c) { return c.layout === "row" && c.a.fill && !c.b.fill; }
  function redOnTopBlueBelow(c) { return c.layout === "stack" && c.a.color === "red" && c.b.color === "blue"; }
  function sideBySideDifferentColors(c) { return c.layout === "row" && c.a.color !== c.b.color; }
  function corneredLeftRoundRight(c) { return c.layout === "row" && !!CORNERED[c.a.shape] && !!ROUND[c.b.shape]; }
  function roundLeftCorneredRight(c) { return c.layout === "row" && !!ROUND[c.a.shape] && !!CORNERED[c.b.shape]; }
  function hasStar(c) { return c.a.shape === "star" || c.b.shape === "star"; }
  function exactlyOneStar(c) { return [c.a.shape, c.b.shape].filter(s => s === "star").length === 1; }
  function hasShape(name) { return c => c.a.shape === name || c.b.shape === name; }
  function hasRound(c) { return !!ROUND[c.a.shape] || !!ROUND[c.b.shape]; }
  function hasCornered(c) { return !!CORNERED[c.a.shape] || !!CORNERED[c.b.shape]; }
  function includesColor(name) { return c => c.a.color === name || c.b.color === name; }
  function bothColor(name) { return c => c.a.color === name && c.b.color === name; }

  const OBVIOUS = {
    sameColor: sameColor, differentColors: differentColors, sameShape: sameShape, differentShapes: c => !sameShape(c),
    bothFilled: bothFilled, bothOutline: bothOutline, exactlyOneOutline: exactlyOneOutline,
    topFilledBottomOutline: topFilledBottomOutline, topOutlineBottomFilled: topOutlineBottomFilled,
    largerOnBottom: largerOnBottom, largerOnTop: largerOnTop, sameSize: sameSize,
    largerOnLeft: largerOnLeft, largerOnRight: largerOnRight,
    stacked: stacked, sideBySide: sideBySide,
    outlineOnLeft: outlineOnLeft, outlineOnRight: outlineOnRight,
    redOnTopBlueBelow: redOnTopBlueBelow, sideBySideDifferentColors: sideBySideDifferentColors,
    corneredLeftRoundRight: corneredLeftRoundRight, roundLeftCorneredRight: roundLeftCorneredRight,
    hasStar: hasStar, exactlyOneStar: exactlyOneStar, starWithRound: starWithRound,
    hasCircle: hasShape("circle"), hasHeart: hasShape("heart"), hasSquare: hasShape("square"), hasTriangle: hasShape("triangle"),
    hasRound: hasRound, hasCornered: hasCornered,
    includesRed: includesColor("red"), includesBlue: includesColor("blue"), includesYellow: includesColor("yellow"), includesGreen: includesColor("green"),
    bothRed: bothColor("red"), bothBlue: bothColor("blue"), bothYellow: bothColor("yellow"), bothGreen: bothColor("green")
  };
  // Rules Luke already played. None of them may be the hidden rule (true of every example).
  const BANNED = ["redOnTopBlueBelow", "sameShape", "topFilledBottomOutline", "sideBySideDifferentColors", "corneredLeftRoundRight"];

  function validCard(c, shapes) {
    if (!c || (c.layout !== "row" && c.layout !== "stack")) return false;
    const allowed = shapes || SHAPES;
    return [c.a, c.b].every(p => p && allowed.indexOf(p.shape) >= 0 && COLORS.indexOf(p.color) >= 0 && SIZE_RANK[p.size] && (p.fill === true || p.fill === false) && [0, 90, 180, 270].indexOf(p.rot || 0) >= 0 && [0, 1, 2, 3].indexOf(p.dots || 0) >= 0 && PATTERNS.indexOf(motifOf(p)) >= 0);
  }
  function audit() {
    const problems = [];
    const bad = msg => problems.push(msg);
    const spec = DAY_SCORE[DAY];
    if (!spec || spec.rounds.length !== ROUNDS.length || spec.rounds.reduce((a, b) => a + b, 0) !== 1000 || spec.slot2 !== 0 || spec.cap !== 1000 || spec.dayTotal != null) {
      bad("day score must be one value per round, adding to 1000 (Rule Breaker alone, no riddle), no second game, day total unchanged");
    }
    if (ROUNDS.length < 1) bad("needs at least 1 round");
    const seen = {};
    ROUNDS.forEach((r, i) => {
      const tag = "round " + (i + 1);
      if (r.tier !== TIERS[i]) bad(tag + " tier");
      if (!RULES[r.rule]) bad(tag + " missing rule");
      if (!r.explain || !r.explain.en || !r.explain.es) bad(tag + " needs EN and ES explanation");
      else if (/[0-9]/.test(r.explain.en + r.explain.es)) bad(tag + " explanation has a digit");
      if (!Array.isArray(r.examples) || r.examples.length !== 3) bad(tag + " needs 3 examples");
      if (!Array.isArray(r.options) || r.options.length !== 4) bad(tag + " needs 4 options");
      if (!Number.isInteger(r.answer) || r.answer < 0 || r.answer > 3) bad(tag + " answer index");
      const cards = (r.examples || []).concat(r.options || []);
      cards.forEach((c, j) => { if (!validCard(c)) bad(tag + " card " + j + " is not two simple shapes"); });
      const keys = cards.map(cardKey);
      keys.forEach((k, j) => { if (seen[k]) bad(tag + " repeats a picture also used in " + seen[k]); else seen[k] = tag + "#" + j; });
      const pred = RULES[r.rule];
      if (pred && r.examples && r.options) {
        if (!r.examples.every(pred)) bad(tag + " an example breaks the rule");
        const hits = r.options.filter(pred);
        if (hits.length !== 1 || !pred(r.options[r.answer])) bad(tag + " must have exactly one matching option");
        r.options.forEach((o, j) => { if (j !== r.answer && pred(o)) bad(tag + " wrong option " + j + " also matches"); });
      }
      BANNED.forEach(name => {
        if (r.examples && r.examples.every(OBVIOUS[name])) bad(tag + " reuses banned rule " + name);
      });
      Object.keys(OBVIOUS).forEach(name => {
        if (name === r.rule || !r.examples || !r.options) return;
        // A star or a circle by itself is only half of "both". Distractors may have one.
        if (r.rule === "starWithRound" && (name === "hasStar" || name === "exactlyOneStar" || name === "hasCircle" || name === "hasRound")) return;
        const P = OBVIOUS[name];
        if (!r.examples.every(P)) return;
        const optHits = r.options.filter(P);
        if (optHits.length === r.options.length) return; // format of every card in the round
        // Harder rounds (Luke, Dec 15) use near-miss distractors on purpose, so a broader obvious property may
        // hold for a wrong option. No obvious property may be true of every example and of exactly one option
        // that is NOT the answer (that would point players to a wrong choice).
        if (optHits.length === 1 && !P(r.options[r.answer])) bad(tag + " alternative " + name + " picks a wrong option only");
      });
    });
    return problems;
  }
  function audit1222() {
    const problems = [];
    const bad = msg => problems.push(msg);
    const spec = DAY_SCORE["2026-12-22"];
    if (!spec || spec.rounds.length !== ROUNDS_1222.length || spec.rounds.reduce((a, b) => a + b, 0) !== 750 || spec.slot2 !== 0 || spec.cap !== 750) {
      bad("Dec 22 score must be four rounds adding to 750");
    }
    const seen = {};
    ROUNDS_1222.forEach((r, i) => {
      const tag = "dec22 round " + (i + 1);
      if (r.tier !== TIERS_1222[i]) bad(tag + " tier");
      if (!RULES[r.rule]) bad(tag + " missing rule");
      if (!r.explain || !r.explain.en || !r.explain.es) bad(tag + " needs EN and ES explanation");
      if (!Array.isArray(r.examples) || r.examples.length !== 3) bad(tag + " needs 3 examples");
      if (!Array.isArray(r.options) || r.options.length !== 4) bad(tag + " needs 4 options");
      const cards = (r.examples || []).concat(r.options || []);
      cards.forEach((c, j) => { if (!validCard(c, SHAPES_1222)) bad(tag + " card " + j + " is not a valid picture"); });
      cards.map(cardKey).forEach((k, j) => { if (seen[k]) bad(tag + " repeats a picture also used in " + seen[k]); else seen[k] = tag + "#" + j; });
      const pred = RULES[r.rule];
      if (pred && r.examples && r.options) {
        if (!r.examples.every(pred)) bad(tag + " an example breaks the rule");
        const hits = r.options.filter(pred);
        if (hits.length !== 1 || !pred(r.options[r.answer])) bad(tag + " must have exactly one matching option");
      }
      if (["sameDirection", "outlineHasMoreDots", "biggerOnTop", "sameColor"].indexOf(r.rule) >= 0) bad(tag + " reuses a Dec 16 starter rule");
    });
    return problems;
  }

  const api = {
    DAY: DAY, DAY_SCORE: DAY_SCORE, ROUNDS: ROUNDS, ROUNDS_1222: ROUNDS_1222, RULES: RULES, OBVIOUS: OBVIOUS, BANNED: BANNED, R: R, pieceArea: pieceArea, drawnWidth: drawnWidth,
    ROUND_SECS: ROUND_SECS, ROUND_SECS_1222: ROUND_SECS_1222, roundSecs: roundSecs, on: on, plan: plan, passes: passes, score: score, detail: detail, maxes: maxes,
    describe: describe, svg: svg, demo: demo, DEMO: DEMO, DEMO_1222: DEMO_1222, audit: audit, audit1222: audit1222, cardKey: cardKey, WORD: WORD
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.RuleBreaker = api;
})(typeof window !== "undefined" ? window : globalThis);

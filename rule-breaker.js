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
    red: { fill: "#e63946", stroke: "#9f1239", gloss: "#ff8a93" },
    blue: { fill: "#2563eb", stroke: "#1e3a8a", gloss: "#93c5fd" },
    yellow: { fill: "#f59e0b", stroke: "#b45309", gloss: "#fde68a" },
    green: { fill: "#10b981", stroke: "#047857", gloss: "#6ee7b7" }
  };
  const R = { sm: 12, md: 20, lg: 36 };
  // Rule Breaker alone is Think Fast on Dec 16 (1,000 = 100 / 150 / 200 / 250 / 300, five rounds, no riddle). slot2 is 0: there is no second game.
  const DAY_SCORE = {
    "2026-12-16": { rounds: [100, 150, 200, 250, 300], slot2: 0, cap: 1000, dayTotal: null }
  };
  // Wednesday 2026-12-23: four clean rounds worth 750 after the chessboard guesstimate. Dec 16 keeps its own five-round game.
  const DAY_SCORE_23 = { rounds: [100, 150, 200, 300], slot2: 0, cap: 750, dayTotal: null };
  // Wednesday 2026-12-30: Rule Breaker alone, the Dec 16 five-round 1,000-point setup, no riddle.
  const DAY_SCORE_30 = { rounds: [100, 150, 200, 250, 300], slot2: 0, cap: 1000, dayTotal: null };
  const TIERS_23 = ["easy", "medium", "medium-hard", "hard"];
  const ROUND_SECS = 25; // Luke, Dec 15, 10:17 PM: 25 seconds per round.
  const TIERS = ["easy", "medium", "medium-hard", "medium-hard", "hard"];
  const TIER_EN = { easy: "Easy", medium: "Medium", "medium-hard": "Medium-hard", hard: "Hard" };
  const TIER_ES = { easy: "Fácil", medium: "Media", "medium-hard": "Media-difícil", hard: "Difícil" };
  const WORD = {
    en: {
      circle: "circle", square: "square", triangle: "triangle", star: "star", heart: "heart",
      red: "red", blue: "blue", yellow: "yellow", green: "green",
      sm: "small", md: "medium", lg: "large",
      filled: "filled", outline: "outline",
      left: "On the left", right: "On the right", top: "On top", bottom: "On the bottom"
    },
    es: {
      circle: "círculo", square: "cuadrado", triangle: "triángulo", star: "estrella", heart: "corazón",
      red: "rojo", blue: "azul", yellow: "amarillo", green: "verde",
      sm: "chico", md: "mediano", lg: "grande",
      filled: "relleno", outline: "contorno",
      left: "A la izquierda", right: "A la derecha", top: "Arriba", bottom: "Abajo"
    }
  };

  // rot: degrees clockwise (0 = points up; a heart's point is down at 0). dots: small inner dots (drawn in a row).
  const POINTED = { triangle: 1, star: 1, heart: 1 };
  function piece(shape, fill, color, size, rot, dots) { return { shape: shape, fill: !!fill, color: color, size: size, rot: rot || 0, dots: dots || 0 }; }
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
  // Wednesday preview rules. Clean Dec 16 vocabulary only: shape, color, fill, size, layout, facing, inner dots.
  function sameColorOneFilled(c) { return !!c && c.a.color === c.b.color && c.a.fill !== c.b.fill; }
  function largerHasMoreDots(c) {
    if (!c || c.a.size === c.b.size) return false;
    const big = SIZE_RANK[c.a.size] > SIZE_RANK[c.b.size] ? c.a : c.b;
    const small = big === c.a ? c.b : c.a;
    return (big.dots || 0) > (small.dots || 0);
  }
  // Side by side, left shape points right and right shape points left. A heart points down at rot 0,
  // so heart rot 270 faces right and heart rot 90 faces left. A triangle or star faces right at rot 90 and left at rot 270.
  function facingEachOther(c) {
    if (!c || c.layout !== "row" || !POINTED[c.a.shape] || !POINTED[c.b.shape]) return false;
    return facing(c.a) === 90 && facing(c.b) === 270;
  }
  function smallerFilledOnLargerOutline(c) {
    return !!c && c.layout === "stack" && SIZE_RANK[c.a.size] < SIZE_RANK[c.b.size] && !!c.a.fill && !c.b.fill;
  }
  // Wednesday 2026-12-30 rules. Logic only: shape, size, dots, facing, color, fill.
  function exactlyOneHeart(c) {
    return !!c && [c.a.shape, c.b.shape].filter(s => s === "heart").length === 1;
  }
  function exactlyOneHasDots(c) {
    return !!c && (((c.a.dots || 0) > 0) !== ((c.b.dots || 0) > 0));
  }
  // Side by side, the left shape points left and the right shape points right.
  // Stacked, the top shape points up and the bottom shape points down.
  function pointingAway(c) {
    if (!c || !POINTED[c.a.shape] || !POINTED[c.b.shape]) return false;
    if (c.layout === "row") return facing(c.a) === 270 && facing(c.b) === 90;
    if (c.layout === "stack") return facing(c.a) === 0 && facing(c.b) === 180;
    return false;
  }
  function redOutlineOtherFilled(c) {
    if (!c) return false;
    const reds = [c.a, c.b].filter(p => p.color === "red");
    if (reds.length !== 1) return false;
    const red = reds[0], other = red === c.a ? c.b : c.a;
    return !red.fill && !!other.fill;
  }
  const RULES = { sameColor: sameColor, largerOnBottom: largerOnBottom, starWithRound: starWithRound,
    sameDirection: sameDirection, outlineHasMoreDots: outlineHasMoreDots, biggerOnTop: biggerOnTop, topOutlineBottomFilled: topOutlineBottomFilled, sameDirectionAndSameDots: sameDirectionAndSameDots,
    sameColorOneFilled: sameColorOneFilled, largerHasMoreDots: largerHasMoreDots, facingEachOther: facingEachOther, smallerFilledOnLargerOutline: smallerFilledOnLargerOutline,
    exactlyOneHeart: exactlyOneHeart, sameSize: sameSize, exactlyOneHasDots: exactlyOneHasDots, pointingAway: pointingAway, redOutlineOtherFilled: redOutlineOtherFilled };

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

  // Wednesday 2026-12-23 preview rounds. None of these rules is a Dec 16 rule.
  const ROUNDS_23 = [
    {
      id: "same-color-one-filled", rule: "sameColorOneFilled", tier: "easy",
      explain: { en: "Both shapes are the same color, with one filled and one outline.", es: "Las dos figuras son del mismo color, una rellena y otra de contorno." },
      examples: [
        card("row", piece("circle", true, "red", "md"), piece("square", false, "red", "lg")),
        card("stack", piece("triangle", false, "blue", "lg"), piece("heart", true, "blue", "sm")),
        card("row", piece("star", true, "green", "sm"), piece("circle", false, "green", "md"))
      ],
      options: [
        card("row", piece("heart", true, "yellow", "md"), piece("square", true, "yellow", "lg")),
        card("stack", piece("circle", false, "blue", "md"), piece("star", true, "blue", "lg")),
        card("row", piece("triangle", true, "red", "lg"), piece("heart", false, "green", "md")),
        card("stack", piece("square", false, "red", "sm"), piece("circle", false, "red", "lg"))
      ],
      answer: 1
    },
    {
      id: "larger-more-dots", rule: "largerHasMoreDots", tier: "medium",
      explain: { en: "The larger shape has more dots than the smaller shape.", es: "La figura más grande tiene más puntos que la figura más chica." },
      examples: [
        card("row", piece("circle", true, "red", "lg", 0, 3), piece("square", false, "blue", "sm", 0, 1)),
        card("stack", piece("triangle", false, "green", "sm", 0, 0), piece("heart", true, "yellow", "lg", 0, 2)),
        card("row", piece("star", true, "blue", "md", 0, 1), piece("circle", false, "red", "lg", 0, 3))
      ],
      options: [
        card("row", piece("square", false, "yellow", "lg", 0, 1), piece("circle", true, "green", "md", 0, 2)),
        card("stack", piece("heart", true, "blue", "md", 0, 2), piece("triangle", false, "red", "lg", 0, 2)),
        card("row", piece("circle", true, "red", "lg", 0, 0), piece("square", false, "blue", "sm", 0, 1)),
        card("stack", piece("circle", false, "green", "lg", 0, 3), piece("square", true, "yellow", "sm", 0, 0))
      ],
      answer: 3
    },
    {
      id: "facing-each-other", rule: "facingEachOther", tier: "medium-hard",
      explain: { en: "Side by side, the two shapes point toward each other.", es: "Lado a lado, las dos figuras apuntan una hacia la otra." },
      examples: [
        card("row", piece("triangle", true, "red", "md", 90), piece("star", false, "blue", "lg", 270)),
        card("row", piece("heart", false, "green", "lg", 270), piece("triangle", true, "yellow", "md", 270)),
        card("row", piece("star", true, "blue", "sm", 90), piece("heart", true, "red", "md", 90))
      ],
      options: [
        card("row", piece("triangle", false, "yellow", "lg", 90), piece("heart", true, "blue", "md", 90)),
        card("row", piece("star", true, "red", "md", 270), piece("triangle", false, "green", "lg", 90)),
        card("row", piece("heart", true, "green", "md", 270), piece("star", false, "yellow", "lg", 90)),
        card("stack", piece("triangle", true, "blue", "md", 180), piece("heart", false, "red", "lg", 0))
      ],
      answer: 0
    },
    {
      id: "smaller-filled-on-larger-outline", rule: "smallerFilledOnLargerOutline", tier: "hard",
      explain: { en: "Stacked vertically, the smaller shape is filled and sits on top of the larger outline shape.", es: "Apiladas, la figura más chica está rellena y va encima de la figura más grande de contorno." },
      examples: [
        card("stack", piece("circle", true, "red", "sm"), piece("square", false, "blue", "lg")),
        card("stack", piece("triangle", true, "green", "md"), piece("heart", false, "yellow", "lg")),
        card("stack", piece("star", true, "blue", "sm"), piece("circle", false, "red", "md"))
      ],
      options: [
        card("stack", piece("square", true, "yellow", "lg"), piece("circle", false, "red", "sm")),
        card("stack", piece("heart", false, "blue", "sm"), piece("triangle", true, "green", "lg")),
        card("stack", piece("circle", true, "green", "sm"), piece("star", false, "yellow", "lg")),
        card("row", piece("triangle", true, "red", "sm"), piece("square", false, "blue", "lg"))
      ],
      answer: 2
    }
  ];

  // Wednesday 2026-12-30: five rounds, Rule Breaker alone. None of these rules is a Dec 16 or Dec 23 rule.
  const ROUNDS_30 = [
    {
      id: "exactly-one-heart", rule: "exactlyOneHeart", tier: "easy",
      explain: { en: "Exactly one of the two shapes is a heart.", es: "Exactamente una de las dos figuras es un corazón." },
      examples: [
        card("row", piece("heart", true, "red", "md"), piece("square", false, "blue", "lg")),
        card("stack", piece("circle", false, "green", "sm"), piece("heart", true, "yellow", "lg")),
        card("row", piece("triangle", true, "blue", "lg", 90), piece("heart", false, "green", "md"))
      ],
      options: [
        card("stack", piece("heart", true, "blue", "sm"), piece("heart", false, "red", "md")),
        card("row", piece("star", true, "yellow", "md", 0), piece("circle", false, "red", "lg")),
        card("row", piece("square", false, "green", "lg"), piece("heart", true, "blue", "sm")),
        card("stack", piece("triangle", false, "red", "md", 180), piece("star", true, "green", "sm", 0))
      ],
      answer: 2
    },
    {
      id: "same-size", rule: "sameSize", tier: "medium",
      explain: { en: "The two shapes are the same size.", es: "Las dos figuras son del mismo tamaño." },
      examples: [
        card("row", piece("circle", true, "green", "lg"), piece("star", false, "red", "lg", 90)),
        card("stack", piece("square", false, "yellow", "sm"), piece("heart", true, "blue", "sm")),
        card("row", piece("triangle", true, "red", "md", 180), piece("circle", true, "yellow", "md"))
      ],
      options: [
        card("stack", piece("heart", true, "green", "lg"), piece("square", true, "green", "sm")),
        card("row", piece("circle", false, "red", "sm"), piece("triangle", true, "blue", "lg", 270)),
        card("stack", piece("star", true, "blue", "md", 0), piece("circle", false, "green", "lg")),
        card("row", piece("heart", false, "yellow", "md"), piece("triangle", true, "green", "md", 90))
      ],
      answer: 3
    },
    {
      id: "exactly-one-dots", rule: "exactlyOneHasDots", tier: "medium-hard",
      explain: { en: "Exactly one of the two shapes has dots inside it.", es: "Exactamente una de las dos figuras tiene puntos adentro." },
      examples: [
        card("row", piece("square", false, "red", "lg", 0, 2), piece("heart", true, "green", "md")),
        card("stack", piece("circle", true, "blue", "sm"), piece("triangle", false, "yellow", "lg", 90, 3)),
        card("row", piece("star", true, "yellow", "md", 270, 1), piece("circle", false, "red", "md"))
      ],
      options: [
        card("stack", piece("heart", false, "blue", "lg", 0, 1), piece("square", true, "red", "sm", 0, 2)),
        card("row", piece("circle", true, "green", "md"), piece("star", false, "blue", "lg", 0, 3)),
        card("row", piece("triangle", false, "yellow", "sm", 180), piece("heart", true, "red", "lg")),
        card("stack", piece("square", true, "green", "lg", 0, 3), piece("triangle", true, "yellow", "md", 0, 3))
      ],
      answer: 1
    },
    {
      id: "pointing-away", rule: "pointingAway", tier: "medium-hard",
      explain: { en: "The two shapes point away from each other.", es: "Las dos figuras apuntan hacia lados opuestos, alejándose una de la otra." },
      examples: [
        card("row", piece("triangle", true, "blue", "md", 270), piece("star", false, "red", "lg", 90)),
        card("stack", piece("star", false, "green", "sm", 0), piece("triangle", true, "yellow", "md", 180)),
        card("row", piece("star", true, "yellow", "lg", 270), piece("triangle", false, "blue", "sm", 90))
      ],
      options: [
        card("row", piece("star", false, "blue", "md", 90), piece("triangle", true, "green", "lg", 90)),
        card("row", piece("triangle", false, "red", "lg", 270), piece("star", true, "yellow", "sm", 90)),
        card("stack", piece("triangle", true, "green", "sm", 180), piece("triangle", false, "red", "lg", 0)),
        card("row", piece("star", true, "red", "md", 0), piece("star", false, "green", "sm", 180))
      ],
      answer: 1
    },
    {
      id: "red-outline-other-filled", rule: "redOutlineOtherFilled", tier: "hard",
      explain: { en: "The red shape is an outline, and the other shape is filled.", es: "La figura roja es de contorno y la otra figura está rellena." },
      examples: [
        card("row", piece("circle", false, "red", "sm"), piece("star", true, "green", "lg", 90)),
        card("stack", piece("square", true, "blue", "lg"), piece("triangle", false, "red", "md", 180)),
        card("row", piece("heart", true, "yellow", "md"), piece("circle", false, "red", "md"))
      ],
      options: [
        card("row", piece("square", true, "red", "md"), piece("heart", false, "green", "lg")),
        card("stack", piece("star", false, "blue", "sm", 0), piece("circle", true, "green", "lg")),
        card("row", piece("heart", false, "red", "lg"), piece("triangle", false, "blue", "sm", 270)),
        card("stack", piece("triangle", true, "yellow", "sm", 0), piece("heart", false, "red", "md"))
      ],
      answer: 3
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
  function demo(lang) {
    const es = lang === "es";
    return { rule: es ? DEMO.rule.es : DEMO.rule.en, why: es ? DEMO.why.es : DEMO.why.en, examples: DEMO.examples, options: DEMO.options, answer: DEMO.answer };
  }

  function on(key) { return key === DAY || key === "2026-12-23" || key === "2026-12-30"; }
  function specFor(key) { return key === DAY ? DAY_SCORE[DAY] : key === "2026-12-23" ? DAY_SCORE_23 : key === "2026-12-30" ? DAY_SCORE_30 : null; }
  function roundsFor(key) { return key === "2026-12-23" ? ROUNDS_23 : key === "2026-12-30" ? ROUNDS_30 : ROUNDS; }
  function plan(key, lang) {
    const spec = specFor(key);
    if (!spec) return null;
    const es = lang === "es";
    const rounds = roundsFor(key).map((r, i) => ({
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
      tiers: rounds.map(r => r.tier)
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
  const FEMININE = { star: 1 };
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
  function drawPiece(doc, p, cx, cy) {
    const el = drawShape(doc, p, cx, cy);
    const rot = p.rot || 0, dots = p.dots || 0;
    if (!rot && !dots) return el;
    const NS = "http://www.w3.org/2000/svg";
    const g = doc.createElementNS(NS, "g");
    if (rot) g.setAttribute("transform", "rotate(" + rot + " " + cx + " " + cy + ")");
    g.append(el);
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
        d.setAttribute("fill", p.fill ? "#ffffff" : INK[p.color].fill);
        d.setAttribute("stroke", p.fill ? INK[p.color].stroke : "#fffaf3");
        d.setAttribute("stroke-width", "1.6");
        g.append(d);
      }
    }
    return g;
  }
  function drawShape(doc, p, cx, cy) {
    const ink = INK[p.color];
    const r = R[p.size];
    const NS = "http://www.w3.org/2000/svg";
    let el;
    if (p.shape === "circle") el = doc.createElementNS(NS, "circle");
    else if (p.shape === "square") el = doc.createElementNS(NS, "rect");
    else if (p.shape === "heart") el = doc.createElementNS(NS, "path");
    else el = doc.createElementNS(NS, "polygon");
    if (p.shape === "circle") { el.setAttribute("cx", cx); el.setAttribute("cy", cy); el.setAttribute("r", r); }
    else if (p.shape === "square") {
      el.setAttribute("x", cx - r); el.setAttribute("y", cy - r);
      el.setAttribute("width", r * 2); el.setAttribute("height", r * 2); el.setAttribute("rx", Math.max(4, r * 0.28));
    } else if (p.shape === "triangle") {
      el.setAttribute("points", triangleCoords(cx, cy, r).map(pt => pt[0].toFixed(1) + "," + pt[1].toFixed(1)).join(" "));
    } else if (p.shape === "star") el.setAttribute("points", starPoints(cx, cy, r));
    else el.setAttribute("d", heartPath(cx, cy, r));
    el.setAttribute("fill", p.fill ? ink.fill : "#fffdf8");
    el.setAttribute("stroke", p.fill ? ink.stroke : ink.fill);
    el.setAttribute("stroke-width", p.fill ? "2.4" : "3.6");
    el.setAttribute("stroke-linejoin", "round");
    el.setAttribute("stroke-linecap", "round");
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
    const p = x => [x.shape, x.fill ? 1 : 0, x.color, x.size, x.rot || 0, x.dots || 0].join(".");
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

  function validCard(c) {
    if (!c || (c.layout !== "row" && c.layout !== "stack")) return false;
    return [c.a, c.b].every(p => p && SHAPES.indexOf(p.shape) >= 0 && COLORS.indexOf(p.color) >= 0 && SIZE_RANK[p.size] && (p.fill === true || p.fill === false) && [0, 90, 180, 270].indexOf(p.rot || 0) >= 0 && [0, 1, 2, 3].indexOf(p.dots || 0) >= 0);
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
    // Wednesday preview rounds use their own four-round score and must not change the Dec 16 audit above.
    const seen23 = {};
    ROUNDS_23.forEach((r, i) => {
      const tag = "dec23 round " + (i + 1);
      if (r.tier !== TIERS_23[i]) bad(tag + " tier");
      if (!RULES[r.rule]) bad(tag + " missing rule");
      if (!r.explain || !r.explain.en || !r.explain.es) bad(tag + " needs EN and ES explanation");
      else if (/[0-9]/.test(r.explain.en + r.explain.es)) bad(tag + " explanation has a digit");
      if (!Array.isArray(r.examples) || r.examples.length !== 3) bad(tag + " needs 3 examples");
      if (!Array.isArray(r.options) || r.options.length !== 4) bad(tag + " needs 4 options");
      const cards = (r.examples || []).concat(r.options || []);
      cards.forEach((c, j) => {
        if (!validCard(c)) bad(tag + " card " + j + " is not two simple shapes");
        [c.a, c.b].forEach(p => { if (p && p.pattern) bad(tag + " uses a pattern"); });
      });
      cards.map(cardKey).forEach((k, j) => { if (seen23[k]) bad(tag + " repeats a picture also used in " + seen23[k]); else seen23[k] = tag + "#" + j; });
      const pred = RULES[r.rule];
      if (pred && r.examples && r.options) {
        if (!r.examples.every(pred)) bad(tag + " an example breaks the rule");
        const hits = r.options.filter(pred);
        if (hits.length !== 1 || !pred(r.options[r.answer])) bad(tag + " must have exactly one matching option");
      }
    });
    if (!DAY_SCORE_23 || DAY_SCORE_23.rounds.join() !== "100,150,200,300" || DAY_SCORE_23.cap !== 750) bad("dec23 score must be 100 / 150 / 200 / 300");
    // Dec 30 uses the Dec 16 five-round 1,000-point score and its own rounds.
    const seen30 = {};
    ROUNDS_30.forEach((r, i) => {
      const tag = "dec30 round " + (i + 1);
      if (r.tier !== TIERS[i]) bad(tag + " tier");
      if (!RULES[r.rule]) bad(tag + " missing rule");
      if (!r.explain || !r.explain.en || !r.explain.es) bad(tag + " needs EN and ES explanation");
      else if (/[0-9]/.test(r.explain.en + r.explain.es)) bad(tag + " explanation has a digit");
      if (!Array.isArray(r.examples) || r.examples.length !== 3) bad(tag + " needs 3 examples");
      if (!Array.isArray(r.options) || r.options.length !== 4) bad(tag + " needs 4 options");
      if (!Number.isInteger(r.answer) || r.answer < 0 || r.answer > 3) bad(tag + " answer index");
      const cards = (r.examples || []).concat(r.options || []);
      cards.forEach((c, j) => { if (!validCard(c)) bad(tag + " card " + j + " is not two simple shapes"); });
      cards.map(cardKey).forEach((k, j) => { if (seen30[k]) bad(tag + " repeats a picture also used in " + seen30[k]); else seen30[k] = tag + "#" + j; });
      const pred = RULES[r.rule];
      if (pred && r.examples && r.options) {
        if (!r.examples.every(pred)) bad(tag + " an example breaks the rule");
        const hits = r.options.filter(pred);
        if (hits.length !== 1 || !pred(r.options[r.answer])) bad(tag + " must have exactly one matching option");
        r.options.forEach((o, j) => { if (j !== r.answer && pred(o)) bad(tag + " wrong option " + j + " also matches"); });
      }
    });
    if (!DAY_SCORE_30 || DAY_SCORE_30.rounds.join() !== "100,150,200,250,300" || DAY_SCORE_30.slot2 !== 0 || DAY_SCORE_30.cap !== 1000) bad("dec30 score must be 100 / 150 / 200 / 250 / 300, Rule Breaker alone");
    return problems;
  }

  const api = {
    DAY: DAY, DAY_SCORE: DAY_SCORE, DAY_SCORE_30: DAY_SCORE_30, ROUNDS: ROUNDS, ROUNDS_23: ROUNDS_23, ROUNDS_30: ROUNDS_30, RULES: RULES, OBVIOUS: OBVIOUS, BANNED: BANNED, R: R, pieceArea: pieceArea, drawnWidth: drawnWidth,
    ROUND_SECS: ROUND_SECS, on: on, plan: plan, passes: passes, score: score, detail: detail, maxes: maxes,
    describe: describe, svg: svg, demo: demo, DEMO: DEMO, audit: audit, cardKey: cardKey, WORD: WORD
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.RuleBreaker = api;
})(typeof window !== "undefined" ? window : globalThis);

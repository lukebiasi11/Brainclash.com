/* City Street, a side-by-side Spot the Difference Brain Teaser for slot 5.
   Matches the practice Page: a busy street, 8 subtle differences, 45 seconds,
   100 points per find, leftover time worth up to 100 if all 8 are found,
   a combo bonus for finds within 3.5 seconds, a miss costs 40 points and
   4 seconds, a hint costs 80 (up to 2), and the score is clamped 0-1,000.
   The category is worth 1,000. The day total stays 5,000.
   A stored day keeps the slot-5 label it was played under.

   SLOT-5 SCHEDULE. Swap or add dates in DAYS to play City Street on another
   day. Leave a date in the list after it has been played so stored results
   keep the City Street name. Each date names its scene in SCENES: 2026-11-30
   is the cafe street, 2026-12-04 is Bakery Row, 2026-12-08 is Winter Square
   (DRAFT until Luke approves it).
   2026-12-21 is Harbor Pier, worth 750 after the 250-point guesstimate.
   2026-12-29 is a farmers' market street, worth 1,000 with no riddle. */
(function (root) {
  "use strict";
  const DAYS = ["2026-11-30", "2026-12-04", "2026-12-08", "2026-12-21", "2026-12-29"];
  const NAME = "City Street";
  const TIME_MS = 45000;
  const FIND_PTS = 100;
  const TIME_BONUS = 100;
  const WRONG_COST = 40;
  const HINT_COST = 80;
  const HINTS = 2;
  const WRONG_MS = 4000;
  const COMBO_MS = 3500;
  const CAP = 1000;
  const VW = 320;
  const VH = 240;
  const STACK_AT = 500;
  const HIT_PAD = 18; // viewBox units: a near tap still counts as a find
  const TAP_MAX_PX = 10;
  const TAP_MAX_MS = 300;
  const TAP_DEBOUNCE_MS = 400;
  const DBL_MAX_MS = 350;
  const DBL_MAX_PX = 24;

  const DIFFS = [
    { id: "num", label: "Building number 128 vs 126", x: 50, y: 124, r: 22 },
    { id: "clock", label: "Clock at 10:10 vs 10:12", x: 156, y: 40, r: 24 },
    { id: "hours", label: "Cafe hours 7-7 vs 7-6", x: 50, y: 148, r: 20 },
    { id: "window", label: "One office window unlit", x: 168, y: 96, r: 18 },
    { id: "pigeon", label: "Pigeon missing from the ledge", x: 20, y: 52, r: 20 },
    { id: "awning", label: "Cafe awning stripe pattern", x: 50, y: 108, r: 24 },
    { id: "meter", label: "Parking meter 25 vs 35", x: 22, y: 168, r: 20 },
    { id: "puddle", label: "Lamp reflection in the puddle", x: 208, y: 216, r: 24 }
  ];
  const DIFF_ES = {
    num: "Número del edificio 128 vs 126",
    clock: "Reloj a las 10:10 vs 10:12",
    hours: "Horario del café 7-7 vs 7-6",
    window: "Una ventana de oficina apagada",
    pigeon: "Falta la paloma en la cornisa",
    awning: "Patrón de rayas del toldo",
    meter: "Parquímetro 25 vs 35",
    puddle: "Reflejo de la farola en el charco"
  };

  // 2026-12-04 scene: Bakery Row. No clock-time difference and none of the Nov 30 street.
  const DIFFS_1204 = [
    { id: "flag", label: "Rooftop flag red vs blue", x: 167, y: 14, r: 14 },
    { id: "cat", label: "Cat in the arched window missing", x: 156, y: 64, r: 18 },
    { id: "stripe", label: "Bakery awning stripe pink vs teal", x: 55, y: 112, r: 16 },
    { id: "basket", label: "Bike basket missing", x: 158, y: 171, r: 15 },
    { id: "plant", label: "Balcony plant pot missing", x: 262, y: 92, r: 18 },
    { id: "lamp", label: "Street lamp lit vs dark", x: 204, y: 104, r: 16 },
    { id: "bus", label: "Bus stop sign 14 vs 41", x: 250, y: 146, r: 15 },
    { id: "zebra", label: "Crosswalk stripe missing", x: 86, y: 214, r: 18 }
  ];
  const DIFF_ES_1204 = {
    flag: "Bandera del tejado roja vs azul",
    cat: "Falta el gato en la ventana con arco",
    stripe: "Franja del toldo de la panadería rosa vs turquesa",
    basket: "Falta la canasta de la bicicleta",
    plant: "Falta la maceta del balcón",
    lamp: "Farola encendida vs apagada",
    bus: "Letrero de la parada de autobús 14 vs 41",
    zebra: "Falta una franja del cruce peatonal"
  };
  const INTRO_1204 = "Eight subtle differences on Bakery Row, 45 seconds. Both pictures stay on screen. Double-tap a difference to mark it. Single taps and swipes don't count. Look for a flag, a cat, an awning stripe, a bike basket, a plant, a street lamp, a bus sign and the crosswalk. Each find is 100 points. If you find them all, leftover time is worth up to 100. Quick consecutive finds earn a combo bonus. A missed double-tap costs 40 points and 4 seconds. A hint costs 80 and pulses one spot. Up to 1,000 points.";
  const INTRO_ES_1204 = "Ocho diferencias sutiles en la Calle de las Panaderías, 45 segundos. Las dos imágenes se quedan en pantalla. Toca dos veces una diferencia para marcarla. Los toques simples y deslizar no cuentan. Fíjate en una bandera, un gato, una franja del toldo, la canasta de una bicicleta, una planta, una farola, un letrero de autobús y el cruce peatonal. Cada acierto vale 100 puntos. Si las encuentras todas, el tiempo que te sobra vale hasta 100. Hallazgos rápidos seguidos dan un bono de combo. Un toque doble fallido resta 40 puntos y 4 segundos. Una pista cuesta 80 y señala un lugar. Hasta 1,000 puntos.";

  // 2026-12-08 scene: Winter Square. No clock, no flag, no crosswalk, no bus sign and no cat (none of the earlier streets).
  const DIFFS_1208 = [
    { id: "smoke", label: "Chimney smoke missing", x: 76, y: 12, r: 14 },
    { id: "wreath", label: "Wreath on the toy shop door missing", x: 37, y: 136, r: 14 },
    { id: "star", label: "Tree-top star missing", x: 160, y: 52, r: 14 },
    { id: "ornament", label: "One tree ornament red vs blue", x: 180, y: 120, r: 12 },
    { id: "bulb", label: "One string light lit vs dark", x: 274, y: 104, r: 12 },
    { id: "price", label: "Cocoa sign $3 vs $4", x: 292, y: 176, r: 14 },
    { id: "nose", label: "Snowman's carrot nose missing", x: 104, y: 156, r: 12 },
    { id: "sled", label: "Sled red vs green", x: 212, y: 180, r: 15 }
  ];
  const DIFF_ES_1208 = {
    smoke: "Falta el humo de la chimenea",
    wreath: "Falta la corona en la puerta de la juguetería",
    star: "Falta la estrella en la punta del árbol",
    ornament: "Un adorno del árbol rojo vs azul",
    bulb: "Una luz de la guirnalda encendida vs apagada",
    price: "Letrero del chocolate $3 vs $4",
    nose: "Falta la nariz de zanahoria del muñeco de nieve",
    sled: "Trineo rojo vs verde"
  };
  const INTRO_1208 = "Eight subtle differences on Winter Square, 45 seconds. Both pictures stay on screen. Double-tap a difference to mark it. Single taps and swipes don't count. Look for chimney smoke, a wreath, the tree-top star, an ornament, a string light, a price sign, a snowman and a sled. Each find is 100 points. If you find them all, leftover time is worth up to 100. Quick consecutive finds earn a combo bonus. A missed double-tap costs 40 points and 4 seconds. A hint costs 80 and pulses one spot. Up to 1,000 points.";
  const INTRO_ES_1208 = "Ocho diferencias sutiles en la Plaza de Invierno, 45 segundos. Las dos imágenes se quedan en pantalla. Toca dos veces una diferencia para marcarla. Los toques simples y deslizar no cuentan. Fíjate en el humo de una chimenea, una corona, la estrella del árbol, un adorno, una luz de la guirnalda, un letrero de precio, un muñeco de nieve y un trineo. Cada acierto vale 100 puntos. Si las encuentras todas, el tiempo que te sobra vale hasta 100. Hallazgos rápidos seguidos dan un bono de combo. Un toque doble fallido resta 40 puntos y 4 segundos. Una pista cuesta 80 y señala un lugar. Hasta 1,000 puntos.";

  const HOW = [
    "Both pictures fit on the screen, one above the other (or side by side on a wider screen).",
    "Double-tap a difference to mark it. Single taps and swipes don't count.",
    "A missed double-tap costs 40 points and 4 seconds. A hint pulses one spot and costs 80 points."
  ];
  const HOW_ES = [
    "Las dos imágenes caben en la pantalla, una encima de la otra (o al lado, en una pantalla más ancha).",
    "Toca dos veces una diferencia para marcarla. Los toques simples y deslizar no cuentan.",
    "Un toque doble fallido resta 40 puntos y 4 segundos. Una pista señala un lugar y cuesta 80 puntos."
  ];
  const INTRO = "Eight subtle differences on a busy street, 45 seconds. Both pictures stay on screen. Double-tap a difference to mark it. Single taps and swipes don't count. Look for small text, a slightly different time, a missing pigeon, a window, a reflection. Each find is 100 points. If you find them all, leftover time is worth up to 100. Quick consecutive finds earn a combo bonus. A missed double-tap costs 40 points and 4 seconds. A hint costs 80 and pulses one spot. Up to 1,000 points.";
  const INTRO_ES = "Ocho diferencias sutiles en una calle concurrida, 45 segundos. Las dos imágenes se quedan en pantalla. Toca dos veces una diferencia para marcarla. Los toques simples y deslizar no cuentan. Fíjate en textos pequeños, una hora un poco distinta, una paloma que falta, una ventana y un reflejo. Cada acierto vale 100 puntos. Si las encuentras todas, el tiempo que te sobra vale hasta 100. Hallazgos rápidos seguidos dan un bono de combo. Un toque doble fallido resta 40 puntos y 4 segundos. Una pista cuesta 80 y señala un lugar. Hasta 1,000 puntos.";

  // 2026-12-21 scene: Harbor Pier. None of the Nov 30, Dec 4, or Dec 8 differences.
  const DIFFS_1221 = [
    { id: "vane", label: "Lighthouse vane points left vs right", x: 28, y: 36, r: 11 },
    { id: "pane", label: "One boathouse window pane missing", x: 287, y: 82, r: 11 },
    { id: "bird", label: "Small bird missing from the sky", x: 176, y: 22, r: 11 },
    { id: "sail", label: "Distant sailboat missing", x: 196, y: 94, r: 11 },
    { id: "sign", label: "Pier sign 4 vs 7", x: 132, y: 96, r: 11 },
    { id: "bollard", label: "One dock bollard missing", x: 62, y: 154, r: 11 },
    { id: "porthole", label: "Boat porthole missing", x: 214, y: 162, r: 11 },
    { id: "hoop", label: "Barrel hoop missing", x: 286, y: 156, r: 11 }
  ];
  const DIFF_ES_1221 = {
    vane: "La veleta del faro apunta a la izquierda vs a la derecha",
    pane: "Falta un cristal de la ventana del cobertizo",
    bird: "Falta un pájaro pequeño en el cielo",
    sail: "Falta el velero lejano",
    sign: "Letrero del muelle 4 vs 7",
    bollard: "Falta un noray del muelle",
    porthole: "Falta el ojo de buey del barco",
    hoop: "Falta el aro del barril"
  };
  const INTRO_1221 = "Eight subtle differences on Harbor Pier, 45 seconds. Both pictures stay on screen. Double-tap a difference to mark it. Single taps and swipes don't count. Look for a weather vane, a boathouse window pane, a small bird, a distant sailboat, a pier sign, a bollard, a porthole and a barrel hoop. Each find is 75 points. If you find them all, leftover time is worth up to 75. Quick consecutive finds earn a combo bonus. A missed double-tap costs 30 points and 4 seconds. A hint costs 60 and pulses one spot. Up to 750 points.";
  const INTRO_ES_1221 = "Ocho diferencias sutiles en el Muelle del Puerto, 45 segundos. Las dos imágenes se quedan en pantalla. Toca dos veces una diferencia para marcarla. Los toques simples y deslizar no cuentan. Fíjate en una veleta, un cristal de la ventana del cobertizo, un pájaro pequeño, un velero lejano, un letrero del muelle, un noray, un ojo de buey y el aro de un barril. Cada acierto vale 75 puntos. Si las encuentras todas, el tiempo que te sobra vale hasta 75. Hallazgos rápidos seguidos dan un bono de combo. Un toque doble fallido resta 30 puntos y 4 segundos. Una pista cuesta 60 y señala un lugar. Hasta 750 puntos.";

  // 2026-12-29 scene: Farmers' Market. None of the Nov 30, Dec 4, Dec 8, or Dec 21 differences.
  const DIFFS_1229 = [
    { id: "bird", label: "Bird missing from the sky", x: 248, y: 26, r: 14 },
    { id: "clock", label: "Clock at 3:00 vs 4:00", x: 168, y: 50, r: 16 },
    { id: "awning", label: "Awning stripe red vs blue", x: 62, y: 98, r: 16, box: { x: 12, y: 88, w: 100, h: 20 } },
    { id: "apple", label: "Apple missing from the stall", x: 36, y: 148, r: 14 },
    { id: "price", label: "Price sign $2 vs $5", x: 214, y: 128, r: 14 },
    { id: "dog", label: "Dog on a leash missing", x: 64, y: 206, r: 16, box: { x: 16, y: 182, w: 96, h: 52 } },
    { id: "flowers", label: "Flower bucket missing", x: 168, y: 208, r: 14 },
    { id: "bell", label: "Bicycle bell missing", x: 272, y: 188, r: 14 }
  ];
  const DIFF_ES_1229 = {
    bird: "Falta un pájaro en el cielo",
    clock: "Reloj a las 3:00 vs 4:00",
    awning: "Franja del toldo roja vs azul",
    apple: "Falta una manzana en el puesto",
    price: "Letrero de precio $2 vs $5",
    dog: "Falta el perro con correa",
    flowers: "Falta el cubo de flores",
    bell: "Falta el timbre de la bicicleta"
  };
  const INTRO_1229 = "Eight differences on a farmers' market street, 45 seconds. Both pictures stay on screen. Double-tap a difference to mark it. Single taps and swipes don't count. Look for a missing apple, an awning stripe, a dog on a leash, a price sign, a bicycle bell, a flower bucket, a clock, and a missing bird. Each find is 100 points. If you find them all, leftover time is worth up to 100. Quick consecutive finds earn a combo bonus. A missed double-tap costs 40 points and 4 seconds. A hint costs 80 and pulses one spot. Up to 1,000 points.";
  const INTRO_ES_1229 = "Ocho diferencias en una calle de mercado de agricultores, 45 segundos. Las dos imágenes se quedan en pantalla. Toca dos veces una diferencia para marcarla. Los toques simples y deslizar no cuentan. Fíjate en una manzana que falta, una franja del toldo, un perro con correa, un letrero de precio, el timbre de una bicicleta, un cubo de flores, un reloj y un pájaro que falta. Cada acierto vale 100 puntos. Si las encuentras todas, el tiempo que te sobra vale hasta 100. Hallazgos rápidos seguidos dan un bono de combo. Un toque doble fallido resta 40 puntos y 4 segundos. Una pista cuesta 80 y señala un lugar. Hasta 1,000 puntos.";
  // Right-stall awning stays green on both pictures. Those stripes are look-alikes, not the red/blue change.
  const DECOYS_1229 = [
    { id: "green-1", x: 196, y: 90, w: 12, h: 18 },
    { id: "green-2", x: 220, y: 90, w: 12, h: 18 },
    { id: "green-3", x: 244, y: 90, w: 12, h: 18 }
  ];
  const HOW_750 = [
    "Both pictures fit on the screen, one above the other (or side by side on a wider screen).",
    "Double-tap a difference to mark it. Single taps and swipes don't count.",
    "A missed double-tap costs 30 points and 4 seconds. A hint pulses one spot and costs 60 points."
  ];
  const HOW_750_ES = [
    "Las dos imágenes caben en la pantalla, una encima de la otra (o al lado, en una pantalla más ancha).",
    "Toca dos veces una diferencia para marcarla. Los toques simples y deslizar no cuentan.",
    "Un toque doble fallido resta 30 puntos y 4 segundos. Una pista señala un lugar y cuesta 60 puntos."
  ];

  function on(key) { return DAYS.indexOf(key) >= 0; }
  function onEpoch(day) { return on(new Date(day * 864e5).toISOString().slice(0, 10)); }
  // SCENES maps a scheduled date to its picture, its 8 differences and its copy. draw is set below.
  const SCENES = {
    "2026-11-30": { id: "street", diffs: DIFFS, diffEs: DIFF_ES, intro: INTRO, introEs: INTRO_ES, draw: null },
    "2026-12-04": { id: "bakery", diffs: DIFFS_1204, diffEs: DIFF_ES_1204, intro: INTRO_1204, introEs: INTRO_ES_1204, draw: null },
    "2026-12-08": { id: "winter", diffs: DIFFS_1208, diffEs: DIFF_ES_1208, intro: INTRO_1208, introEs: INTRO_ES_1208, draw: null },
    "2026-12-21": { id: "harbor", diffs: DIFFS_1221, diffEs: DIFF_ES_1221, intro: INTRO_1221, introEs: INTRO_ES_1221, draw: null },
    "2026-12-29": { id: "market", diffs: DIFFS_1229, diffEs: DIFF_ES_1229, intro: INTRO_1229, introEs: INTRO_ES_1229, decoys: DECOYS_1229, draw: null }
  };
  function sceneFor(key) { return on(key) && SCENES[key] ? SCENES[key] : null; }
  function dayPlan(key) {
    const scene = sceneFor(key);
    if (!scene) return null;
    return { cap: CAP, dayTotal: null, diffs: scene.diffs.length, time: TIME_MS, find: FIND_PTS };
  }
  function playFor(key) {
    const plan = dayPlan(key);
    if (!plan) return null;
    return { key: key, cap: plan.cap, dayTotal: null, diffs: sceneFor(key).diffs.slice(), time: TIME_MS };
  }

  function unitsFor(gamePts) {
    const cap = Number(gamePts);
    if (!(cap > 0) || cap >= CAP) return { cap: CAP, find: FIND_PTS, bonus: TIME_BONUS, wrong: WRONG_COST, hint: HINT_COST, scale: 1 };
    const k = cap / CAP;
    return { cap: Math.round(cap), find: Math.round(FIND_PTS * k), bonus: Math.round(TIME_BONUS * k), wrong: Math.round(WRONG_COST * k), hint: Math.round(HINT_COST * k), scale: k };
  }
  function clampScore(n, cap) { return Math.max(0, Math.min(cap == null ? CAP : cap, Math.round(n))); }
  function comboExtra(streak) { return 15 + streak * 10; }
  function timeBonus(leftMs, allFound, bonusPts) {
    if (!allFound) return 0;
    const left = Math.max(0, Math.min(TIME_MS, Number(leftMs) || 0));
    return Math.round((left / TIME_MS) * (bonusPts == null ? TIME_BONUS : bonusPts));
  }
  function scoreOf(found, combo, leftMs, allFound, wrongs, hints, units) {
    const U = units || unitsFor(CAP);
    const finds = Math.max(0, Number(found) || 0) * U.find;
    const extra = Math.max(0, Number(combo) || 0);
    const bonus = timeBonus(leftMs, allFound, U.bonus);
    const penalty = Math.max(0, Number(wrongs) || 0) * U.wrong + Math.max(0, Number(hints) || 0) * U.hint;
    return clampScore(finds + extra + bonus - penalty, U.cap);
  }
  function inBox(box, x, y) {
    return !!(box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h);
  }
  function hitTest(found, x, y, list, decoys) {
    const seen = found || [];
    const diffs = list || DIFFS;
    let best = null;
    let bestD = 1e9;
    for (let i = 0; i < diffs.length; i++) {
      const d = diffs[i];
      if (d.box && inBox(d.box, x, y)) { best = d; bestD = -1; break; }
    }
    if (!best) {
      const blocks = decoys || [];
      for (let i = 0; i < blocks.length; i++) if (inBox(blocks[i], x, y)) return { kind: "miss", x: x, y: y };
      for (let i = 0; i < diffs.length; i++) {
        const d = diffs[i];
        if (d.box) continue; // a boxed difference counts only on the changed element
        const dist = Math.hypot(x - d.x, y - d.y);
        if (dist <= d.r + HIT_PAD && dist < bestD) { best = d; bestD = dist; }
      }
    }
    if (!best) return { kind: "miss", x: x, y: y };
    if (seen.indexOf(best.id) >= 0) return { kind: "repeat", x: x, y: y, diff: best };
    return { kind: "hit", x: x, y: y, diff: best };
  }

  function hands(cx, cy, hour, min, hLen, mLen) {
    const hA = ((hour * 30 + min * 0.5 - 90) * Math.PI) / 180;
    const mA = ((min * 6 - 90) * Math.PI) / 180;
    return {
      hx: cx + Math.cos(hA) * hLen, hy: cy + Math.sin(hA) * hLen,
      mx: cx + Math.cos(mA) * mLen, my: cy + Math.sin(mA) * mLen
    };
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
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
  function nowMs() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
  function isCleanTap(down, up) {
    if (!down || !up) return false;
    const dt = (Number(up.t) || 0) - (Number(down.t) || 0);
    const dist = Math.hypot((Number(up.x) || 0) - (Number(down.x) || 0), (Number(up.y) || 0) - (Number(down.y) || 0));
    return dt >= 0 && dt <= TAP_MAX_MS && dist <= TAP_MAX_PX;
  }
  function isDoubleTap(first, second) {
    if (!first || !second) return false;
    const dt = (Number(second.t) || 0) - (Number(first.t) || 0);
    const dist = Math.hypot((Number(second.x) || 0) - (Number(first.x) || 0), (Number(second.y) || 0) - (Number(first.y) || 0));
    return dt >= 0 && dt <= DBL_MAX_MS && dist <= DBL_MAX_PX;
  }
  // stacked: each scene uses min(width, (availH)/2) against the 320x240 viewBox.
  // side by side: each scene uses min((availW-gap)/2, availH).
  function fitScene(availW, availH, stacked) {
    const gap = 10;
    const maxW = stacked ? Math.max(0, Number(availW) || 0) : Math.max(0, ((Number(availW) || 0) - gap) / 2);
    const maxH = stacked ? Math.max(0, (Number(availH) || 0) / 2) : Math.max(0, Number(availH) || 0);
    const scale = Math.min(maxW / VW, maxH / VH);
    if (!isFinite(scale) || scale <= 0) return { width: 1, height: 1, stacked: !!stacked, scale: 0 };
    return {
      width: Math.max(1, Math.floor(VW * scale)),
      height: Math.max(1, Math.floor(VH * scale)),
      stacked: !!stacked,
      scale: scale
    };
  }
  function tapDebounced(now, last) {
    return last != null && last !== 0 && (now - last) < TAP_DEBOUNCE_MS;
  }
  function isIgnoredTarget(el) {
    if (!el) return false;
    if (typeof el.closest === "function") return !!el.closest(".cs-hud, .cs-label, .cs-hint, .cs-summary, .cs-flash, .cs-combo, .cs-tip");
    const cls = " " + (el.className || "") + " ";
    return / cs-(hud|label|hint|summary|flash|combo|tip) /.test(cls);
  }
  function bindTap(el, fn) {
    const downs = new Map();
    let pinched = false;
    let lastPointer = 0; // any pointer activity; the synthetic click after it is never a second tap
    let pending = null; // first clean tap; a mark fires only on a double tap / double click
    const onDown = ev => {
      lastPointer = nowMs();
      if (isIgnoredTarget(ev.target)) return;
      downs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, t: nowMs() });
      if (downs.size > 1) pinched = true;
    };
    const fireIfDouble = (ev, tap) => {
      if (pending && isDoubleTap(pending, tap)) {
        pending = null;
        if (ev.preventDefault) ev.preventDefault();
        fn(ev);
        return true;
      }
      pending = tap;
      return false;
    };
    const onUp = ev => {
      lastPointer = nowMs();
      const down = downs.get(ev.pointerId);
      downs.delete(ev.pointerId);
      const wasPinch = pinched;
      if (!downs.size) pinched = false;
      if (wasPinch) { pending = null; return; } // pinches never count
      if (!down) return;
      if (isIgnoredTarget(ev.target)) return;
      const up = { x: ev.clientX, y: ev.clientY, t: nowMs() };
      if (!isCleanTap(down, up)) return; // ignore scrolls, drags, and slow holds
      if (ev.preventDefault) ev.preventDefault();
      fireIfDouble(ev, up);
    };
    const onCancel = ev => { downs.delete(ev.pointerId); if (!downs.size) pinched = false; };
    const onClick = ev => {
      if (lastPointer && nowMs() - lastPointer < 1000) { if (ev.preventDefault) ev.preventDefault(); return; }
      if (isIgnoredTarget(ev.target)) return;
      lastPointer = nowMs();
      fireIfDouble(ev, { x: ev.clientX, y: ev.clientY, t: nowMs() });
    };
    const onDblClick = ev => {
      if (isIgnoredTarget(ev.target)) return;
      if (lastPointer && nowMs() - lastPointer < 1000) { if (ev.preventDefault) ev.preventDefault(); return; }
      lastPointer = nowMs();
      pending = null;
      if (ev.preventDefault) ev.preventDefault();
      fn(ev);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("click", onClick);
    el.addEventListener("dblclick", onDblClick);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("click", onClick);
      el.removeEventListener("dblclick", onDblClick);
    };
  }

  function streetMarkup(variant) {
    const v = variant;
    const clk = hands(156, 40, 10, v === "a" ? 10 : 12, 7, 10);
    let windows = "";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 110 + c * 22, y = 68 + r * 20;
        const unlit = v === "b" && r === 1 && c === 2;
        windows += '<rect x="' + x + '" y="' + y + '" width="16" height="14" fill="' + (unlit ? "#3A3A48" : "#F7E7A0") + '" stroke="#8A7A68" stroke-width="1"/>';
      }
    }
    let rightWins = "";
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        rightWins += '<rect x="' + (222 + c * 30) + '" y="' + (52 + r * 26) + '" width="18" height="16" fill="#E8D9A0" stroke="#4E5A64" stroke-width="1"/>';
      }
    }
    const awning = v === "a"
      ? '<rect x="10" y="100" width="14" height="12" fill="#F4F0E6"/><rect x="26" y="100" width="14" height="12" fill="#3B6FA0"/><rect x="42" y="100" width="14" height="12" fill="#F4F0E6"/><rect x="58" y="100" width="14" height="12" fill="#3B6FA0"/><rect x="74" y="100" width="14" height="12" fill="#F4F0E6"/>'
      : '<rect x="10" y="100" width="14" height="12" fill="#F4F0E6"/><rect x="26" y="100" width="14" height="12" fill="#3B6FA0"/><rect x="42" y="100" width="14" height="12" fill="#2A5280"/><rect x="58" y="100" width="14" height="12" fill="#3B6FA0"/><rect x="74" y="100" width="14" height="12" fill="#F4F0E6"/>';
    const pigeon = v === "a"
      ? '<g><ellipse cx="20" cy="54" rx="7" ry="4" fill="#5A5348"/><circle cx="26" cy="52" r="3" fill="#5A5348"/><path d="M28 52 L31 51" stroke="#C4A060" stroke-width="1"/></g>'
      : "";
    const reflect = v === "a" ? '<path d="M214 214 L218 200 L222 214" fill="none" stroke="#F3E2A0" stroke-width="2" opacity="0.7"/>' : "";
    const font = "Bricolage Grotesque,system-ui,sans-serif";
    return (
      '<rect width="' + VW + '" height="' + VH + '" fill="#6A6A70"/>' +
      '<rect width="' + VW + '" height="118" fill="#7EA8C9"/>' +
      '<circle cx="292" cy="22" r="12" fill="#F3E2A0" opacity="0.9"/>' +
      '<path d="M40 48 Q70 38 100 52 Q80 58 50 54 Z" fill="#E8F2F8" opacity="0.7"/>' +
      '<rect x="210" y="36" width="110" height="132" fill="#6D7C8A"/>' +
      '<rect x="210" y="36" width="110" height="8" fill="#556370"/>' +
      rightWins +
      '<rect x="100" y="18" width="110" height="150" fill="#D4C8B4"/>' +
      '<rect x="100" y="18" width="110" height="8" fill="#B8AB96"/>' +
      '<circle cx="156" cy="40" r="15" fill="#F8F4EA" stroke="#5A4634" stroke-width="2.5"/>' +
      '<line x1="156" y1="40" x2="' + clk.mx + '" y2="' + clk.my + '" stroke="#2A2010" stroke-width="1.6" stroke-linecap="round"/>' +
      '<line x1="156" y1="40" x2="' + clk.hx + '" y2="' + clk.hy + '" stroke="#C44536" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="156" cy="40" r="1.6" fill="#2A2010"/>' +
      windows +
      '<rect x="124" y="140" width="62" height="28" fill="#5A3A2A"/>' +
      '<text x="155" y="158" text-anchor="middle" font-size="11" font-weight="700" font-family="' + font + '" fill="#F4E6C8">BOOKS</text>' +
      '<rect x="0" y="48" width="100" height="120" fill="#C4785A"/>' +
      '<rect x="0" y="48" width="100" height="8" fill="#A45C44"/>' +
      '<path d="M0 56 H100 M0 72 H100 M0 88 H100" stroke="#B06850" stroke-width="1"/>' +
      '<rect x="8" y="98" width="84" height="16" fill="#3B6FA0"/>' +
      awning +
      '<text x="50" y="88" text-anchor="middle" font-size="12" font-weight="700" font-family="' + font + '" fill="#F4E6C8">CAFE</text>' +
      '<rect x="32" y="128" width="36" height="40" fill="#6A3A28"/>' +
      '<rect x="36" y="132" width="28" height="16" fill="#C8E4F0"/>' +
      '<text x="50" y="122" text-anchor="middle" font-size="11" font-weight="700" font-family="' + font + '" fill="#F4E6C8">' + (v === "a" ? "128" : "126") + '</text>' +
      '<text x="50" y="144" text-anchor="middle" font-size="8" font-weight="700" font-family="' + font + '" fill="#2A2010">' + (v === "a" ? "7-7" : "7-6") + '</text>' +
      '<rect x="8" y="78" width="20" height="12" fill="#E8D9A0" stroke="#8A5A44" stroke-width="1"/>' +
      '<rect x="72" y="78" width="20" height="12" fill="#E8D9A0" stroke="#8A5A44" stroke-width="1"/>' +
      '<rect x="10" y="74" width="6" height="6" fill="#3F8F4E"/>' +
      '<rect x="16" y="72" width="6" height="7" fill="#67B36A"/>' +
      pigeon +
      '<rect y="168" width="' + VW + '" height="22" fill="#C8C0B4"/>' +
      '<rect y="190" width="' + VW + '" height="50" fill="#5C5C62"/>' +
      '<rect y="188" width="' + VW + '" height="3" fill="#D8D0C4"/>' +
      '<path d="M0 214 H320" stroke="#D4C45A" stroke-width="3" stroke-dasharray="12 10"/>' +
      '<rect x="16" y="150" width="12" height="38" fill="#6A6A70"/>' +
      '<rect x="12" y="146" width="20" height="16" rx="2" fill="#2A2A2E"/>' +
      '<text x="22" y="157" text-anchor="middle" font-size="8" font-weight="700" font-family="' + font + '" fill="#7CF0A0">' + (v === "a" ? "25" : "35") + '</text>' +
      '<path d="M248 188 L252 168 H260 L264 188 Z" fill="#C44536"/>' +
      '<rect x="250" y="176" width="12" height="6" fill="#E8E8E8"/>' +
      '<ellipse cx="208" cy="220" rx="28" ry="8" fill="#3A4A58" opacity="0.7"/>' +
      reflect +
      '<rect x="118" y="198" width="52" height="18" rx="3" fill="#3A3A48"/>' +
      '<circle cx="128" cy="218" r="6" fill="#2A2A2E"/>' +
      '<circle cx="158" cy="218" r="6" fill="#2A2A2E"/>' +
      '<rect x="140" y="192" width="22" height="10" fill="#6A8CAA"/>' +
      '<line x1="292" y1="188" x2="292" y2="70" stroke="#4A4A50" stroke-width="3"/>' +
      '<circle cx="292" cy="68" r="6" fill="#F3E2A0" opacity="0.85"/>' +
      '<circle cx="292" cy="68" r="14" fill="#F3E2A0" opacity="0.2"/>' +
      '<path d="M86 188 Q90 176 96 188 L92 188 Z" fill="#2A2A32"/>' +
      '<circle cx="90" cy="188" r="5" fill="#2A2A32"/>' +
      '<rect x="70" y="176" width="18" height="12" fill="#4A6A8A"/>' +
      '<circle cx="74" cy="188" r="4" fill="#2A2A2E"/>' +
      '<circle cx="84" cy="188" r="4" fill="#2A2A2E"/>' +
      '<rect x="268" y="176" width="14" height="12" rx="1" fill="#4A4A50"/>'
    );
  }


  // Bakery Row (2026-12-04). Variant "a" is the original; "b" has the 8 differences in DIFFS_1204.
  function bakeryMarkup(variant) {
    const a = variant === "a";
    const font = "Bricolage Grotesque,system-ui,sans-serif";
    let s = "";
    s += '<rect width="' + VW + '" height="' + VH + '" fill="#55555C"/>';
    s += '<rect width="' + VW + '" height="132" fill="#A8D0EA"/>';
    s += '<ellipse cx="62" cy="26" rx="26" ry="8" fill="#F4F9FC" opacity="0.85"/><ellipse cx="80" cy="22" rx="16" ry="7" fill="#F4F9FC" opacity="0.85"/>';
    s += '<ellipse cx="270" cy="22" rx="22" ry="7" fill="#F4F9FC" opacity="0.8"/>';
    // left: bakery
    s += '<rect x="0" y="40" width="100" height="128" fill="#8FBFA8"/><rect x="0" y="40" width="100" height="8" fill="#6FA08A"/>';
    s += '<rect x="14" y="54" width="22" height="26" fill="#F2E6B8" stroke="#5E7F70" stroke-width="1.5"/><rect x="62" y="54" width="22" height="26" fill="#F2E6B8" stroke="#5E7F70" stroke-width="1.5"/>';
    s += '<rect x="10" y="86" width="80" height="17" rx="2" fill="#7A4A3A"/>';
    s += '<text x="50" y="99" text-anchor="middle" font-size="11" font-weight="700" font-family="' + font + '" fill="#FBE8C8">BAKERY</text>';
    for (let i = 0; i < 6; i++) {
      const fill = i % 2 === 0 ? "#FFFFFF" : (!a && i === 3 ? "#3FA7A0" : "#F2A0B5");
      s += '<rect x="' + (6 + i * 14) + '" y="106" width="14" height="12" fill="' + fill + '"/>';
    }
    s += '<path d="M6 118 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0" fill="#E9DCCB" opacity="0.9"/>';
    s += '<rect x="64" y="124" width="26" height="30" fill="#FCE9B8" stroke="#5E4030" stroke-width="1.5"/>';
    s += '<ellipse cx="72" cy="148" rx="5" ry="3" fill="#C98A3E"/><ellipse cx="82" cy="148" rx="5" ry="3" fill="#D9A04F"/><ellipse cx="77" cy="140" rx="5" ry="3" fill="#C98A3E"/>';
    s += '<rect x="22" y="124" width="32" height="44" fill="#5E3A2A"/><rect x="27" y="129" width="22" height="18" fill="#CDE8F2"/><circle cx="48" cy="150" r="1.8" fill="#E8C86A"/>';
    // middle: cycle shop with arched windows
    s += '<rect x="100" y="28" width="112" height="140" fill="#EADCC0"/><rect x="100" y="28" width="112" height="8" fill="#CDBB98"/>';
    s += '<line x1="160" y1="6" x2="160" y2="28" stroke="#4A4A50" stroke-width="2"/>';
    s += '<polygon points="160,6 177,11 160,18" fill="' + (a ? "#D9423A" : "#2E6FD0") + '"/>';
    [110, 146, 182].forEach(x => {
      [44, 86].forEach(y => {
        s += '<path d="M' + x + ' ' + (y + 28) + ' V' + (y + 8) + ' a10 8 0 0 1 20 0 V' + (y + 28) + ' Z" fill="#F2E2A8" stroke="#8A7A5C" stroke-width="1.5"/>';
      });
    });
    if (a) {
      s += '<ellipse cx="156" cy="70" rx="6.5" ry="5" fill="#3A3036"/><circle cx="156" cy="62" r="4.2" fill="#3A3036"/>';
      s += '<polygon points="152.4,60 153,55.5 156,58.5" fill="#3A3036"/><polygon points="159.6,60 159,55.5 156,58.5" fill="#3A3036"/>';
      s += '<path d="M162 70 q6 -2 5 -8" fill="none" stroke="#3A3036" stroke-width="1.8" stroke-linecap="round"/>';
    }
    s += '<rect x="118" y="126" width="76" height="14" rx="2" fill="#2F5D7C"/>';
    s += '<text x="156" y="137" text-anchor="middle" font-size="10" font-weight="700" font-family="' + font + '" fill="#F4E6C8">CYCLES</text>';
    s += '<rect x="124" y="144" width="64" height="24" fill="#BFE0EE" stroke="#5E7F90" stroke-width="1"/>';
    // right: deli with balcony
    s += '<rect x="212" y="36" width="108" height="132" fill="#7B8DB5"/><rect x="212" y="36" width="108" height="8" fill="#5F7099"/>';
    s += '<rect x="226" y="50" width="20" height="22" fill="#E8E0B8" stroke="#46557A" stroke-width="1.5"/><rect x="286" y="50" width="20" height="22" fill="#E8E0B8" stroke="#46557A" stroke-width="1.5"/>';
    s += '<rect x="238" y="70" width="48" height="34" fill="#F2E2A8" stroke="#46557A" stroke-width="1.5"/>';
    s += '<rect x="232" y="102" width="62" height="6" fill="#46557A"/>';
    for (let i = 0; i < 8; i++) s += '<line x1="' + (236 + i * 8.6) + '" y1="92" x2="' + (236 + i * 8.6) + '" y2="102" stroke="#33405F" stroke-width="1.6"/>';
    s += '<line x1="232" y1="92" x2="294" y2="92" stroke="#33405F" stroke-width="2"/>';
    if (a) {
      s += '<rect x="255" y="82" width="14" height="10" fill="#B5573A"/>';
      s += '<circle cx="262" cy="76" r="6" fill="#3F9F55"/><circle cx="255" cy="79" r="5" fill="#57B86A"/><circle cx="269" cy="79" r="5" fill="#57B86A"/>';
    }
    s += '<rect x="226" y="114" width="80" height="12" fill="#2C3A52"/>';
    s += '<text x="266" y="123.5" text-anchor="middle" font-size="9" font-weight="700" font-family="' + font + '" fill="#F4E6C8">DELI</text>';
    s += '<rect x="226" y="128" width="80" height="40" fill="#3A4A64"/><rect x="232" y="134" width="30" height="28" fill="#6F86A8" opacity="0.7"/><rect x="270" y="134" width="30" height="28" fill="#6F86A8" opacity="0.7"/>';
    // sidewalk and road
    s += '<rect y="168" width="' + VW + '" height="22" fill="#CFC8BC"/><rect y="188" width="' + VW + '" height="3" fill="#E4DED2"/>';
    s += '<path d="M0 226 H320" stroke="#D4C45A" stroke-width="3" stroke-dasharray="12 10" opacity="0.8"/>';
    for (let i = 0; i < 6; i++) {
      if (!a && i === 3) continue;
      s += '<rect x="' + (40 + i * 14) + '" y="194" width="8" height="40" fill="#EDEDED"/>';
    }
    // hydrant, bike, lamp, bus sign, bin, car
    s += '<rect x="22" y="172" width="9" height="13" rx="2" fill="#C44536"/><rect x="20" y="170" width="13" height="4" rx="2" fill="#A33328"/>';
    s += '<circle cx="128" cy="184" r="8" fill="none" stroke="#2A2A2E" stroke-width="2"/><circle cx="156" cy="184" r="8" fill="none" stroke="#2A2A2E" stroke-width="2"/>';
    s += '<path d="M128 184 L141 172 L156 184 M141 172 L134 172 M141 172 L148 184 M154 172 L151 164" fill="none" stroke="#2A2A2E" stroke-width="2" stroke-linecap="round"/>';
    if (a) {
      s += '<rect x="151" y="166" width="14" height="9" rx="1" fill="#B8864B" stroke="#7A5530" stroke-width="1"/>';
      s += '<path d="M154 166 V175 M158 166 V175 M162 166 V175 M151 170.5 H165" stroke="#7A5530" stroke-width="0.8"/>';
    }
    s += '<rect x="202" y="112" width="4" height="76" fill="#3C3C42"/><rect x="198" y="108" width="12" height="4" rx="2" fill="#3C3C42"/>';
    if (a) s += '<circle cx="204" cy="104" r="14" fill="#FFE98A" opacity="0.3"/>';
    s += '<circle cx="204" cy="104" r="6" fill="' + (a ? "#FFE98A" : "#8A8A92") + '" stroke="#3C3C42" stroke-width="1"/>';
    s += '<rect x="249" y="152" width="3" height="36" fill="#55555C"/>';
    s += '<circle cx="250.5" cy="146" r="10" fill="#1E5FA8" stroke="#FFFFFF" stroke-width="1.5"/>';
    s += '<text x="250.5" y="149.5" text-anchor="middle" font-size="10" font-weight="700" font-family="' + font + '" fill="#FFFFFF">' + (a ? "14" : "41") + '</text>';
    s += '<rect x="296" y="172" width="12" height="16" rx="2" fill="#4A6A58"/><rect x="294" y="170" width="16" height="4" rx="2" fill="#3A5546"/>';
    s += '<rect x="176" y="204" width="64" height="18" rx="4" fill="#E3B63A"/><rect x="188" y="196" width="34" height="10" rx="3" fill="#E3B63A"/><rect x="192" y="198" width="26" height="7" fill="#6A8CAA"/>';
    s += '<circle cx="190" cy="224" r="6" fill="#2A2A2E"/><circle cx="226" cy="224" r="6" fill="#2A2A2E"/>';
    return s;
  }


  // Winter Square (2026-12-08). Variant "a" is the original; "b" has the 8 differences in DIFFS_1208.
  function winterMarkup(variant) {
    const a = variant === "a";
    const font = "Bricolage Grotesque,system-ui,sans-serif";
    let s = "";
    s += '<rect width="' + VW + '" height="' + VH + '" fill="#7E858F"/>';
    s += '<rect width="' + VW + '" height="132" fill="#C9DCEB"/>';
    [[18, 30], [44, 12], [96, 34], [128, 14], [206, 18], [236, 30], [300, 12], [312, 40], [12, 70], [220, 60]].forEach(p => {
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#FFFFFF"/>';
    });
    // left: toy shop with a chimney
    s += '<rect x="64" y="20" width="12" height="22" fill="#7A3B2E"/><rect x="62" y="18" width="16" height="4" fill="#FFFFFF"/>';
    if (a) s += '<circle cx="72" cy="12" r="4" fill="#E4E8EE" opacity="0.9"/><circle cx="78" cy="7" r="5" fill="#E4E8EE" opacity="0.85"/><circle cx="86" cy="3" r="5.5" fill="#E4E8EE" opacity="0.8"/>';
    s += '<rect x="0" y="40" width="100" height="128" fill="#B8503C"/><rect x="0" y="36" width="100" height="8" rx="3" fill="#FFFFFF"/>';
    s += '<rect x="14" y="54" width="22" height="26" fill="#FCE7A0" stroke="#6E2E22" stroke-width="1.5"/><rect x="62" y="54" width="22" height="26" fill="#FCE7A0" stroke="#6E2E22" stroke-width="1.5"/>';
    s += '<rect x="10" y="86" width="80" height="17" rx="2" fill="#1F5E43"/>';
    s += '<text x="50" y="99" text-anchor="middle" font-size="11" font-weight="700" font-family="' + font + '" fill="#FBE8C8">TOYS</text>';
    s += '<rect x="22" y="116" width="30" height="52" fill="#5E3424"/><circle cx="47" cy="146" r="1.8" fill="#E8C86A"/>';
    if (a) {
      s += '<circle cx="37" cy="134" r="7.5" fill="none" stroke="#2E7D32" stroke-width="4"/>';
      s += '<path d="M33 141 l4 -3 l4 3 l-4 -1 z" fill="#D7263D"/><circle cx="31" cy="130" r="1.3" fill="#D7263D"/><circle cx="43" cy="132" r="1.3" fill="#D7263D"/>';
    }
    s += '<rect x="58" y="120" width="34" height="34" fill="#FCE7A0" stroke="#6E2E22" stroke-width="1.5"/>';
    s += '<circle cx="75" cy="140" r="7" fill="#A86B3C"/><circle cx="75" cy="130" r="5" fill="#A86B3C"/><circle cx="71" cy="126" r="2" fill="#A86B3C"/><circle cx="79" cy="126" r="2" fill="#A86B3C"/>';
    // middle: town hall behind the square's tree
    s += '<rect x="100" y="40" width="112" height="128" fill="#E6DCC8"/><polygon points="100,40 156,18 212,40" fill="#D2C4A8"/><polygon points="104,40 156,22 208,40" fill="#FFFFFF" opacity="0.7"/>';
    [108, 194].forEach(x => { s += '<rect x="' + x + '" y="48" width="10" height="120" fill="#D8CCB2"/>'; });
    s += '<polygon points="160,58 130,100 190,100" fill="#2F7A46"/><polygon points="160,78 122,130 198,130" fill="#2B7040"/><polygon points="160,100 114,160 206,160" fill="#26663A"/>';
    s += '<rect x="154" y="160" width="12" height="10" fill="#6B4226"/>';
    if (a) s += '<polygon points="160,44 162.8,49.5 169,50.2 164.4,54.3 165.8,60.4 160,57.3 154.2,60.4 155.6,54.3 151,50.2 157.2,49.5" fill="#FFD23F" stroke="#C99A0B" stroke-width="0.8"/>';
    [[146, 92, "#D7263D"], [170, 94, "#F2C230"], [140, 120, "#1E88E5"], [180, 120, a ? "#D7263D" : "#1E88E5"], [160, 112, "#FFFFFF"], [130, 148, "#F2C230"], [188, 148, "#D7263D"], [152, 140, "#D7263D"], [170, 136, "#F2C230"]].forEach(o => {
      s += '<circle cx="' + o[0] + '" cy="' + o[1] + '" r="3.6" fill="' + o[2] + '" stroke="#1D3B2A" stroke-width="0.6"/>';
    });
    // right: cocoa cafe with string lights
    s += '<rect x="212" y="36" width="108" height="132" fill="#4F6D8F"/><rect x="212" y="32" width="108" height="8" rx="3" fill="#FFFFFF"/>';
    s += '<rect x="226" y="50" width="20" height="24" fill="#FCE7A0" stroke="#33405F" stroke-width="1.5"/><rect x="286" y="50" width="20" height="24" fill="#FCE7A0" stroke="#33405F" stroke-width="1.5"/>';
    s += '<path d="M220 94 Q266 106 312 94" fill="none" stroke="#2A2A2E" stroke-width="1.2"/>';
    const bulbs = ["#D7263D", "#2E8B57", "#1E88E5", "#F2C230", "#D7263D", "#2E8B57", "#1E88E5", "#F2C230"];
    for (let i = 0; i < 8; i++) {
      const x = 226 + i * 12;
      const y = 95 + 6 * (1 - Math.pow((x - 266) / 46, 2)) + 3;
      const lit = a || i !== 4;
      if (lit && i === 4) s += '<circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="5" fill="#FFE98A" opacity="0.45"/>';
      s += '<circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="2.6" fill="' + (lit ? bulbs[i] : "#6A6A72") + '"/>';
    }
    s += '<rect x="226" y="112" width="80" height="13" fill="#3B2A22"/>';
    s += '<text x="266" y="122" text-anchor="middle" font-size="9" font-weight="700" font-family="' + font + '" fill="#F4E6C8">COCOA</text>';
    s += '<rect x="226" y="128" width="80" height="40" fill="#3A4A64"/><rect x="232" y="134" width="30" height="28" fill="#FCE7A0" opacity="0.8"/><rect x="270" y="134" width="30" height="28" fill="#FCE7A0" opacity="0.8"/>';
    // snowy sidewalk and road
    s += '<rect y="168" width="' + VW + '" height="22" fill="#F4F7FA"/><rect y="188" width="' + VW + '" height="3" fill="#D6DEE6"/>';
    s += '<path d="M0 226 H320" stroke="#D4C45A" stroke-width="3" stroke-dasharray="12 10" opacity="0.7"/>';
    s += '<ellipse cx="60" cy="200" rx="22" ry="3" fill="#C2C8D0" opacity="0.7"/><ellipse cx="270" cy="236" rx="26" ry="3" fill="#C2C8D0" opacity="0.7"/>';
    // snowman
    s += '<circle cx="100" cy="180" r="10" fill="#FFFFFF" stroke="#C9D3DD" stroke-width="1"/><circle cx="100" cy="166" r="7" fill="#FFFFFF" stroke="#C9D3DD" stroke-width="1"/><circle cx="100" cy="155" r="5.5" fill="#FFFFFF" stroke="#C9D3DD" stroke-width="1"/>';
    s += '<rect x="95" y="147" width="10" height="3" fill="#1E1E24"/><rect x="97" y="140" width="6" height="8" fill="#1E1E24"/>';
    s += '<circle cx="98" cy="154" r="0.9" fill="#1E1E24"/><circle cx="102" cy="154" r="0.9" fill="#1E1E24"/>';
    s += '<path d="M94 160 H106" stroke="#D7263D" stroke-width="2.4"/>';
    if (a) s += '<polygon points="100.5,155.4 109,156.6 100.5,157.8" fill="#F28C28"/>';
    // sled, cocoa sign, bench
    s += '<rect x="199" y="175" width="28" height="8" rx="2" fill="' + (a ? "#D7263D" : "#2E8B57") + '"/>';
    s += '<path d="M197 186 H229 q4 0 4 -4" fill="none" stroke="#4A4A50" stroke-width="1.6"/><path d="M203 183 V186 M223 183 V186" stroke="#4A4A50" stroke-width="1.4"/>';
    s += '<polygon points="282,188 286,164 298,164 302,188" fill="#2A2A2E"/><rect x="284" y="166" width="16" height="18" fill="#2F3A33"/>';
    s += '<text x="292" y="179.5" text-anchor="middle" font-size="9" font-weight="700" font-family="' + font + '" fill="#FFFFFF">' + (a ? "$3" : "$4") + '</text>';
    s += '<rect x="20" y="178" width="34" height="4" rx="1" fill="#8A5A3A"/><rect x="22" y="182" width="3" height="7" fill="#4A4A50"/><rect x="49" y="182" width="3" height="7" fill="#4A4A50"/>';
    s += '<rect x="246" y="204" width="64" height="18" rx="4" fill="#2E6FD0"/><rect x="258" y="196" width="34" height="10" rx="3" fill="#2E6FD0"/><rect x="262" y="198" width="26" height="7" fill="#BFD7EA"/><rect x="258" y="195" width="34" height="3" rx="1.5" fill="#FFFFFF"/>';
    s += '<circle cx="260" cy="224" r="6" fill="#2A2A2E"/><circle cx="296" cy="224" r="6" fill="#2A2A2E"/>';
    return s;
  }

  // Harbor Pier (2026-12-21). Variant "a" is the original; "b" has the 8 differences in DIFFS_1221.
  function harborMarkup(variant) {
    const a = variant === "a";
    const font = "Bricolage Grotesque,system-ui,sans-serif";
    let s = "";
    s += '<rect width="' + VW + '" height="' + VH + '" fill="#2C678C"/>';
    s += '<rect width="' + VW + '" height="108" fill="#8EC4E4"/>';
    s += '<circle cx="292" cy="24" r="11" fill="#F4DC72"/>';
    s += '<ellipse cx="58" cy="22" rx="20" ry="6" fill="#F7FBFD" opacity="0.9"/><ellipse cx="74" cy="18" rx="12" ry="5" fill="#F7FBFD" opacity="0.9"/>';
    s += '<ellipse cx="214" cy="16" rx="16" ry="5" fill="#F7FBFD" opacity="0.75"/>';
    // two small birds; the right-hand bird is a difference
    s += '<path d="M132 30 q5 -5 10 0" fill="none" stroke="#2A2A2E" stroke-width="1.3" stroke-linecap="round"/>';
    s += '<path d="M142 30 q5 -5 10 0" fill="none" stroke="#2A2A2E" stroke-width="1.3" stroke-linecap="round"/>';
    if (a) {
      s += '<path d="M168 22 q5 -5 10 0" fill="none" stroke="#2A2A2E" stroke-width="1.3" stroke-linecap="round"/>';
      s += '<path d="M178 22 q5 -5 10 0" fill="none" stroke="#2A2A2E" stroke-width="1.3" stroke-linecap="round"/>';
    }
    // distant sailboat on the horizon
    if (a) {
      s += '<path d="M184 100 L196 82 L196 100 Z" fill="#F4F1EA" stroke="#3A4A58" stroke-width="0.8"/>';
      s += '<path d="M198 100 L198 84 L208 100 Z" fill="#E7EEF4" stroke="#3A4A58" stroke-width="0.8"/>';
      s += '<path d="M180 101 H212 L208 105 H184 Z" fill="#5C4636"/>';
    }
    // lighthouse with roof trim and a weather vane
    s += '<rect x="16" y="70" width="28" height="78" fill="#F3EFE6"/>';
    s += '<rect x="16" y="86" width="28" height="6" fill="#C44536"/>';
    s += '<rect x="16" y="108" width="28" height="6" fill="#C44536"/>';
    s += '<rect x="16" y="130" width="28" height="6" fill="#C44536"/>';
    s += '<polygon points="12,70 30,52 48,70" fill="#3E4650"/>';
    s += '<rect x="14" y="68" width="32" height="3" fill="#D8D2C4"/>';
    s += '<rect x="25" y="56" width="10" height="9" fill="#F6E27A" stroke="#3E4650" stroke-width="0.8"/>';
    s += '<line x1="30" y1="52" x2="30" y2="40" stroke="#2A2A2E" stroke-width="1.2"/>';
    if (a) s += '<polygon points="30,36 18,40 30,44" fill="#2A2A2E"/>';
    else s += '<polygon points="30,36 42,40 30,44" fill="#2A2A2E"/>';
    s += '<rect x="24" y="132" width="12" height="16" fill="#5E3A2A"/>';
    s += '<rect x="26" y="136" width="3" height="3" fill="#E8C86A"/>';
    // fish market: chimney, roof trim, framed windows
    s += '<rect x="96" y="64" width="8" height="16" fill="#7A4A3A"/>';
    s += '<rect x="94" y="62" width="12" height="3" fill="#5E3424"/>';
    s += '<rect x="78" y="78" width="108" height="70" fill="#E6D2A4"/>';
    s += '<polygon points="74,78 132,64 190,78" fill="#C4A46A"/>';
    s += '<rect x="78" y="76" width="108" height="4" fill="#B08958"/>';
    function pane(x, y, missing) {
      s += '<rect x="' + x + '" y="' + y + '" width="20" height="18" fill="' + (missing ? "#C9B48A" : "#F7E7B0") + '" stroke="#7A6240" stroke-width="1.3"/>';
      if (!missing) {
        s += '<line x1="' + (x + 10) + '" y1="' + y + '" x2="' + (x + 10) + '" y2="' + (y + 18) + '" stroke="#7A6240" stroke-width="0.8"/>';
        s += '<line x1="' + x + '" y1="' + (y + 9) + '" x2="' + (x + 20) + '" y2="' + (y + 9) + '" stroke="#7A6240" stroke-width="0.8"/>';
      }
    }
    pane(102, 69, false);
    pane(142, 69, false);
    s += '<rect x="96" y="89" width="72" height="14" rx="2" fill="#1F5E43"/>';
    s += '<text x="132" y="99.5" text-anchor="middle" font-size="9" font-weight="700" font-family="' + font + '" fill="#FBE8C8">PIER ' + (a ? "4" : "7") + '</text>';
    s += '<rect x="118" y="118" width="26" height="30" fill="#5E3A2A"/>';
    s += '<rect x="122" y="122" width="8" height="8" fill="#CDE8F2"/>';
    // boathouse with chimney, roof trim, windows
    s += '<rect x="268" y="48" width="7" height="14" fill="#6A4034"/>';
    s += '<rect x="266" y="46" width="11" height="3" fill="#4E2E26"/>';
    s += '<rect x="214" y="62" width="98" height="86" fill="#6E8B74"/>';
    s += '<polygon points="210,62 263,40 316,62" fill="#4E6A56"/>';
    s += '<rect x="212" y="60" width="102" height="3" fill="#D5DDD4"/>';
    s += '<rect x="226" y="74" width="18" height="16" fill="#F2E2A8" stroke="#33483A" stroke-width="1.2"/>';
    s += '<line x1="235" y1="74" x2="235" y2="90" stroke="#33483A" stroke-width="0.7"/>';
    s += '<rect x="278" y="74" width="18" height="16" fill="' + (a ? "#F2E2A8" : "#C9B48A") + '" stroke="#33483A" stroke-width="1.2"/>';
    if (a) s += '<line x1="287" y1="74" x2="287" y2="90" stroke="#33483A" stroke-width="0.7"/>';
    s += '<rect x="248" y="108" width="24" height="40" fill="#3E3228"/>';
    s += '<circle cx="266" cy="130" r="1.5" fill="#E8C86A"/>';
    // water behind the pier and wave lines
    s += '<rect y="108" width="' + VW + '" height="40" fill="#3A7CA5"/>';
    s += '<path d="M0 120 Q30 116 60 120 T120 120 T180 120 T240 120 T300 120 T360 120" fill="none" stroke="#7EB0CC" stroke-width="1.1" opacity="0.65"/>';
    // pier, pilings, ropes, bollards
    s += '<rect y="148" width="' + VW + '" height="26" fill="#C4A46A"/>';
    for (let i = 0; i < 16; i++) s += '<line x1="' + (i * 20) + '" y1="148" x2="' + (i * 20) + '" y2="174" stroke="#A7844E" stroke-width="1"/>';
    [18, 48, 92, 128, 168, 208, 248, 300].forEach(x => { s += '<rect x="' + x + '" y="172" width="5" height="16" fill="#6B4A2E"/>'; });
    s += '<path d="M24 156 Q70 164 118 156" fill="none" stroke="#E8D7B0" stroke-width="1.2"/>';
    s += '<path d="M200 156 Q240 164 286 156" fill="none" stroke="#E8D7B0" stroke-width="1.2"/>';
    function bollard(x) {
      s += '<rect x="' + x + '" y="146" width="8" height="12" rx="1.5" fill="#3C3C42"/>';
      s += '<rect x="' + (x - 1) + '" y="144" width="10" height="3" rx="1" fill="#2A2A2E"/>';
    }
    bollard(36);
    if (a) bollard(58);
    bollard(150);
    bollard(196);
    // crates, barrels, life ring kept as scenery
    s += '<rect x="100" y="156" width="22" height="14" rx="1" fill="#8A5A32" stroke="#5E3A1E" stroke-width="0.8"/>';
    s += '<path d="M100 161 H122 M100 166 H122 M111 156 V170" stroke="#5E3A1E" stroke-width="0.7"/>';
    s += '<rect x="124" y="158" width="16" height="12" rx="1" fill="#A56B3C" stroke="#5E3A1E" stroke-width="0.8"/>';
    s += '<ellipse cx="286" cy="160" rx="9" ry="11" fill="#8A5A32" stroke="#5E3A1E" stroke-width="0.9"/>';
    if (a) s += '<path d="M278 160 H294" stroke="#D8C39A" stroke-width="1.4"/>';
    s += '<path d="M277 154 Q286 150 295 154" fill="none" stroke="#5E3A1E" stroke-width="0.8"/>';
    s += '<rect x="78" y="150" width="3" height="18" fill="#4A4A50"/>';
    s += '<circle cx="79.5" cy="162" r="6" fill="none" stroke="#D7263D" stroke-width="2.4"/>';
    // boat with cabin and porthole
    s += '<path d="M188 168 L204 150 L252 150 L268 168 Z" fill="#E8EEF2" stroke="#2A2A2E" stroke-width="1.1"/>';
    s += '<rect x="214" y="140" width="28" height="12" rx="1" fill="#F4F7FA" stroke="#2A2A2E" stroke-width="0.9"/>';
    if (a) s += '<circle cx="214" cy="162" r="3.2" fill="#7EB0CC" stroke="#2A2A2E" stroke-width="0.8"/>';
    s += '<rect x="228" y="128" width="2.4" height="22" fill="#3C3C42"/>';
    s += '<polygon points="230,128 244,133 230,138" fill="#F2C230"/>';
    // foreground water
    s += '<rect y="174" width="' + VW + '" height="66" fill="#2A6288"/>';
    s += '<path d="M0 188 Q40 182 80 188 T160 188 T240 188 T320 188" fill="none" stroke="#7EB0CC" stroke-width="1.3" opacity="0.7"/>';
    s += '<path d="M0 206 Q36 200 72 206 T144 206 T216 206 T288 206 T360 206" fill="none" stroke="#8FBFDA" stroke-width="1.1" opacity="0.55"/>';
    s += '<ellipse cx="300" cy="214" rx="7" ry="9" fill="#D7263D"/>';
    s += '<rect x="298" y="202" width="3.5" height="7" fill="#F4F1EA"/>';
    return s;
  }

  // Farmers' Market (2026-12-29). Variant "a" is the original; "b" has the 8 differences in DIFFS_1229.
  function marketMarkup(variant) {
    const a = variant === "a";
    const font = "Bricolage Grotesque,system-ui,sans-serif";
    let s = "";
    s += '<rect width="' + VW + '" height="' + VH + '" fill="#C9B48A"/>';
    s += '<rect width="' + VW + '" height="78" fill="#8EC8EA"/>';
    s += '<circle cx="292" cy="22" r="12" fill="#F4DC72"/>';
    s += '<ellipse cx="48" cy="22" rx="18" ry="6" fill="#F7FBFD" opacity="0.92"/>';
    s += '<ellipse cx="64" cy="18" rx="12" ry="5" fill="#F7FBFD" opacity="0.92"/>';
    s += '<ellipse cx="118" cy="16" rx="14" ry="5" fill="#F7FBFD" opacity="0.8"/>';
    // bird in the sky; missing on variant b
    if (a) {
      s += '<path d="M240 26 q6 -6 12 0" fill="none" stroke="#2A2A2E" stroke-width="1.8" stroke-linecap="round"/>';
      s += '<path d="M252 26 q6 -6 12 0" fill="none" stroke="#2A2A2E" stroke-width="1.8" stroke-linecap="round"/>';
    }
    // market hall with a clock
    s += '<rect x="128" y="58" width="80" height="70" fill="#E8D2A4"/>';
    s += '<polygon points="122,58 168,36 214,58" fill="#B85A3A"/>';
    s += '<rect x="126" y="56" width="84" height="4" fill="#8A4030"/>';
    s += '<circle cx="168" cy="50" r="13" fill="#F7F1DE" stroke="#3A3A42" stroke-width="1.6"/>';
    const clk = hands(168, 50, a ? 3 : 4, 0, 6, 9);
    s += '<line x1="168" y1="50" x2="' + clk.hx.toFixed(1) + '" y2="' + clk.hy.toFixed(1) + '" stroke="#2A2A2E" stroke-width="1.8" stroke-linecap="round"/>';
    s += '<line x1="168" y1="50" x2="' + clk.mx.toFixed(1) + '" y2="' + clk.my.toFixed(1) + '" stroke="#2A2A2E" stroke-width="1.3" stroke-linecap="round"/>';
    s += '<circle cx="168" cy="50" r="1.6" fill="#2A2A2E"/>';
    s += '<rect x="140" y="78" width="16" height="14" fill="#F7E7A0" stroke="#7A6240" stroke-width="1"/>';
    s += '<rect x="180" y="78" width="16" height="14" fill="#F7E7A0" stroke="#7A6240" stroke-width="1"/>';
    s += '<rect x="156" y="98" width="24" height="30" fill="#6B3E28"/>';
    s += '<text x="168" y="74" text-anchor="middle" font-size="7" font-weight="700" font-family="' + font + '" fill="#3A2A1A">MARKET</text>';
    // left produce stall with striped awning and apples
    s += '<rect x="12" y="108" width="100" height="52" fill="#F0E2C4"/>';
    s += '<rect x="12" y="148" width="100" height="12" fill="#C48A4A"/>';
    const stripe = a ? "#D7263D" : "#2E6FD0";
    for (let i = 0; i < 8; i++) {
      s += '<rect x="' + (12 + i * 12.5) + '" y="88" width="12.5" height="20" fill="' + (i % 2 === 0 ? stripe : "#F7F1DE") + '"/>';
    }
    s += '<rect x="12" y="86" width="100" height="3" fill="#5A3A22"/>';
    function apple(x, y) {
      s += '<circle cx="' + x + '" cy="' + y + '" r="6.2" fill="#D7263D" stroke="#8A1E28" stroke-width="0.8"/>';
      s += '<path d="M' + x + ' ' + (y - 6) + ' q2 -4 5 -3" fill="none" stroke="#2E7D32" stroke-width="1.2"/>';
    }
    apple(28, 132);
    apple(44, 132);
    if (a) apple(36, 148);
    apple(60, 136);
    apple(76, 132);
    apple(92, 136);
    // right stall with a price sign
    s += '<rect x="196" y="108" width="72" height="52" fill="#E7D7B0"/>';
    s += '<rect x="196" y="148" width="72" height="12" fill="#A56B3C"/>';
    for (let i = 0; i < 6; i++) {
      s += '<rect x="' + (196 + i * 12) + '" y="90" width="12" height="18" fill="' + (i % 2 === 0 ? "#2E8B57" : "#F7F1DE") + '"/>';
    }
    s += '<circle cx="214" cy="132" r="7" fill="#F2C230" stroke="#B8860B" stroke-width="0.8"/>';
    s += '<circle cx="230" cy="134" r="6" fill="#E07A2F"/>';
    s += '<circle cx="246" cy="132" r="7" fill="#7CB342"/>';
    s += '<rect x="200" y="114" width="28" height="16" rx="2" fill="#2A2A2E"/>';
    s += '<text x="214" y="126" text-anchor="middle" font-size="10" font-weight="800" font-family="' + font + '" fill="#FFFFFF">' + (a ? "$2" : "$5") + '</text>';
    // street
    s += '<rect y="160" width="' + VW + '" height="80" fill="#B9A48A"/>';
    s += '<rect y="160" width="' + VW + '" height="6" fill="#8A7A68"/>';
    // dog on a leash, missing on variant b (dog, leash, and post)
    if (a) {
      s += '<rect x="18" y="206" width="6" height="20" rx="1.2" fill="#5A3A22"/>';
      s += '<rect x="16" y="204" width="10" height="4" rx="1" fill="#3A3A42"/>';
      s += '<path d="M24 210 C40 222, 62 214, 82 204" fill="none" stroke="#2A2A2E" stroke-width="1.8" stroke-linecap="round"/>';
      s += '<path d="M42 198 q-12 -10 -4 -20" fill="none" stroke="#A86B38" stroke-width="4.2" stroke-linecap="round"/>';
      s += '<ellipse cx="64" cy="204" rx="24" ry="12" fill="#C4844A"/>';
      s += '<rect x="46" y="210" width="5.5" height="18" rx="2.2" fill="#A86B38"/>';
      s += '<rect x="55" y="212" width="5.5" height="16" rx="2.2" fill="#8A5A32"/>';
      s += '<rect x="70" y="212" width="5.5" height="16" rx="2.2" fill="#8A5A32"/>';
      s += '<rect x="79" y="210" width="5.5" height="18" rx="2.2" fill="#A86B38"/>';
      s += '<circle cx="90" cy="192" r="12" fill="#C4844A"/>';
      s += '<ellipse cx="83" cy="198" rx="5.5" ry="10" fill="#8A5A32" transform="rotate(16 83 198)"/>';
      s += '<ellipse cx="103" cy="196" rx="9" ry="6" fill="#E2B07A"/>';
      s += '<circle cx="110" cy="195" r="2.4" fill="#1E1E24"/>';
      s += '<circle cx="93" cy="189" r="2" fill="#1E1E24"/>';
      s += '<circle cx="93.7" cy="188.3" r="0.7" fill="#F7F1DE"/>';
      s += '<path d="M80 201 q9 5 18 -1" fill="none" stroke="#D7263D" stroke-width="2.6" stroke-linecap="round"/>';
    }
    // flower bucket, missing on variant b
    if (a) {
      s += '<polygon points="156,214 180,214 176,228 160,228" fill="#4A6FA5"/>';
      s += '<circle cx="162" cy="208" r="5" fill="#E85D75"/>';
      s += '<circle cx="170" cy="204" r="5.5" fill="#F2C230"/>';
      s += '<circle cx="178" cy="209" r="5" fill="#C45AD6"/>';
      s += '<path d="M162 212 V218 M170 208 V218 M178 213 V218" stroke="#2E7D32" stroke-width="1.2"/>';
    }
    // bicycle with a bell; bell missing on variant b
    s += '<circle cx="258" cy="206" r="12" fill="none" stroke="#2A2A2E" stroke-width="2.2"/>';
    s += '<circle cx="292" cy="206" r="12" fill="none" stroke="#2A2A2E" stroke-width="2.2"/>';
    s += '<path d="M258 206 L274 186 L292 206 M274 186 L268 206 M274 186 L282 178" fill="none" stroke="#2E6FD0" stroke-width="2"/>';
    s += '<path d="M268 178 H286" stroke="#2A2A2E" stroke-width="2" stroke-linecap="round"/>';
    if (a) {
      s += '<circle cx="272" cy="176" r="4.2" fill="#F2C230" stroke="#8A6A10" stroke-width="0.8"/>';
      s += '<rect x="270.6" y="171" width="2.8" height="3" fill="#8A6A10"/>';
    }
    // crates as scenery
    s += '<rect x="118" y="176" width="22" height="16" rx="1" fill="#8A5A32" stroke="#5E3A1E" stroke-width="0.8"/>';
    s += '<path d="M118 181 H140 M118 186 H140 M129 176 V192" stroke="#5E3A1E" stroke-width="0.7"/>';
    return s;
  }

  SCENES["2026-11-30"].draw = streetMarkup;
  SCENES["2026-12-04"].draw = bakeryMarkup;
  SCENES["2026-12-08"].draw = winterMarkup;
  SCENES["2026-12-21"].draw = harborMarkup;
  SCENES["2026-12-29"].draw = marketMarkup;

  function makeScene(variant, onTap, scene) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + VW + " " + VH);
    svg.setAttribute("width", "100%");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = (scene && scene.draw ? scene.draw(variant) : streetMarkup(variant)) + '<g class="cs-overlay"></g>';
    bindTap(svg, ev => {
      if (ev && ev.preventDefault) ev.preventDefault();
      const rect = svg.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * VW;
      const y = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * VH;
      onTap(x, y);
    });
    return svg;
  }

  function paintOverlay(svg, state, env, showLabels, scene) {
    const DIFFS = scene.diffs, DIFF_ES = scene.diffEs;
    const g = svg.querySelector(".cs-overlay");
    if (!g) return;
    const still = reducedMotion();
    const langEs = env && env.tr && env.tr("City Street") === "Calle de la Ciudad";
    let html = "";
    state.found.forEach(id => {
      const d = DIFFS.find(x => x.id === id);
      if (!d) return;
      const mark = state.marks.find(m => m.kind === "ring" && Math.hypot(m.x - d.x, m.y - d.y) < 4);
      const age = mark ? state.now - mark.t : 999;
      const t = still ? 1 : Math.min(1, age / 520);
      if (d.box) {
        html += '<rect x="' + d.box.x + '" y="' + d.box.y + '" width="' + d.box.w + '" height="' + d.box.h + '" fill="#1F9D55" opacity="' + (t < 1 ? 0.18 * (1 - t) : 0) + '"/>';
        html += '<rect x="' + d.box.x + '" y="' + d.box.y + '" width="' + d.box.w + '" height="' + d.box.h + '" fill="none" stroke="#1F9D55" stroke-width="2.8" opacity="0.95"/>';
        return;
      }
      html += '<circle cx="' + d.x + '" cy="' + d.y + '" r="' + (d.r * 0.72) + '" fill="#1F9D55" opacity="' + (t < 1 ? 0.18 * (1 - t) : 0) + '"/>';
      html += '<circle cx="' + d.x + '" cy="' + d.y + '" r="' + (d.r * 0.7) + '" fill="none" stroke="#1F9D55" stroke-width="2.8" opacity="0.95"/>';
      if (t < 1) html += '<circle cx="' + d.x + '" cy="' + d.y + '" r="' + (10 + t * 24) + '" fill="none" stroke="#1F9D55" stroke-width="3.5" opacity="' + (1 - t) + '"/>';
    });
    if (state.hintId && state.found.indexOf(state.hintId) < 0) {
      const d = DIFFS.find(x => x.id === state.hintId);
      if (d) {
        const pulse = 0.55 + 0.45 * Math.sin(state.now / 180);
        html += '<circle cx="' + d.x + '" cy="' + d.y + '" r="' + (d.r * 0.75) + '" fill="none" stroke="#F2C230" stroke-width="3" opacity="' + pulse + '"/>';
      }
    }
    if (state.missed) {
      state.missed.forEach(id => {
        const d = DIFFS.find(x => x.id === id);
        if (!d) return;
        const label = langEs && DIFF_ES[d.id] ? DIFF_ES[d.id].split(" vs ")[0] : d.label.split(" vs ")[0];
        html += '<circle cx="' + d.x + '" cy="' + d.y + '" r="' + (d.r * 0.7) + '" fill="none" stroke="#F2C230" stroke-width="2.5" stroke-dasharray="5 4"/>';
        if (showLabels) {
          const lx = Math.min(VW - 10, Math.max(10, d.x));
          const ly = Math.max(12, d.y - d.r * 0.7 - 5);
          html += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" fill="#F2C230" font-size="8" font-weight="600">' + label.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</text>";
        }
      });
    }
    state.marks.forEach(m => {
      if (m.kind !== "x") return;
      const t = Math.min(1, (state.now - m.t) / 650);
      if (t >= 1) return;
      html += '<g opacity="' + (1 - t) + '" transform="translate(' + m.x + ',' + m.y + ')">';
      html += '<line x1="-8" y1="-8" x2="8" y2="8" stroke="#E23B4A" stroke-width="3.5" stroke-linecap="round"/>';
      html += '<line x1="8" y1="-8" x2="-8" y2="8" stroke="#E23B4A" stroke-width="3.5" stroke-linecap="round"/></g>';
    });
    state.floaters.forEach(f => {
      const t = Math.min(1, (state.now - f.t) / 700);
      if (t >= 1) return;
      html += '<text x="' + f.x + '" y="' + (f.y - 8 - t * 18) + '" text-anchor="middle" fill="#1F9D55" font-size="11" font-weight="700" opacity="' + (1 - t) + '">' + f.text.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</text>";
    });
    g.innerHTML = html;
  }

  async function howto(env) {
    if (env && env.skipHowto) return null; // first-time intro card (or an already-seen one) covers the rules
    const scaled = !!(env && Number(env.gamePts) > 0 && Number(env.gamePts) < CAP);
    const how = scaled ? HOW_750 : HOW;
    const body = env.screen(env.tr("City Street"), env.tr("Up to {0} points", scaled ? String(Math.round(env.gamePts)) : "1,000"));
    const p = node("p", "prompt");
    p.textContent = how.map(line => env.tr(line)).join(" ");
    body.append(p);
    if (env.scheduleFit) env.scheduleFit();
    await new Promise(res => env.nextBtn(env.actionBar(body), env.tr("Start"), res));
    return body;
  }

  function play(env) {
    return new Promise(resolve => {
      const scene = sceneFor(env && env.day) || SCENES[DAYS[0]];
      const DIFFS = scene.diffs, DIFF_ES = scene.diffEs;
      const U = unitsFor(env && env.gamePts);
      const body = env.screen(env.tr("City Street"), env.tr("Find 8 differences · 45 seconds"));
      const playBox = node("div", "cs-play");
      const hud = node("div", "cs-hud");
      const foundEl = node("div", "cs-found");
      const dots = node("div", "cs-dots");
      for (let i = 0; i < DIFFS.length; i++) {
        const d = node("span", "cs-dot");
        dots.append(d);
      }
      const timeEl = node("div", "cs-time");
      const scoreEl = node("div", "cs-score");
      const flashEl = node("span", "cs-flash");
      const comboEl = node("span", "cs-combo");
      const hintBtn = node("button", "cs-hint");
      hintBtn.type = "button";
      const tip = node("div", "cs-tip");
      tip.textContent = env.tr("Double-tap a difference to mark it. Single taps and swipes don't count.");
      hud.append(foundEl, dots, timeEl, flashEl, comboEl, scoreEl, hintBtn, tip);
      // Dec 29 uses the same countdown bar as Word Bridge. City Street never created one:
      // screen() does not add a timer, and this game only painted the seconds text.
      let timerBar = null;
      let timerFill = null;
      let timerText = null;
      if (env.day === "2026-12-29" && typeof document !== "undefined") {
        const head = document.querySelector(".game-head");
        if (head && !head.querySelector(".timer")) {
          timerBar = node("div", "timer");
          timerFill = node("div", "timer-fill");
          timerText = node("span", "timer-text");
          timerBar.append(timerFill, timerText);
          head.append(timerBar);
        }
      }
      const scenes = node("div", "cs-scenes");
      const state = {
        found: [], wrongs: 0, hints: 0, hintId: null, marks: [], floaters: [],
        missed: null, now: 0, combo: 0, left: TIME_MS, ended: false
      };
      let lastFind = 0;
      let streak = 0;
      let penalty = 0;
      let started = 0;
      let raf = 0;
      let markId = 0;

      function liveScore() {
        return scoreOf(state.found.length, state.combo, state.left, false, state.wrongs, state.hints, U);
      }
      function finalScore() {
        return scoreOf(state.found.length, state.combo, state.left, state.found.length === DIFFS.length, state.wrongs, state.hints, U);
      }
      function labelOf(d) {
        const es = env.tr("City Street") === "Calle de la Ciudad";
        return es && DIFF_ES[d.id] ? DIFF_ES[d.id] : d.label;
      }
      function paintHud() {
        foundEl.textContent = env.tr("Found {0} / {1}", String(state.found.length), String(DIFFS.length));
        [...dots.children].forEach((el, i) => el.classList.toggle("on", i < state.found.length));
        const secs = Math.max(0, Math.ceil(state.left / 1000));
        timeEl.textContent = secs + "s";
        timeEl.classList.toggle("low", !state.ended && secs <= 10);
        if (timerBar) {
          timerFill.style.width = (Math.max(0, state.left) / TIME_MS * 100) + "%";
          timerText.textContent = "⏱ " + secs + "s";
          timerBar.classList.toggle("low", !state.ended && state.left < 10000);
          timerBar.classList.toggle("stopped", !!state.ended);
        }
        scoreEl.textContent = env.tr("Score {0}", String(state.ended ? finalScore() : liveScore()));
        hintBtn.textContent = U.hint === HINT_COST ? env.tr("Hint ·80 ({0} left)", String(Math.max(0, HINTS - state.hints))) : env.tr("Hint ·{0} ({1} left)", String(U.hint), String(Math.max(0, HINTS - state.hints)));
        hintBtn.disabled = state.ended || state.hints >= HINTS || state.found.length >= DIFFS.length;
        const sub = document.querySelector(".game-head .muted");
        if (sub && !state.ended) sub.textContent = env.tr("Found {0} of 8 · {1}s left", String(state.found.length), String(secs));
      }
      function paintScenes(showLabels) {
        paintOverlay(svgA, state, env, false, scene);
        paintOverlay(svgB, state, env, !!showLabels, scene);
      }
      function report() {
        if (env.onRound) env.onRound(state.ended ? finalScore() : liveScore());
      }
      function finish() {
        if (state.ended) return;
        state.ended = true;
        cancelAnimationFrame(raf);
        lockScroll(false);
        state.left = Math.max(0, TIME_MS - (nowMs() - started) - penalty);
        state.missed = DIFFS.filter(d => state.found.indexOf(d.id) < 0).map(d => d.id);
        hintBtn.disabled = true;
        paintHud();
        paintScenes(true);
        const bonus = timeBonus(state.left, state.found.length === DIFFS.length, U.bonus);
        const total = finalScore();
        const summary = node("div", "cs-summary");
        const title = node("div", "cs-summary-title");
        title.textContent = state.found.length === DIFFS.length
          ? env.tr("You found them all")
          : env.tr("You found {0} of {1}", String(state.found.length), String(DIFFS.length));
        summary.append(title);
        const lines = [
          env.tr("Finds") + "  +" + (state.found.length * U.find),
          env.tr("Combo") + "  +" + state.combo,
          env.tr("Time bonus") + "  +" + bonus,
          env.tr("Wrong taps") + "  -" + (state.wrongs * U.wrong) + (state.wrongs ? " (" + state.wrongs + ")" : ""),
          env.tr("Hints") + "  -" + (state.hints * U.hint) + (state.hints ? " (" + state.hints + ")" : "")
        ];
        lines.forEach(text => { const row = node("div", "cs-stat"); row.textContent = text; summary.append(row); });
        if (state.missed.length) {
          const head = node("div", "cs-missed-h");
          head.textContent = env.tr("Missed");
          summary.append(head);
          state.missed.forEach(id => {
            const d = DIFFS.find(x => x.id === id);
            const row = node("div", "cs-stat");
            row.textContent = d ? labelOf(d) : id;
            summary.append(row);
          });
        }
        playBox.append(summary);
        const missed = state.missed.join(",") || "-";
        const detail = state.found.length + "/8|combo:" + state.combo + "|bonus:" + bonus + "|wrong:" + state.wrongs + "|hint:" + state.hints + "|miss:" + missed;
        if (env.scheduleFit) env.scheduleFit();
        if (env.onDone && connected(body)) env.onDone(total, detail, body);
        resolve(total);
      }
      let lastTapAt = 0;
      function onTap(x, y) {
        if (state.ended) return;
        const tAbs = nowMs();
        if (tapDebounced(tAbs, lastTapAt)) return;
        const res = hitTest(state.found, x, y, DIFFS, scene.decoys);
        if (res.kind === "repeat") return; // already-found spots never cost a miss
        lastTapAt = tAbs;
        if (res.kind === "hit") {
          state.found = state.found.concat(res.diff.id);
          let label = "+" + U.find;
          if (lastFind && tAbs - lastFind < COMBO_MS) {
            streak += 1;
            const extra = Math.round(comboExtra(streak) * U.scale);
            state.combo += extra;
            comboEl.textContent = env.tr("COMBO +{0}", String(extra));
            window.setTimeout(() => { if (comboEl) comboEl.textContent = ""; }, 800);
            label = "+" + U.find + "  +" + extra;
          } else {
            streak = 0;
          }
          lastFind = tAbs;
          state.marks.push({ id: ++markId, x: res.diff.x, y: res.diff.y, t: state.now, kind: "ring" });
          state.floaters.push({ id: ++markId, x: res.diff.x, y: res.diff.y, t: state.now, text: label });
          paintHud();
          paintScenes(false);
          report();
          if (state.found.length >= DIFFS.length) finish();
          return;
        }
        streak = 0;
        lastFind = 0;
        penalty += WRONG_MS;
        state.wrongs += 1;
        state.marks.push({ id: ++markId, x: x, y: y, t: state.now, kind: "x" });
        flashEl.textContent = env.tr("-4s");
        window.setTimeout(() => { if (flashEl) flashEl.textContent = ""; }, 700);
        paintHud();
        paintScenes(false);
        report();
      }

      const frameA = node("div", "cs-frame");
      const labA = node("div", "cs-label");
      labA.textContent = env.tr("Original");
      const svgA = makeScene("a", onTap, scene);
      frameA.append(labA, svgA);
      const frameB = node("div", "cs-frame");
      const labB = node("div", "cs-label");
      labB.textContent = env.tr("Tap the differences");
      const svgB = makeScene("b", onTap, scene);
      frameB.append(labB, svgB);
      scenes.append(frameA, frameB);
      playBox.append(hud, scenes);
      playBox._csState = state;
      body.append(playBox);

      hintBtn.addEventListener("click", () => {
        if (state.ended || state.hints >= HINTS) return;
        const leftIds = DIFFS.filter(d => state.found.indexOf(d.id) < 0 && d.id !== state.hintId);
        if (!leftIds.length) return;
        state.hintId = leftIds[0].id;
        state.hints += 1;
        paintHud();
        paintScenes(false);
        report();
      });

      function lockScroll(on) {
        const root = typeof document !== "undefined" ? document.documentElement : null;
        const bod = typeof document !== "undefined" ? document.body : null;
        const op = on ? "add" : "remove";
        if (root && root.classList) root.classList[op]("cs-lock");
        if (bod && bod.classList) bod.classList[op]("cs-lock");
        playBox.classList[op]("cs-lock");
      }
      function onTouchMove(ev) {
        if (state.ended) return;
        if (ev && ev.cancelable && ev.preventDefault) ev.preventDefault();
      }
      function layout() {
        const w = playBox.clientWidth || body.clientWidth || 390;
        const stacked = w < STACK_AT;
        scenes.classList.toggle("cs-row", !stacked);
        const hudH = hud.offsetHeight || 0;
        const labelH = Math.max(labA.offsetHeight || 0, labB.offsetHeight || 0, 14);
        const gap = 8;
        const boxTop = playBox.getBoundingClientRect ? playBox.getBoundingClientRect().top : 0;
        const room = typeof window !== "undefined" ? Math.max(0, window.innerHeight - boxTop - 6) : (playBox.clientHeight || 0);
        const boxH = Math.min(playBox.clientHeight || room, room || playBox.clientHeight || 0);
        const availH = Math.max(0, boxH - hudH - (stacked ? 2 * labelH + gap : labelH) - 2);
        const fit = fitScene(w, availH, stacked);
        [svgA, svgB].forEach(svg => {
          svg.style.width = fit.width + "px";
          svg.style.height = fit.height + "px";
        });
      }
      lockScroll(true);
      playBox.addEventListener("touchmove", onTouchMove, { passive: false });
      layout();
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(layout);
        ro.observe(playBox);
        if (body && body !== playBox) ro.observe(body);
      } else if (typeof window !== "undefined") {
        window.addEventListener("resize", layout);
      }

      started = nowMs();
      const tick = () => {
        if (state.ended) return;
        // Left the game mid-round (logo tap, new screen): release the page scroll lock right away
        // instead of keeping the next screen unscrollable until the 45 s clock runs out.
        if (!connected(playBox)) { state.ended = true; lockScroll(false); return; }
        const t = nowMs() - started;
        state.now = t;
        state.left = Math.max(0, TIME_MS - t - penalty);
        paintHud();
        paintScenes(false);
        if (state.left <= 0) { finish(); return; }
        raf = nextFrame(tick);
      };
      paintHud();
      paintScenes(false);
      report();
      if (env.scheduleFit) env.scheduleFit();
      raf = nextFrame(tick);
    });
  }

  async function run(env) {
    if (!env || !on(env.day)) return 0;
    await howto(env);
    if (!env) return 0;
    return play(env);
  }

  const api = {
    DAYS: DAYS, DAY: DAYS[0], NAME: NAME, TIME_MS: TIME_MS, FIND_PTS: FIND_PTS,
    TIME_BONUS: TIME_BONUS, WRONG_COST: WRONG_COST, HINT_COST: HINT_COST,
    HINTS: HINTS, WRONG_MS: WRONG_MS, COMBO_MS: COMBO_MS, CAP: CAP,
    VW: VW, VH: VH, STACK_AT: STACK_AT, HIT_PAD: HIT_PAD,
    TAP_MAX_PX: TAP_MAX_PX, TAP_MAX_MS: TAP_MAX_MS, TAP_DEBOUNCE_MS: TAP_DEBOUNCE_MS,
    DBL_MAX_MS: DBL_MAX_MS, DBL_MAX_PX: DBL_MAX_PX,
    DIFFS: DIFFS, DIFF_ES: DIFF_ES, HOW: HOW, HOW_ES: HOW_ES, INTRO: INTRO, INTRO_ES: INTRO_ES,
    on: on, onEpoch: onEpoch, dayPlan: dayPlan, playFor: playFor,
    clampScore: clampScore, comboExtra: comboExtra, timeBonus: timeBonus, unitsFor: unitsFor,
    scoreOf: scoreOf, hitTest: hitTest, isCleanTap: isCleanTap, isDoubleTap: isDoubleTap,
    fitScene: fitScene, tapDebounced: tapDebounced,
    isIgnoredTarget: isIgnoredTarget, hands: hands, run: run,
    SCENES: SCENES, sceneFor: sceneFor, DIFFS_1204: DIFFS_1204, DIFF_ES_1204: DIFF_ES_1204, INTRO_1204: INTRO_1204, INTRO_ES_1204: INTRO_ES_1204,
    DIFFS_1208: DIFFS_1208, DIFF_ES_1208: DIFF_ES_1208, INTRO_1208: INTRO_1208, INTRO_ES_1208: INTRO_ES_1208,
    DIFFS_1221: DIFFS_1221, DIFF_ES_1221: DIFF_ES_1221, INTRO_1221: INTRO_1221, INTRO_ES_1221: INTRO_ES_1221, HOW_750: HOW_750, HOW_750_ES: HOW_750_ES,
    DIFFS_1229: DIFFS_1229, DIFF_ES_1229: DIFF_ES_1229, INTRO_1229: INTRO_1229, INTRO_ES_1229: INTRO_ES_1229, DECOYS_1229: DECOYS_1229,
    introFor: function (key) { const s = sceneFor(key); return s ? s.intro : INTRO; },
    drawScene: function (key, variant) { const s = sceneFor(key); return s && s.draw ? s.draw(variant) : ""; }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.CityStreet = api;
})(typeof window !== "undefined" ? window : globalThis);

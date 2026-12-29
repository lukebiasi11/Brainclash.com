/* Game Recap: records the player's answers on this device and shows them only after a finished run.
   Storage is local only. A storage failure never throws into the game.
   The button and screen title share one English string, "Game Recap" (Spanish in i18n.js). */
(function (root) {
  "use strict";

  const LABEL = "Game Recap";
  const VERSION = 1;
  let host = null;
  const memory = {};

  function tr(s) {
    const args = Array.prototype.slice.call(arguments, 1);
    try {
      if (host && typeof host.tr === "function") return host.tr.apply(null, [s].concat(args));
      if (root.BC_I18N && typeof root.BC_I18N.t === "function") return root.BC_I18N.t.apply(root.BC_I18N, [s].concat(args));
    } catch (e) {}
    let out = String(s);
    for (let i = 0; i < args.length; i++) out = out.split("{" + i + "}").join(args[i]);
    return out;
  }

  function modeOf(session) {
    try {
      if (!session) return "daily";
      if (session.recapMode === "preview" || session.recapMode === "practice" || session.recapMode === "daily") return session.recapMode;
      if (session.preview || (typeof root.BCPreview === "object" && root.BCPreview && root.BCPreview.key === session.key)) return "preview";
      if (session.practice) return "practice";
    } catch (e) {}
    return "daily";
  }

  function storeKey(key, mode) {
    return "dg-review:" + (mode || "daily") + ":" + key;
  }

  function readRaw(k) {
    if (Object.prototype.hasOwnProperty.call(memory, k)) return memory[k];
    try {
      const raw = root.localStorage && root.localStorage.getItem(k);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  function writeRaw(k, value) {
    memory[k] = value;
    try {
      if (root.localStorage) root.localStorage.setItem(k, JSON.stringify(value));
    } catch (e) {}
  }

  function blank(session) {
    return {
      v: VERSION,
      key: session && session.key,
      mode: modeOf(session),
      complete: false,
      scores: [],
      details: [],
      items: []
    };
  }

  function loadLog(key, mode) {
    const got = readRaw(storeKey(key, mode));
    if (!got || got.v !== VERSION || got.key !== key) return null;
    if (!Array.isArray(got.items)) got.items = [];
    if (!Array.isArray(got.scores)) got.scores = [];
    if (!Array.isArray(got.details)) got.details = [];
    return got;
  }

  function saveLog(log) {
    if (!log || !log.key) return;
    writeRaw(storeKey(log.key, log.mode), log);
  }

  function begin(session) {
    try {
      if (!session || !session.key) return;
      const mode = modeOf(session);
      const prev = loadLog(session.key, mode);
      const fresh = !session.scores || !session.scores.length;
      if (prev && !fresh && !prev.complete) return;
      if (prev && prev.complete && !fresh) return;
      if (prev && !prev.complete && fresh && session.inProgress != null) return;
      saveLog(blank(session));
    } catch (e) {}
  }

  function note(session, rec) {
    try {
      if (!session || !session.key || !rec) return;
      const mode = modeOf(session);
      let log = loadLog(session.key, mode);
      if (!log || log.complete) log = blank(session);
      const item = Object.assign({ slot: session.inProgress == null ? rec.slot : session.inProgress }, rec);
      if (item.i == null) item.i = log.items.filter(x => x.slot === item.slot && x.kind === item.kind).length;
      const at = log.items.findIndex(x => x.slot === item.slot && x.kind === item.kind && x.i === item.i);
      if (at >= 0) log.items[at] = item;
      else log.items.push(item);
      saveLog(log);
    } catch (e) {}
  }

  function finish(session) {
    try {
      if (!session || !session.key) return;
      const mode = modeOf(session);
      let log = loadLog(session.key, mode) || blank(session);
      log.scores = Array.isArray(session.scores) ? session.scores.slice() : [];
      log.details = Array.isArray(session.details) ? session.details.slice() : [];
      const need = session.previewOnly ? session.previewOnly : 5;
      log.complete = log.scores.length >= need || log.scores.length >= 5;
      saveLog(log);
    } catch (e) {}
  }

  function dailyFinished(key) {
    try {
      const raw = root.localStorage && root.localStorage.getItem("dg-" + key);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.scores) && s.scores.length === 5) return s;
    } catch (e) {}
    return null;
  }

  function previewFinished(key) {
    const log = loadLog(key, "preview");
    return !!(log && log.complete && log.scores && log.scores.length);
  }

  function canOpen(key, mode) {
    try {
      if (!key) return false;
      if (mode === "preview") return previewFinished(key);
      if (mode === "practice") {
        const log = loadLog(key, "practice");
        return !!(log && log.complete);
      }
      return !!dailyFinished(key);
    } catch (e) { return false; }
  }

  function wantsUrl() {
    try { return /[?&]review=1\b/.test(root.location && root.location.search || ""); } catch (e) { return false; }
  }

  function el(tag, attrs) {
    const node = document.createElement(tag);
    const kids = Array.prototype.slice.call(arguments, 2);
    if (attrs) Object.keys(attrs).forEach(k => {
      const v = attrs[k];
      if (k === "class") node.className = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") node.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) node.setAttribute(k, v);
    });
    kids.forEach(function add(kid) {
      if (kid == null || kid === false) return;
      if (Array.isArray(kid)) kid.forEach(add);
      else node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    });
    return node;
  }

  function mark(status) {
    const map = {
      right: ["✓", "Right"],
      wrong: ["✗", "Wrong"],
      skipped: ["–", "Skipped"],
      timeout: ["⏱", "Timed out"],
      missed: ["✗", "Missed"],
      partial: ["~", "Partial"]
    };
    const pair = map[status] || ["·", status || ""];
    return el("span", { class: "rv-mark rv-" + (status || "na"), "data-mark": status || "" },
      el("span", { "aria-hidden": "true" }, pair[0] + " "),
      tr(pair[1]));
  }

  function line(label, value) {
    return el("p", { class: "rv-line" }, el("b", {}, label), " ", value == null || value === "" ? tr("No answer saved") : String(value));
  }

  function sectionScores(scores, names) {
    const list = el("ol", { class: "rv-scores", "data-recap-scores": "1" });
    (scores || []).forEach((pts, i) => {
      list.append(el("li", {}, el("span", {}, names[i] || tr("Section {0}", i + 1)), el("b", {}, String(Math.round(pts || 0)))));
    });
    return list;
  }

  function itemsFor(log, slot) {
    return (log && log.items || []).filter(x => x.slot === slot).sort((a, b) => (a.i || 0) - (b.i || 0));
  }

  function paintWorld(box, log, set) {
    const pins = itemsFor(log, 0).filter(x => x.kind === "pin");
    const extras = itemsFor(log, 0).filter(x => x.kind !== "pin");
    if (!pins.length && !extras.length) return false;
    pins.forEach(pin => {
      const card = el("article", { class: "rv-card", "data-recap-item": "pin" });
      card.append(el("h3", {}, pin.name || tr("Pin {0}", (pin.i || 0) + 1)));
      const map = el("div", { class: "rv-map lmap", "data-recap-map": String(pin.i || 0) });
      card.append(map);
      card.append(el("p", { class: "rv-legend" },
        el("span", { class: "rv-you" }, tr("Your pin")),
        el("span", { class: "rv-ans" }, tr("Correct location"))));
      if (pin.guess) card.append(line(tr("Your pin"), Number(pin.guess.lat).toFixed(2) + ", " + Number(pin.guess.lon).toFixed(2)));
      else card.append(line(tr("Your pin"), tr("No pin placed")));
      card.append(line(tr("Correct location"), pin.name || ""));
      if (pin.km != null) card.append(line(tr("Distance off"), tr("{0} km", Math.round(pin.km))));
      card.append(line(tr("Points"), String(pin.pts == null ? 0 : pin.pts)));
      box.append(card);
      card._map = { target: { name: pin.name, lat: pin.lat, lon: pin.lon }, guess: pin.guess || null };
    });
    extras.forEach(q => box.append(questionCard(q)));
    return true;
  }

  function paintTime(box, log) {
    const rounds = itemsFor(log, 1);
    if (!rounds.length) return false;
    rounds.forEach(rd => {
      if (rd.kind !== "timeline") { box.append(questionCard(rd)); return; }
      const card = el("article", { class: "rv-card", "data-recap-item": "timeline" });
      card.append(el("h3", {}, rd.theme || tr("Time Warp")));
      const cols = el("div", { class: "rv-cols" });
      const yours = el("ol", { class: "rv-order" });
      const right = el("ol", { class: "rv-order" });
      (rd.yours || []).forEach(row => {
        yours.append(el("li", { "data-mark": row.ok ? "right" : "wrong" },
          mark(row.ok ? "right" : "wrong"),
          el("span", {}, row.text || ""),
          el("b", {}, row.year == null ? "" : String(row.year))));
      });
      (rd.correct || []).forEach(row => {
        right.append(el("li", {}, el("span", {}, row.text || ""), el("b", {}, row.year == null ? "" : String(row.year))));
      });
      cols.append(el("div", {}, el("h4", {}, tr("Your order")), yours), el("div", {}, el("h4", {}, tr("Correct order")), right));
      card.append(cols);
      card.append(line(tr("Points"), String(rd.pts == null ? 0 : rd.pts)));
      box.append(card);
    });
    return true;
  }

  function questionCard(q) {
    const card = el("article", { class: "rv-card", "data-recap-item": q.kind || "question" });
    if (q.prompt) card.append(el("h3", {}, q.prompt));
    if (q.photo) {
      const img = el("img", { class: "rv-photo", src: q.photo, alt: "" });
      card.append(img);
    }
    if (q.kind === "multi") {
      (q.rows || []).forEach(row => {
        card.append(el("p", { class: "rv-line", "data-mark": row.status }, mark(row.status), " ", row.text));
      });
    } else if (q.kind === "match") {
      (q.rows || []).forEach(row => {
        card.append(el("p", { class: "rv-line", "data-mark": row.ok ? "right" : "wrong" },
          mark(row.ok ? "right" : "wrong"),
          " ", row.left, " → ", row.picked || tr("No answer saved"),
          row.ok ? "" : " · " + tr("Correct") + ": " + row.correct));
      });
    } else if (q.kind === "reveal") {
      card.append(mark(q.status));
      card.append(line(tr("Your answer"), q.typed || (q.status === "timeout" ? tr("Timed out") : "")));
      card.append(line(tr("Correct answer"), q.correct || ""));
      if (q.clues) card.append(line(tr("Clues used"), String(q.clues)));
    } else {
      card.append(mark(q.status || (q.ok ? "right" : "wrong")));
      card.append(line(tr("Your answer"), q.typed != null && q.typed !== "" ? q.typed : (q.picked != null ? q.picked : "")));
      card.append(line(tr("Correct answer"), q.correct || ""));
    }
    if (q.pts != null) card.append(line(tr("Points"), String(q.pts)));
    return card;
  }

  function paintSpot(box, log) {
    const qs = itemsFor(log, 2);
    if (!qs.length) return false;
    qs.forEach(q => box.append(questionCard(q)));
    return true;
  }

  function paintWord(box, log) {
    const rows = itemsFor(log, 3);
    if (!rows.length) return false;
    rows.forEach(row => {
      if (row.kind === "clusters") {
        const card = el("article", { class: "rv-card", "data-recap-item": "clusters" });
        card.append(el("h3", {}, tr("Clusters")));
        (row.groups || []).forEach(g => {
          card.append(el("p", { class: "rv-line", "data-mark": g.found ? "right" : "missed" },
            mark(g.found ? "right" : "missed"), " ", g.name, ": ", (g.words || []).join(", ")));
        });
        if (row.mistakes != null) card.append(line(tr("Wrong submissions"), String(row.mistakes)));
        box.append(card);
        return;
      }
      if (row.kind === "anagram") {
        const card = el("article", { class: "rv-card", "data-recap-item": "anagram" });
        card.append(el("h3", {}, tr("Anagram Rush")));
        card.append(line(tr("Words you found"), (row.found || []).join(", ") || tr("None")));
        card.append(line(tr("Missed words"), (row.missed || []).join(", ") || tr("None")));
        box.append(card);
        return;
      }
      const card = el("article", { class: "rv-card", "data-recap-item": row.kind || "word" });
      card.append(el("h3", {}, row.prompt || tr("Puzzle {0}", (row.i || 0) + 1)));
      card.append(mark(row.status || "wrong"));
      card.append(line(tr("Your answer"), row.typed || (row.status === "skipped" ? tr("Skipped") : row.status === "timeout" ? tr("Timed out") : "")));
      card.append(line(tr("Correct answer"), row.correct || ""));
      if (row.pts != null) card.append(line(tr("Points"), String(row.pts)));
      box.append(card);
    });
    return true;
  }

  function paintThink(box, log, key) {
    const rows = itemsFor(log, 4);
    if (!rows.length) return false;
    rows.forEach(row => {
      if (row.kind === "city") {
        const card = el("article", { class: "rv-card", "data-recap-item": "city" });
        card.append(el("h3", {}, tr("City Street")));
        const pics = el("div", { class: "rv-city" });
        ["a", "b"].forEach(variant => {
          const wrap = el("div", { class: "rv-city-pic" });
          wrap.append(el("p", { class: "rv-cap" }, variant === "a" ? tr("Original") : tr("Changed")));
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("viewBox", "0 0 320 240");
          svg.setAttribute("class", "rv-city-svg");
          svg.setAttribute("role", "img");
          let markup = "";
          try { markup = root.CityStreet && CityStreet.drawScene ? CityStreet.drawScene(key, variant) : ""; } catch (e) {}
          svg.innerHTML = markup;
          const scene = root.CityStreet && CityStreet.sceneFor ? CityStreet.sceneFor(key) : null;
          const diffs = scene && scene.diffs || [];
          diffs.forEach(d => {
            const found = (row.found || []).indexOf(d.id) >= 0;
            const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            c.setAttribute("cx", d.x); c.setAttribute("cy", d.y); c.setAttribute("r", Math.max(10, d.r || 12));
            c.setAttribute("class", found ? "rv-found" : "rv-miss");
            c.setAttribute("fill", "none");
            c.setAttribute("stroke", found ? "#0a7a3e" : "#a32020");
            c.setAttribute("stroke-width", "3");
            svg.append(c);
            const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
            t.setAttribute("x", d.x); t.setAttribute("y", d.y + 4);
            t.setAttribute("text-anchor", "middle");
            t.setAttribute("font-size", "12");
            t.setAttribute("font-weight", "800");
            t.setAttribute("fill", found ? "#0a7a3e" : "#a32020");
            t.textContent = found ? "✓" : "✗";
            svg.append(t);
          });
          wrap.append(svg);
          pics.append(wrap);
        });
        card.append(pics);
        card.append(line(tr("Found"), String((row.found || []).length)));
        card.append(line(tr("Misses"), String((row.missed || []).length)));
        (row.foundLabels || []).forEach(label => card.append(el("p", { class: "rv-line", "data-mark": "right" }, mark("right"), " ", label)));
        (row.missedLabels || []).forEach(label => card.append(el("p", { class: "rv-line", "data-mark": "missed" }, mark("missed"), " ", label)));
        if (row.wrongs != null) card.append(line(tr("Wrong taps"), String(row.wrongs)));
        if (row.pts != null) card.append(line(tr("Points"), String(row.pts)));
        box.append(card);
        return;
      }
      if (row.kind === "summary") {
        const card = el("article", { class: "rv-card", "data-recap-item": "summary" });
        card.append(el("h3", {}, row.game || tr("Think Fast")));
        card.append(line(tr("Score"), String(row.pts == null ? 0 : row.pts)));
        if (row.rounds != null) card.append(line(tr("Rounds"), String(row.rounds)));
        if (row.hits != null) card.append(line(tr("Hits"), String(row.hits)));
        if (row.misses != null) card.append(line(tr("Misses"), String(row.misses)));
        if (row.detail) card.append(line(tr("What the game recorded"), row.detail));
        box.append(card);
        return;
      }
      box.append(questionCard(row));
    });
    return true;
  }

  function scoresFor(key, mode, log) {
    if (mode === "daily") {
      const s = dailyFinished(key);
      if (s) return { scores: s.scores, details: s.details || [] };
    }
    if (log && log.scores && log.scores.length) return { scores: log.scores, details: log.details || [] };
    return null;
  }

  function open(opts) {
    opts = opts || {};
    const key = opts.key;
    const mode = opts.mode || "daily";
    if (!canOpen(key, mode)) {
      if (typeof opts.onBlocked === "function") opts.onBlocked();
      return false;
    }
    const app = document.getElementById("app");
    if (!app) return false;
    const log = loadLog(key, mode);
    const saved = scoresFor(key, mode, log);
    const names = host && host.cats ? host.cats(key) : [];
    const hasAnswers = !!(log && log.items && log.items.length);
    document.body.classList.remove("in-game");
    app.innerHTML = "";
    const screen = el("div", { class: "rv-screen", "data-recap": "1", "data-recap-answers": hasAnswers ? "1" : "0" });
    screen.append(el("h1", { class: "rv-title" }, tr(LABEL)));
    if (saved) screen.append(sectionScores(saved.scores, names));
    if (!hasAnswers) {
      screen.append(el("p", { class: "rv-missing", "data-recap-missing": "1" },
        tr("This finished game has no saved answers on this device. Section scores are shown below. Answers are not guessed.")));
    }
    const tabs = el("div", { class: "rv-tabs", role: "tablist" });
    const panels = [];
    for (let slot = 0; slot < 5; slot++) {
      const name = names[slot] || tr("Section {0}", slot + 1);
      const pts = saved && saved.scores ? saved.scores[slot] : null;
      const tab = el("button", { type: "button", class: "rv-tab" + (slot === 0 ? " on" : ""), role: "tab", "data-recap-tab": String(slot) },
        name, pts == null ? "" : " · " + Math.round(pts));
      const panel = el("section", { class: "rv-panel", "data-recap-slot": String(slot), hidden: slot === 0 ? false : true });
      panel.append(el("h2", {}, name + (pts == null ? "" : " · " + Math.round(pts))));
      let painted = false;
      if (hasAnswers) {
        const set = host && host.set ? host.set(key) : null;
        if (slot === 0) painted = paintWorld(panel, log, set);
        else if (slot === 1) painted = paintTime(panel, log);
        else if (slot === 2) painted = paintSpot(panel, log);
        else if (slot === 3) painted = paintWord(panel, log);
        else painted = paintThink(panel, log, key);
      }
      if (!painted) panel.append(el("p", { class: "rv-missing" }, hasAnswers ? tr("No saved answers for this section.") : tr("Section score only.")));
      tab.onclick = () => {
        tabs.querySelectorAll(".rv-tab").forEach(b => b.classList.remove("on"));
        tab.classList.add("on");
        panels.forEach((p, i) => { p.hidden = i !== slot; });
        mountMaps(panel);
      };
      tabs.append(tab);
      panels.push(panel);
      screen.append(tab === tabs.firstChild ? tabs : []);
    }
    panels.forEach(p => screen.append(p));
    const back = el("button", { type: "button", class: "btn", "data-action": "recap-back", onclick: () => { if (opts.onBack) opts.onBack(); } }, tr("Back"));
    screen.append(back);
    app.append(screen);
    mountMaps(panels[0]);
    try { root.scrollTo(0, 0); } catch (e) {}
    return true;
  }

  function mountMaps(panel) {
    if (!panel || !host || typeof host.showMap !== "function") return;
    panel.querySelectorAll(".rv-card").forEach(card => {
      if (!card._map || card._map.mounted) return;
      const map = card.querySelector(".rv-map");
      if (!map) return;
      card._map.mounted = true;
      try { host.showMap(map, card._map.target, card._map.guess); } catch (e) {}
    });
  }

  function button(onclick) {
    return el("button", { type: "button", class: "btn rv-open", "data-action": "game-recap", onclick: onclick }, tr(LABEL));
  }

  function bind(next) { host = next || host; }

  root.AnswerReview = {
    LABEL: LABEL,
    begin: begin,
    note: note,
    finish: finish,
    canOpen: canOpen,
    wantsUrl: wantsUrl,
    open: open,
    button: button,
    bind: bind,
    load: loadLog,
    modeOf: modeOf,
    storeKey: storeKey
  };
})(typeof window !== "undefined" ? window : globalThis);

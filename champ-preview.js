/* Yesterday's #1 recognition.
   The approved golden page starts on the New York day 2026-12-21.
   Before that day, the home page stays unchanged unless a ?champ= preview link
   is opened. ?champ=gold still simulates yesterday's #1 for review.
   Nothing here posts a score or writes the leaderboard. */
(function (root) {
  "use strict";

  const IDEAS = ["popup", "banner", "gold", "crown", "ribbon"];
  const LIVE_FROM = "2026-12-21";
  const ENTRY = "bc-board-entry";
  const PREV = "bc-board-prev-entry";
  const NAME = "bc-board-name";

  function search() {
    return String((root.location && root.location.search) || "");
  }
  function param(name) {
    const m = search().match(new RegExp("[?&]" + name + "=([^&]*)"));
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
  }
  function ideaFromSearch(q) {
    const m = String(q || "").match(/[?&]champ=([a-z]+)\b/);
    const idea = m ? m[1] : "";
    return idea === "ideas" || IDEAS.indexOf(idea) >= 0 ? idea : "";
  }
  function liveOn(today) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(today || "")) && String(today) >= LIVE_FROM;
  }
  function lang() {
    try {
      if (root.localStorage && root.localStorage.getItem("bc-lang") === "es") return "es";
    } catch (e) {}
    try {
      if (root.document && root.document.documentElement && root.document.documentElement.lang === "es") return "es";
    } catch (e) {}
    return "en";
  }
  function t(en, es) {
    return lang() === "es" ? es : en;
  }
  function todayKey() {
    try {
      if (root.BCDaily && typeof root.BCDaily.todayKey === "function") return root.BCDaily.todayKey();
    } catch (e) {}
    return "";
  }
  function pageDay() {
    const forced = param("champday");
    const previewChamp = ideaFromSearch(search()) === "gold" || /[?&]dgtest\b/.test(search());
    if (previewChamp && /^\d{4}-\d{2}-\d{2}$/.test(forced)) return forced;
    return todayKey();
  }
  function finale2026(today) {
    return String(today || "") === "2027-01-01";
  }
  function finaleCopy(today) {
    if (!finale2026(today)) return null;
    return {
      line: t("You won the last Daily Dose of 2026!", "¡Ganaste el último Daily Dose de 2026!"),
      title: t("Champion of the final Clash of 2026", "Campeón del último Clash de 2026"),
      years: "2026 → 2027"
    };
  }
  function yesterdayKey(today) {
    const key = String(today || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return "";
    const p = key.split("-").map(Number);
    const dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    dt.setUTCDate(dt.getUTCDate() - 1);
    return dt.toISOString().slice(0, 10);
  }
  function readJson(key) {
    try {
      const raw = root.localStorage && root.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function readEntry() {
    const o = readJson(ENTRY);
    if (!o || typeof o.day !== "string" || typeof o.token !== "string" || !o.token) return null;
    return { day: o.day, token: o.token };
  }
  function rememberYesterdayEntry(today) {
    const y = yesterdayKey(today);
    const entry = readEntry();
    if (!y || !entry || entry.day !== y) return;
    try { root.localStorage.setItem(PREV, JSON.stringify(entry)); } catch (e) {}
  }
  function yesterdayToken(today) {
    const y = yesterdayKey(today);
    if (!y) return "";
    const entry = readEntry();
    if (entry && entry.day === y) return entry.token;
    const prev = readJson(PREV);
    if (prev && prev.day === y && typeof prev.token === "string" && prev.token) return prev.token;
    return "";
  }
  function savedName() {
    try {
      const v = root.localStorage && root.localStorage.getItem(NAME);
      return typeof v === "string" ? v.trim() : "";
    } catch (e) { return ""; }
  }
  // Public overall board, same shared rank the leaderboard shows: only a strictly
  // higher score beats you. Seeded filler rows stay in that comparison, because
  // they are on the board the player saw. A filler token is not a returning player:
  // board_me only finds a real (not seeded) row. Hidden tester rows are already
  // off the public board, so they cannot be found either.
  function wasYesterdayFirst(body, token) {
    if (!body || body.ok === false || body.served === false) return false;
    if (!token || typeof token !== "string") return false;
    const me = body.me && typeof body.me === "object" ? body.me : null;
    if (!me || me.found !== true) return false;
    if (typeof me.token === "string" && me.token && me.token !== token) return false;
    const score = Number(me.score);
    if (!Number.isFinite(score)) return false;
    const rows = Array.isArray(body.rows) ? body.rows : [];
    if (!rows.length) return false;
    let seen = false;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!row) continue;
      if (row.token === token) seen = true;
      const other = Number(row.score);
      if (Number.isFinite(other) && other > score) return false;
    }
    return seen;
  }
  function boardUrl(day, token) {
    const cfg = root.LEADERBOARD || {};
    if (!cfg.url) return "";
    return String(cfg.url).replace(/\/$/, "") + "/functions/v1/leaderboard/board?day=" + encodeURIComponent(day) + "&section=overall&token=" + encodeURIComponent(token);
  }
  function fetchYesterday(day, token) {
    const cfg = root.LEADERBOARD || {};
    const url = boardUrl(day, token);
    if (!url || !cfg.publishableKey || typeof root.fetch !== "function") return Promise.resolve(null);
    return root.fetch(url, {
      method: "GET",
      headers: { apikey: cfg.publishableKey, Authorization: "Bearer " + cfg.publishableKey }
    }).then(function (res) {
      return res.json().then(function (body) { return { res: res, body: body }; });
    }).then(function (got) {
      if (!got.res || !got.res.ok) return null;
      return got.body;
    }, function () { return null; });
  }

  function el(tag, attrs, kids) {
    const node = root.document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      const v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : String(v));
    });
    (kids || []).forEach(function (kid) {
      if (kid == null) return;
      node.appendChild(typeof kid === "string" ? root.document.createTextNode(kid) : kid);
    });
    return node;
  }
  function displayName(info) {
    const n = info && info.name ? String(info.name).trim() : "";
    return n || t("Champion", "Campeón");
  }
  function clearChamp() {
    const doc = root.document;
    if (!doc) return;
    doc.body.classList.remove("champ-gold", "champ-preview-on", "champ-finale");
    ["champ-popup", "champ-banner", "champ-crown", "champ-ribbon", "champ-ideas", "champ-chip", "champ-clash"].forEach(function (id) {
      const n = doc.getElementById(id);
      if (n) n.remove();
    });
    const clash = doc.querySelector(".champ-clash");
    if (clash) clash.remove();
  }
  function onHome() {
    const app = root.document && root.document.getElementById("app");
    return !!(app && app.querySelector(".hero:not(.small)"));
  }
  function previewChip(idea) {
    return el("p", { id: "champ-chip", class: "champ-chip", text: t("Draft preview", "Vista previa") });
  }
  function paintPopup(info) {
    const name = displayName(info);
    const close = function () {
      const n = root.document.getElementById("champ-popup");
      if (n) n.remove();
    };
    const card = el("div", { class: "champ-card", role: "dialog", "aria-modal": "true", "aria-labelledby": "champ-popup-title" }, [
      el("p", { class: "champ-kicker", text: t("Yesterday's leaderboard", "La tabla de ayer") }),
      el("div", { class: "champ-medal", "aria-hidden": "true", text: "#1" }),
      el("h2", { id: "champ-popup-title", text: t("You were #1 yesterday", "Ayer quedaste en el #1") }),
      el("p", { class: "champ-copy", text: t("Welcome back, " + name + ". You finished first on yesterday's leaderboard.", "Qué bueno verte, " + name + ". Ayer terminaste primero en la tabla.") }),
      el("button", { type: "button", class: "champ-go", onclick: close, text: t("Play today's Clash", "Jugar el Clash de hoy") })
    ]);
    const wrap = el("div", { id: "champ-popup", class: "champ-overlay" }, [card]);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    root.document.body.appendChild(wrap);
  }
  function paintBanner(info) {
    const name = displayName(info);
    const bar = el("div", { id: "champ-banner", class: "champ-banner", role: "status" }, [
      el("span", { class: "champ-banner-mark", "aria-hidden": "true", text: "👑" }),
      el("span", { class: "champ-banner-text", text: t("Yesterday's #1 is back, " + name + ".", "Volvió el #1 de ayer, " + name + ".") }),
      el("button", { type: "button", class: "champ-banner-x", "aria-label": t("Dismiss", "Cerrar"), text: "×", onclick: function () { bar.remove(); } })
    ]);
    const nav = root.document.querySelector("nav.top");
    if (nav && nav.parentNode) nav.parentNode.insertBefore(bar, nav.nextSibling);
    else root.document.body.insertBefore(bar, root.document.body.firstChild);
  }
  function crownedBrain(side) {
    const src = side === "right" ? "assets/brain-clash-fighter-right.webp?v=nov6vs" : "assets/brain-clash-fighter-left.webp";
    return el("span", { class: "champ-brain " + side }, [
      el("img", { class: "champ-brain-crown", src: "assets/champ-crown.svg?v=champ2", alt: "" }),
      el("img", { class: "champ-brain-art", src: src, alt: "" })
    ]);
  }
  function paintGold(info) {
    root.document.body.classList.add("champ-gold");
    const hero = root.document.querySelector("#app .hero");
    if (!hero) return;
    const finale = finaleCopy(pageDay());
    if (finale) root.document.body.classList.add("champ-finale");
    if (!finale && !hero.querySelector(".champ-gold-line")) {
      const line = el("p", { class: "champ-gold-line", text: t("Yesterday's champion · " + displayName(info), "Campeón de ayer · " + displayName(info)) });
      const date = hero.querySelector(".date");
      if (date && date.parentNode) date.parentNode.insertBefore(line, date.nextSibling);
      else hero.appendChild(line);
    }
    if (finale && !hero.querySelector(".champ-finale-card")) {
      const card = el("div", { class: "champ-finale-card" }, [
        el("p", { class: "champ-finale-accent", "aria-hidden": "true", text: "🏆" }),
        el("p", { class: "champ-finale-win", text: finale.line }),
        el("p", { class: "champ-finale-title", text: finale.title }),
        el("p", { class: "champ-finale-name", text: displayName(info) })
      ]);
      const date = hero.querySelector(".date");
      if (date && date.parentNode) date.parentNode.insertBefore(card, date.nextSibling);
      else hero.appendChild(card);
    }
    if (!hero.querySelector(".champ-clash")) {
      hero.appendChild(el("div", { id: "champ-clash", class: "champ-clash", "aria-hidden": "true" }, [
        crownedBrain("left"),
        el("img", { class: "champ-vs", src: "assets/brain-clash-vs.svg", alt: "" }),
        crownedBrain("right")
      ]));
    }
  }
  function paintCrown(info) {
    const hero = root.document.querySelector("#app .hero");
    if (!hero || root.document.getElementById("champ-crown")) return;
    const row = el("p", { id: "champ-crown", class: "champ-crown" }, [
      el("span", { class: "champ-crown-icon", "aria-hidden": "true", text: "👑" }),
      el("b", { text: displayName(info) }),
      el("span", { class: "champ-crown-badge", text: t("Yesterday's #1", "#1 de ayer") })
    ]);
    const date = hero.querySelector(".date");
    if (date && date.parentNode) date.parentNode.insertBefore(row, date.nextSibling);
    else hero.appendChild(row);
  }
  function paintRibbon(info) {
    const hero = root.document.querySelector("#app .hero");
    if (!hero || root.document.getElementById("champ-ribbon")) return;
    hero.classList.add("champ-hero");
    const ribbon = el("p", { id: "champ-ribbon", class: "champ-ribbon" }, [
      el("span", { text: t("Defending champion", "Campeón defensor") }),
      el("b", { text: displayName(info) })
    ]);
    const date = hero.querySelector(".date");
    if (date && date.parentNode) date.parentNode.insertBefore(ribbon, date.nextSibling);
    else hero.appendChild(ribbon);
  }
  function paintIdeas() {
    const app = root.document.getElementById("app");
    if (!app || root.document.getElementById("champ-ideas")) return;
    const base = root.location.pathname;
    const langQ = lang() === "es" ? "&lang=es" : "";
    const items = [
      ["popup", t("Pop-up card", "Tarjeta emergente"), t("A card when they arrive, saying they were #1 yesterday.", "Una tarjeta al llegar, que dice que ayer fueron el #1.")],
      ["banner", t("Banner", "Aviso"), t("A gold banner under the top bar.", "Un aviso dorado debajo de la barra de arriba.")],
      ["gold", t("Golden home", "Inicio dorado"), t("The home page turns gold for that player.", "La página de inicio se pone dorada para ese jugador.")],
      ["crown", t("Crown badge", "Corona"), t("A gold crown and champion badge beside their name.", "Una corona dorada y una insignia junto a su nombre.")],
      ["ribbon", t("Champion ribbon", "Cinta de campeón"), t("A defending-champion ribbon on the home title.", "Una cinta de campeón defensor en el título de inicio.")]
    ];
    const box = el("div", { id: "champ-ideas", class: "champ-ideas" }, [
      el("h2", { text: t("Yesterday's #1 previews", "Vistas previas del #1 de ayer") }),
      el("p", { text: t("Each link pretends this visit was yesterday's #1. Normal players do not see these designs.", "Cada enlace finge que esta visita fue el #1 de ayer. Los jugadores normales no ven estos diseños.") })
    ]);
    items.forEach(function (item) {
      box.appendChild(el("a", { class: "champ-idea", href: base + "?champ=" + item[0] + langQ }, [
        el("b", { text: item[1] }),
        el("span", { text: item[2] })
      ]));
    });
    app.insertBefore(box, app.firstChild);
  }
  function paint(idea, info) {
    clearChamp();
    if (!idea || !onHome()) return;
    root.document.body.classList.add("champ-preview-on");
    if (idea === "ideas") { paintIdeas(); return; }
    if (!(info && info.live) && idea !== "gold") {
      const chip = previewChip(idea);
      const app = root.document.getElementById("app");
      if (app) app.insertBefore(chip, app.firstChild);
      else root.document.body.insertBefore(chip, root.document.body.firstChild);
    }
    if (idea === "popup") paintPopup(info);
    else if (idea === "banner") paintBanner(info);
    else if (idea === "gold") paintGold(info);
    else if (idea === "crown") paintCrown(info);
    else if (idea === "ribbon") paintRibbon(info);
  }

  let painting = false;
  let liveCheck = "";
  function alreadyPainted(idea, live) {
    if (idea === "ideas") return !!root.document.getElementById("champ-ideas");
    if (!live && idea !== "gold" && !root.document.getElementById("champ-chip")) return false;
    if (idea === "popup") return true;
    if (idea === "banner") return !!root.document.getElementById("champ-banner");
    if (idea === "gold") return !!root.document.getElementById("champ-clash") && (finale2026(pageDay()) ? !!root.document.querySelector(".champ-finale-card") : !!root.document.querySelector(".champ-gold-line"));
    if (idea === "crown") return !!root.document.getElementById("champ-crown");
    if (idea === "ribbon") return !!root.document.getElementById("champ-ribbon");
    return false;
  }
  function winnerName(body) {
    const fromBoard = body && body.me && typeof body.me.name === "string" ? body.me.name.trim() : "";
    return fromBoard || savedName() || t("Champion", "Campeón");
  }
  function recognizeYesterday() {
    const today = pageDay();
    if (todayKey()) rememberYesterdayEntry(todayKey());
    if (!liveOn(today) || !onHome()) {
      if (!ideaFromSearch(search())) clearChamp();
      return;
    }
    if (alreadyPainted("gold", true)) return;
    const token = yesterdayToken(today);
    const day = yesterdayKey(today);
    if (!token || !day) return;
    const key = today + "|" + token;
    if (liveCheck === key) return;
    liveCheck = key;
    fetchYesterday(day, token).then(function (body) {
      if (pageDay() !== today || ideaFromSearch(search()) || !onHome()) return;
      if (!body) { liveCheck = ""; return; }
      if (!wasYesterdayFirst(body, token)) return;
      painting = true;
      try { paint("gold", { name: winnerName(body), live: true }); }
      finally { painting = false; }
    }, function () { liveCheck = ""; });
  }
  function afterHome() {
    if (painting) return;
    const idea = ideaFromSearch(search());
    if (!idea) {
      painting = true;
      try { recognizeYesterday(); }
      finally { painting = false; }
      return;
    }
    if (!onHome()) {
      painting = true;
      try { clearChamp(); } finally { painting = false; }
      return;
    }
    if (alreadyPainted(idea, false)) return;
    const name = savedName() || t("Champion", "Campeón");
    painting = true;
    try { paint(idea, { name: name, preview: true }); }
    finally { painting = false; }
  }

  function boot() {
    afterHome();
    const app = root.document && root.document.getElementById("app");
    if (app && typeof MutationObserver === "function") {
      const obs = new MutationObserver(function () { afterHome(); });
      obs.observe(app, { childList: true });
    }
  }

  const api = {
    IDEAS: IDEAS,
    ideaFromSearch: ideaFromSearch,
    liveOn: liveOn,
    LIVE_FROM: LIVE_FROM,
    yesterdayKey: yesterdayKey,
    pageDay: pageDay,
    finale2026: finale2026,
    finaleCopy: finaleCopy,
    yesterdayToken: yesterdayToken,
    rememberYesterdayEntry: rememberYesterdayEntry,
    wasYesterdayFirst: wasYesterdayFirst,
    fetchYesterday: fetchYesterday,
    afterHome: afterHome
  };
  root.ChampPreview = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root.document) {
    if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})(typeof window !== "undefined" ? window : globalThis);

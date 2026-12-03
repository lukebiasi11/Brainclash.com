/* Optional public nickname and the daily board.
   Practice, preview, admin, ?dgtest, ?tester=1 (sticky until ?tester=0),
   and headless/webdriver runs are kept off the daily board and are not counted.
   The birth year is read once and discarded. Only yes/no is stored. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.DailyBoard = api;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const FLAG = "bc-board-eligible";
  const TESTER_FLAG = "bc-board-tester";
  const NAME = "bc-board-name";
  const SKIP = "bc-board-name-skip";
  const ENTRY = "bc-board-entry";
  // One ask per device from this New York day on, including players who already saved a name.
  const ASKED = "bc_name_reconfirm_v2";
  const ASK_FROM = "2026-11-25";
  const STORAGE_PREFIX = "sb-board-";
  const SECTIONS = [
    ["overall", "Overall"],
    ["world", "World Rush"],
    ["history", "Time Warp"],
    ["sports", "MVP"],
    ["word", "Word Nerd"],
    ["think", "Think Fast"]
  ];
  // Fifth tab label. The slot id stays think. Regular days are Think Fast.
  // 2026-11-26, 2026-11-27, and 2026-11-28 (and any later day scheduled the same way) use Brain Teaser.
  function fifthName(key) {
    const day = key || todayKey();
    if (root.MemoryMatch && typeof root.MemoryMatch.on === "function" && root.MemoryMatch.on(day)) return "Memory Match";
    if (root.CityStreet && typeof root.CityStreet.on === "function" && root.CityStreet.on(day)) return "City Street";
    if (root.ReactionTap && typeof root.ReactionTap.on === "function" && root.ReactionTap.on(day)) return "Reaction Tap";
    if (root.EagleEye && typeof root.EagleEye.on === "function" && root.EagleEye.on(day)) return "Brain Teaser";
    if (day === "2026-11-26" || day === "2026-11-27" || day === "2026-11-28") return "Brain Teaser";
    return "Think Fast";
  }
  const MAIL = "mailto:thedailydosetrivia@gmail.com";
  let clientP = null;
  let tokenP = null;
  let boardOff = false;
  let boardProbe = null;

  function fetchBoard(url, ms) {
    const run = () => {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, ms);
      const c = cfg();
      return root.fetch(url, {
        method: "GET",
        headers: { apikey: c.publishableKey, Authorization: "Bearer " + c.publishableKey },
        signal: ctrl ? ctrl.signal : undefined
      }).then(async (res) => {
        clearTimeout(timer);
        const body = await res.json();
        if (body && body.error === "board_off") boardOff = true;
        return { res: res, body: body };
      }, (err) => { clearTimeout(timer); throw err; });
    };
    if (boardOff) return Promise.resolve({ off: true });
    if (!boardProbe) {
      boardProbe = run().then(got => got, (err) => { boardProbe = null; throw err; });
      return boardProbe;
    }
    return boardProbe.then(first => {
      if (boardOff || (first && first.body && first.body.error === "board_off")) return { off: true };
      return run();
    }, () => run());
  }

  // Board reads retry with a short backoff (network blips, slow phones, a cold edge function) before
  // the board shows its tap-to-retry message. A board_off answer is final and is never retried.
  const BOARD_RETRY_MS = [700, 1800];
  async function fetchBoardRetry(url, ms, stale) {
    let last = null;
    for (let i = 0; i <= BOARD_RETRY_MS.length; i++) {
      try {
        const got = await fetchBoard(url, ms);
        if (got && (got.off || (got.body && got.body.error === "board_off"))) return got;
        if (got && got.res && got.res.ok && got.body && got.body.ok !== false) return got;
        last = got;
      } catch (e) { last = null; }
      if (i < BOARD_RETRY_MS.length) {
        await new Promise(r => setTimeout(r, BOARD_RETRY_MS[i]));
        if (stale && stale()) return last;
      }
    }
    return last;
  }

  function tr(s) {
    const i18n = root.BC_I18N;
    if (!i18n || typeof i18n.t !== "function") {
      let r = s;
      for (let n = 1; n < arguments.length; n++) r = String(r).split("{" + (n - 1) + "}").join(arguments[n]);
      return r;
    }
    return i18n.t.apply(null, arguments);
  }
  function filter() { return root.NameFilter; }
  function cfg() { return root.LEADERBOARD || {}; }
  function enabled() { return root.LEADERBOARD_ENABLED === true && !!(cfg().url); }
  function storage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }
  function search() { return String(root.location && root.location.search || ""); }
  function path() { return String(root.location && root.location.pathname || ""); }
  function shot() { return /[?&]lbshot=1\b/.test(search()); }

  function applyTesterParam() {
    const q = search();
    try {
      const store = storage();
      if (!store) return;
      if (/[?&]tester=0\b/.test(q)) store.removeItem(TESTER_FLAG);
      else if (/[?&]tester=1\b/.test(q)) store.setItem(TESTER_FLAG, "1");
    } catch (e) {}
  }
  function testerFlagOn() {
    applyTesterParam();
    try { return !!(storage() && storage().getItem(TESTER_FLAG) === "1"); } catch (e) { return false; }
  }
  function isAutomation() {
    try { if (root.navigator && root.navigator.webdriver === true) return true; } catch (e) {}
    try {
      const ua = String((root.navigator && root.navigator.userAgent) || "");
      if (/HeadlessChrome/i.test(ua)) return true;
    } catch (e) {}
    return false;
  }
  function isTester(session) {
    applyTesterParam();
    if (root.BC_NO_BOOT === true) return true;
    if (/admin\.html$/i.test(path())) return true;
    if (/[?&]preview=/.test(search())) return true;
    if (/[?&]dgtest\b/.test(search())) return true;
    if (/[?&]tester=1\b/.test(search())) return true;
    if (testerFlagOn()) return true;
    if (isAutomation()) return true;
    if (session && session.practice === true) return true;
    if (session && (session.key === "demo" || (session.key && !/^\d{4}-\d{2}-\d{2}$/.test(session.key)))) return true;
    return false;
  }

  function readFlag() {
    try {
      const v = storage() && storage().getItem(FLAG);
      return v === "yes" || v === "no" ? v : "";
    } catch (e) { return ""; }
  }
  function lockYear(raw, todayKey) {
    const existing = readFlag();
    if (existing === "yes" || existing === "no") return { ok: true, eligible: existing === "yes", locked: true };
    const text = String(raw == null ? "" : raw).replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
    if (!/^\d{4}$/.test(text)) return { ok: false, reason: "year" };
    const year = Number(text);
    const nowYear = Number(String(todayKey || "").slice(0, 4));
    if (!nowYear || year < 1900 || year > nowYear) return { ok: false, reason: "year" };
    const eligible = nowYear - year >= 13;
    try { if (storage()) storage().setItem(FLAG, eligible ? "yes" : "no"); } catch (e) {}
    if (!eligible) forgetIds();
    return { ok: true, eligible: eligible };
  }
  function readName() {
    try {
      const v = storage() && storage().getItem(NAME);
      return typeof v === "string" ? v : "";
    } catch (e) { return ""; }
  }
  function readEntry() {
    try {
      const raw = storage() && storage().getItem(ENTRY);
      const o = raw ? JSON.parse(raw) : null;
      if (!o || typeof o.day !== "string" || typeof o.token !== "string" || !o.token) return null;
      return { day: o.day, token: o.token };
    } catch (e) { return null; }
  }
  function writeEntry(day, token) {
    try {
      if (storage() && day && token) storage().setItem(ENTRY, JSON.stringify({ day: day, token: token }));
    } catch (e) {}
  }
  function isOwnRow(row, entry, name, day) {
    if (!entry || !row || !day) return false;
    if (entry.day !== day || typeof entry.token !== "string" || !entry.token) return false;
    return typeof row.token === "string" && row.token === entry.token;
  }
  // Highlight only the post id the server named. me.rank above 100 is not in the
  // returned list, so nothing in that list is highlighted. Name, tag, and score
  // are never compared. The name argument on isOwnRow is ignored for that reason.
  function ownPlacement(model, entry, day) {
    const me = model && model.me && typeof model.me === "object" ? model.me : null;
    const rank = me && Number.isFinite(Number(me.rank)) ? Number(me.rank) : null;
    const serverToken = me && typeof me.token === "string" ? me.token : "";
    const entryToken = entry && entry.day === day && typeof entry.token === "string" ? entry.token : "";
    if (rank != null && rank > 100) {
      return { highlight: "", below: { rank: rank, name: me.name, tag: me.tag, score: me.score, token: serverToken } };
    }
    return { highlight: serverToken || entryToken, below: null };
  }
  function readAsked() {
    try { return !!(storage() && storage().getItem(ASKED) === "1"); } catch (e) { return false; }
  }
  function writeAsked() {
    try { if (storage()) storage().setItem(ASKED, "1"); } catch (e) {}
  }
  function askWindow() {
    const day = String(todayKey() || "");
    return /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= ASK_FROM;
  }
  function readSkip() {
    try { return !!(storage() && storage().getItem(SKIP) === "1"); } catch (e) { return false; }
  }
  function writeSkip(on) {
    try {
      const store = storage();
      if (!store) return;
      if (on) store.setItem(SKIP, "1");
      else store.removeItem(SKIP);
    } catch (e) {}
  }
  const AUTO_ADJ = [
    "Agile","Amber","Arctic","Artful","Azure","Beaming","Blazing","Bold","Brave","Breezy",
    "Bright","Brisk","Calm","Candid","Charming","Cheerful","Clever","Coastal","Cozy","Crisp",
    "Curious","Dandy","Dapper","Daring","Dazzling","Eager","Early","Electric","Fancy","Festive",
    "Feisty","Fuzzy","Gentle","Glad","Gleaming","Golden","Graceful","Gracious","Grand","Happy",
    "Hardy","Honest","Humble","Ivory","Jade","Jolly","Keen","Kind","Lively","Lucky",
    "Luminous","Maple","Merry","Mighty","Mild","Minty","Misty","Nimble","Noble","Pearl",
    "Peppy","Plucky","Polar","Proud","Quick","Quiet","Radiant","Rapid","Ready","Rosy",
    "Royal","Ruby","Rustic","Sandy","Savvy","Silver","Smart","Snappy","Snowy","Soft",
    "Sparkly","Speedy","Spry","Starry","Steady","Sunny","Super","Swift","Valiant","Velvet",
    "Vivid","Warm","Willow","Windy","Witty","Zesty","Cosmic","Ember","Frosty","Copper"
  ];
  const AUTO_ANIMAL = [
    "Albatross","Alpaca","Antelope","Armadillo","Badger","Barracuda","Basilisk","Bear","Bison","Bobcat",
    "Buffalo","Butterfly","Camel","Capybara","Cardinal","Cat","Cheetah","Chipmunk","Condor","Corgi",
    "Crab","Crane","Cricket","Crow","Deer","Dolphin","Dove","Dragonfly","Duck","Eagle",
    "Elephant","Elk","Falcon","Ferret","Finch","Firefly","Flamingo","Fox","Frog","Gazelle",
    "Gecko","Giraffe","Goat","Goose","Gopher","Gorilla","Hawk","Hedgehog","Heron","Hippo",
    "Horse","Hummingbird","Iguana","Jaguar","Jellyfish","Kangaroo","Koala","Ladybug","Lemur","Leopard",
    "Lion","Llama","Lobster","Lynx","Macaw","Magpie","Mallard","Manta","Moose","Mouse",
    "Narwhal","Newt","Octopus","Orca","Otter","Owl","Panda","Panther","Parrot","Peacock",
    "Pelican","Penguin","Phoenix","Pigeon","Pony","Puffin","Quail","Rabbit","Raccoon","Raven",
    "Robin","Salamander","Salmon","Seal","Sparrow","Squid","Squirrel","Stork","Swan","Tiger"
  ];
  const AUTO_ADJ_ES = [
    "Ágil/Ágil","Ámbar/Ámbar","Ártico/Ártica","Ingenioso/Ingeniosa","Celeste/Celeste","Radiante/Radiante","Ardiente/Ardiente","Audaz/Audaz","Valiente/Valiente","Airoso/Airosa",
    "Brillante/Brillante","Vivo/Viva","Calmado/Calmada","Sincero/Sincera","Encantador/Encantadora","Alegre/Alegre","Listo/Lista","Costero/Costera","Acogedor/Acogedora","Fresco/Fresca",
    "Curioso/Curiosa","Elegante/Elegante","Pulcro/Pulcra","Osado/Osada","Deslumbrante/Deslumbrante","Entusiasta/Entusiasta","Temprano/Temprana","Eléctrico/Eléctrica","Lujoso/Lujosa","Festivo/Festiva",
    "Pícaro/Pícara","Peludo/Peluda","Gentil/Gentil","Contento/Contenta","Reluciente/Reluciente","Dorado/Dorada","Grácil/Grácil","Amable/Amable","Grandioso/Grandiosa","Feliz/Feliz",
    "Recio/Recia","Honesto/Honesta","Humilde/Humilde","Marfil/Marfil","Jade/Jade","Jovial/Jovial","Agudo/Aguda","Bondadoso/Bondadosa","Vivaz/Vivaz","Afortunado/Afortunada",
    "Luminoso/Luminosa","Arce/Arce","Gozoso/Gozosa","Poderoso/Poderosa","Suave/Suave","Mentolado/Mentolada","Brumoso/Brumosa","Ligero/Ligera","Noble/Noble","Perlado/Perlada",
    "Animado/Animada","Intrépido/Intrépida","Polar/Polar","Orgulloso/Orgullosa","Rápido/Rápida","Quieto/Quieta","Luminoso/Luminosa","Veloz/Veloz","Preparado/Preparada","Rosado/Rosada",
    "Real/Real","Rubí/Rubí","Rústico/Rústica","Arenoso/Arenosa","Astuto/Astuta","Plateado/Plateada","Inteligente/Inteligente","Vivo/Viva","Nevado/Nevada","Suave/Suave",
    "Destellante/Destellante","Veloz/Veloz","Espabilado/Espabilada","Estrellado/Estrellada","Firme/Firme","Soleado/Soleada","Súper/Súper","Raudo/Rauda","Valeroso/Valerosa","Aterciopelado/Aterciopelada",
    "Vívido/Vívida","Cálido/Cálida","Sauce/Sauce","Ventoso/Ventosa","Ingenioso/Ingeniosa","Picante/Picante","Cósmico/Cósmica","Ígneo/Ígnea","Escarchado/Escarchada","Cobrizo/Cobriza"
  ];
  const AUTO_ANIMAL_ES = [
    "Albatros/m","Alpaca/f","Antílope/m","Armadillo/m","Tejón/m","Barracuda/f","Basilisco/m","Oso/m","Bisonte/m","Gato montés/m",
    "Búfalo/m","Mariposa/f","Camello/m","Capibara/m","Cardenal/m","Gato/m","Guepardo/m","Tamias/m","Cóndor/m","Corgi/m",
    "Cangrejo/m","Grulla/f","Grillo/m","Grajo/m","Ciervo/m","Delfín/m","Paloma/f","Libélula/f","Pato/m","Águila/f",
    "Elefante/m","Uapití/m","Halcón/m","Hurón/m","Pinzón/m","Luciérnaga/f","Flamenco/m","Zorro/m","Rana/f","Gacela/f",
    "Geco/m","Jirafa/f","Cabra/f","Ganso/m","Tuza/f","Gorila/m","Azor/m","Erizo/m","Garza/f","Hipopótamo/m",
    "Caballo/m","Colibrí/m","Iguana/f","Jaguar/m","Medusa/f","Canguro/m","Koala/m","Mariquita/f","Lémur/m","Leopardo/m",
    "León/m","Llama/f","Langosta/f","Lince/m","Guacamayo/m","Urraca/f","Ánade/m","Manta/f","Alce/m","Ratón/m",
    "Narval/m","Tritón/m","Pulpo/m","Orca/f","Nutria/f","Búho/m","Panda/m","Pantera/f","Loro/m","Pavo real/m",
    "Pelícano/m","Pingüino/m","Fénix/m","Pichón/m","Poni/m","Frailecillo/m","Codorniz/f","Conejo/m","Mapache/m","Cuervo/m",
    "Petirrojo/m","Salamandra/f","Salmón/m","Foca/f","Gorrión/m","Calamar/m","Ardilla/f","Cigüeña/f","Cisne/m","Tigre/m"
  ];
  function fnv1a(s) {
    s = String(s || "");
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function autoNameSeed(row) {
    const tag = Number(row && row.tag);
    if (Number.isInteger(tag) && tag >= 1000 && tag <= 9999) return "tag:" + tag;
    if (row && row.token) return "token:" + String(row.token);
    return "";
  }
  function autoNameFromSeed(seed, lang) {
    const h = fnv1a(seed || "none");
    const ai = h % AUTO_ADJ.length;
    const ni = Math.floor(h / AUTO_ADJ.length) % AUTO_ANIMAL.length;
    const es = lang === "es" || (lang == null && root.document && root.document.documentElement && root.document.documentElement.lang === "es");
    if (es) {
      const adj = AUTO_ADJ_ES[ai].split("/");
      const an = AUTO_ANIMAL_ES[ni].split("/");
      const word = an[0];
      const form = an[1] === "f" ? adj[1] : adj[0];
      return word + " " + form;
    }
    return AUTO_ADJ[ai] + " " + AUTO_ANIMAL[ni];
  }
  function isAutoRow(row) {
    const name = row && row.name != null ? String(row.name).trim() : "";
    return !name;
  }
  function publicName(row, lang) {
    const name = row && row.name != null ? String(row.name).trim() : "";
    if (name) return name;
    const seed = autoNameSeed(row);
    if (seed) return autoNameFromSeed(seed, lang);
    return autoNameFromSeed("none", lang);
  }
  function forgetIds() {
    clientP = null;
    tokenP = null;
    try {
      const store = storage();
      if (store) {
        const drop = [];
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i);
          if (k && (k.indexOf("sb-board-") === 0 || k.indexOf("sb-field-") === 0)) drop.push(k);
        }
        drop.forEach(k => store.removeItem(k));
      }
    } catch (e) {}
    try { if (root.FieldCompare && root.FieldCompare.forget) root.FieldCompare.forget(); } catch (e) {}
  }
  function writeName(name) {
    try {
      const store = storage();
      if (!store) return;
      if (name) { store.setItem(NAME, name); store.removeItem(SKIP); }
      else store.removeItem(NAME);
      store.removeItem("bc-board-nick");
      store.removeItem("bc-board-pending");
    } catch (e) {}
  }
  function todayKey() {
    try { if (root.BCDaily && root.BCDaily.todayKey) return root.BCDaily.todayKey(); } catch (e) {}
    return "";
  }
  function el(tag, attrs) {
    const node = root.document.createElement(tag);
    const kids = Array.prototype.slice.call(arguments, 2);
    Object.keys(attrs || {}).forEach(k => {
      const v = attrs[k];
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (v != null && v !== false) node.setAttribute(k, v);
    });
    kids.forEach(kid => { if (kid) node.append(kid); });
    return node;
  }
  function wireScores(scores) {
    if (!Array.isArray(scores) || scores.length !== 5) return null;
    const out = [];
    for (let i = 0; i < 5; i++) {
      const n = scores[i];
      if (typeof n !== "number" || !Number.isFinite(n)) return null;
      const r = Math.round(n);
      if (r < 0 || r > 1000) return null;
      out.push(r);
    }
    return out;
  }

  function nameInput(scope) {
    return scope && scope.querySelector ? scope.querySelector("[data-board-name-input]") : null;
  }
  function showNameError(scope) {
    const p = scope && scope.querySelector ? scope.querySelector("[data-board-error]") : null;
    if (!p) return;
    p.hidden = false;
    p.textContent = tr("That name can't be used. Try a different nickname, or play without a name.");
    try { p.scrollIntoView({ block: "nearest" }); } catch (e) {}
  }
  function noteBlocked() {
    try { if (root.sessionStorage) root.sessionStorage.setItem("bc-board-name-note", "1"); } catch (e) {}
  }
  function takeNote() {
    try {
      const store = root.sessionStorage;
      if (!store || store.getItem("bc-board-name-note") !== "1") return false;
      store.removeItem("bc-board-name-note");
      return true;
    } catch (e) { return false; }
  }

  async function serverCheck(name) {
    if (!enabled()) return { ok: false, reason: "network" };
    try {
      const c = cfg();
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, 8000);
      const res = await root.fetch(String(c.url).replace(/\/$/, "") + "/functions/v1/leaderboard/check", {
        method: "POST",
        headers: { apikey: c.publishableKey, Authorization: "Bearer " + c.publishableKey, "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, eligible: true }),
        signal: ctrl ? ctrl.signal : undefined
      });
      clearTimeout(timer);
      const body = await res.json();
      if (res.ok && body && body.ok === true && typeof body.name === "string") return { ok: true, name: body.name };
      if (body && body.error === "name_rejected") return { ok: false, reason: "name_rejected" };
      return { ok: false, reason: "network" };
    } catch (e) {
      return { ok: false, reason: "network" };
    }
  }

  async function acceptName(raw) {
    const checked = filter() ? filter().checkName(raw) : { ok: false, reason: "chars" };
    if (checked.skip) return { ok: true, skip: true };
    if (!checked.ok) return { ok: false, reason: checked.reason || "chars" };
    const server = await serverCheck(checked.name);
    if (server.reason === "name_rejected") {
      writeName("");
      writeSkip(false);
      noteBlocked();
      return { ok: false, reason: "name_rejected" };
    }
    writeName(server.ok && server.name ? server.name : checked.name);
    return { ok: true, name: readName() };
  }

  let homeRefresh = null;

  let askOpen = null;
  function openAsk(purpose) {
    if (askOpen) return Promise.resolve(false);
    let resolveAsk;
    const pending = new Promise(resolve => { resolveAsk = resolve; });
    askOpen = pending;
    const resolve = (value) => { if (askOpen === pending) askOpen = null; resolveAsk(value); };
    openAskBody(purpose, resolve);
    return pending;
  }
  function openAskBody(purpose, resolve) {
      const doc = root.document;
      const opener = doc.activeElement;
      let step = readFlag() === "yes" ? "name" : "age";
      const host = el("div", { class: "board-modal", "data-board-modal": "1" });
      const dialog = el("div", { class: "board-modal__card", role: "dialog", "aria-modal": "true", "aria-labelledby": "board-modal-title" });
      const title = el("h2", { id: "board-modal-title", class: "board-label" });
      const body = el("div", { "data-board-modal-body": "1" });
      const closeBtn = el("button", { type: "button", class: "board-modal__close", "data-board-close": "1", "aria-label": tr("Close") }, "×");
      dialog.append(closeBtn, title, body);
      host.append(dialog);
      let onKey = null;
      let settled = false;
      function finish(startGame) {
        if (settled) return;
        settled = true;
        if (onKey) doc.removeEventListener("keydown", onKey);
        if (host.parentNode) host.remove();
        const back = opener && opener.focus && doc.contains(opener) ? opener : doc.querySelector(".cta .btn.primary, [data-board-add]");
        if (back && back.focus) { try { back.focus(); } catch (e) {} }
        resolve(purpose === "start" && startGame !== false);
        if (purpose === "add" && homeRefresh) homeRefresh();
      }
      function markAsked() { if (askWindow()) writeAsked(); }
      function chooseAnonymous() {
        writeName("");
        writeSkip(true);
        markAsked();
        finish(true);
      }
      function dismiss() {
        if (step !== "name") { finish(true); return; }
        // A saved name stays. Main's first visit, with nothing saved, remembers the skip.
        if (!readName()) writeSkip(true);
        markAsked();
        finish(true);
      }
      function focusables() {
        return Array.prototype.filter.call(dialog.querySelectorAll("button, input, a, [href], [tabindex]"), node => !node.disabled && node.getAttribute("tabindex") !== "-1" && !node.hidden);
      }
      onKey = (e) => {
        if (e.key === "Escape") { e.preventDefault(); dismiss(); return; }
        if (e.key !== "Tab") return;
        const list = focusables();
        if (!list.length) { e.preventDefault(); return; }
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      };
      doc.addEventListener("keydown", onKey);
      closeBtn.addEventListener("click", dismiss);
      function render() {
        body.textContent = "";
        if (step === "age") {
          dialog.setAttribute("data-board-gate", "1");
          dialog.removeAttribute("data-board-name");
          title.textContent = tr("Quick check");
          body.append(yearCard(() => {
            if (readFlag() === "no") { finish(true); return; }
            if (readFlag() === "yes") { step = "name"; render(); }
          }));
        } else {
          dialog.removeAttribute("data-board-gate");
          dialog.setAttribute("data-board-name", "1");
          title.textContent = tr("Name for the leaderboard");
          const fields = nameFields(readName());
          const go = el("button", { type: "button", class: "btn board-year-go", "data-board-save": "1" }, tr("Save name"));
          const skip = el("button", { type: "button", class: "board-skip", "data-board-skip": "1" }, tr("Play without a name"));
          const submit = async () => {
            const previous = readName();
            const result = await acceptName(fields.input.value);
            if (result.skip) { chooseAnonymous(); return; }
            if (!result.ok) {
              if (previous && result.reason === "name_rejected") writeName(previous);
              showNameError(body);
              return;
            }
            writeSkip(false);
            markAsked();
            finish(true);
          };
          go.addEventListener("click", submit);
          skip.addEventListener("click", chooseAnonymous);
          fields.input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } });
          body.append(el("p", { class: "board-help", "data-board-lead": "1", text: tr("Type the name you want on the leaderboard.") }), fields.input, fields.err, fields.help, go, skip);
          if (takeNote()) showNameError(body);
        }
        const list = focusables();
        const field = body.querySelector("input");
        if (field) { try { field.focus(); } catch (e) {} }
        else if (list[0]) { try { list[0].focus(); } catch (e) {} }
      }
      doc.body.append(host);
      render();
  }

  async function beforeStart(opts) {
    opts = opts || {};
    if (opts.started || opts.practice) return true;
    if (isTester(null)) return true;
    if (readFlag() === "no") { forgetIds(); return true; }
    const askAgain = askWindow() && !readAsked();
    if (readName()) {
      const saved = filter() ? filter().checkName(readName()) : { ok: true };
      if (!(saved.ok && saved.skip !== true)) {
        writeName("");
        writeSkip(false);
        noteBlocked();
      } else if (!askAgain) return true;
    }
    if (!askAgain && readSkip() && !opts.add) return true;
    return openAsk(opts.add ? "add" : "start");
  }

  function underLine() {
    return el("p", { class: "board-help", "data-board-under": "1", text: tr("Leaderboard names aren't available on this device. You can still play!") });
  }
  function addLink(cta) {
    const link = el("button", { type: "button", class: "board-add", "data-board-add": "1" }, tr("Add a name"));
    link.addEventListener("click", () => { openAsk("add"); });
    const button = cta.querySelector(".btn.primary");
    if (button) button.insertAdjacentElement("afterend", link);
    else cta.append(link);
  }

  function decorate(cta, opts) {
    if (!cta || !root.document || !filter()) return;
    opts = opts || {};
    homeRefresh = opts.refresh || homeRefresh;
    const flag = readFlag();
    if (flag === "no") {
      forgetIds();
      const button = cta.querySelector(".btn.primary");
      const note = underLine();
      if (button) button.insertAdjacentElement("afterend", note);
      else cta.append(note);
      return;
    }
    if (readName()) { cta.insertBefore(savedCard(opts.refresh), cta.firstChild); return; }
    if (readSkip()) addLink(cta);
  }

  function yearCard(refresh) {
    // A div, not a form: Enter cannot submit or navigate. The year is read
    // into a local, the field is cleared, then only yes/no is stored.
    const input = el("input", {
      id: "board-year",
      class: "board-input",
      type: "text",
      inputmode: "numeric",
      maxlength: "4",
      autocomplete: "off",
      autocorrect: "off",
      autocapitalize: "off",
      spellcheck: "false",
      enterkeyhint: "done",
      "aria-describedby": "board-year-hint"
    });
    input.readOnly = true;
    const unlock = () => { input.readOnly = false; };
    input.addEventListener("pointerdown", unlock);
    input.addEventListener("focus", unlock);
    const err = el("p", { class: "board-error", id: "board-year-hint", hidden: "hidden" });
    const button = el("button", { type: "button", class: "btn board-year-go" }, tr("Continue"));
    const evaluate = () => {
      let raw = input.value;
      input.value = "";
      const result = lockYear(raw, todayKey());
      raw = "";
      if (!result.ok) {
        err.hidden = false;
        err.textContent = tr("Enter the year you were born.");
        return;
      }
      if (typeof refresh === "function") refresh();
    };
    button.addEventListener("click", evaluate);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); evaluate(); }
    });
    return el("div", { class: "board-ask", "data-board-gate": "1", autocomplete: "off" },
      el("label", { class: "board-label", for: "board-year", text: tr("What year were you born?") }),
      input, button, err);
  }

  let nameHelpSeq = 0;
  function nameFields(prefill) {
    const helpId = "board-name-help-" + (++nameHelpSeq);
    const input = el("input", {
      class: "board-input",
      "data-board-name-input": "1",
      maxlength: "20",
      autocomplete: "nickname",
      autocapitalize: "off",
      spellcheck: "false",
      "aria-label": tr("Name for the leaderboard"),
      "aria-describedby": helpId
    });
    if (prefill) input.value = prefill;
    return {
      input: input,
      err: el("p", { class: "board-error", "data-board-error": "1", hidden: "hidden" }),
      help: el("p", { class: "board-help", id: helpId, text: tr("This name is shown publicly. Use a nickname, not your full name.") })
    };
  }

  function nameCard(withSkip) {
    const fields = nameFields("");
    const kids = [el("label", { class: "board-label", text: tr("Display name (optional)") }), fields.input, fields.err, fields.help];
    if (withSkip) {
      const skip = el("button", { type: "button", class: "board-skip", "data-board-skip": "1" }, tr("Play without a name"));
      skip.addEventListener("click", () => {
        writeSkip(true);
        const start = root.document.querySelector(".cta .btn.primary");
        if (start) start.click();
      });
      kids.push(skip);
    }
    return el("div", { class: "board-ask", "data-board-name": "1" }, ...kids);
  }

  function savedCard(refresh) {
    const current = readName();
    const shown = el("b", { "data-board-current": "1", text: current });
    const change = el("button", { type: "button", class: "board-change", "data-board-change": "1" }, tr("Change name"));
    const line = el("p", { class: "board-saved-line" }, shown, change);
    const fields = nameFields(current);
    const save = el("button", { type: "button", class: "btn board-save-change", "data-board-save": "1" }, tr("Save name"));
    const editor = el("div", { "data-board-editor": "1", hidden: "hidden" }, fields.input, fields.err, save, fields.help);
    change.addEventListener("click", () => {
      fields.input.value = readName();
      fields.err.hidden = true;
      editor.hidden = false;
    });
    save.addEventListener("click", async () => {
      const previous = readName();
      const result = await acceptName(fields.input.value);
      if (result.skip) { writeName(""); if (typeof refresh === "function") refresh(); return; }
      if (!result.ok) {
        writeName(previous);
        shown.textContent = previous;
        showNameError(editor.parentNode || editor);
        return;
      }
      if (!result.name) return;
      shown.textContent = result.name;
      fields.err.hidden = true;
      editor.hidden = true;
    });
    fields.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); save.click(); }
    });
    return el("div", { class: "board-ask", "data-board-saved": "1" }, line, editor);
  }

  function section() {
    if (!root.document) return null;
    const host = el("section", { class: "day-board", "data-day-board": "1", "aria-label": tr("Daily leaderboard") });
    const tabs = el("div", { class: "board-tabs", role: "tablist", "aria-label": tr("Daily leaderboard") });
    const list = el("ol", { class: "board-rows" });
    const empty = el("p", { class: "board-empty" });
    host.append(
      el("h2", { class: "board-title", text: tr("Daily leaderboard") }),
      tabs,
      el("p", { class: "board-note", text: tr("Rankings are for fun, with no prizes.") }),
      list,
      empty,
      el("button", { type: "button", class: "board-retry", "data-board-retry": "1", hidden: "hidden", text: tr("Tap to retry") }),
      el("p", { class: "board-report" }, el("a", { href: MAIL, text: tr("Report a name") }))
    );
    let current = "overall";
    SECTIONS.forEach(pair => {
      const id = pair[0];
      const button = el("button", { type: "button", class: "board-tab" + (id === current ? " on" : ""), role: "tab", "aria-pressed": id === current ? "true" : "false", "data-board-section": id, text: tr(id === "think" ? fifthName() : pair[1]) });
      button.addEventListener("click", () => {
        current = id;
        Array.prototype.forEach.call(tabs.querySelectorAll(".board-tab"), tab => {
          const on = tab.getAttribute("data-board-section") === id;
          tab.classList.toggle("on", on);
          tab.setAttribute("aria-pressed", on ? "true" : "false");
        });
        load(host, id);
      });
      tabs.append(button);
    });
    const refresh = () => {
      if (!host.isConnected) return;
      const think = host.querySelector("[data-board-section=think]");
      if (think) think.textContent = tr(fifthName());
      load(host, host.getAttribute("data-board-current") || "overall");
    };
    if (root.document && root.document.addEventListener) {
      root.document.addEventListener("visibilitychange", () => {
        if (root.document.visibilityState === "visible") refresh();
      });
      root.document.addEventListener("bc-board-refresh", refresh);
    }
    if (root.addEventListener) root.addEventListener("pageshow", refresh);
    const retry = host.querySelector(".board-retry");
    if (retry) retry.addEventListener("click", () => { load(host, host.getAttribute("data-board-current") || "overall"); });
    // Back online: if the board was down, try it again without waiting for a tap.
    if (root.addEventListener) root.addEventListener("online", () => { if (host.isConnected && retry && !retry.hidden) refresh(); });
    load(host, current);
    return host;
  }

  function paint(host, model) {
    const list = host.querySelector(".board-rows");
    const empty = host.querySelector(".board-empty");
    const retry = host.querySelector(".board-retry");
    if (retry) retry.hidden = !(model && model.unavailable);
    list.textContent = "";
    const rows = model && Array.isArray(model.rows) ? model.rows : [];
    if (!model || model.served === false) {
      empty.hidden = false;
      empty.textContent = tr("That day's leaderboard is no longer shown.");
      return;
    }
    if (model.unavailable) {
      empty.hidden = false;
      empty.textContent = tr("The leaderboard isn't available right now.");
      return;
    }
    if (model.loading) {
      empty.hidden = false;
      empty.textContent = tr("Loading the leaderboard…");
      return;
    }
    if (!rows.length) {
      empty.hidden = false;
      empty.textContent = tr("No public names for this day yet.");
      return;
    }
    empty.hidden = true;
    empty.textContent = "";
    const place = ownPlacement(model, readEntry(), todayKey());
    const rowEl = (row, mine) => {
      const score = Number(row.score);
      const item = el("li", { class: "board-row" + (mine ? " you" : ""), "aria-current": mine ? "true" : false },
        el("span", { class: "board-rank", text: String(row.rank || "") }),
        el("span", { class: "board-name" + (isAutoRow(row) ? " board-auto" : ""), text: publicName(row), title: isAutoRow(row) ? tr("Automatic name") : false }),
        el("span", { class: "board-score", text: Number.isFinite(score) ? score.toLocaleString() : "" }));
      if (mine) item.append(el("span", { class: "sr-only", text: tr("(you)") }));
      return item;
    };
    rows.forEach(row => {
      list.append(rowEl(row, !!(place.highlight && row.token === place.highlight)));
    });
    if (place.below) {
      const gap = el("li", { class: "board-more", role: "separator", "aria-label": tr("More players") });
      gap.append(el("span", { "aria-hidden": "true", text: "⋯" }));
      list.append(gap);
      const item = rowEl(place.below, true);
      item.setAttribute("data-own-below", "1");
      list.append(item);
    }
  }

  function fixture(section) {
    if (!shot()) return null;
    const fix = root.LEADERBOARD_FIXTURE;
    if (!fix || typeof fix !== "object") return { served: true, rows: [] };
    return fix[section] || { served: true, rows: [] };
  }

  function hideBoard(host) {
    host.hidden = true;
    host.setAttribute("data-board-off", "1");
  }
  async function load(host, sectionId) {
    host.setAttribute("data-board-current", sectionId || "overall");
    const canned = fixture(sectionId);
    if (canned) { host.hidden = false; host.removeAttribute("data-board-off"); paint(host, canned); return; }
    if (isTester(null)) { host.hidden = false; paint(host, { served: true, rows: [] }); return; }
    if (!enabled() || boardOff) { hideBoard(host); return; }
    const day = todayKey();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) { hideBoard(host); return; }
    const seq = (host._loadSeq = (host._loadSeq || 0) + 1);
    const stale = () => host._loadSeq !== seq;
    const hasRows = !!(host.querySelector(".board-rows") && host.querySelector(".board-rows").children.length);
    if (!hasRows) { host.hidden = false; host.removeAttribute("data-board-off"); paint(host, { served: true, loading: true, rows: [] }); }
    try {
      const c = cfg();
      const entry = readEntry();
      const tokenQ = entry && entry.day === day && entry.token ? "&token=" + encodeURIComponent(entry.token) : "";
      const url = String(c.url).replace(/\/$/, "") + "/functions/v1/leaderboard/board?day=" + encodeURIComponent(day) + "&section=" + encodeURIComponent(sectionId) + tokenQ;
      const got = await fetchBoardRetry(url, 8000, stale);
      if (stale()) return;
      if (got && (got.off || (got.body && got.body.error === "board_off"))) { hideBoard(host); return; }
      const res = got && got.res;
      const body = got && got.body;
      if (!res || !res.ok || !body || body.ok === false) { host.hidden = false; paint(host, { unavailable: true, rows: [] }); return; }
      host.hidden = false;
      host.removeAttribute("data-board-off");
      paint(host, { served: body.served !== false, rows: Array.isArray(body.rows) ? body.rows : [], total: body.total, me: body.me || null });
    } catch (e) {
      if (stale()) return;
      host.hidden = false;
      paint(host, { unavailable: true, rows: [] });
    }
  }

  function fieldStorage() {
    const p = STORAGE_PREFIX;
    return {
      getItem(k) { try { return storage() ? storage().getItem(p + k) : null; } catch (e) { return null; } },
      setItem(k, v) { try { if (storage()) storage().setItem(p + k, String(v)); } catch (e) {} },
      removeItem(k) { try { if (storage()) storage().removeItem(p + k); } catch (e) {} }
    };
  }
  function rawStorage() {
    return {
      getItem(k) { try { return storage() ? storage().getItem(k) : null; } catch (e) { return null; } },
      setItem(k, v) { try { if (storage()) storage().setItem(k, String(v)); } catch (e) {} },
      removeItem(k) { try { if (storage()) storage().removeItem(k); } catch (e) {} }
    };
  }
  function clientFor() {
    if (clientP) return clientP;
    clientP = (async () => {
      const c = cfg();
      if (!c.url || !c.publishableKey) throw new Error("config");
      let create = c.createClient;
      if (typeof create !== "function") {
        const mod = await import(c.supabaseJs);
        create = mod && mod.createClient;
      }
      if (typeof create !== "function") throw new Error("sdk");
      const made = create(c.url, c.publishableKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "sb-board-auth", storage: rawStorage() }
      });
      return made && typeof made.then === "function" ? await made : made;
    })().catch(err => { clientP = null; throw err; });
    return clientP;
  }
  function tokenFor() {
    if (readFlag() === "no") return Promise.reject(new Error("under13"));
    if (tokenP) return tokenP;
    tokenP = (async () => {
      const supabase = await clientFor();
      const got = await supabase.auth.getSession();
      const existing = got && got.data && got.data.session && got.data.session.access_token;
      if (existing) return existing;
      const signed = await supabase.auth.signInAnonymously();
      const token = signed && signed.data && signed.data.session && signed.data.session.access_token;
      if (!token) throw new Error("anon");
      return token;
    })().catch(err => { tokenP = null; throw err; });
    return tokenP;
  }

  function noteFinish(session) {
    try {
      if (!session || isTester(session) || shot() || readFlag() !== "yes") return;
      const scores = wireScores(session.scores);
      if (!scores) return;
      const name = readName();
      if (name) {
        if (!filter()) return;
        const checked = filter().checkName(name);
        if (!checked.ok || checked.skip || !checked.name) return;
        return send(session.key, checked.name, scores);
      }
      if (readSkip()) return send(session.key, null, scores);
      // No nickname and no skip tapped (Luke, Dec 3): the finish still posts, under the automatic
      // name, the same path Skip takes. One post per day: a day that already has an entry, or a post
      // still in flight, is left alone.
      return sendAuto(session.key, scores);
    } catch (e) {}
  }
  const autoSent = {};
  function sendAuto(day, scores) {
    const entry = readEntry();
    if (entry && entry.day === day) return;
    if (autoSent[day]) return;
    autoSent[day] = true;
    return send(day, null, scores).then(() => {
      const after = readEntry();
      if (!(after && after.day === day)) delete autoSent[day];
    });
  }

  function pokeBoards() {
    const doc = root.document;
    if (!doc || typeof doc.dispatchEvent !== "function" || typeof root.Event !== "function") return;
    try { doc.dispatchEvent(new root.Event("bc-board-refresh")); } catch (e) {}
  }

  function send(day, name, scores) {
    if (!enabled()) return Promise.resolve();
    const c = cfg();
    name = typeof name === "string" && name ? name : null;
    return tokenFor().then(token => {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, 8000);
      return root.fetch(String(c.url).replace(/\/$/, "") + "/functions/v1/leaderboard/post", {
        method: "POST",
        headers: { apikey: c.publishableKey, Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ day: day, name: name || null, scores: scores, eligible: true }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(async (res) => {
        clearTimeout(timer);
        let body = {};
        try { body = await res.json(); } catch (e) { body = {}; }
        if (body && body.error === "name_rejected") { writeName(""); writeSkip(false); noteBlocked(); }
        else if (body && typeof body.token === "string" && body.token) {
          writeEntry(day, body.token);
          pokeBoards();
        }
      }, () => { clearTimeout(timer); });
    }).catch(() => {});
  }

  function rankFromRows(rows, token, total) {
    if (!Array.isArray(rows) || typeof token !== "string" || !token) return null;
    const count = Number.isFinite(Number(total)) ? Number(total) : rows.length;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row && row.token === token && Number.isFinite(Number(row.rank))) return { rank: Number(row.rank), total: count };
    }
    return null;
  }
  // Filler (seeded) board rows: the server's me.rank / me.total count every row on the public
  // list, so "Rank #N of M today" matches what the player sees. me.real_rank / me.real_total
  // leave filler rows out; Top 5 finishes uses those when the server sends them.
  function realNum(v) {
    return v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v);
  }
  async function fetchRank() {
    if (readFlag() !== "yes" || isTester(null) || readFlag() === "no") return null;
    // A finish posted under the automatic name has a saved entry for today even with no name and no skip.
    const entry = readEntry();
    if (!entry || entry.day !== todayKey()) return null;
    const canned = fixture("overall");
    if (canned && canned.me && Number.isFinite(Number(canned.me.rank)) && Number.isFinite(Number(canned.me.total))) {
      return { rank: Number(canned.me.rank), total: Number(canned.me.total), realRank: realNum(canned.me.real_rank), realTotal: realNum(canned.me.real_total) };
    }
    if (canned && Array.isArray(canned.rows)) return rankFromRows(canned.rows, entry.token, canned.total);
    if (!enabled() || boardOff) return null;
    const day = todayKey();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    try {
      const c = cfg();
      const got = await fetchBoard(String(c.url).replace(/\/$/, "") + "/functions/v1/leaderboard/board?day=" + encodeURIComponent(day) + "&section=overall&token=" + encodeURIComponent(entry.token), 2000);
      if (!got || got.off || !got.body || got.body.error === "board_off") return null;
      const res = got.res;
      const body = got.body;
      if (!res.ok || !body || body.ok === false || body.served === false) return null;
      if (body.me && body.me.found === true && Number.isFinite(Number(body.me.rank)) && Number.isFinite(Number(body.me.total))) {
        return { rank: Number(body.me.rank), total: Number(body.me.total), realRank: realNum(body.me.real_rank), realTotal: realNum(body.me.real_total) };
      }
      return rankFromRows(Array.isArray(body.rows) ? body.rows : [], entry.token, body.total);
    } catch (e) { return null; }
  }
  // Same overall rank the results rank line already shows. In-flight calls share one read.
  // day is the New York day the board was asked for. A null result means the rank is unknown
  // (tester, no nickname and no skip, no saved entry for today, or the board did not answer).
  let rankP = null;
  function rankNow() {
    if (rankP) return rankP;
    const day = todayKey();
    rankP = fetchRank().then(got => {
      const nowDay = todayKey();
      if (!got || nowDay !== day || !/^\d{4}-\d{2}-\d{2}$/.test(nowDay)) return null;
      const rank = Number(got.rank);
      if (!Number.isFinite(rank)) return null;
      return { day: nowDay, rank: rank, total: Number(got.total), realRank: got.realRank == null ? null : got.realRank, realTotal: got.realTotal == null ? null : got.realTotal };
    }).finally(() => { rankP = null; });
    return rankP;
  }
  async function rankPhrase() {
    const got = await rankNow();
    return got ? tr("Rank #{0} of {1} today", got.rank, got.total) : "";
  }
  function rankLine() {
    const line = el("p", { class: "board-rankline", "data-board-rank": "1", hidden: "hidden" });
    const paint = async () => {
      const text = await rankPhrase();
      line.textContent = "";
      if (!text) { line.hidden = true; return; }
      line.hidden = false;
      line.textContent = text;
    };
    paint();
    if (root.document && root.document.addEventListener) {
      root.document.addEventListener("visibilitychange", () => {
        if (root.document.visibilityState === "visible") paint();
      });
      root.document.addEventListener("bc-board-refresh", () => { paint(); });
    }
    if (root.addEventListener) {
      root.addEventListener("focus", () => { paint(); });
      root.addEventListener("pageshow", () => { paint(); });
    }
    return line;
  }

  if (readFlag() === "no") forgetIds();
  applyTesterParam();

  return {
    isTester: isTester,
    testerKey: TESTER_FLAG,
    readFlag: readFlag,
    lockYear: lockYear,
    beforeStart: beforeStart,
    decorate: decorate,
    section: section,
    paint: paint,
    noteFinish: noteFinish,
    readName: readName,
    writeName: writeName,
    acceptName: acceptName,
    nameKey: NAME,
    flagKey: FLAG,
    fifthName: fifthName,
    forgetIds: forgetIds,
    readSkip: readSkip,
    isOwnRow: isOwnRow,
    publicName: publicName,
    autoNameFromSeed: autoNameFromSeed,
    autoNameSeed: autoNameSeed,
    isAutoRow: isAutoRow,
    AUTO_ADJ: AUTO_ADJ,
    AUTO_ANIMAL: AUTO_ANIMAL,
    ownPlacement: ownPlacement,
    rankFromRows: rankFromRows,
    rankNow: rankNow,
    rankPhrase: rankPhrase,
    rankLine: rankLine,
    entryKey: ENTRY
  };
});

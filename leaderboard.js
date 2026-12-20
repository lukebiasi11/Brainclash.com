/* Optional public nickname and the daily board.
   Practice, preview, admin, ?dgtest, ?tester=1 (sticky until ?tester=0),
   and headless/webdriver runs are kept off the daily board and are not counted.
   The birth year is read once and discarded. Only yes/no is stored.
   Dec 4: neither the birth year nor the name is asked at Start. A new player plays straight through,
   then one combined step (finishStep) asks both right before the results.
   Dec 6: that step is only for a player's first finished game on this device. The name they
   used (typed, or an automatic name if they left it blank) and the 13+ pass flag are saved.
   Dec 20: there is no stay-off skip. A finished player is posted with the name they typed,
   or with a filler adjective-and-animal username if they leave the name blank or close the
   prompt. A saved stay-off choice from before is included the same way. Players who answered
   that they are under 13 stay off the board.
   Dec 20 later: a finished game is still posted if the age question is left unfinished,
   including leaving the page on that prompt. The typed name is used when one was entered;
   otherwise a filler username is assigned. The same day is not posted twice. */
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
  const OFF = "bc-board-stay-off";
  // Set when a finished player closed or left the name blank without a birth-year answer.
  // They are not known to be under 13, so they are posted under a filler username.
  const OPT = "bc-board-opt-in";
  const DRAFT = "bc-board-draft-name";
  const AGEPROMPT = "bc-board-age-prompt";
  const ENTRY = "bc-board-entry";
  // One ask per device from this New York day on, including players who already saved a name.
  const ASKED = "bc_name_reconfirm_v2";
  const ASK_FROM = "2026-11-25";
  const STORAGE_PREFIX = "sb-board-";
  const SECTIONS = [
    ["overall", "Overall"],
    ["world", "World Rush"],
    ["history", "Time Warp"],
    ["sports", "Spotlight"],
    ["word", "Word Nerd"],
    ["think", "Think Fast"]
  ];
  // Fifth tab label. The slot id stays think. Regular days are Think Fast.
  // 2026-11-26, 2026-11-27, and 2026-11-28 (and any later day scheduled the same way) use Brain Teaser.
  function fifthName(key) {
    // Dec 9 (steering): slot 5 is "Think Fast" every day; the game inside it rotates
    // (Memory Match Dec 9, Reaction Tap Dec 10), so the board tab no longer takes one game's name.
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
    if (!eligible) { writeOptIn(false); writeStayOff(false); forgetIds(); }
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
  function readStayOff() {
    try { return !!(storage() && storage().getItem(OFF) === "1"); } catch (e) { return false; }
  }
  function writeStayOff(on) {
    try {
      const store = storage();
      if (!store) return;
      if (on) { store.setItem(OFF, "1"); store.removeItem(NAME); store.removeItem(SKIP); }
      else store.removeItem(OFF);
    } catch (e) {}
  }
  function readOptIn() {
    try { return !!(storage() && storage().getItem(OPT) === "1"); } catch (e) { return false; }
  }
  function writeOptIn(on) {
    try {
      const store = storage();
      if (!store) return;
      if (on) store.setItem(OPT, "1");
      else store.removeItem(OPT);
    } catch (e) {}
  }
  // Pick a filter-safe automatic name and save it, so later games reuse the same username.
  function assignAutoName() {
    const existing = readName();
    if (existing) return existing;
    const check = filter() && filter().checkName;
    for (let i = 0; i < 80; i++) {
      const candidate = autoNameFromSeed("pick:" + i + ":" + Date.now() + ":" + Math.random(), "en");
      if (!check) {
        if (candidate && candidate.length >= 3 && candidate.length <= 20) { writeName(candidate); return candidate; }
        continue;
      }
      const got = check(candidate);
      if (got && got.ok && !got.skip && got.name) { writeName(got.name); return got.name; }
    }
    return "";
  }
  // Finished players who did not type a name still go on the board under a filler username.
  // Under 13 is the only age answer that stays off. Closing without a birth year is not
  // treated as under 13.
  function includeFinishedPlayer() {
    if (readFlag() === "no") return false;
    writeStayOff(false);
    if (!readName()) {
      if (!assignAutoName()) writeSkip(true);
    } else writeSkip(false);
    if (readFlag() !== "yes") writeOptIn(true);
    else writeOptIn(false);
    return true;
  }
  function migrateStayOff() {
    if (readFlag() === "no") { writeStayOff(false); return; }
    if (!readStayOff()) return;
    includeFinishedPlayer();
  }
  function boardAllowed() {
    migrateStayOff();
    const flag = readFlag();
    if (flag === "no") return false;
    if (flag === "yes") return true;
    return readOptIn();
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
      if (name) { store.setItem(NAME, name); store.removeItem(SKIP); store.removeItem(OFF); }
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
        includeFinishedPlayer();
        markAsked();
        finish(true);
      }
      function dismiss() {
        if (step !== "name") { finish(true); return; }
        // A saved name stays. Closing with nothing saved still assigns a filler username.
        if (!readName()) includeFinishedPlayer();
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

  // Start never asks anything now (Luke, Dec 4). The birth year and the name are asked once,
  // after the last category, by finishStep. This only keeps the under-13 clean-up that ran here.
  async function beforeStart(opts) {
    opts = opts || {};
    if (opts.started || opts.practice) return true;
    if (isTester(null)) return true;
    if (readFlag() === "no") forgetIds();
    return true;
  }

  // ---- End-of-game step (Luke, Dec 4): one screen, right before the results ----
  // A new player is asked the birth year (13+ check) and the name together. Returning players with
  // both answers never see it. Skip, close and Escape always let the results open.
  let endOpen = null;
  let pendingFinish = null;
  let pendingTyped = "";
  let promptOpenedThisVisit = false;
  let leaveHooked = false;
  function openEnd(need, note, purpose) {
    if (endOpen) return endOpen;
    let resolveEnd;
    const pending = new Promise(resolve => { resolveEnd = resolve; });
    endOpen = pending;
    buildEnd(need, note, (outcome) => { if (endOpen === pending) endOpen = null; resolveEnd(outcome); }, purpose);
    return pending;
  }
  function buildEnd(need, note, resolve, purpose) {
    const doc = root.document;
    let askAge = !!need.age;
    let settled = false;
    let busy = false;
    const host = el("div", { class: "board-modal", "data-board-modal": "1", "data-board-end": "1" });
    const dialog = el("div", { class: "board-modal__card", role: "dialog", "aria-modal": "true", "aria-labelledby": "board-modal-title" });
    const joining = purpose === "join";
    const title = el("h2", { id: "board-modal-title", class: "board-label", text: joining ? tr("Join the leaderboard") : tr("Before your results") });
    const body = el("div", { "data-board-modal-body": "1" });
    const closeBtn = el("button", { type: "button", class: "board-modal__close", "data-board-close": "1", "aria-label": tr("Close") }, "×");
    dialog.append(closeBtn, title, body);
    host.append(dialog);
    let onKey = null;
    function done(outcome) {
      if (settled) return;
      settled = true;
      if (onKey) doc.removeEventListener("keydown", onKey);
      if (host.parentNode) host.remove();
      resolve(outcome);
    }
    function dismiss() {
      if (busy) return;
      // Closing never keeps a finished player off the board. A typed name is dropped only
      // when it was not saved; a filler username is assigned instead. Closing without a
      // birth year is not an under-13 answer, so that player is included too.
      if (readFlag() === "no") { done("under13"); return; }
      includeFinishedPlayer();
      done("answered");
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
    function render(showNote) {
      body.textContent = "";
      dialog.setAttribute("data-board-name", "1");
      let yearIn = null;
      let yearErr = null;
      const kids = [];
      kids.push(el("p", { class: "board-help", "data-board-lead": "1", text: askAge ? tr("Add a name to join today's leaderboard.") : tr("Type the name you want on the leaderboard.") }));
      if (askAge) {
        yearIn = el("input", {
          id: "board-year", class: "board-input", "data-board-year-input": "1", type: "text", inputmode: "numeric", maxlength: "4",
          autocomplete: "off", autocorrect: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "next",
          "aria-describedby": "board-year-hint"
        });
        yearIn.readOnly = true;
        const unlock = () => { yearIn.readOnly = false; };
        yearIn.addEventListener("pointerdown", unlock);
        yearIn.addEventListener("focus", unlock);
        yearErr = el("p", { class: "board-error", id: "board-year-hint", "data-board-year-error": "1", hidden: "hidden" });
        kids.push(el("div", { class: "board-end-block", "data-board-end-age": "1" },
          el("label", { class: "board-label", for: "board-year", text: tr("What year were you born?") }),
          yearIn, yearErr,
          el("p", { class: "board-help", text: tr("Only used to check you're 13 or older. Your birth year isn't saved.") })));
      }
      const fields = nameFields("");
      kids.push(el("div", { class: "board-end-block", "data-board-end-name": "1" },
        askAge ? el("label", { class: "board-label", text: tr("Name for the leaderboard") }) : null,
        fields.input, fields.err, fields.help,
        el("p", { class: "board-help", text: tr("Leave it blank for an automatic name.") })));
      const goLabel = joining ? tr("Save name") : tr("See my results");
      const go = el("button", { type: "button", class: "btn board-year-go", "data-board-save": "1" }, goLabel);
      const reset = () => { busy = false; go.disabled = false; go.textContent = goLabel; };
      const submit = async () => {
        if (busy || settled) return;
        busy = true; go.disabled = true; go.textContent = tr("Saving…");
        // dec7 QA: if the name check is slow (a Supabase timeout), say so instead of sitting on "Saving…". Display only: no extra requests.
        const slowTimer = setTimeout(() => { if (busy && !settled) { go.textContent = tr("Still saving…"); fields.err.hidden = false; fields.err.textContent = tr("This is taking longer than usual. Hang on a moment."); } }, 1500);
        let relock = false;
        try {
          if (askAge) {
            let raw = yearIn.value;
            yearIn.value = "";
            const result = lockYear(raw, todayKey());
            raw = "";
            if (!result.ok) {
              yearErr.hidden = false;
              yearErr.textContent = tr("Enter the year you were born.");
              try { yearIn.focus(); } catch (e) {}
              reset();
              return;
            }
            if (!result.eligible) { done("under13"); return; }
            askAge = false;
            relock = true;
          }
          const result = await acceptName(fields.input.value);
          if (settled) return;
          if (result.skip) {
            includeFinishedPlayer();
            done("answered");
            return;
          }
          if (!result.ok) {
            takeNote();
            reset();
            if (relock) { render(true); return; }
            showNameError(body);
            return;
          }
          writeSkip(false);
          writeStayOff(false);
          writeOptIn(false);
          done("answered");
        } catch (e) {
          reset();
          try { fields.err.hidden = false; fields.err.textContent = tr("Couldn't save just now. Check your connection and tap Save again."); } catch (e2) {}
        } finally { clearTimeout(slowTimer); }
      };
      go.addEventListener("click", submit);
      const enter = (e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } };
      fields.input.addEventListener("input", () => { rememberTypedName(fields.input.value); });
      fields.input.addEventListener("keydown", enter);
      if (yearIn) yearIn.addEventListener("keydown", enter);
      body.append.apply(body, kids.concat([go]));
      if (showNote) showNameError(body);
      const field = yearIn || fields.input;
      try { field.focus(); } catch (e) {}
    }
    doc.body.append(host);
    render(!!note);
  }

  // Runs once per finished day, right before the results. Resolves { outcome, post } with the modal result
  // ("none" when nothing was owed) and the post promise. It never waits for the network: the results open
  // as soon as the player answers, skips or closes, and the board lines refresh when the post lands.
  async function finishStep(session, opts) {
    opts = opts || {};
    let outcome = "none";
    try {
      let need = endNeeds(session);
      if (need && root.document) {
        let seen = false;
        try { seen = !!(root.sessionStorage && root.sessionStorage.getItem(AGEPROMPT) === "1"); } catch (e) {}
        // A previous visit left this prompt unfinished, so post before asking again.
        if (seen && !promptOpenedThisVisit) {
          try { await postUnfinishedAge(session); } catch (e) {}
          need = endNeeds(session);
        }
      }
      if (need && root.document) {
        pendingFinish = session;
        pendingTyped = "";
        promptOpenedThisVisit = true;
        try { if (root.sessionStorage) root.sessionStorage.setItem(AGEPROMPT, "1"); } catch (e) {}
        hookLeavePost();
        outcome = await openEnd(need, takeNote());
        pendingFinish = null;
        clearTypedDraft();
        // Set after the answer, so closing the tab on the step asks again on the next visit.
        session.endDone = true;
        if (typeof opts.save === "function") { try { opts.save(); } catch (e) {} }
      }
    } catch (e) {}
    return { outcome: outcome, post: retryFinish(session) };
  }
  function typedNameFromPrompt() {
    try {
      const host = root.document && root.document.querySelector("[data-board-end]");
      const input = host && host.querySelector("[data-board-name-input]");
      let raw = input && typeof input.value === "string" && input.value.trim() ? input.value : pendingTyped;
      if (!String(raw || "").trim()) {
        try { raw = (root.sessionStorage && root.sessionStorage.getItem(DRAFT)) || ""; } catch (e2) { raw = ""; }
      }
      if (!String(raw || "").trim()) return "";
      const checked = filter() ? filter().checkName(raw) : { ok: String(raw).trim().length >= 3, skip: false, name: String(raw).trim() };
      if (checked && checked.ok && !checked.skip && checked.name) return checked.name;
    } catch (e) {}
    return "";
  }
  function rememberTypedName(raw) {
    pendingTyped = typeof raw === "string" ? raw : "";
    try {
      const store = root.sessionStorage;
      if (!store) return;
      const checked = filter() ? filter().checkName(pendingTyped) : { ok: pendingTyped.trim().length >= 3, skip: false, name: pendingTyped.trim() };
      if (checked && checked.ok && !checked.skip && checked.name) store.setItem(DRAFT, checked.name);
      else store.removeItem(DRAFT);
    } catch (e) {}
  }
  function clearTypedDraft() {
    pendingTyped = "";
    try { if (root.sessionStorage) root.sessionStorage.removeItem(DRAFT); } catch (e) {}
  }
  // A finished game whose age question was never answered still goes on the board.
  // While that prompt is open on this visit, posting waits so an under-13 answer can stay off.
  // Leaving the page, or coming back later with the question still unfinished, posts once.
  function postUnfinishedAge(session) {
    try {
      if (!session || isTester(session) || shot() || readFlag() === "no") return Promise.resolve("skipped");
      if (!wireScores(session.scores)) return Promise.resolve("skipped");
      const typed = typedNameFromPrompt();
      if (typed) writeName(typed);
      includeFinishedPlayer();
      leavePost = true;
      return retryFinish(session).then((status) => { leavePost = false; return status; }, () => { leavePost = false; return "skipped"; });
    } catch (e) { leavePost = false; return Promise.resolve("skipped"); }
  }
  function savedFinishedSession() {
    const day = todayKey();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    try {
      const raw = storage() && storage().getItem("dg-" + day);
      const session = raw ? JSON.parse(raw) : null;
      if (!session || session.practice === true || session.key !== day) return null;
      return session;
    } catch (e) { return null; }
  }
  function catchUpUnfinishedAge() {
    // The visit that has the prompt open waits, so an under-13 answer can stay off.
    // A later visit posts if that prompt was left unfinished.
    if (pendingFinish || promptOpenedThisVisit) return Promise.resolve("skipped");
    const session = savedFinishedSession();
    if (!session || !endNeeds(session)) return Promise.resolve("skipped");
    let seen = false;
    try { seen = !!(root.sessionStorage && root.sessionStorage.getItem(AGEPROMPT) === "1"); } catch (e) {}
    if (!seen) return Promise.resolve("skipped");
    return postUnfinishedAge(session);
  }
  function hookLeavePost() {
    if (leaveHooked || !root.addEventListener) return;
    leaveHooked = true;
    const leave = () => {
      if (!pendingFinish && !(root.document && root.document.querySelector("[data-board-end]"))) return;
      const session = pendingFinish || savedFinishedSession();
      if (session) postUnfinishedAge(session);
    };
    root.addEventListener("pagehide", leave);
    if (root.document && root.document.addEventListener) {
      root.document.addEventListener("visibilitychange", () => {
        if (root.document.visibilityState === "hidden") leave();
      });
    }
  }

  function underLine() {
    return el("p", { class: "board-help", "data-board-under": "1", text: tr("Leaderboard names aren't available on this device. You can still play!") });
  }
  function joinLink(opts) {
    const link = el("button", { type: "button", class: "board-add", "data-board-join": "1" }, tr("Join the leaderboard"));
    link.addEventListener("click", () => { openJoin(opts || {}); });
    return link;
  }
  function addNameLink() {
    const link = el("button", { type: "button", class: "board-add", "data-board-add": "1" }, tr("Add a name"));
    link.addEventListener("click", () => { openAsk("add"); });
    return link;
  }
  function addLink(cta) {
    const link = addNameLink();
    const button = cta.querySelector(".btn.primary");
    if (button) button.insertAdjacentElement("afterend", link);
    else cta.append(link);
  }
  function openJoin(opts) {
    opts = opts || {};
    const need = { age: readFlag() !== "yes", name: true };
    return openEnd(need, false, "join").then((outcome) => {
      if (outcome === "answered") {
        writeStayOff(false);
        if (opts.session) {
          return retryFinish(opts.session).then(() => {
            if (typeof opts.refresh === "function") opts.refresh();
            return outcome;
          });
        }
      } else if (outcome !== "under13") {
        includeFinishedPlayer();
      }
      if (typeof opts.refresh === "function") opts.refresh();
      return outcome;
    });
  }
  function nameBar(opts) {
    opts = opts || {};
    if (!root.document || !filter()) return null;
    if (opts.practice === true || (opts.session && isTester(opts.session))) return null;
    const flag = readFlag();
    if (flag === "no") {
      if (opts.placement === "results") return null;
      forgetIds();
      return underLine();
    }
    const results = opts.placement === "results";
    const wrapClass = results ? "board-results-name" : "board-ask";
    if (readName()) {
      const card = savedCard(opts.refresh);
      if (results) card.className = (card.className ? card.className + " " : "") + "board-results-name";
      card.setAttribute("data-board-name-bar", results ? "results" : "home");
      return card;
    }
    if (readStayOff() && readFlag() !== "no") migrateStayOff();
    if (readStayOff()) {
      return el("div", { class: wrapClass, "data-board-name-bar": results ? "results" : "home" }, joinLink(opts));
    }
    if (readSkip()) {
      return el("div", { class: wrapClass, "data-board-name-bar": results ? "results" : "home" }, addNameLink());
    }
    return null;
  }

  function decorate(cta, opts) {
    if (!cta || !root.document || !filter()) return;
    opts = opts || {};
    homeRefresh = opts.refresh || homeRefresh;
    const bar = nameBar(Object.assign({}, opts, { placement: "home" }));
    if (!bar) return;
    if (bar.getAttribute("data-board-under") === "1") {
      const button = cta.querySelector(".btn.primary");
      if (button) button.insertAdjacentElement("afterend", bar);
      else cta.append(bar);
      return;
    }
    if (readName()) { cta.insertBefore(bar, cta.firstChild); return; }
    const button = cta.querySelector(".btn.primary");
    if (button) button.insertAdjacentElement("afterend", bar);
    else cta.append(bar);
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

  // Owner-only "bot / real" tags (draft). The server (leaderboard/seed-view) decides who may see
  // them from the device's anonymous sign-in, checked against private.board_seed_viewer.
  // Everyone else gets {"allowed": false} and no tags. The public board response is unchanged.
  const seedViewCache = {};
  let seedViewLastAllowed = null;
  let seedViewFreshP = null;
  function readStoredBoardSession() {
    try {
      const raw = storage() && storage().getItem("sb-board-auth");
      if (!raw) return null;
      const o = JSON.parse(raw);
      const sess = o && (o.access_token ? o : o.currentSession);
      if (!sess || typeof sess.access_token !== "string") return null;
      return sess;
    } catch (e) { return null; }
  }
  function jwtExpiresSoon(jwt) {
    try {
      const part = String(jwt).split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const p = JSON.parse(atob(part));
      return !(Number(p.exp) * 1000 - Date.now() > 60000);
    } catch (e) { return true; }
  }

  // Fresh board sign-in for the tag check. The stored access token only lasts an hour and nothing
  // refreshes it while the player just looks at the board, so an expired one is refreshed through the
  // existing board client (refresh token). Never creates a new anonymous account.
  function freshBoardJwt() {
    const sess = readStoredBoardSession();
    if (!sess) return Promise.resolve("");
    if (!jwtExpiresSoon(sess.access_token)) return Promise.resolve(sess.access_token);
    // Expired and nothing to refresh with: skip the check rather than send a token the server will reject.
    if (!sess.refresh_token) return Promise.resolve("");
    if (seedViewFreshP) return seedViewFreshP;
    seedViewFreshP = clientFor().then(supabase => supabase.auth.getSession()).then(got => {
      const t = got && got.data && got.data.session && got.data.session.access_token;
      seedViewFreshP = null;
      return typeof t === "string" && t ? t : "";
    }).catch(() => { seedViewFreshP = null; return ""; });
    return seedViewFreshP;
  }
  function seedTag(kind) {
    return el("span", {
      class: "board-seed-tag board-seed-" + kind,
      "data-seed-tag": kind,
      text: kind === "bot" ? tr("bot") : tr("real")
    });
  }
  function applySeedTags(host) {
    const view = host && host._seedView;
    const list = host && host.querySelector(".board-rows");
    if (!list) return;
    Array.prototype.forEach.call(list.querySelectorAll("[data-seed-tag]"), n => n.remove());
    const legend = host.querySelector("[data-seed-legend]");
    if (!view || view.allowed !== true) { if (legend) legend.remove(); host && host.removeAttribute("data-seed-view"); return; }
    const seeded = new Set(Array.isArray(view.seeded) ? view.seeded : []);
    Array.prototype.forEach.call(list.querySelectorAll(".board-row[data-board-token]"), item => {
      const name = item.querySelector(".board-name");
      if (!name) return;
      const tag = seedTag(seeded.has(item.getAttribute("data-board-token")) ? "bot" : "real");
      name.insertAdjacentElement("afterend", tag);
    });
    host.setAttribute("data-seed-view", "1");
    if (!legend) {
      const note = el("p", { class: "board-seed-legend", "data-seed-legend": "1" });
      note.append(seedTag("bot"), el("span", { text: " " + tr("= filler name") + "   " }), seedTag("real"), el("span", { text: " " + tr("= real player") }));
      const rowsEl = host.querySelector(".board-rows");
      rowsEl.parentNode.insertBefore(note, rowsEl);
    }
  }
  function requestSeedView(day, sectionId, jwt) {
    const c = cfg();
    const url = String(c.url).replace(/\/$/, "") + "/functions/v1/leaderboard/seed-view?day=" + encodeURIComponent(day) + "&section=" + encodeURIComponent(sectionId);
    return root.fetch(url, {
      method: "GET",
      headers: { apikey: c.publishableKey, Authorization: "Bearer " + c.publishableKey, "x-board-viewer": jwt }
    }).then(res => res.ok ? res.json() : null, () => null);
  }
  function loadSeedView(host, sectionId, seq, stale) {
    if (!host || shot()) return Promise.resolve(null);
    const c = cfg();
    const day = todayKey();
    if (!c.url || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return Promise.resolve(null);
    const key = day + "|" + sectionId;
    if (!seedViewCache[key]) {
      seedViewCache[key] = freshBoardJwt().then(jwt => {
        if (!jwt) return { kind: "nosession" };
        return requestSeedView(day, sectionId, jwt).then(body => {
          if (body && body.allowed === true) {
            return { kind: "allowed", view: body };
          }
          if (body && body.allowed === false) return { kind: "denied" };
          return { kind: "error" };
        });
      }).then(got => {
        // Only an "allowed" answer is kept for the page view. A "not allowed" answer is asked again on the
        // next board load: it can also mean the saved sign-in was stale, and the check is cheap.
        if (got.kind !== "allowed") delete seedViewCache[key];
        return got;
      }, () => { delete seedViewCache[key]; return { kind: "error" }; });
    }
    return seedViewCache[key].then(got => {
      if (typeof stale === "function" && stale()) return got;
      if (got.kind === "allowed") {
        host._seedView = got.view;
        seedViewLastAllowed = { day: day, view: got.view };
      } else if (got.kind === "denied") {
        // The server checked this device and said no.
        host._seedView = null;
        if (seedViewLastAllowed && seedViewLastAllowed.day === day) seedViewLastAllowed = null;
      }
      // Could not check (offline or error): leave whatever tags this board already has.
      applySeedTags(host);
      return got;
    });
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
      const shared = sharedPlace(rows, row.score);
      const shown = shared ? shared.rank : (row.rank || "");
      const item = el("li", { class: "board-row" + (mine ? " you" : ""), "aria-current": mine ? "true" : false },
        el("span", { class: "board-rank", text: String(shown) }),
        el("span", { class: "board-name" + (isAutoRow(row) ? " board-auto" : ""), text: publicName(row), title: isAutoRow(row) ? tr("Automatic name") : false }),
        el("span", { class: "board-score", text: Number.isFinite(score) ? score.toLocaleString() : "" }));
      if (mine) item.append(el("span", { class: "sr-only", text: tr("(you)") }));
      if (typeof row.token === "string" && row.token) item.setAttribute("data-board-token", row.token);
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
    // A board that was rebuilt (home again, results page) gets the tags this page view already confirmed.
    if (!(host._seedView && host._seedView.allowed === true) && seedViewLastAllowed && seedViewLastAllowed.day === todayKey()) {
      host._seedView = seedViewLastAllowed.view;
    }
    applySeedTags(host);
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
      loadSeedView(host, sectionId, seq, stale);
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

  // What the end-of-game step still needs from this player, or null when nothing is owed.
  // age: the yes/no birth-year answer has never been given on this device.
  // name: a signed-off player (age yes) who has neither a saved name nor chosen to skip.
  // A saved name that no longer passes the filter is cleared here, so it is asked again with the note.
  function endNeeds(session) {
    if (!session || session.practice === true || session.endDone === true) return null;
    if (isTester(session)) return null;
    migrateStayOff();
    const flag = readFlag();
    if (flag === "no") return null;
    if (!wireScores(session.scores)) return null;
    if (readName()) {
      const saved = filter() ? filter().checkName(readName()) : { ok: true };
      if (!(saved.ok && saved.skip !== true)) { writeName(""); writeSkip(false); noteBlocked(); }
    }
    const age = flag !== "yes" && !readOptIn();
    const name = !readName() && !readSkip();
    return age || name ? { age: age, name: age ? true : name } : null;
  }
  function needsEnd(session) { try { return !!endNeeds(session); } catch (e) { return false; } }

  const inflight = {};
  let leavePost = false;
  // Resolves "posted", "rejected" (the name was refused), or "skipped" (nothing was sent or it failed).
  function noteFinish(session) {
    try {
      if (!session || isTester(session) || shot() || !boardAllowed()) return Promise.resolve("skipped");
      const scores = wireScores(session.scores);
      if (!scores) return Promise.resolve("skipped");
      // While this visit still has the age prompt open, wait so an under-13 answer can stay off.
      // A later visit, or leaving the page, posts through postUnfinishedAge instead.
      if (endNeeds(session) && !leavePost) return Promise.resolve("skipped");
      if (inflight[session.key]) return inflight[session.key];
      const run = postFinish(session, scores);
      inflight[session.key] = run;
      const clear = () => { if (inflight[session.key] === run) delete inflight[session.key]; };
      run.then(clear, clear);
      return run;
    } catch (e) { return Promise.resolve("skipped"); }
  }
  function postFinish(session, scores) {
    const entry = readEntry();
    if (entry && entry.day === session.key) return Promise.resolve("posted");
    if (!readName()) includeFinishedPlayer();
    const name = readName();
    if (name) {
      const checked = filter() ? filter().checkName(name) : { ok: true, skip: false, name: name };
      if (!checked.ok || checked.skip || !checked.name) return Promise.resolve("skipped");
      return send(session.key, checked.name, scores);
    }
    if (readSkip()) return send(session.key, null, scores);
    // No stored nickname: the finish still posts, and the board shows an automatic name.
    // One post per day: a day that already has an entry, or a post still in flight, is left alone.
    return sendAuto(session.key, scores);
  }
  // Retry for a finish whose post never landed (network drop, app closed): a finished day with a settled
  // name and no saved entry is posted again. Never posts while the end step is still owed.
  function retryFinish(session) {
    try {
      if (!session || !session.key) return Promise.resolve("skipped");
      const entry = readEntry();
      if (entry && entry.day === session.key) return Promise.resolve("posted");
      return noteFinish(session);
    } catch (e) { return Promise.resolve("skipped"); }
  }
  const autoSent = {};
  function sendAuto(day, scores) {
    const entry = readEntry();
    if (entry && entry.day === day) return Promise.resolve("posted");
    if (autoSent[day]) return Promise.resolve("skipped");
    autoSent[day] = true;
    return send(day, null, scores).then((status) => {
      const after = readEntry();
      if (!(after && after.day === day)) delete autoSent[day];
      return status;
    });
  }

  function pokeBoards() {
    const doc = root.document;
    if (!doc || typeof doc.dispatchEvent !== "function" || typeof root.Event !== "function") return;
    try { doc.dispatchEvent(new root.Event("bc-board-refresh")); } catch (e) {}
  }

  function send(day, name, scores) {
    if (!enabled()) return Promise.resolve("skipped");
    const c = cfg();
    name = typeof name === "string" && name ? name : null;
    return tokenFor().then(token => {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, 8000);
      return root.fetch(String(c.url).replace(/\/$/, "") + "/functions/v1/leaderboard/post", {
        method: "POST",
        headers: { apikey: c.publishableKey, Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ day: day, name: name || null, scores: scores, eligible: true }),
        keepalive: leavePost === true,
        signal: ctrl ? ctrl.signal : undefined
      }).then(async (res) => {
        clearTimeout(timer);
        let body = {};
        try { body = await res.json(); } catch (e) { body = {}; }
        if (body && body.error === "name_rejected") { writeName(""); writeSkip(false); noteBlocked(); return "rejected"; }
        if (body && typeof body.token === "string" && body.token) {
          writeEntry(day, body.token);
          pokeBoards();
          return "posted";
        }
        return "skipped";
      }, () => { clearTimeout(timer); return "skipped"; });
    }).catch(() => "skipped");
  }

  // Shared (competition) rank: only scores strictly above you count, so a tie for 11th
  // is #11 for every tied player, not #11 and #12. The server window also orders by
  // name/id, which made Nora L #12 of 14 next to Marcus T at the same 2,300.
  function sharedPlace(rows, score) {
    const s = Number(score);
    if (!Array.isArray(rows) || !Number.isFinite(s)) return null;
    const nums = rows.map(r => Number(r && r.score)).filter(n => Number.isFinite(n));
    return { rank: nums.filter(n => n > s).length + 1, tied: nums.filter(n => n === s).length > 1 };
  }
  function rankFromRows(rows, token, total) {
    if (!Array.isArray(rows) || typeof token !== "string" || !token) return null;
    const count = Number.isFinite(Number(total)) ? Number(total) : rows.length;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!(row && row.token === token)) continue;
      const place = sharedPlace(rows, row.score);
      if (place) return { rank: place.rank, total: count, tied: place.tied };
      if (Number.isFinite(Number(row.rank))) return { rank: Number(row.rank), total: count, tied: false };
    }
    return null;
  }
  function withSharedPlace(got, rows, token) {
    if (!got) return got;
    const place = rankFromRows(rows, token, got.total);
    if (!place) return got;
    return Object.assign({}, got, { rank: place.rank, total: place.total, tied: place.tied });
  }
  // Filler (seeded) board rows: the server's me.rank / me.total count every row on the public
  // list, so "Rank #N of M today" matches what the player sees. me.real_rank / me.real_total
  // leave filler rows out; Top 5 finishes uses those when the server sends them.
  function realNum(v) {
    return v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v);
  }
  async function fetchRank() {
    // A posted run (named or automatic) should always get the banner. isTester still
    // blocks posting; it must not hide "Rank #N of M today" once an entry exists.
    if (!boardAllowed()) return null;
    const entry = readEntry();
    if (!entry || entry.day !== todayKey()) return null;
    const canned = fixture("overall");
    if (canned && canned.me && Number.isFinite(Number(canned.me.rank)) && Number.isFinite(Number(canned.me.total))) {
      const got = { rank: Number(canned.me.rank), total: Number(canned.me.total), realRank: realNum(canned.me.real_rank), realTotal: realNum(canned.me.real_total) };
      return withSharedPlace(got, Array.isArray(canned.rows) ? canned.rows : [], entry.token);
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
      const rows = Array.isArray(body.rows) ? body.rows : [];
      if (body.me && body.me.found === true && Number.isFinite(Number(body.me.rank)) && Number.isFinite(Number(body.me.total))) {
        return withSharedPlace({ rank: Number(body.me.rank), total: Number(body.me.total), realRank: realNum(body.me.real_rank), realTotal: realNum(body.me.real_total) }, rows, entry.token);
      }
      return rankFromRows(rows, entry.token, body.total);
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
      return { day: nowDay, rank: rank, total: Number(got.total), realRank: got.realRank == null ? null : got.realRank, realTotal: got.realTotal == null ? null : got.realTotal, tied: got.tied === true };
    }).finally(() => { rankP = null; });
    return rankP;
  }
  async function rankPhrase() {
    const got = await rankNow();
    if (!got) return "";
    return tr(got.tied ? "Rank #{0} of {1} today (tied)" : "Rank #{0} of {1} today", got.rank, got.total);
  }
  function rankLine() {
    const line = el("p", { class: "board-rankline", "data-board-rank": "1", hidden: "hidden" });
    const paint = async () => {
      const got = await rankNow();
      const text = got ? (got.tied ? tr("Rank #{0} of {1} today (tied)", got.rank, got.total) : tr("Rank #{0} of {1} today", got.rank, got.total)) : "";
      line.textContent = "";
      line.removeAttribute("data-tied");
      line.removeAttribute("data-place");
      if (!text) { line.hidden = true; return; }
      line.hidden = false;
      line.textContent = text;
      line.setAttribute("data-place", String(got.rank));
      if (got.tied) line.setAttribute("data-tied", "1");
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
  else migrateStayOff();
  applyTesterParam();
  if (root.document) {
    const bootCatchUp = () => { try { catchUpUnfinishedAge(); } catch (e) {} };
    if (root.document.readyState === "complete" || root.document.readyState === "interactive") setTimeout(bootCatchUp, 0);
    else root.document.addEventListener("DOMContentLoaded", bootCatchUp);
    if (root.addEventListener) root.addEventListener("pageshow", bootCatchUp);
  }

  return {
    isTester: isTester,
    testerKey: TESTER_FLAG,
    readFlag: readFlag,
    lockYear: lockYear,
    beforeStart: beforeStart,
    decorate: decorate,
    nameBar: nameBar,
    section: section,
    paint: paint,
    noteFinish: noteFinish,
    needsEnd: needsEnd,
    finishStep: finishStep,
    retryFinish: retryFinish,
    readName: readName,
    writeName: writeName,
    acceptName: acceptName,
    nameKey: NAME,
    flagKey: FLAG,
    fifthName: fifthName,
    forgetIds: forgetIds,
    readSkip: readSkip,
    readStayOff: readStayOff,
    stayOffKey: OFF,
    readOptIn: readOptIn,
    optInKey: OPT,
    boardAllowed: boardAllowed,
    postUnfinishedAge: postUnfinishedAge,
    catchUpUnfinishedAge: catchUpUnfinishedAge,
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
    sharedPlace: sharedPlace,
    rankPhrase: rankPhrase,
    rankLine: rankLine,
    entryKey: ENTRY
  };
});

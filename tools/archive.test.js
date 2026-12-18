/* Shape check for archive/days/*.json and archive/index.json (data only; no game code is run).  node tools/archive.test.js */
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "archive");
let pass = 0, fail = 0;
const t = (name, ok) => { if (ok) pass++; else { fail++; console.log("FAIL", name); } };
const isStr = x => typeof x === "string" && x.trim().length > 0;
const num = x => typeof x === "number" && Number.isFinite(x);
const files = fs.readdirSync(path.join(dir, "days")).filter(n => n.endsWith(".json")).sort();
t("archive has days", files.length >= 54);
t("file names are YYYY-MM-DD.json", files.every(n => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)));
const dayN = k => Math.floor(Date.parse(k + "T00:00:00Z") / 864e5), L = dayN("2026-10-23");
// No gaps from launch (2026-10-23) to the last archived day.
t("days are consecutive from launch", files.every((n, i) => n === new Date((L + i) * 864e5).toISOString().slice(0, 10) + ".json"));
const WORD = ["Unscramble", "Word Bridge", "Clusters", "Imposter", "Anagram Rush"];
const STYLES = new Set(["reveal-ladder", "career-path", "either-or-pair", "order", "team-path-order", "match", "multiple-choice", "typed-answer", "bracket", "guess"]);
const days = [];
for (const n of files) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, "days", n), "utf8")), k = d.date, tag = k + " ";
  days.push(d);
  t(tag + "date matches file", n === k + ".json");
  t(tag + "schema/gameNumber/dayMax", d.schema === 1 && d.gameNumber === dayN(k) - L + 1 && d.dayMax === 5000);
  t(tag + "status", d.status === "live" || d.status === "draft-pending");
  t(tag + "source is pinned or rotation", d.source === "pinned" || d.source === "rotation");
  t(tag + "pinned day has dayOverrides, rotation day has none of the content pins", d.source === "pinned" ? !!d.dayOverrides : !(d.dayOverrides && (d.dayOverrides.worldRush != null || d.dayOverrides.history != null || d.dayOverrides.sports != null)));
  const c = d.categories;
  t(tag + "five categories", c && Object.keys(c).sort().join() === "spotlight,thinkFast,timeWarp,wordNerd,worldRush");
  if (!c) continue;
  for (const [key, v] of Object.entries(c)) t(tag + key + " has a one-line summary", isStr(v.summary) && !/\n/.test(v.summary));
  // World Rush
  const w = c.worldRush;
  t(tag + "worldRush source/poolIndex", (w.source === "pinned" || w.source === "rotation") && Number.isInteger(w.poolIndex) && w.poolIndex >= 0);
  for (const lang of ["en", "es"]) {
    const pins = w[lang] && w[lang].pins;
    t(tag + "worldRush " + lang + " 2 pins with coordinates", Array.isArray(pins) && pins.length === 2 && pins.every(p => isStr(p.name) && num(p.lat) && num(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180));
  }
  // Time Warp
  const tw = c.timeWarp;
  t(tag + "timeWarp format", tw.format === "timeline-5" || tw.format === "two-timelines");
  t(tag + "timeWarp events have text and year", Array.isArray(tw.events) && tw.events.length === (tw.format === "timeline-5" ? 5 : 9) && tw.events.every(e => isStr(e.event) && Number.isInteger(e.year)));
  t(tag + "timeWarp en/es present", !!tw.en && !!tw.es);
  if (tw.format === "timeline-5") t(tag + "timeWarp years increase", tw.events.every((e, i) => i === 0 || tw.events[i - 1].year < e.year) && isStr(tw.theme));
  // Spotlight
  const s = c.spotlight;
  t(tag + "spotlight 3 questions in EN and ES", s.en.length === 3 && s.es.length === 3 && s.questions.length === 3);
  t(tag + "spotlight styles known", s.questions.every((q, i) => STYLES.has(q.style) && q.slot === i + 1 && isStr(q.subject) && q.type === s.en[i].type));
  t(tag + "spotlight distinctStyles flag is honest", s.distinctStyles === (new Set(s.questions.map(q => q.style)).size === 3));
  if (k >= "2026-12-09") t(tag + "spotlight uses 3 different clue styles (current rule)", s.distinctStyles === true);
  // Word Nerd
  const wn = c.wordNerd;
  t(tag + "wordNerd game", WORD.includes(wn.game) && ["flip", "bridge", "conn", "odd", "anag"].includes(wn.gameId) && !!wn.en && !!wn.es);
  t(tag + "wordNerd source/poolIndex", (wn.source === "pinned" || wn.source === "rotation") && Number.isInteger(wn.poolIndex) && wn.poolIndex >= 0);
  if (wn.gameId === "conn") t(tag + "clusters has 3 groups of 3 (EN and ES)", [wn.en, wn.es].every(x => x.groups.length === 3 && x.groups.every(g => g.words.length === 3 && isStr(g.name))));
  // Think Fast
  const tf = c.thinkFast;
  t(tag + "thinkFast format", ["part1+part2", "game-only", "pool-brain-benders"].includes(tf.format) && isStr(tf.slotName));
  if (tf.format === "part1+part2") {
    t(tag + "thinkFast part1 type, points and text", ["riddle", "sequence", "guesstimate"].includes(tf.part1.type) && tf.part1.points + tf.part2.points === 1000 && !!tf.part1.en && !!tf.part1.es && isStr(tf.part1.en.q));
    t(tag + "thinkFast part2 game", ["Memory Match", "Reaction Tap", "Path Recall", "Track the Dot"].includes(tf.part2.game));
  } else if (tf.format === "game-only") t(tag + "thinkFast game-only has a game", isStr(tf.part2.game) && tf.part2.points === 1000);
  else t(tag + "thinkFast pool has questions and index", Number.isInteger(tf.poolIndex) && tf.poolIndex >= 0 && tf.en.length === 2 && tf.es.length === 2);
}
// Pinned indexes agree with DAY_OVERRIDES in content.js (live days only; a draft day may sit on an unmerged branch).
const OV = {}; const win = { DAY_OVERRIDES: undefined }; (function () { const window = win; window.DAY_OVERRIDES = {}; eval(fs.readFileSync(path.join(__dirname, "..", "content.js"), "utf8").split("\n").filter(l => /^window\.DAY_OVERRIDES(\[|\s*=)/.test(l)).join("\n")); })();
for (const d of days.filter(x => x.status === "live" && x.source === "pinned")) {
  const o = win.DAY_OVERRIDES[d.date], c = d.categories;
  t(d.date + " pinned indexes match DAY_OVERRIDES", !!o && (o.worldRush == null || o.worldRush === c.worldRush.poolIndex) && (o.history == null || o.history === c.timeWarp.poolIndex) && (o.sports == null || o.sports === c.spotlight.poolIndex));
}
// Index
const idx = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8"));
t("index lists every day in order", idx.days.length === files.length && idx.days.every((x, i) => x.date === days[i].date && x.status === days[i].status && x.source === days[i].source));
t("index has a one-line summary per category", idx.days.every(x => ["worldRush", "timeWarp", "spotlight", "wordNerd", "thinkFast"].every(k => isStr(x.summary[k]))));
t("only the latest day may be draft-pending", days.filter(x => x.status !== "live").every(x => x.date === days[days.length - 1].date));
console.log(fail ? "archive.test: " + fail + " FAILED, " + pass + " passed" : "archive.test: all " + pass + " checks passed");
process.exit(fail ? 1 : 0);

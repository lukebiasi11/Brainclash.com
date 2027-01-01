/* Game Recap storage, gating, and labels. node tools/game-recap.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };

function mem() {
  const m = new Map();
  return {
    getItem: k => m.has(k) ? m.get(k) : null,
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: k => { m.delete(k); },
    _m: m
  };
}

function load(ls) {
  const sandbox = { console, localStorage: ls, location: { search: "" }, document: { getElementById() { return null; }, createElement() { return { append() {}, setAttribute() {} }; } } };
  sandbox.window = sandbox; sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "review.js"), "utf8"), sandbox, { filename: "review.js" });
  return sandbox.AnswerReview;
}

const ls = mem();
const R = load(ls);
t("label stays one English string", R.LABEL, "Game Recap");
const i18n = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
t("Spanish label is one string", i18n.includes('"Game Recap": "Resumen del juego"'), true);
t("old names are not used", /See How I Did|Review my answers|Mira cómo me fue/.test(fs.readFileSync(path.join(root, "app.js"), "utf8") + fs.readFileSync(path.join(root, "review.js"), "utf8") + i18n), false);

const session = { key: "2026-12-29", practice: false, recapMode: "daily", scores: [], details: [] };
R.begin(session);
R.note(session, { slot: 0, kind: "pin", i: 0, name: "Liberty Bell", guess: { lat: 40, lon: -75 }, km: 12, pts: 498 });
t("answers survive a fresh read", load(ls).load("2026-12-29", "daily").items[0].km, 12);
t("unfinished daily cannot open", R.canOpen("2026-12-29", "daily"), false);

ls.setItem("dg-2026-12-29", JSON.stringify({ key: "2026-12-29", scores: [500, 400, 300, 200, 100], details: [] }));
t("finished daily can open", R.canOpen("2026-12-29", "daily"), true);
session.scores = [500, 400, 300, 200, 100];
R.finish(session);
t("finish marks the log complete", R.load("2026-12-29", "daily").complete, true);

const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
const R2 = load(broken);
let threw = false;
try { R2.begin(session); R2.note(session, { slot: 1, kind: "timeline", i: 0 }); R2.finish(session); } catch (e) { threw = true; }
t("storage failure does not throw", threw, false);
t("storage failure still keeps answers in memory", R2.load("2026-12-29", "daily").items.length > 0, true);

const preview = { key: "2026-12-29", practice: true, recapMode: "preview", scores: [1, 2, 3, 4, 5], details: [] };
const ls3 = mem();
const R3 = load(ls3);
R3.begin(preview);
R3.note(preview, { slot: 3, kind: "bridge", i: 0, typed: "WEB", correct: "WEB", status: "right" });
t("preview stays closed before finish", R3.canOpen("2026-12-29", "preview"), false);
R3.finish(preview);
t("preview opens after finish", R3.canOpen("2026-12-29", "preview"), true);
t("preview answers do not use the daily key", ls3.getItem("dg-review:daily:2026-12-29"), null);

const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
t("index loads review before the app", index.indexOf("review.js?v=recap1") > 0 && index.indexOf("review.js?v=recap1") < index.indexOf("app.js?v=jan02a") && index.includes("review.css?v=recap2"), true);
t("app hooks never write the server", !/supabase|fetch\(/.test(fs.readFileSync(path.join(root, "review.js"), "utf8")), true);
t("popup Game Recap closes through the popup closer", /function openGameRecap\(from\) \{[\s\S]*closeResultsPopup\(\);[\s\S]*AnswerReview\.open/.test(app) && /closeResultsPopup = close;/.test(app) && /data-action": "see-results", onclick: \(\) => \{ close\(\); results\(\); \}/.test(app), true);
t("opening recap from the popup clears run effects", /if \(hadPopup\) \{[\s\S]*clearRunFx\(\);/.test(app), true);

console.log(fail ? "FAILED " + fail : "all " + pass + " passed");
process.exit(fail ? 1 : 0);

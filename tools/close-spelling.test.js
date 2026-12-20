/* Close-spelling autocorrect for typed names and words.
   node tools/close-spelling.test.js */
const A = require("../answers.js");
const fs = require("fs"), path = require("path"), vm = require("vm");
let bad = 0;
const t = (name, got, exp) => { if (got !== exp) { bad++; console.log("FAIL", name, "->", got, "expected", exp); } };

function load(file, key) {
  const w = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), { window: w });
  return w[key];
}
function revealOpts(q) {
  const parts = A.splitAccept(q.accept || []);
  return { aliases: parts.aliases, given: [].concat(parts.given, q.given || [], q.exactOnly || []), exactOnly: q.exactOnly, q: q.prompt || q.q || "", person: q.person, wrong: q.wrong };
}

const en = load("content.js", "CONTENT").sports;
const es = load("content.es.js", "CONTENT_ES").sports;
const day = en.findIndex(d => Array.isArray(d) && d[2] && d[2].answer === "Matthew McConaughey");
t("sunday spotlight day found", day >= 0, true);
const q2 = en[day][1], q3 = en[day][2];
const q2es = Object.assign({}, q2, es[day][1] || {});
const q3es = Object.assign({}, q3, es[day][2] || {});
t("locked Q2 answer unchanged", q2.answer, "Jimmy Butler");
t("locked Q3 answer unchanged", q3.answer, "Matthew McConaughey");
t("locked Q3 accept list unchanged", q3.accept.join("|"), "Matthew McConaughey|McConaughey|Matthew McConaughy|Matthew Mcconaughey|Matthew McConnaughey|Matthew McConaghey|Matthew Mcconaughy|Matthew McConnaughy");

[["en", q2, q3], ["es", q2es, q3es]].forEach(([lang, b, m]) => {
  A.setLang(lang);
  const o2 = revealOpts(b), o3 = revealOpts(m);
  ["McCaughnhey", "Matthew McCaughnhey", "McCaughney", "Matthew McCaughney", "McCaughnay", "Matthew McCaughnhy", "mccounahey", "McCounahey", "Matthew McCounahey"].forEach(s =>
    t(lang + " McConaughey accepts " + s, A.checkAnswer(s, [m.answer], o3), true));
  ["mccounahey", "McCounahey", "Matthew McCounahey", "McCaughnhey"].forEach(s => {
    const hit = A.matchAnswer(s, [m.answer], o3);
    t(lang + " suggests correction for " + s, hit.ok && hit.corrected && hit.canonical === "Matthew McConaughey", true);
  });
  ["Jimmie Butler", "Jimy Butler", "Jimmy Butlr", "Jimmy Buter"].forEach(s =>
    t(lang + " Butler accepts " + s, A.checkAnswer(s, [b.answer], o2), true));
  ["Matthew Perry", "Brad Pitt", "Owen Wilson", "Matthew McCarthy", "McCarthy", "McCain", "Matthew", ""].forEach(s =>
    t(lang + " McConaughey rejects " + JSON.stringify(s), A.checkAnswer(s, [m.answer], o3), false));
  ["Jayson Tatum", "Bam Adebayo", "Jimmy Buckets", "Jimmie", ""].forEach(s =>
    t(lang + " Butler rejects " + JSON.stringify(s), A.checkAnswer(s, [b.answer], o2), false));
  const hit = A.matchAnswer("Matthew McCaughnhey", [m.answer], o3);
  t(lang + " corrected flag", hit.ok && hit.corrected && hit.canonical === "Matthew McConaughey", true);
  t(lang + " exact spelling is not marked corrected", A.matchAnswer("Matthew McConaughey", [m.answer], o3).corrected, false);
});
A.setLang("en");

[["Iran", ["Iraq"]], ["Iraq", ["Iran"]], ["Austria", ["Australia"]], ["Slovakia", ["Slovenia"]], ["Niger", ["Nigeria"]], ["Home", ["Rome"]]].forEach(([i, a]) =>
  t("near miss stays rejected " + i, A.checkAnswer(i, a, {}), false));
t("number stays exact", A.checkAnswer("101", ["100"], {}), false);
t("listed wrong Tony Romeo stays rejected", A.checkAnswer("Tony Romeo", ["Tony Romo"], { aliases: ["Romo"], wrong: ["Tony Romeo", "Romeo"], q: "Who?", person: true }), false);
t("bobby bonds stays rejected", A.checkAnswer("Bobby Bonds", ["Barry Bonds", "Bonds"], { wrong: ["bobby bonds"], person: true, q: "Who?" }), false);

const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
t("unscramble still uses flipAccept", /flipAccept\(w, guess, dict\)/.test(app), true);
t("anagram rush is not routed through checkAnswer", !/function anagramRush[\s\S]{0,2500}checkAnswer/.test(app), true);
t("preview q=2 and q=3 are preview-only", /PREVIEW_KEY && session.previewOnly === 3 && \/\[\?&\]q=\[23\]\\b\//.test(app), true);
t("close spelling asks before lock-in", /function offerSpelling\(/.test(app) && /Confirm and lock in/.test(app) && /Keep my spelling/.test(app), true);
t("reveal does not lock a close spelling until confirm", /if \(hit\.suggest\) \{/.test(app), true);
t("typed questions use suggestSpelling", /suggestSpelling/.test(app) && /function typedSuggestion\(/.test(app), true);
t("confirm buttons stack so the label stays on one line", /class: "btn primary big"/.test(app) && /Confirm and lock in/.test(app), true);
["mccounahey", "McCounahey", "Matthew McCounahey"].forEach(s => t("recognized " + s, A.checkAnswer(s, ["Matthew McConaughey"], { aliases: q3.accept, wrong: q3.wrong, q: q3.prompt }), true));
["Matthew Perry", "McCarthy", "McCain", "Brad Pitt"].forEach(s => t("no suggestion for " + s, A.checkAnswer(s, ["Matthew McConaughey"], { aliases: q3.accept, wrong: q3.wrong, q: q3.prompt }), false));
t("Iraq is not suggested for Iran", A.checkAnswer("Iraq", ["Iran"], {}), false);
t("Australia is not suggested for Austria", A.checkAnswer("Australia", ["Austria"], {}), false);

const o3s = revealOpts(q3), o2s = revealOpts(q2);
[["woody harleson", "Woody Harrelson"], ["Woody Harleson", "Woody Harrelson"], ["wody harrelson", "Woody Harrelson"], ["harleson", "Woody Harrelson"], ["brad pit", "Brad Pitt"]].forEach(([typed, name]) => {
  const hit = A.suggestSpelling(typed, [q3.answer], o3s);
  t("wrong-name spelling suggests " + typed, hit.suggest && hit.canonical === name && hit.ok === false, true);
  t("confirming " + name + " is not McConaughey", A.checkAnswer(name, [q3.answer], o3s), false);
});
["mccounahey", "McCaughnhey", "Matthew McCounahey"].forEach(s => {
  const hit = A.suggestSpelling(s, [q3.answer], o3s);
  t("correct-name spelling still suggests McConaughey for " + s, hit.suggest && hit.ok && hit.canonical === "Matthew McConaughey", true);
});
t("Jimmie Butler still suggests Jimmy Butler", (() => { const hit = A.suggestSpelling("Jimmie Butler", [q2.answer], o2s); return hit.suggest && hit.ok && hit.canonical === "Jimmy Butler"; })(), true);
const springDay = en.findIndex(d => Array.isArray(d) && d[2] && d[2].answer === "Bruce Springsteen");
const spring = en[springDay][2];
t("Bruce Springstien still suggests Bruce Springsteen", (() => { const hit = A.suggestSpelling("Bruce Springstien", [spring.answer], revealOpts(spring)); return hit.suggest && hit.ok && hit.canonical === "Bruce Springsteen"; })(), true);
["woody harrelson", "Matthew Perry", "Brad Pitt", "Matthew", "asdf qwerty", "qzxq qzxq"].forEach(s =>
  t("no spelling popup for " + JSON.stringify(s), A.suggestSpelling(s, [q3.answer], o3s).suggest, false));
t("map riddle does not suggest a person for gibberish", A.suggestSpelling("asdf qwerty", ["a map"], { q: "What am I?" }).suggest, false);
t("a misspelled name on another fill-in still suggests that person", (() => {
  const hit = A.suggestSpelling("woody harleson", ["a map"], { q: "What am I?" });
  return hit.suggest && hit.canonical === "Woody Harrelson" && hit.ok === false;
})(), true);

console.log(bad ? bad + " failures" : "close-spelling.test.js: all pass");
process.exit(bad ? 1 : 0);

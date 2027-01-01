// node tools/champ-preview.test.js
// Yesterday's #1 preview: design links, shared public rank, filler and tester limits.
const fs = require("fs");
const path = require("path");
const Champ = require("../champ-preview.js");

let bad = 0;
function t(name, ok, detail) {
  if (ok) console.log("ok", name);
  else { bad++; console.log("FAIL", name, detail == null ? "" : detail); }
}

const index = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
t("index loads the champion script and styles", index.includes("champ-preview.js?v=champ5") && index.includes("champ-preview.css?v=champ5"));
t("finale win line is the card headline, not the date pill", (() => { const js = fs.readFileSync(path.join(__dirname, "..", "champ-preview.js"), "utf8"); const css = fs.readFileSync(path.join(__dirname, "..", "champ-preview.css"), "utf8"); return js.includes("champ-finale-win") && !/finale \? finale\.line/.test(js) && /\.champ-finale-win\{[^}]*font:800 26px/.test(css); })());
t("Jan 1 finale copy is only for the Dec 31 winner day", Champ.finale2026("2027-01-01") === true && Champ.finale2026("2027-01-02") === false && Champ.finale2026("2026-12-31") === false);
t("English finale lines name the last 2026 Daily Dose", Champ.finaleCopy("2027-01-01").line === "You won the last Daily Dose of 2026!" && Champ.finaleCopy("2027-01-01").title === "Champion of the final Clash of 2026" && Champ.finaleCopy("2026-12-31") === null);
t("finale copy stays off for every day except Jan 1 2027", ["2026-12-31", "2027-01-02", "2027-12-31"].every(day => Champ.finaleCopy(day) === null));
t("golden recognition stays off on Dec 20 and starts on Dec 21", Champ.liveOn("2026-12-20") === false && Champ.liveOn("2026-12-21") === true && Champ.liveOn("2026-12-22") === true);
t("golden preview includes crown art for the home brains", fs.readFileSync(path.join(__dirname, "..", "champ-preview.js"), "utf8").includes("champ-crown.svg") && fs.existsSync(path.join(__dirname, "..", "assets", "champ-crown.svg")));
t("preview script loads after app.js", index.indexOf("champ-preview.js") > index.indexOf("app.js?v="));
t("live cache tags stay on the merged main versions", index.includes("app.js?v=jan02a") && index.includes("answers.js?v=jan01a") && index.includes("leaderboard.js?v=fillname2") && index.includes("i18n.js?v=dec31b"));
t("autocorrect confirmation from main stays in the game", fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8").includes("Confirm and lock in") && fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8").includes("Keep my spelling"));

t("each design has its own preview parameter", ["popup", "banner", "gold", "crown", "ribbon", "ideas"].every(id => Champ.ideaFromSearch("?champ=" + id) === id));
t("a normal visit has no champ design", Champ.ideaFromSearch("") === "" && Champ.ideaFromSearch("?lang=es") === "");
t("yesterday of Dec 20 is Dec 19", Champ.yesterdayKey("2026-12-20") === "2026-12-19");
t("yesterday crosses a month", Champ.yesterdayKey("2026-12-01") === "2026-11-30");

const token = "2d275f78-90d0-4b70-915c-8721e6c3e617";
const other = "8d3f7439-f172-4270-bd93-76d08ab8460e";
function board(rows, me) {
  return { ok: true, served: true, rows: rows, me: me };
}
const firstRows = [
  { rank: 1, name: "Ian", score: 3897, token: token },
  { rank: 2, name: "vinnie", score: 3853, token: other }
];
t("the returning player whose score is first is yesterday's #1", Champ.wasYesterdayFirst(board(firstRows, { found: true, token: token, score: 3897, rank: 1 }), token) === true);
t("a lower score is not #1", Champ.wasYesterdayFirst(board(firstRows, { found: true, token: other, score: 3853, rank: 2 }), other) === false);
t("a missing player is not #1", Champ.wasYesterdayFirst(board(firstRows, { found: false }), token) === false);
t("a token mismatch is not #1", Champ.wasYesterdayFirst(board(firstRows, { found: true, token: other, score: 3897 }), token) === false);

const tied = [
  { rank: 1, name: "Ann", score: 4000, token: token },
  { rank: 1, name: "Bea", score: 4000, token: other }
];
t("a shared first-place score still counts as #1", Champ.wasYesterdayFirst(board(tied, { found: true, token: other, score: 4000, rank: 2 }), other) === true);

const fillerAhead = [
  { rank: 1, name: "Mo Hassan", score: 3867, token: other },
  { rank: 2, name: "Real", score: 3800, token: token }
];
t("a seeded filler ahead of the player means that player was not public #1", Champ.wasYesterdayFirst(board(fillerAhead, { found: true, token: token, score: 3800, real_rank: 1 }), token) === false);
t("a filler token that the server does not find is not treated as the returning winner", Champ.wasYesterdayFirst(board(fillerAhead, { found: false }), other) === false);

if (bad) {
  console.log(bad + " failed");
  process.exit(1);
}
console.log("champ-preview.test.js: all pass");

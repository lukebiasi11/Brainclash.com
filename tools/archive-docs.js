#!/usr/bin/env node
/* Regenerates the two data-driven blocks in docs/current-format.md from archive/days/*.json:
   RECENT (last 10 days run log) and USED (every Time Warp event, Spotlight subject and World Rush pin, "don't repeat").
   Usage: node tools/archive-docs.js   (rewrites the text between the <!-- X:START --> and <!-- X:END --> markers) */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const dir = path.join(root, "archive", "days");
const days = fs.readdirSync(dir).filter(n => n.endsWith(".json")).sort().map(n => JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")));
const esc = s => String(s == null ? "" : s).replace(/\|/g, "/").replace(/\s+/g, " ").trim();
const md = (name, body) => "<!-- " + name + ":START -->\n" + body.trim() + "\n<!-- " + name + ":END -->";
const recent = days.slice(-10);
let r = "| Day | Status | Spotlight styles (Q1 / Q2 / Q3) | Word Nerd | Think Fast part 1 | Think Fast part 2 | Time Warp theme |\n|---|---|---|---|---|---|---|\n";
for (const d of recent) {
  const c = d.categories, tf = c.thinkFast;
  r += "| " + d.date.slice(5) + " | " + d.status + " | " + c.spotlight.questions.map(q => q.style).join(" / ") + " | " + c.wordNerd.game + " | " + (tf.part1 ? tf.part1.type : "-") + " | " + (tf.part2 ? tf.part2.game : "pool") + " | " + esc(c.timeWarp.theme) + " |\n";
}
let u = "";
u += "### Used Time Warp events (" + days.reduce((n, d) => n + d.categories.timeWarp.events.length, 0) + ")\n\nFormat: date, year of the event, event. Never reuse an event, or a near-duplicate of one.\n\n";
for (const d of days) {
  u += "- **" + d.date + "**" + (d.status !== "live" ? " (draft-pending)" : "") + (d.categories.timeWarp.theme ? " — " + esc(d.categories.timeWarp.theme) : "") + ": " + d.categories.timeWarp.events.map(e => esc(e.event) + " (" + e.year + ")").join("; ") + "\n";
}
u += "\n### Used Spotlight subjects (" + days.reduce((n, d) => n + d.categories.spotlight.questions.length, 0) + " questions)\n\nFormat: date, then style: subject. For a reveal ladder or career path the subject is the person; for other styles it is the question stem. Do not reuse a person.\n\n";
for (const d of days) u += "- **" + d.date + "**" + (d.status !== "live" ? " (draft-pending)" : "") + ": " + d.categories.spotlight.questions.map(q => q.style + ": " + esc(q.subject)).join(" | ") + "\n";
u += "\n### Used World Rush pins (" + days.reduce((n, d) => n + d.categories.worldRush.en.pins.length, 0) + ")\n\nFormat: date, then each pin with its coordinates. Never reuse a pin or pick a place within about 300 km of one already used.\n\n";
for (const d of days) u += "- **" + d.date + "**" + (d.status !== "live" ? " (draft-pending)" : "") + ": " + d.categories.worldRush.en.pins.map(p => esc(p.name) + " (" + p.lat + ", " + p.lon + ")").join("; ") + "\n";
const file = path.join(root, "docs", "current-format.md");
let doc = fs.readFileSync(file, "utf8");
const swap = (name, body) => { const re = new RegExp("<!-- " + name + ":START -->[\\s\\S]*?<!-- " + name + ":END -->"); if (!re.test(doc)) throw Error("marker " + name + " missing"); doc = doc.replace(re, () => md(name, body)); };
swap("RECENT", r); swap("USED", u);
fs.writeFileSync(file, doc);
console.log("updated docs/current-format.md with " + days.length + " days");

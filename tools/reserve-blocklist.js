/* Topics the reserve bank (and therefore the fallback) must never pick. Luke, Dec 14, 2026.
   Each group is { label, why, terms }: terms are matched (after the same lower-case / accent-free / letters-and-digits-only normalisation as
   fallback-day.js) against all the wording of a reserve item, EN and ES, including its Spotlight subject list. tools/reserve-build.js copies this
   into reserve-used.js (RESERVE_USED.block), so a day cannot be built from an item that mentions any of these.
   why: "used" (already ran, so it is in the archive or an older day), "rejected" (Luke said no), "never" (Luke's permanent no),
        "dec16-draft" (in the Dec 16 draft, PR #227, so the reserve avoids it). Add to this file, then run tools/reserve-build.js. */
const groups = [
  // ---- already used ----
  { label: "Princess Diana", why: "used", terms: ["princess diana", "princesa diana", "diana princess of wales", "lady di"] },
  { label: "Facebook launch", why: "used", terms: ["facebook", "zuckerberg"] },
  { label: "First iPhone / iPod", why: "used", terms: ["iphone", "iphones", "ipod", "ipods"] },
  { label: "Brexit", why: "used", terms: ["brexit", "leave the european union", "leave the eu", "salir de la union europea"] },
  { label: "COVID", why: "used", terms: ["covid", "coronavirus", "pandemic", "pandemia", "lockdown", "confinamiento"] },
  { label: "Hurricane Katrina", why: "used", terms: ["katrina"] },
  { label: "bin Laden", why: "used", terms: ["bin laden", "osama"] },
  { label: "ChatGPT", why: "used", terms: ["chatgpt", "openai"] },
  { label: "Cubs World Series", why: "used", terms: ["chicago cubs", "cubs win", "cubs world series", "108 year"] },
  { label: "Pokemon GO", why: "used", terms: ["pokemon"] },
  { label: "Deep Blue", why: "used", terms: ["deep blue", "kasparov"] },
  { label: "Pope Francis", why: "used", terms: ["pope francis", "papa francisco"] },
  { label: "Royal weddings", why: "used", terms: ["royal wedding", "royal weddings", "boda real", "bodas reales", "prince william marries", "kate middleton", "prince harry marries"] },
  { label: "Obama inauguration", why: "used", terms: ["obama", "inauguration", "investidura"] },
  { label: "Y2K / the millennium", why: "used", terms: ["y2k", "millennium bug", "millennium", "milenio", "new years eve 1999", "year 2000 bug"] },
  { label: "Florida recount", why: "used", terms: ["recount", "recuento", "bush v gore", "hanging chad", "bush vs gore"] },
  { label: "Beijing Olympics", why: "used", terms: ["beijing", "pekin"] },
  { label: "Chilean miners", why: "used", terms: ["chilean miner", "chilean miners", "chile miner", "chile miners", "mineros chilenos", "copiapo", "33 miners", "33 trapped"] },
  { label: "2017 solar eclipse", why: "used", terms: ["eclipse", "eclipses", "eclipsed"] },
  { label: "Brady's seventh Super Bowl", why: "used", terms: ["tom brady", "brady", "bradys"] },
  { label: "Thai cave rescue", why: "used", terms: ["thai cave", "thailand cave", "tham luang", "wild boars", "cueva de tailandia", "cueva tailandesa"] },
  { label: "YouTube", why: "used", terms: ["youtube", "you tube"] },
  { label: "Gadgets / tech theme", why: "used", terms: ["gadget", "gadgets", "tech", "technology", "tecnologia", "aparato", "aparatos"] },
  // ---- rejected by Luke ----
  { label: "Notre-Dame fire", why: "rejected", terms: ["notre dame"] },
  { label: "Queen Elizabeth II's death", why: "rejected", terms: ["queen elizabeth", "elizabeth ii", "reina isabel", "isabel ii"] },
  { label: "Memes", why: "rejected", terms: ["meme", "memes"] },
  { label: "Ever Given", why: "rejected", terms: ["ever given", "suez canal", "canal de suez"] },
  { label: "Titan submersible", why: "rejected", terms: ["titan sub", "oceangate", "titan submersible", "sumergible titan"] },
  { label: "Concorde", why: "rejected", terms: ["concorde"] },
  { label: "Harry & Meghan", why: "rejected", terms: ["meghan", "duke of sussex", "duchess of sussex", "prince harry", "principe harry"] },
  { label: "Sabrina Carpenter", why: "rejected", terms: ["sabrina carpenter"] },
  { label: "Victoria Falls", why: "rejected", terms: ["victoria falls", "cataratas victoria"] },
  { label: "Teotihuacan", why: "rejected", terms: ["teotihuacan", "teotihuacán"] },
  // ---- never ----
  { label: "Berlin Wall", why: "never", terms: ["berlin wall", "muro de berlin"] },
  { label: "Lehman Brothers", why: "never", terms: ["lehman"] },
  { label: "Nelson Mandela", why: "never", terms: ["mandela"] },
  // ---- already in the Dec 16 draft (PR #227) ----
  { label: "Yellowstone", why: "dec16-draft", terms: ["yellowstone"] },
  { label: "Uluru", why: "dec16-draft", terms: ["uluru", "ayers rock"] },
  { label: "Euro banknotes and coins (2002)", why: "dec16-draft", terms: ["euro banknote", "euro banknotes", "euro coin", "euro coins", "euro enters", "euro notes", "billetes y monedas de euro", "billetes de euro", "monedas de euro", "euro cash"] },
  { label: "BP oil spill", why: "dec16-draft", terms: ["bp oil", "deepwater horizon", "bp spill", "derrame de petroleo de bp", "oil spill", "derrame de petroleo"] },
  { label: "Hurricane Sandy", why: "dec16-draft", terms: ["hurricane sandy", "superstorm sandy", "huracan sandy", "supertormenta sandy"] },
  { label: "Ice Bucket Challenge", why: "dec16-draft", terms: ["ice bucket", "reto del balde"] },
  { label: "Biden 2020", why: "dec16-draft", terms: ["biden"] },
  { label: "Kendrick Lamar", why: "dec16-draft", terms: ["kendrick"] },
  { label: "Saquon Barkley", why: "dec16-draft", terms: ["saquon", "barkley"] },
  { label: "Daniel Radcliffe / Harry Potter", why: "dec16-draft", terms: ["radcliffe", "harry potter"] },
  { label: "Millie Bobby Brown", why: "dec16-draft", terms: ["millie bobby"] },
  { label: "Hugh Jackman / Wolverine", why: "dec16-draft", terms: ["jackman", "wolverine"] },
  { label: "Jason Momoa / Aquaman", why: "dec16-draft", terms: ["momoa", "aquaman"] },
  { label: "The echo riddle", why: "dec16-draft", terms: ["speak without a mouth", "hablo sin boca"] },
  { label: "Louisville and Croatia (Dec 16 pins)", why: "dec16-draft", terms: ["louisville", "dubrovnik", "croatia", "croacia"] }
];
// Places already used (or in the Dec 16 draft / rejected) as World Rush pins: [lat, lon, name]. The fallback skips any pin within 25 km of one (the same site). There is no wider distance rule against old pins.
const pins = [
  [44.428, -110.5885, "Yellowstone National Park, USA"],
  [-25.3444, 131.0369, "Uluru, Australia"],
  [-17.9243, 25.8572, "Victoria Falls, Zambia/Zimbabwe"],
  [38.2527, -85.7585, "Louisville, Kentucky, USA"],
  [42.6507, 18.0944, "Dubrovnik, Croatia"],
  [19.69228, -98.8435, "Teotihuacan, Mexico"]
];
// Think Fast part 1 wording already used (normalised by the build).
const thinkQ = ["I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?"];
module.exports = { groups, pins, thinkQ };

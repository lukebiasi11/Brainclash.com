/* Daily Gauntlet — lenient typed-answer checking (shared by app.js and tools/answers.test.js).
   checkAnswer(input, answers, { aliases, wrong, noSurname, person, q, given, exactOnly }) -> true/false
   matchAnswer(...) -> { ok, corrected, canonical } so a close spelling can show the official answer.
   Order: explicit answer/alias -> listed wrong -> unit-aware number -> nickname/surname -> typo / close spelling (never toward a wrong).
   - answers : accepted spellings from content.js (unchanged format)
   - aliases : OPTIONAL extra accepted spellings (nicknames, abbreviations, other languages)
   - wrong   : OPTIONAL known wrong answers / MC options; typo tolerance never lands on these
   Close spelling (Dec 20): keep the Damerau-Levenshtein band, also compare the un-nicknamed spelling,
   and for names/words of 8+ letters fold augh/ough/aug, silent gh, and ey/ay/ie endings before measuring.
   Names of 10+ letters may be 3 edits away (mccounahey for McConaughey). The game asks the player to confirm
   a corrected spelling before it locks in.
   suggestSpelling(...) also offers a correctly spelled real name when the typed first and/or last name is close,
   including a wrong person (woody harleson -> Woody Harrelson). Confirming that name is judged as that person. */
(function (root) {
  "use strict";
  const ARTICLE = /^(the|a|an|el|la|los|las) /;  // nov2es: Spanish articles too (applied to input AND answers, after accents are stripped)
  const SMALL = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, million: 1e6, half: 0.5, dozen: 12 };
  // First-name nicknames -> canonical name (applied to the FIRST word only).
  const NICK = { mike: "michael", mick: "michael", bill: "william", will: "william", billy: "william", bob: "robert", rob: "robert", bobby: "robert", bert: "robert",
    tom: "thomas", tommy: "thomas", jim: "james", jimmy: "james", joe: "joseph", joey: "joseph", dave: "david", dan: "daniel", danny: "daniel",
    chris: "christopher", matt: "matthew", nick: "nicholas", tony: "anthony", steve: "steven", stephen: "steven", rick: "richard", dick: "richard",
    rich: "richard", ed: "edward", eddie: "edward", ted: "edward", ken: "kenneth", larry: "lawrence", pete: "peter", sam: "samuel", ben: "benjamin",
    alex: "alexander", andy: "andrew", drew: "andrew", greg: "gregory", jeff: "jeffrey", jon: "jonathan", tim: "timothy", charlie: "charles", chuck: "charles",
    hank: "henry", harry: "henry", jack: "john", johnny: "john", fred: "frederick", liz: "elizabeth", beth: "elizabeth", kate: "katherine", katie: "katherine",
    jen: "jennifer", jenny: "jennifer", sue: "susan", patty: "patricia", pat: "patrick", peggy: "margaret", maggie: "margaret", meg: "margaret", abby: "abigail" };

  // Surnames too ambiguous to accept on their own, even if content lists them.
  const AMBIGUOUS_SURNAMES = new Set(["ronaldo", "james", "bonds", "payton", "schumacher", "gore", "ali",
    "williams", "johnson", "smith", "jones", "brown", "davis", "jackson", "manning", "griffey", "ripken", "watt", "harrison", "curry", "joyner"]);
  // First words that signal a place/team, not a person ("New York" must not accept "york").
  const NOT_A_FIRST_NAME = new Set(["new", "san", "los", "las", "st", "saint", "fort", "north", "south", "east", "west", "united", "real", "el", "la", "le", "de", "port", "mount", "lake", "great", "old", "upper", "lower", "central", "golden", "green", "red", "blue", "white", "black", "kansas", "tampa", "green", "dallas", "boston", "chicago", "miami", "denver", "houston", "seattle", "atlanta", "detroit"]);
  // Unicode vulgar fractions -> " a/b" so "7½" = "7 1/2" = "7.5".
  const VULGAR = { "½": "1/2", "¼": "1/4", "¾": "3/4", "⅓": "1/3", "⅔": "2/3", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8", "⅕": "1/5" };
  function norm(s) {
    s = String(s == null ? "" : s).replace(/[½¼¾⅓⅔⅛⅜⅝⅞⅕]/g, c => " " + VULGAR[c] + " ").replace(/\u2044/g, "/").replace(/¢/g, " cents").replace(/(\d),(?=\d{3}\b)/g, "$1").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/&/g, " and ").replace(/['’`]/g, "")
      // Keep a leading minus sign on numbers ("-20", "−20", "-$20", "minus 20", "negative 20") as \u0001 through the
      // punctuation strip, then restore it as "-". Dashes inside words/ranges ("1990-95", "jean-luc") still become spaces.
      .replace(/(^|[\s($])(?:[-−–]|(?:minus|negative) )\s?(?=\$?\s?\.?\d|(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|half|dozen)\b)/gi, "$1\u0001")
      // dec9c: remember a leading "a-"/"an-" hyphen (e.g. "A-Rod") as \u0002 before punctuation becomes spaces.
      .replace(/^(a|an)[-\u2010-\u2015\u2212](?=[a-z])/, "$1\u0002")
      .replace(/[^a-z0-9$.%/ \u0001\u0002]+/g, " ")     // keep $ . % / for numbers and fractions; \u0002 = glued leading a- hyphen
      .replace(/(^|\s)\.(?!\d)|\.(?=\s|$)/g, " ")   // drop sentence dots, keep ".05"
      .replace(/\s+/g, " ").trim();
    // dec9c: a leading "a"/"an" joined by a hyphen to a letter-word ("A-Rod") is part of that token, not the article
    // "a", so glue the hyphen away ("arod") instead of dropping the leading "a". Only the very first token counts, so
    // "the a-team" -> "a team" is unchanged. Spaced "a rod" still drops the article (handled by articleVariants below).
    const hyp = s.replace(/^(a|an)\u0002(?=[a-z])/, "$1");
    return (hyp !== s ? hyp : s.replace(ARTICLE, "")).replace(/\u0001\s?/g, "-").replace(/\$-/g, "-$");
  }
  const isLeadHyphenToken = x => /^(a|an)[-\u2010-\u2015\u2212](?=[a-z])/i.test(String(x == null ? "" : x).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim());
  // dec9c: glued form of a string that is "a"/"an" + space/hyphen + ONE word ("a rod" -> "arod", "A-Rod" -> "arod").
  function articleVariants(raw) {
    const t = String(raw == null ? "" : raw).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’`]/g, "").replace(/\s+/g, " ").trim();
    const m = t.match(/^(a|an)[\s\-\u2010-\u2015\u2212]([a-z0-9]+)$/);
    return m ? [m[1] + m[2]] : [];
  }
  // Unit-aware quantity: { n, money, unit } where unit is "usd" ($ / dollar(s) / bucks / usd), "cents", or null (bare).
  // nov3f: Spanish only — "5.050" / "1.234.567" are thousands groups (dots), so 5.050 = 5050. English unchanged.
  let LANG = (typeof window !== "undefined" && window.I18N && window.I18N.LANG) || "en";
  function numText(raw) {
    if (LANG !== "es") return norm(raw).replace(/,/g, "");
    // nov3g (es): dot thousands groups ("5.050" = 5050), then comma + 1-2 digits is a decimal ("3,5" = 3.5, "1.234,5" = 1234.5),
    // done on the raw text before norm() turns commas into spaces; then Spanish number/unit words → the English ones parsed below.
    const pre = String(raw == null ? "" : raw).replace(/(^|[^\d.])(\d{1,3}(?:\.\d{3})+)(?![\d.])/g, (m, p, g) => p + g.replace(/\./g, ""))
      .replace(/(\d),(\d{1,2})(?![\d])/g, "$1.$2");
    return norm(pre).replace(/,/g, "").replace(/\bpor ciento\b/g, "percent").replace(/\bdolar(es)?\b/g, "dollars").replace(/\bcentavos?\b/g, "cents")
      .replace(/\bmillon(es)?\b/g, "million").replace(/\bmil\b/g, "thousand");
  }
  // Money values are in DOLLARS: "$5" = 5, "5 cents" = 0.05. The unit is read from the raw text, never stripped first.
  function parseQty(raw) {
    const s = numText(raw);
    const unit = /^-?\$|\$$|(dollars?|bucks|usd)$/.test(s) ? "usd" : (/(cents?|c)$/.test(s) && !/percent$/.test(s)) ? "cents" : null;
    const n = parseNum(raw);
    return n === null ? null : { n, money: unit !== null, unit };
  }
  // Returns a number (fractions and mixed numbers evaluated: "2/15", "7 1/2"), or null.
  function parseNum(raw) {
    let s = numText(raw);
    const neg = /^-/.test(s); if (neg) s = s.slice(1);   // sign kept by norm(): "-20", "minus 20", "negative twenty"
    const v = parseUnsigned(s);
    return v === null ? null : neg ? -v : v;
  }
  function parseUnsigned(s) {
    let m = s.match(/^(?:(\d+) )?(\d+) ?\/ ?(\d+)$/);
    if (m) return +m[3] ? (+(m[1] || 0)) + m[2] / m[3] : null;
    let scale = 1;
    if (/(\d|\b(?!per)[a-z]+) ?(cents?|c|¢)$/.test(s) && !/percent$/.test(s)) { scale = 0.01; s = s.replace(/ ?(cents?|c|¢)$/, ""); }
    s = s.replace(/ ?(percent|per cent|%)$/, "").replace(/ ?(dollars?|bucks|usd|\$)$/, "").replace(/^\$ ?/, "").trim();
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return +s * scale;
    const w = s.replace(/-/g, " ").replace(/ and /g, " ").split(" ").filter(Boolean);
    if (!w.length || !w.every(x => x in SMALL)) return null;
    let total = 0, cur = 0;
    for (const x of w) { const v = SMALL[x]; if (v === 100) cur = (cur || 1) * 100; else if (v >= 1000) { total += (cur || 1) * v; cur = 0; } else cur += v; }
    return (total + cur) * scale;
  }
  const numEq = (a, b) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-9;
  // A3: typo leniency for spelled-out number words. 4+ letters: 1 edit; <=3 letters: only an adjacent swap.
  // A typo must resolve to exactly ONE number word (by value), else it is left alone.
  function fuzzyNumWord(x) {
    if (x in SMALL || !/^[a-z]+$/.test(x) || x.length < 3) return x;
    const hits = new Set();
    for (const k of Object.keys(SMALL)) {
      if (k.length < 3) continue;
      const d = dl(x, k);
      const ok = x.length <= 3 || k.length <= 3 ? (d === 1 && x.length === k.length && [...x].sort().join("") === [...k].sort().join("")) : d <= 1;
      if (ok) hits.add(k);
    }
    return hits.size === 1 ? [...hits][0] : x;
  }
  const fuzzyNumText = s => { const t = norm(s).split(" "), f = t.map(fuzzyNumWord); return f.some((w, i) => w !== t[i]) ? f.join(" ") : s; };
  // Optimal-string-alignment Damerau–Levenshtein.
  function dl(a, b) {
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const allowed = len => len <= 3 ? 0 : len <= 7 ? 1 : 2;
  // Long-name fold: McCaughnhey / McCaughney land 1 edit from McConaughey after augh→o and ey→y.
  function spellFold(s) {
    s = String(s || "").toLowerCase().replace(/[^a-z]/g, "");
    if (!s) return "";
    s = s.replace(/^mac/, "mc");
    s = s.replace(/augh/g, "o").replace(/ough/g, "o").replace(/aug/g, "o");
    s = s.replace(/gh/g, "").replace(/ph/g, "f").replace(/ck/g, "k");
    return s.replace(/(ey|ay|ie)$/g, "y");
  }
  // Distance if `a` is a close spelling of `b`, else Infinity. Short-word first-letter and nearMiss guards stay.
  function closeDist(a, b) {
    if (!a || !b) return Infinity;
    if (a === b) return 0;
    if (a[0] !== b[0] && Math.min(a.length, b.length) < 6) return Infinity;
    const dist = dl(a, b);
    if (dist <= allowed(Math.min(a.length, b.length)) && !nearMiss(a, b)) return dist;
    // Long names of 10+ letters: 3 edits still counts as close (mccounahey → mcconaughey).
    // Shorter names keep the tighter band so McCarthy and McCain stay distinct.
    if (Math.min(a.length, b.length) >= 10 && Math.abs(a.length - b.length) <= 2 && a[0] === b[0] && dist <= 3 && !nearMiss(a, b)) return dist;
    // Phonetic fold is only for long names whose spelling actually changed under the fold
    // (augh/ough/gh/ey). nearMiss stays on the raw strings so Slovakia/Slovenia stay distinct.
    if (Math.min(a.length, b.length) >= 8 && Math.abs(a.length - b.length) <= 2 && a[0] === b[0]) {
      const fa = spellFold(a), fb = spellFold(b);
      if (fa && fb && fa[0] === fb[0] && (fa !== a || fb !== b)) {
        const fd = dl(fa, fb);
        if (fd <= 1) return Math.max(1, fd);
      }
    }
    return Infinity;
  }
  function closeName(typed, target) {
    const a = String(typed || "").replace(/ /g, ""), b = String(target || "").replace(/ /g, "");
    let best = closeDist(a, b);
    const tw = String(typed || "").split(" ").filter(Boolean), gw = String(target || "").split(" ").filter(Boolean);
    if (tw.length >= 2 && tw.length === gw.length) {
      let worst = 0, ok = true;
      for (let i = 0; i < tw.length; i++) {
        const d = closeDist(tw[i], gw[i]);
        if (!isFinite(d)) { ok = false; break; }
        worst = Math.max(worst, d);
      }
      if (ok) best = Math.min(best, worst);
    }
    return best;
  }
  // Different real words that differ only at the END of a short word (iran/iraq) or by a swapped-in suffix
  // (austria/australia) are distinct answers, not typos.
  function nearMiss(a, b) {
    let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
    const ta = a.slice(p), tb = b.slice(p);
    if (Math.min(a.length, b.length) <= 5 && p >= a.length - 1 && p >= b.length - 1 && ta && tb && ta !== tb) return true; // last-letter swap on short words
    if (p >= 4 && Math.abs(a.length - b.length) >= 2) return true;   // same stem, different 2+ letter ending
    // Same length, 2+ substituted letters in one adjacent block mid-word (slovakia/slovenia): a different word, not a typo.
    // Adjacent swaps (olso/oslo) are excluded: they are transpositions, not two substitutions.
    if (a.length === b.length) {
      const d = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d.push(i);
      const swap = d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]];
      if (d.length >= 2 && !swap && d[d.length - 1] - d[0] === d.length - 1) return true;
    }
    return false;
  }

  // Well-known people used only to offer a spelling correction. A suggestion is not itself a correct answer.
  const KNOWN_PEOPLE = ["Aaron Paul", "Adam Sandler", "Adele Adkins", "Adrian Peterson", "Al Gore", "Al Pacino", "Alex Ovechkin", "Alex Rodriguez", "Allen Iverson", "Amanda Seyfried", "Amy Adams", "Amy Poehler", "Amy Winehouse", "Ana De Armas", "Andrew Garfield", "Andy Samberg", "Angela Bassett", "Anne Hathaway", "Anthony Edwards", "Antonio Banderas", "Anya Taylor-Joy", "Aryna Sabalenka", "Austin Butler", "Auston Matthews", "Babe Ruth", "Bam Adebayo", "Barry Bonds", "Barry Sanders", "Bella Ramsey", "Ben Affleck", "Benedict Cumberbatch", "Bill Murray", "Billy Joel", "Billy Ray Cyrus", "Bing Crosby", "Bob Dylan", "Bob Pettit", "Bobby Bonds", "Bon Jovi", "Brad Pitt", "Brenda Lee", "Brett Favre", "Bruce Lee", "Bruce Springsteen", "Bruce Willis", "Bruno Mars", "Bryan Cranston", "Cameron Diaz", "Cardi B", "Carrie Fisher", "Carrie Underwood", "Casey Affleck", "Cassius Clay", "Cate Blanchett", "Celine Dion", "Chadwick Boseman", "Chappell Roan", "Charles Barkley", "Charlize Theron", "Chloe Kim", "Choi Gaon", "Chris Evans", "Chris Hemsworth", "Chris Pratt", "Chris Rock", "Christian Bale", "Christian McCaffrey", "Cillian Murphy", "Coco Chanel", "Coco Gauff", "Colin Firth", "Connor Bedard", "Connor Hellebuyck", "Connor McDavid", "Conor McGregor", "Courteney Cox", "Cristiano Ronaldo", "Daisy Ridley", "Dak Prescott", "Dan Marino", "Danica Patrick", "Daniel Day Lewis", "Daniel Radcliffe", "David Beckham", "David Lynch", "David Ortiz", "David Schwimmer", "De'Aaron Fox", "Demi Lovato", "Denzel Ward", "Denzel Washington", "Derek Jeter", "Derrick Henry", "Derrick Rose", "Devin Booker", "Doja Cat", "Dolly Parton", "Dua Lipa", "Dustin Hoffman", "Dwight Clark", "Dwyane Wade", "Ed Sheeran", "Eddie Murphy", "Edson Arantes Do Nascimento", "Eli Manning", "Elizabeth Olsen", "Elton John", "Emily Blunt", "Emma Raducanu", "Emma Stone", "Emma Watson", "Emmitt Smith", "Emmylou Harris", "Ethan Hawke", "Evgeni Malkin", "Ezekiel Elliott", "Faith Hill", "Florence Pugh", "Frances McDormand", "Francisco Rodriguez", "Frank Gore", "Gal Gadot", "Gaon Choi", "Gary Oldman", "Gary Payton", "George Clooney", "George Ezra", "George Washington", "Glen Powell", "Grant Hill", "Greta Gerwig", "Halle Berry", "Hank Aaron", "Harrison Ford", "Harry Styles", "Heath Ledger", "Hugh Grant", "Hugh Jackman", "Ian McKellen", "Idris Elba", "Iga Swiatek", "Ivan Rodriguez", "Ja Morant", "Jack Nicholson", "Jake Gyllenhaal", "Jake Paul", "Jalen Hurts", "James Franco", "James Woods", "Jamie Foxx", "Jamie Lee Curtis", "Jared Leto", "Jason Bateman", "Jayden Daniels", "Jayson Tatum", "Jenna Ortega", "Jennifer Aniston", "Jennifer Hudson", "Jennifer Lawrence", "Jeremy Allen White", "Jessica Pegula", "Jim Carrey", "Jim Parsons", "Jimmy Butler", "Joaquin Phoenix", "Joe Burrow", "Joe Montana", "Joe Pesci", "Johan Cruyff", "John C Reilly", "John Cena", "John Elway", "John Krasinski", "John Madden", "John Mellencamp", "Johnny Depp", "Jonah Hill", "Josh Allen", "Josh Jacobs", "Julia Roberts", "Julie Delpy", "Julio Rodriguez", "Justice Hill", "Justin Bieber", "Justin Timberlake", "Kaitlyn Farrington", "Kareem Abdul-Jabbar", "Karl-Anthony Towns", "Kate Winslet", "Kawhi Leonard", "Ke Huy Quan", "Keanu Reeves", "Kelly Clark", "Kelly Clarkson", "Ken Griffey Jr", "Kerri Strug", "Kevin Costner", "Kevin Durant", "Kevin Hart", "Kirk Gibson", "Kobe Bryant", "Kristen Wiig", "Kyle Lowry", "Kyler Murray", "Lady Gaga", "Laila Ali", "Lamar Jackson", "Lamelo Ball", "Laura Dern", "Lebron James", "Leon Draisaitl", "Leonard Cohen", "Leonardo Da Vinci", "Leonardo DiCaprio", "Lisa Kudrow", "Loretta Lynn", "Luke Wilson", "Lupita Nyongo", "Mahershala Ali", "Malcolm X", "Manny Ramirez", "Margot Robbie", "Mariah Carey", "Mark Hamill", "Mark McGwire", "Mark Ruffalo", "Marshall Faulk", "Marshawn Lynch", "Martin Freeman", "Matt Damon", "Matt Leblanc", "Matthew McConaughey", "Matthew Perry", "Maurice Garin", "Melissa McCarthy", "Meryl Streep", "Meyers Leonard", "Michael B Jordan", "Michael Keaton", "Michael Schumacher", "Michael Strahan", "Michelle Yeoh", "Mick Schumacher", "Mike Myers", "Miley Cyrus", "Miranda Lambert", "Mohamed Salah", "Morgan Freeman", "Muhammad Ali", "Nadia Comaneci", "Naomi Osaka", "Naomi Watts", "Natalie Portman", "Nathan MacKinnon", "Neil Diamond", "Nicole Kidman", "Noah Cyrus", "Octavia Spencer", "Odell Beckham Jr.", "Olivia Colman", "Oscar Isaac", "Owen Wilson", "Patrick Mahomes", "Patrick Stewart", "Patrick Warburton", "Patsy Cline", "Paul George", "Pedro Pascal", "Pudge Rodriguez", "Rainn Wilson", "Ralf Schumacher", "Rami Malek", "Ray Harroun", "Ray Lewis", "Reba McEntire", "Reese Witherspoon", "Regina King", "Reginald Dwight", "Robert De Niro", "Robert Downey Jr.", "Robert Pattinson", "Robin Williams", "Rod Stewart", "Rupert Grint", "Ryan Gosling", "Ryan Reynolds", "Sadio Mane", "Sam Smith", "Samuel Jackson", "Samuel L Jackson", "Sandra Bullock", "Saoirse Ronan", "Saquon Barkley", "Scarlett Johansson", "Sean Payton", "Selena Gomez", "Serena Williams", "Sergei Bubka", "Seth Rogen", "Shania Twain", "Shaquille O'Neal", "Shaun White", "Shawn Mendes", "Sidney Crosby", "Sigourney Weaver", "Spencer Gore", "Steffi Graf", "Steve Carell", "Steve Martin", "Stevie Nicks", "Stevie Ray Vaughan", "Stevie Wonder", "Sugar Ray Leonard", "Sydney Sweeney", "Tammy Wynette", "Taraji P Henson", "Taylor Swift", "Taysom Hill", "Tiger Woods", "Tim Tebow", "Timothee Chalamet", "Tina Fey", "Tobey Maguire", "Tom Cruise", "Tom Hanks", "Tom Holland", "Tom Petty", "Tony Romo", "Torah Bright", "Trae Young", "Travis Scott", "Troy Aikman", "Tua Tagovailoa", "Tyreek Hill", "Tyreke Evans", "Venus Williams", "Victor Cruz", "Vince Vaughn", "Viola Davis", "Walter Payton", "Wayne Gretzky", "Whitney Houston", "Whoopi Goldberg", "Will Ferrell", "Will Smith", "Woody Harrelson", "Zion Williamson"];
  const NAME_SUFFIX = new Set(["jr", "sr", "ii", "iii", "iv"]);
  const NOT_A_PERSON = /^(the|his|my|your|los|las|el|la) /;
  function displayName(s) {
    return String(s || "").trim().replace(/\s+/g, " ").replace(/(^|[\s'-])([a-z])/g, (m, p, c) => p + c.toUpperCase())
      .replace(/\bMc([a-z])/g, (_, c) => "Mc" + c.toUpperCase());
  }
  function personWords(n) {
    const w = String(n || "").split(" ").filter(Boolean);
    while (w.length > 2 && NAME_SUFFIX.has(w[w.length - 1])) w.pop();
    return w;
  }
  // Name-part closeness. When the other part already matches, one missing or extra letter on a 4+ letter part still counts (pit -> pitt).
  function namePartClose(a, b, loose) {
    if (!a || !b) return Infinity;
    if (a === b) return 0;
    const d = closeDist(a, b);
    if (isFinite(d)) return d;
    if (loose && Math.max(a.length, b.length) >= 4 && Math.abs(a.length - b.length) <= 1 && a[0] === b[0] && dl(a, b) <= 1 && !nearMiss(a, b)) return 1;
    return Infinity;
  }
  function firstClose(typed, target) {
    if (typed === target) return 0;
    const tn = NICK[typed] || typed, pn = NICK[target] || target;
    if (tn === target || typed === pn || tn === pn) return 0;
    return Math.min(namePartClose(typed, target, false), namePartClose(tn, target, false), namePartClose(typed, pn, false));
  }
  function addPerson(map, raw) {
    const display = displayName(raw);
    const n = norm(display);
    if (!n || NOT_A_PERSON.test(n) || map.has(n)) return;
    const w = personWords(n);
    if (w.length < 2 || w.length > 4 || !w.every(x => /^[a-z]+$/.test(x))) return;
    map.set(n, { display, n, w });
  }
  function peopleCatalog(answers, opts) {
    const map = new Map();
    KNOWN_PEOPLE.forEach(n => addPerson(map, n));
    [].concat(answers || [], (opts && opts.wrong) || []).forEach(n => addPerson(map, n));
    return [...map.values()];
  }
  function nameCloseTo(typed, person) {
    const tw = personWords(norm(typed));
    const pw = person.w;
    if (!tw.length || !pw.length) return null;
    if (norm(typed) === person.n || tw.join(" ") === pw.join(" ")) return { exact: true, dist: 0, lastOnly: tw.length === 1 };
    if (tw.length === 1) {
      const last = pw[pw.length - 1];
      if (tw[0] === last) return { exact: true, dist: 0, lastOnly: true };
      if (last.length < 5 || tw[0].length < 5) return null;
      const d = closeDist(tw[0], last);
      return isFinite(d) ? { exact: false, dist: d, lastOnly: true } : null;
    }
    const fd = firstClose(tw[0], pw[0]);
    const lastTyped = tw[tw.length - 1], lastTarget = pw[pw.length - 1];
    const ld = namePartClose(lastTyped, lastTarget, fd === 0);
    if (!isFinite(fd) || !isFinite(ld)) return null;
    if (fd === 0 && ld === 0) return { exact: true, dist: 0, lastOnly: false };
    return { exact: false, dist: fd + ld, lastOnly: false };
  }
  function samePerson(a, b) {
    if (a.w[a.w.length - 1] !== b.w[b.w.length - 1]) return false;
    return a.w[0] === b.w[0] || isFinite(firstClose(a.w[0], b.w[0]));
  }
  // Close spelling of the question answer, or of another real name the player came close to spelling.
  // ok means confirming the suggestion should earn the question's points.
  function suggestSpelling(input, answers, opts) {
    opts = opts || {};
    const hit = matchAnswer(input, answers, opts);
    const none = { suggest: false, ok: !!hit.ok, corrected: false, canonical: hit.canonical || "" };
    if (hit.ok && !hit.corrected) return none;
    if (hit.ok && hit.corrected) return { suggest: true, ok: true, corrected: true, canonical: hit.canonical };
    const v = norm(input);
    if (!v || /\d/.test(v) || parseNum(v) !== null) return none;
    const typed = v.split(" ").filter(Boolean);
    if (!typed.length || typed.length > 4 || !typed.every(x => /^[a-z]+$/.test(x))) return none;
    const people = peopleCatalog(answers, opts);
    // Already the correct spelling of a known name: nothing to autocorrect.
    if (people.some(p => nameCloseTo(v, p) && nameCloseTo(v, p).exact)) return none;
    let best = [];
    people.forEach(p => {
      const m = nameCloseTo(v, p);
      if (!m || m.exact) return;
      if (!best.length || m.dist < best[0].dist) best = [{ person: p, dist: m.dist, lastOnly: m.lastOnly }];
      else if (m.dist === best[0].dist) best.push({ person: p, dist: m.dist, lastOnly: m.lastOnly });
    });
    if (!best.length) return none;
    // A bare first name is not a misspelled surname ("Matthew" must not become Auston Matthews).
    if (best[0].lastOnly && people.some(p => p.w[0] === typed[0] || isFinite(firstClose(typed[0], p.w[0])))) return none;
    const lead = best[0].person;
    if (best.some(x => !samePerson(x.person, lead))) return none;
    if (best[0].lastOnly && best.length !== 1 && best.some(x => x.person.n !== lead.n && !samePerson(x.person, lead))) return none;
    best.sort((a, b) => b.person.display.length - a.person.display.length);
    const canonical = best[0].person.display;
    const judged = matchAnswer(canonical, answers, opts);
    return { suggest: true, ok: !!judged.ok, corrected: true, canonical };
  }

  const canonName = s => { const w = s.split(" "); if (w.length > 1 && NICK[w[0]]) w[0] = NICK[w[0]]; return w.join(" "); };
  const isNumeric = s => parseNum(s) !== null || /\d/.test(s);

  // Person questions: explicit `person: true`, or auto-detected from the question wording
  // ("Silhouette clue", "Who ...", "Which man/player/QB/swimmer ..."), and never when it asks about a team, place or event.
  const PERSON_Q = /silhouette clue|\bwho\b|\bwhich (man|woman|player|qb|quarterback|swimmer|pitcher|athlete|driver|boxer|golfer|skater|gymnast|coach|runner|sprinter|cyclist|jockey|tennis player|footballer|batter|goalkeeper|goalie)\b/i;
  const NOT_PERSON_Q = /\b(team|teams|nation|country|city|club|franchise|stadium|event|tournament|venue|logo clue)\b/i;
  function isPersonQuestion(o) {
    if (o.person === true) return true;
    if (o.person === false) return false;
    const q = typeof o.q === "string" ? o.q : "";
    return PERSON_Q.test(q) && !NOT_PERSON_Q.test(q);
  }
  // ---- Units with a dimension (Luke: same value in another unit counts; a wrong unit is wrong) ----
  // Time and length convert to a base unit; percent is its own dimension; money keeps the dedicated $/cents logic below.
  // "m" is minutes when the expected dimension is time, metres otherwise.
  const UNITS = {
    time: { s: 1, sec: 1, secs: 1, second: 1, seconds: 1, min: 60, mins: 60, minute: 60, minutes: 60, h: 3600, hr: 3600, hrs: 3600, hour: 3600, hours: 3600,
      day: 86400, days: 86400, week: 604800, weeks: 604800, year: 31536000, years: 31536000 },
    length: { mm: 0.001, cm: 0.01, meter: 1, meters: 1, metre: 1, metres: 1, km: 1000, kilometer: 1000, kilometers: 1000, kilometre: 1000, kilometres: 1000,
      in: 0.0254, inch: 0.0254, inches: 0.0254, ft: 0.3048, foot: 0.3048, feet: 0.3048, yd: 0.9144, yard: 0.9144, yards: 0.9144, mi: 1609.344, mile: 1609.344, miles: 1609.344 },
    percent: { "%": 1, percent: 1, "per cent": 1, pct: 1 } };
  // number then unit: digits may touch the unit ("15m", "25%"); a spelled-out number needs a space ("fifteen min").
  const UNIT_RE = /^(.*?\d\s*|.*?[a-z]\s+)(%|per cent|percent|pct|seconds?|secs?|s|minutes?|mins?|min|m|hours?|hrs?|hr|h|days?|weeks?|years?|mm|cm|meters?|metres?|kilometers?|kilometres?|km|inch(?:es)?|in|feet|foot|ft|yards?|yd|miles?|mi)$/;
  const FRAC_WORD = { quarter: 0.25, half: 0.5, "three quarter": 0.75, "three quarters": 0.75 };
  // -> { n, dim, base } (base = value in seconds / metres / percent points) or null when there is no time/length/percent unit.
  function parseDim(raw, expDim) {
    const s = numText(raw);
    let m = s.match(/^(?:an? )?(quarter|half|three quarters?) (?:of )?(?:an? )?(hour|minute|day|week|year|mile|meter|metre|kilometer|kilometre)$/);
    if (m) { const u = m[2] + "s", dim = UNITS.time[u] ? "time" : "length"; return { n: FRAC_WORD[m[1]], dim, base: FRAC_WORD[m[1]] * UNITS[dim][u] }; }
    m = s.match(/^(\d+(?:\.\d+)?) and an? half (hours?|minutes?|days?|miles?)$/);
    if (m) { const dim = UNITS.time[m[2]] ? "time" : "length", n = +m[1] + 0.5; return { n, dim, base: n * UNITS[dim][m[2]] }; }
    m = s.match(UNIT_RE);
    if (!m) return null;
    const n = parseNum(m[1].trim()); if (n === null || /cents?$|\$|dollars?$/.test(m[1].trim())) return null;
    let u = m[2], dim = UNITS.time[u] ? "time" : UNITS.length[u] ? "length" : UNITS.percent[u] ? "percent" : null;
    if (u === "m") dim = expDim === "time" ? "time" : "length";
    if (!dim) return null;
    const f = u === "m" ? (dim === "time" ? 60 : 1) : UNITS[dim][u];
    return { n, dim, base: n * f };
  }
  const Q_UNIT = /\b(?:how many|in|number of) (seconds|minutes|hours|days|weeks|years|percent|dollars|cents|meters|metres|km|kilometers|kilometres|miles|feet|inches)\b/;
  // Expected dimension + accepted base values, from the listed answers (and the puzzle's unit / question wording for bare answers).
  function expectedDims(good, opts) {
    const parsed = good.map(g => ({ d: parseDim(g), q: parseQty(g) }));
    let dim = null, unitBase = null;
    for (const p of parsed) if (p.d) { dim = p.d.dim; unitBase = p.d.n ? p.d.base / p.d.n : 1; break; }
    if (!dim && parsed.some(p => p.q && p.q.money)) dim = "money";
    const hint = (opts.unit && String(opts.unit)) || ((String(opts.q || "").toLowerCase().match(Q_UNIT) || [])[1]);
    if (!dim && hint) { const d = parseDim("1 " + hint); if (d) { dim = d.dim; unitBase = d.base; } else if (/dollar|cent|\$/.test(hint)) dim = "money"; }
    if (!dim && parsed.some(p => p.q)) dim = "count";
    const bases = [];
    parsed.forEach((p, i) => { const d = p.d || (dim === "time" || dim === "length" ? parseDim(good[i], dim) : null);
      if (d && d.dim === dim) bases.push(d.base); else if (p.q && !p.q.money && unitBase != null && !d) bases.push(p.q.n * unitBase); });
    return { dim, bases };
  }
  function matchAnswer(input, answers, opts) {
    const no = { ok: false, corrected: false, canonical: "" };
    opts = opts || {};
    const listed = [].concat(answers || []).filter(x => x != null && String(x).trim());
    const good = [].concat(answers || [], opts.aliases || []).filter(x => x != null && String(x).trim());
    const canonical = listed[0] ? String(listed[0]).trim() : (good[0] ? String(good[0]).trim() : "");
    const yes = corrected => ({ ok: true, corrected: !!corrected, canonical });
    const v = norm(input); if (!v) return no;
    const goodN = good.map(norm);
    // Anything content lists explicitly (answer or alias) is always accepted, ambiguous surnames included.
    if (goodN.includes(v)) return yes(false);
    // dec9c: if an answer is a hyphenated "a-"/"an-" token ("A-Rod" -> "arod"), a typed spaced "a rod" (which norm()
    // reduces to "rod") also counts. Only runs when some answer/alias is such a token, so other items are untouched.
    if (good.some(isLeadHyphenToken)) {
      const glued = articleVariants(input);
      if (glued.length && glued.some(g => goodN.includes(g))) return yes(false);
    }
    // Known wrong answers are checked BEFORE numbers, nicknames and typos ("mick schumacher" stays wrong).
    const wrongN = [].concat(opts.wrong || []).map(norm).filter(w => w && !goodN.includes(w));
    if (wrongN.includes(v)) return no;
    // given and exactOnly are the same exact-only list (first names). They match after norm()
    // and are removed from the typo list, so "muhamma" is not a typo of "Muhammad".
    const exactOnly = [].concat(opts.given || [], opts.exactOnly || []).map(norm).filter(g => g && !wrongN.includes(g));
    const exactSet = new Set(exactOnly);
    if (exactSet.has(v)) return yes(false);
    // Units with a dimension: an explicit unit must match the expected dimension ("70 percent" for a count, "15 minutes"
    // for money -> wrong); same dimension compares converted values ("900 seconds" = "15 minutes"). Bare numbers fall through.
    const textOnly = !!opts.textOnly;   // content flag: no number parsing at all ("9" is not "N"/"nine")
    if (!textOnly && good.some(isNumeric) && parseQty(input) === null && !/\d/.test(v)) { const fx = fuzzyNumText(input); if (fx !== input && parseQty(fx) !== null) input = fx; }
    if (!textOnly && good.some(g => parseQty(g) || parseDim(g))) {
      const exp = expectedDims(good, opts), vd = parseDim(input, exp.dim), vMoney = (parseQty(input) || {}).money;
      if (vd && exp.dim && vd.dim !== exp.dim) return no;
      if (vMoney && exp.dim && exp.dim !== "money" && !(exp.dim === "count" && good.some(g => { const q = parseQty(g); return q && !Number.isInteger(q.n); }))) return no;   // explicit $/dollars/cents/bucks only for money answers (bare counts reject it too)
      if (vd && vd.dim === exp.dim && exp.dim !== "money") return (exp.bases.some(b => Math.abs(b - vd.base) <= 1e-9 * Math.max(1, Math.abs(b))) && !wrongN.some(w => { const wd = parseDim(w, exp.dim); return wd && Math.abs(wd.base - vd.base) < 1e-9; })) ? yes(false) : no;
    }
    // Numbers: unit-aware value compare; never typo-tolerant. "$5" != "5 cents"; bare "5" != 0.05.
    const vq = textOnly ? null : parseQty(input);
    if (vq !== null) {
      // A wrong entry with the same value and unit kind ("$5" wrong, "5 dollars" typed) is rejected.
      if (wrongN.some(w => { const wq = parseQty(w); return wq && wq.money === vq.money && numEq(wq.n, vq.n); })) return no;
      // Money is normalized to dollars, so "$5" (5) never equals "5 cents" (0.05), and bare "5" never equals 0.05.
      // Cents answers (any listed form carries a cents unit, e.g. bat-and-ball "5" / "5 cents" / "$0.05"):
      // bare "5"/"five" still match the listed bare "5", but a DOLLAR input must equal the cents value in dollars ($0.05).
      const gqs = good.map(parseQty).filter(Boolean), centsAns = gqs.filter(g => g.unit === "cents");
      if (vq.unit === "usd" && centsAns.length) return (centsAns.some(g => numEq(g.n, vq.n)) || gqs.some(g => g.unit === "usd" && numEq(g.n, vq.n))) ? yes(false) : no;
      return gqs.some(g => numEq(g.n, vq.n)) ? yes(false) : no;
    }
    if (textOnly ? /\d/.test(v) : (good.some(isNumeric) && /\d/.test(v))) return no;
    // Names: nickname on the first word ("Mike Jordan" = "Michael Jordan").
    const vc = canonName(v), goodC = goodN.filter(g => !exactSet.has(g)).map(canonName);
    if (goodC.includes(vc)) return yes(false);
    // Last name alone ("Barry Bonds" -> "bonds") ONLY when the question is about a person (see isPersonQuestion),
    // never for ambiguous surnames, and never when the question opts out.
    if (!opts.noSurname && isPersonQuestion(opts)) goodN.forEach(g => {
      const w = g.split(" ");
      if (w.length >= 2 && w.length <= 3 && w.every(x => /^[a-z]+$/.test(x)) && !NOT_A_FIRST_NAME.has(w[0])) {
        const last = w[w.length - 1];
        if (last.length >= 3 && !AMBIGUOUS_SURNAMES.has(last) && !goodC.includes(last)) goodC.push(last);
      }
    });
    // Typos, scaled by length; only for non-numeric answers, and never toward a listed wrong answer.
    // Compare both the typed spelling and the nickname form, and also the original listed spelling
    // (Jimmy stays Jimmy here, so "Jimmie Butler" is 2 edits from "Jimmy Butler", not 4 from "James Butler").
    const wrongC = wrongN;
    const typedForms = [v, vc];
    const cand = [];
    const seen = new Set();
    goodN.filter(g => !exactSet.has(g)).concat(goodC).forEach(g => {
      [g, canonName(g)].forEach(form => { if (form && !seen.has(form)) { seen.add(form); cand.push(form); } });
    });
    let best = Infinity, ok = false;
    cand.forEach(g => {
      if (!textOnly && isNumeric(g)) return;
      typedForms.forEach(form => {
        const dist = closeName(form, g);
        if (isFinite(dist)) { ok = true; best = Math.min(best, dist); }
      });
    });
    if (!ok) return no;
    const typedCompact = typedForms.map(s => s.replace(/ /g, ""));
    const closerWrong = wrongC.some(w => {
      const ws = w.replace(/ /g, "");
      return typedForms.some(form => closeName(form, w) <= best) || typedCompact.some(vs => dl(vs, ws) <= best);
    });
    if (closerWrong) return no;
    return yes(true);
  }
  function checkAnswer(input, answers, opts) { return matchAnswer(input, answers, opts).ok; }
  // ---- Think Fast guesstimates ----
  // Parses an estimate: "1,200", "1.2k", "3 million", "2.5bn", "$40", "40 dollars", "5 cents", "-12", "1/2".
  // Unit-aware for money via parseNum/parseQty: if the expected unit is "cents", dollar input is converted ($0.05 -> 5).
  const MULT = { k: 1e3, thousand: 1e3, m: 1e6, mil: 1e6, mn: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9, t: 1e12, trillion: 1e12 };
  function parseEstimate(raw, unit) {
    const s0 = numText(raw).replace(/^(about|around|approx|approximately|roughly|~)\s*/, "").replace(/^~/, "");
    let mult = 1, s = s0;
    const uDim = unit && unit !== "cents" ? (parseDim("1 " + unit) || {}).dim : null;
    const m = s.match(/^(.*?\d)\s*(k|thousand|m|mil|mn|million|b|bn|billion|t|trillion)\b\s*(.*)$/);
    if (m && !(m[2] === "m" && (uDim || /^(iles?|eters?|etres?)$/.test(m[3])))) { mult = MULT[m[2]]; s = (m[1] + " " + m[3]).trim(); }
    // Same value in another unit counts: "365 days" for an answer in hours -> 8,760 (time/length via parseDim).
    const ud = unit && unit !== "cents" ? parseDim("1 " + unit) : null, d = parseDim(s, ud && ud.dim);
    if (d && ud && d.dim === ud.dim) return d.base / ud.base * mult;
    if (d && ud) return null;   // wrong dimension ("5 km" for a number of hours)
    s = s.replace(/\s*(kg|kilograms?|lbs?|pounds?|people|keys|times)$/, "").replace(/\s+[a-z]+$/, m => !(m.trim() in SMALL) && (!unit || norm(unit).startsWith(m.trim().replace(/s$/, ""))) ? "" : m);
    const q = parseQty(s);
    if (!q) return null;
    let n = q.n * mult;
    if (unit === "cents" && (q.unit === "usd")) n *= 100;
    else if (unit === "cents" && q.unit === "cents") n *= 100;  // parseNum already scaled "5 cents" to 0.05 dollars
    return Number.isFinite(n) ? n : null;
  }
  // Closeness score: full points within 5% of the answer, sliding linearly to 0 at 50% off (and 0 beyond).
  // Error is relative to |answer| so negative answers work; an answer of 0 needs an exact 0 (no relative scale).
  function closenessScore(guess, answer, max) {
    if (typeof guess !== "number" || typeof answer !== "number" || !isFinite(guess) || !isFinite(answer)) return 0;
    if (answer === 0) return Math.abs(guess) < 1e-9 ? max : 0;
    const err = Math.abs(guess - answer) / Math.abs(answer);
    if (err <= 0.05 + 1e-9) return max;
    if (err >= 0.5) return 0;
    return Math.round(max * (0.5 - err) / 0.45);
  }
  // Year / absolute-band scoring for Sports year-guess (and any guess with exactYear / yearBand).
  // exactYear:true → full points only on the exact year (band 0). yearBand:N → full if |guess−answer| ≤ N, else 0.
  // When neither flag is set, callers keep using closenessScore (relative %). Default yearBand unused (= omit the field).
  function yearScore(guess, answer, max, opts) {
    if (typeof guess !== "number" || typeof answer !== "number" || !isFinite(guess) || !isFinite(answer)) return 0;
    const o = opts || {};
    const band = typeof o.yearBand === "number" && isFinite(o.yearBand) ? Math.max(0, o.yearBand) : 0;
    const g = Math.round(guess), a = Math.round(answer);
    return Math.abs(g - a) <= band ? max : 0;
  }
  // Pair: each correct round has equal weight. Score = round(value × correct / rounds).
  function pairScore(correct, rounds, value) {
    const n = Math.max(0, rounds | 0);
    const c = Math.max(0, Math.min(n, correct | 0));
    const v = Number(value);
    if (!n || !Number.isFinite(v) || v <= 0) return 0;
    return Math.round(v * c / n);
  }
  // Reveal: correct on clue k of n earns (n+1-k)/n of the question value.
  // When total is omitted, n defaults to 3 so existing 3-clue items keep 3/3, 2/3, 1/3.
  function revealScore(stage, value, total) {
    const v = Number(value);
    const n = total == null ? 3 : Number(total);
    if (!Number.isFinite(v) || v <= 0) return 0;
    if (!Number.isInteger(n) || n < 1) return 0;
    if (!Number.isInteger(stage) || stage < 1 || stage > n) return 0;
    return Math.round(v * (n + 1 - stage) / n);
  }
  // Slider default mode is per_unit: score = max(0, points − per_unit × |guess−answer|).
  // tolerance (default 0) still awards full points when the absolute error is within it.
  // scale "percent" uses per_pct (default 20): points lost per 1% off |answer|.
  // falloff is not used. It never shipped.
  function sliderScore(guess, answer, value, opts) {
    if (typeof guess !== "number" || typeof answer !== "number" || !isFinite(guess) || !isFinite(answer)) return 0;
    const v = Number(value);
    if (!Number.isFinite(v) || v <= 0) return 0;
    const o = opts || {};
    const tol = o.tolerance == null ? 0 : Number(o.tolerance);
    if (!Number.isFinite(tol) || tol < 0) return 0;
    if (o.scale === "percent") {
      if (answer === 0) return guess === 0 ? Math.round(v) : 0;
      const pct = Math.abs(guess - answer) / Math.abs(answer) * 100;
      if (pct <= tol + 1e-9) return Math.round(v);
      const per = o.per_pct == null ? 20 : Number(o.per_pct);
      if (!Number.isFinite(per) || per < 0) return 0;
      return Math.max(0, Math.round(v - per * pct));
    }
    const off = Math.abs(guess - answer);
    if (off <= tol + 1e-9) return Math.round(v);
    const per = o.per_unit == null ? 0 : Number(o.per_unit);
    if (!Number.isFinite(per) || per < 0) return 0;
    return Math.max(0, Math.round(v - per * off));
  }
  function sliderStart(min, max, step) {
    const s = step > 0 ? step : 1;
    const mid = (Number(min) + Number(max)) / 2;
    const k = Math.round((mid - Number(min)) / s);
    const n = Number(min) + k * s;
    return Math.min(Number(max), Math.max(Number(min), +n.toFixed(6)));
  }
  // True when the answer is within 10% of the neutral start (the midpoint).
  function sliderStartClose(answer, start) {
    const scale = Math.max(Math.abs(Number(start)), 1);
    return Math.abs(Number(answer) - Number(start)) <= 0.1 * scale + 1e-9;
  }
  // World Rush keeps its two pins. The third question is multiple choice or a pair.
  // Time Warp keeps the timeline and also takes multiple choice, typed answers, pair, and reveal. A slider is refused there.
  // Sports takes pair, reveal, and slider.
  function typeFitsCategory(category, type) {
    if (category === "worldRush") return type === "mc" || type === "pair";
    if (category === "history" || category === "timeWarp") return type === "timeline" || type === "mc" || type === "text" || type === "typed" || type === "pair" || type === "reveal";
    return true;
  }
  // accept[] is typo-tolerant, including single-word surnames ("bryent" for Bryant).
  // Exact-only first names come from the question's given / exactOnly list, not from accept.
  function splitAccept(accept) {
    const aliases = [], given = [];
    for (const raw of [].concat(accept || [])) {
      if (raw == null) continue;
      const s = String(raw).trim();
      if (!s) continue;
      aliases.push(s);
    }
    return { aliases, given };
  }
  // Anagram Rush. Saved games are numbers already stored; this only runs when a day is played.
  // Through 2026-11-09: 10/25/50/100, and 1,000 = 60% of the common-word raw total.
  // 2026-11-10 through 2026-11-16: 10/30/70/150/250, and 1,000 = 92.5%.
  // From 2026-11-17 (the next Anagram Rush day): same weights, and 1,000 = 80%.
  // Tuesday 2026-12-22 locked by Luke: same weights, and 1,000 = 60% (25% below the 80% target). Other days stay on the usual curve.
  const ANAGRAM_STRICT_FROM = "2026-11-10";
  const ANAGRAM_EASED_FROM = "2026-11-17";
  const ANAGRAM_OLD = { 3: 10, 4: 25, 5: 50, 6: 100 };
  const ANAGRAM_NEW = { 3: 10, 4: 30, 5: 70, 6: 150, 7: 250 };
  function anagramMode(day) {
    if (day === "2026-12-22") return "dec22";
    // Sunday 2026-12-27 draft: same 1,000-at-60%-raw curve as Dec 22 BREATH.
    if (day === "2026-12-27") return "dec27";
    // Friday 2027-01-01 draft: same 1,000-at-60%-raw curve as Dec 27 THREAD, so CLOSET stays tricky.
    if (day === "2027-01-01") return "jan01";
    if (typeof day !== "string" || day < ANAGRAM_STRICT_FROM) return "old";
    if (day < ANAGRAM_EASED_FROM) return "strict";
    return "eased";
  }
  function anagramStrict(day) { return anagramMode(day) === "strict"; }
  function anagramScheme(mode) {
    if (mode === "dec22" || mode === "dec27" || mode === "jan01") return { weights: ANAGRAM_NEW, share: 0.6 };
    if (mode === "eased") return { weights: ANAGRAM_NEW, share: 0.8 };
    if (mode === true || mode === "strict") return { weights: ANAGRAM_NEW, share: 0.925 };
    return { weights: ANAGRAM_OLD, share: 0.6 };
  }
  function anagramPoints(len, mode) {
    const n = len | 0;
    if (n < 3) return 0;
    const weights = anagramScheme(mode).weights;
    if (n >= 7) return mode === true || mode === "strict" || mode === "eased" || mode === "dec22" || mode === "dec27" || mode === "jan01" ? weights[7] : 0;
    return weights[n] || 0;
  }
  function anagramCommonRaw(words, mode) {
    return [].concat(words || []).reduce((sum, w) => sum + anagramPoints(String(w).length, mode), 0);
  }
  function anagramScore(raw, commonRaw, mode) {
    const target = anagramScheme(mode).share * Number(commonRaw);
    if (!(target > 0) || !Number.isFinite(raw)) return 0;
    return Math.min(1000, Math.max(0, Math.round(raw / target * 1000)));
  }
  const api = { setLang: l => { LANG = l === "es" ? "es" : "en"; }, checkAnswer, matchAnswer, suggestSpelling, parseDim, parseEstimate, closenessScore, yearScore, pairScore, revealScore, sliderScore, splitAccept, typeFitsCategory, sliderStart, sliderStartClose, isPersonQuestion, norm, parseNum, parseQty, dl, spellFold, NICK, AMBIGUOUS_SURNAMES, ANAGRAM_STRICT_FROM, ANAGRAM_EASED_FROM, ANAGRAM_OLD, ANAGRAM_NEW, anagramMode, anagramStrict, anagramPoints, anagramCommonRaw, anagramScore };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Answers = api;
})(typeof window !== "undefined" ? window : globalThis);

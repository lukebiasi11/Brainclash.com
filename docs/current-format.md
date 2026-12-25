# Brain Clash — current format guide

What a Brain Clash (Daily Dose Trivia) day looks like **now**, and what is retired. It is drawn from the archive in `archive/days/` (every live day from 2026-10-23 to 2026-12-14, plus Dec 15 as `draft-pending`), mostly the last ten days (Dec 6 – Dec 15). The "current format" starts with **Dec 9**, when Think Fast became part 1 + part 2 and Spotlight went to three different clue styles. Dec 6 – Dec 8 are transitional.

**Rule for any day that is not locked in ahead of time (Luke, Dec 13 and Dec 14):** draft it in this format, modeled on the recent days below. Never fall back to the old backup pool or to the old question styles, even if the day has not been approved yet. Keep days drafted ahead. Nothing publishes without Luke's per-item OK.

Machine-readable versions of every day (EN + ES, answers, accept lists, hints, explanations, pins, events, pool indexes, source) are in `archive/days/YYYY-MM-DD.json`, and `archive/index.json` has a one-line summary per category per day. Regenerate with `node tools/archive-build.js` (see `archive/README.md`).

## The day at a glance

| # | Category | Content | Points | Clock |
|---|---|---|---|---|
| 1 | **World Rush** | 2 map pins | 2 × 500 = 1,000 | 45 s per pin |
| 2 | **Time Warp** | 1 timeline of 5 events, drag into order | 1,000 | 45 s |
| 3 | **Spotlight** | 3 questions, 3 different clue styles | 250 + 350 + 400 = 1,000 | per question |
| 4 | **Word Nerd** | one word game, rotating | 1,000 | 60 s (Clusters 90 s) |
| 5 | **Think Fast** | part 1 (riddle, number sequence or guesstimate) + part 2 (one game) | 250 + 750 = 1,000 | 45 s for part 1 |

Day max **5,000**. Every category is 1,000, so the day always totals 5,000. Day key and reset: America/New_York midnight. Launch day (game #1) is 2026-10-23.

## Recent runs (generated from the archive)

<!-- RECENT:START -->
| Day | Status | Spotlight styles (Q1 / Q2 / Q3) | Word Nerd | Think Fast part 1 | Think Fast part 2 | Time Warp theme |
|---|---|---|---|---|---|---|
| 12-06 | live | multiple-choice / typed-answer / reveal-ladder | Imposter | - | Path Recall + Track the Dot | From a dinosaur blockbuster to a Dark Knight |
| 12-07 | live | multiple-choice / typed-answer / reveal-ladder | Anagram Rush | - | Reaction Tap | From a time-traveling DeLorean to a Hollywood biopic |
| 12-08 | live | multiple-choice / typed-answer / reveal-ladder | Unscramble | - | City Street | From a warrior heroine to a plumber's big-screen jump |
| 12-09 | live | match / reveal-ladder / order | Word Bridge | riddle | Memory Match | From a music-sharing shock to a new social app |
| 12-10 | live | match / career-path / order | Clusters | guesstimate | Reaction Tap | Headlines the whole world remembers |
| 12-11 | live | multiple-choice / match / career-path | Imposter | sequence | Path Recall | Unforgettable sports moments |
| 12-12 | live | order / match / career-path | Anagram Rush | riddle | Memory Match | Modern space milestones |
| 12-13 | live | order / match / career-path | Unscramble | guesstimate | Reaction Tap | Toy crazes |
| 12-14 | live | either-or-pair / reveal-ladder / career-path | Word Bridge | riddle | Track the Dot | News stories the world followed |
| 12-15 | draft-pending | either-or-pair / reveal-ladder / order | Clusters | guesstimate | Path Recall | Moments the world watched |
<!-- RECENT:END -->

## 1. World Rush

- **Structure:** two map pins, nothing else. Max 500 each, scoring falls linearly with distance and reaches 0 at 4,000 km or more (`pinPointsFor` in `app.js`). The pool entry is `{ pins: [{ name, lat, lon }, { name, lat, lon }] }` with no `mc` or `pair`.
- **Difficulty:** one **easy** and one **medium-hard** pin, both **famous sights** or places people can picture. Never obscure capitals.
- **Spread:** the two pins are well apart, and every pin is 300+ km from any pin already used (the Dec 14 test checks this). Never reuse a pin (see the used list).
- **Recent examples:**
  - Dec 14: Bali, Indonesia (-8.409, 115.189) + Salar de Uyuni, Bolivia (-20.1338, -67.4891).
  - Dec 13: Great Wall of China (Badaling) (40.3542, 116.0069) + Milford Sound, New Zealand (-44.6481, 167.9056).
  - Dec 12: Taj Mahal, India (27.1751, 78.0421) + Dubrovnik, Croatia (42.6408, 18.11).
  - Dec 15 (draft): Great Barrier Reef, Australia + Lucerne, Switzerland (Luke picked Lucerne himself).
- **ES:** same pins and coordinates, the `es` copy only localizes names where needed.

## 2. Time Warp

- **Structure:** a single `type: "timeline"` entry: `{ type, theme, events: [[emoji, text, year], x5], explain }`. The player drags five picture cards into date order, 45 s, 1,000 points with partial credit for every correctly ordered pair. The `explain` carries the exact date of each event with its source.
- **Events:** five **huge, instantly familiar** events, late 1990s to now (recent days start between 1996 and 2001 and end in 2013 or later; Dec 11 reached back to 1992 for the Dream Team and was approved, but treat the late 90s as the rule). Years strictly increase with gaps of at least 2 years. **Never repeat an event** (check the used list). No Berlin Wall, Lehman or Mandela. Niche picks get rejected.
- **Theme:** a short, friendly title that makes the set feel like one idea, e.g. "Headlines the whole world remembers", "Unforgettable sports moments", "Toy crazes", "News stories the world followed". In practice the topic area has changed every day (space, toys, news, sports, tech); keep that.
- **Recent examples (from the archive):**
  - Dec 14 "News stories the world followed": President Bill Clinton is impeached (1998); Saddam Hussein is captured by US forces (2003); Michael Jackson dies (2009); A huge earthquake and tsunami strike Japan (2011); Donald Trump is elected US president for the first time (2016).
  - Dec 11 "Unforgettable sports moments": the U.S. "Dream Team" wins Olympic gold in Barcelona (1992); the U.S. women win the World Cup on penalty kicks, sealed by Brandi Chastain's famous shot (1999); Michael Phelps wins a record eight gold medals at one Olympics (2008); the Chicago Cubs win the World Series, ending a 108-year drought (2016); Tiger Woods wins the Masters, his first major title in 11 years (2019).
  - Dec 15 (draft) "Moments the world watched": Supreme Court ends the Florida recount (2000); Beijing Summer Olympics open (2008); 33 Chilean miners rescued (2010); total solar eclipse across the United States (2017); Tom Brady wins a record seventh Super Bowl (2021).

## 3. Spotlight

- **Structure:** three questions worth **250, 350, 400**. The subjects are **one sports figure, one film/TV subject and one music subject**, all current and widely known. A personal tribute can stand in for one slot when Luke asks (Dec 15 Q1, "Tribute to Liv and Dan").
- **Each of the 3 questions must use a different clue style.** Never two reveal ladders, or a reveal ladder plus a Career Path, or two orders in one day (Luke, Dec 14; the archive test enforces it from Dec 9).
- **Hard clues must not name the answer.** For reveal ladders and career paths the clues get easier as they go, and the name (or a distinctive part of it) never appears in the clues or prompt.
- **Typed answers** carry `answer`, an `accept` list of spellings and nicknames, a `wrong` list of tempting near-misses, and `explain` with sources.
- **Clue styles in use (with real examples):**
  - **Reveal ladder** (`type: "reveal"`, prompt "Name this star from her career clues."). Three escalating clues, 1 typed answer. Dec 14 Zendaya: "She got her start on Disney Channel sitcoms, including Shake It Up and K.C. Undercover." / "She won two Emmys for playing Rue on the HBO drama Euphoria." / "She plays MJ in the Spider-Man movies and starred in the tennis drama Challengers." Dec 15 Ed Sheeran: "He had a cameo in Game of Thrones in 2017 and played himself in the 2019 movie Yesterday." / "Five of his albums are titled with math symbols: +, ×, ÷, = and −." / "He sang "Shape of You", "Thinking Out Loud" and "Perfect"."
  - **Career Path** (a reveal where the clues are career stops in order; prompt "Name this NBA star from his career stops, in order."). Dec 13 Kawhi Leonard: "He was picked 15th overall in the 2011 NBA draft by the Indiana Pacers, then traded to the San Antonio Spurs on draft night." / "He won NBA Finals MVP with the Spurs in 2014, then was traded to the Toronto Raptors in 2018 …" / "In July 2019 he signed with the Los Angeles Clippers as a free agent …". Also Dec 14 Mohamed Salah, Dec 12 Tony Romo, Dec 10 Odell Beckham Jr.
  - **Either/or pair** (`type: "pair"`, 2–3 rounds, tap the true side or the earlier one). Dec 14, prompt "Which came first?": "Taylor Swift releases "Love Story"" vs "Taylor Swift releases "Shake It Off"" (note: September 12, 2008 vs August 18, 2014). Dec 15 uses it for the personal tribute (3 rounds, two answers each).
  - **Order** (`type: "order"`, `pairScoring`, drag 3–5 items earliest first, partial credit per correct pair). Dec 12: "Put these hit songs in order of release, earliest first." ("Livin' on a Prayer" by Bon Jovi, "Hey, Soul Sister" by Train, "Moves Like Jagger" by Maroon 5). Dec 15: "Put these Lionel Messi milestones in order, earliest first."
  - **Match** (`type: "match"`, 4 left items to 4 right items, partial credit). Dec 13: "Match each star to the movie or show they're famous for." Tom Holland / Jenna Ortega / Timothée Chalamet / Adam Sandler to Spider-Man / Wednesday / Dune / Happy Gilmore.
- **Variety over time:** rotate which styles show up in Q1, Q2 and Q3; do not give the same person or the same song or movie list twice (see the used list).

## 4. Word Nerd

The game is `pick(WORD_GAMES, dayNumber)`, a fixed 5-day cycle: **Unscramble → Word Bridge → Clusters → Imposter → Anagram Rush**. Dec 13 Unscramble, Dec 14 Word Bridge, Dec 15 Clusters, Dec 16 Imposter, Dec 17 Anagram Rush, then it repeats. The set inside each game advances once per 5-day cycle. A pinned day may override the set; Dec 12–14 deliberately left it unpinned because the rotation already scheduled the approved set. Word Bridge and Anagram Rush have no Spanish copy (the ES day shows the English set).

| Game | Structure | Points | Clock |
|---|---|---|---|
| Unscramble | 6 words with a hint (definition, synonym, antonym or riddle) | first 4 × 150, last 2 × 200 | 60 s |
| Word Bridge | 6 triples `[first, middle, last]`: the middle word finishes the first and starts the second | 4 × 150 + 2 × 200 | 60 s |
| Clusters | 9 words into 3 groups of 3, three wrong guesses end it | 300, 300, 400 | 90 s |
| Imposter | 8 sets of four, tap the one that doesn't belong | 4 medium × 100 + 4 hard × 150 | 60 s |
| Anagram Rush | make 3–6 letter words from 6 letters | 3 letters = 10, 4 = 25–30, 5 = 50–70, 6 = 100–150, capped at 1,000 | 60 s |

Examples: Dec 13 Unscramble — CASTLE ("A large fortified building with towers"), BRIGHT (synonym "Vivid, luminous"), SILENT (antonym "Opposite of noisy"), GARDEN (riddle "I have beds but no one sleeps in me"), JOURNEY, FORTUNE. Dec 14 Word Bridge — HOT-HOUSE-DOG, OVER-PHONE-HEAD, SUN-HOUSE-LIGHT. Dec 11 Imposter — "Which is NOT a type of pasta?" (Penne, Orzo, **Risotto**, Fusilli). Dec 12 Anagram Rush — letters WINTER.

**Clusters must be hard** (Luke, Dec 14: "way too easy, make it harder"). Required: every group has red herrings, so a word could plausibly fit two groups, and **exactly one full solution exists** (check every word against every group, in both EN and ES). Mix group types: not all three groups as "___ blank" patterns (Luke, Dec 14: "more like categories of stuff as well"). The approved days use at most one blank group (like "SUN ___") plus real categories. Examples from the archive:
- Dec 10: Christmas decorations (WREATH, GARLAND, ORNAMENT); SNOW ___ (FLAKE, CONE, ANGEL); Things that melt (ICE CUBE, SNOW, POPSICLE). SNOW is a decoy for the snow group.
- Dec 15 (draft, Luke kept SUN ___ and asked for category groups): SUN ___ (FLOWER, BURN, DIAL); Parts of a flower (PETAL, STEM, BUD); Things with a dial (COMPASS, RADIO, SAFE). FLOWER and DIAL are red herrings (FLOWER also fits "parts of a flower", DIAL also fits "things with a dial"); only one split works. ES groups: ___ + SOL (GIRA, PARA, QUITA), Partes de una flor, Cosas con dial.

## 5. Think Fast

A two-part slot: **part 1 = 250 points, part 2 = 750 points**.

**Part 1 (45 s, one try)** — one of three types, never the same type two days in a row:
- **Riddle** (all-or-nothing, typed; `answers` plus `aliases`). Dec 14: "What is always in front of you, but you can never see it?" → the future. Dec 12: "The more of me there is, the less you see. What am I?" → darkness.
- **Number sequence** (exact match). Dec 11: "What number comes next in this sequence?" 1, 2, 6, 15, 31 → 56 (gaps are the squares). **Number sequences are never close together**; there has been exactly one so far.
- **Guesstimate** (typed or slider, partial credit by percent error: full within 5%, 0 at 50–60% off). Dec 13: "How tall is the Statue of Liberty from the ground to the tip of the torch, including its pedestal, in feet?" → 305. Dec 15 (draft): "How many miles is it around the Earth at the equator?" → 24,901.

**Part 2 (750)** — one game, picked so it is not reused too soon. Games: **Memory Match** (8 pairs, 60 s, 100 per pair + up to 200 time bonus, scaled to 750), **Reaction Tap** (3 rounds, tap blue circles, red are decoys; 250/375/375 scaled to 750), **Path Recall** (Simon-style 3×4 grid up to 14 squares, scored by the longest path cleared with a lenient table, max 750), **Track the Dot** (alone, two rounds 375 + 375, 150 for one of two dots). **Cup Shuffle is retired** (not allowed from Dec 6; the code enforces it).
- Last runs: Memory Match Dec 9 and Dec 12, Reaction Tap Dec 10 and Dec 13, Path Recall Dec 11 (and Dec 15 draft), Track the Dot Dec 14. There is no fixed gap in the code or in Luke's notes. In practice repeats have been 3 to 4 days apart (Memory Match Dec 9 → Dec 12, Reaction Tap Dec 10 → Dec 13, Path Recall Dec 11 → Dec 15 draft), so pick the game that has been out the longest and never one that ran in the last 2–3 days.
- Older, game-only slot-5 days (Nov 26 – Dec 8) are listed in the archive as `game-only`, for example Reaction Tap 1,000 or City Street 1,000.

## Rotation and recency rules (summary)

1. Spotlight: 3 different clue styles per day; 1 sports + 1 film/TV + 1 music; current and widely known; hard clues never name the answer.
2. Time Warp: 5 huge familiar events, late 90s to now, never repeated, no Berlin Wall, Lehman or Mandela.
3. World Rush: one easy + one medium-hard famous sight, never obscure capitals, never reuse a pin.
4. Clusters: hard, red herrings, exactly one solution, mix of group types.
5. Think Fast part 1: never the same type on consecutive days; number sequences never close together.
6. Think Fast part 2: do not reuse a game too soon; Cup Shuffle is retired.
7. Word Nerd follows the fixed 5-game cycle above.
8. Bug fixes can merge after tests; new day content needs Luke's explicit per-item OK on the review Page. Never publish a batch on a general OK.

## How a day is chosen in the code (for unpinned days)

- `DAY_OVERRIDES["YYYY-MM-DD"] = { worldRush: i, history: i, sports: i, ... }` in `content.js` pins pool indexes for a day. Pinned indexes are removed from the rotation queue.
- Without a pin, `baseDailySet` in `app.js` falls back to the append-safe rotation (`FROZEN` as-played window for Oct 23 – Nov 14, then the fresh queue of not-yet-scheduled pool entries). **That is the "old pool" behavior and it must not be used for live days.**
- Think Fast part 1 comes from `THINK_RIDDLES["date"]` in `content.js` (ES in `content.es.js`). Part 2 is scheduled by day lists in `memory-match.js`, `reaction-tap.js` and `eagle-eye.js`.
- ES content lives in `content.es.js`, indexed the same as EN.

## NOT to be used — the old pool and rotation styles

These are in the archive for reference only. Do not draft new days in these shapes:

- **World Rush with a third question** (a pin pair plus a multiple-choice or an extra pair question: 450 + 450 + 100). Seen Oct 23 – Nov 24. Example Oct 24: Athens + Singapore, then "The Atacama Desert lies mostly in which country?" Also the early pool leaned on mid-size capitals (Tallinn, Bishkek, Skopje, Tirana, Valletta, Windhoek), which are **obscure and retired**.
- **Time Warp as two rounds** (4 events 400 + 5 events 600) with two unrelated themes and events from antiquity to now. Example Oct 24: "Disasters" (Great Fire of London 1666 … Hindenburg 1937) and "Women's history" (Seneca Falls 1848 …). Seen Oct 23 – Nov 24. Current Time Warp is one 5-event, late-90s-to-now timeline.
- **Spotlight as multiple-choice / typed trivia** ("How many rings are on the Olympic flag?", "Fill in the blank: Lou Gehrig's nickname was "The Iron ___"", "Logo clue:", "Silhouette clue:", stat-chart and bracket questions) with no required sports/film/music split and no ban on repeating a style. Seen Oct 23 – Dec 8 (a single multiple-choice "who said it" question, Dec 11 Q1, was approved in the new format, but it is the exception, not the pattern).
- **Think Fast as two brain puzzles** from the pool (math, logic, illusion, riddle, sequence, guesstimate, 400 + 600, "Brain Teaser"). Seen Oct 23 – Nov 25. Then Cup Shuffle + Track the Dot (Nov 26 – Dec 2, retired) and game-only days with no part 1 (Nov 29 – Dec 8).
- **The backup pool entries** (`worldRush[6]`, `history[6]`, `sports[6]`: Dakar / Ljubljana, Music / Exploration, golf holes) are exactly what a day must never fall back to.
- **Easy Clusters built only from "___ ball / ___ board" style groups** ("___ ball: FOOT, BASKET, SNOW") with no red herrings.

## Used — don't repeat

Generated from `archive/days/*.json` by `tools/archive-docs.js`. Re-run it after adding a day.

<!-- USED:START -->
### Used Time Warp events (402)

Format: date, year of the event, event. Never reuse an event, or a near-duplicate of one.

- **2026-10-23** — Companies / Revolutions: Ford Motor Company founded (1903); Disney founded (1923); Microsoft founded (1975); Netflix founded (1997); English Civil War begins (1642); Glorious Revolution (1688); Haitian Revolution begins (1791); Mexican War of Independence begins (1810); Revolutions of 1848 begin (1848)
- **2026-10-24** — Disasters / Women's history: Great Fire of London (1666); Krakatoa erupts (1883); San Francisco earthquake (1906); Hindenburg disaster (1937); Seneca Falls Convention (1848); New Zealand grants women the vote (1893); Amelia Earhart flies solo across the Atlantic (1932); Valentina Tereshkova goes to space (1963); Margaret Thatcher becomes UK PM (1979)
- **2026-10-25** — Communication / Medieval: Morse sends "What hath God wrought" (1844); First transatlantic telegraph cable (1858); Marconi's transatlantic radio signal (1901); First handheld mobile phone call (1973); Viking raid on Lindisfarne (793); First Crusade begins (1096); Hundred Years' War begins (1337); Joan of Arc executed (1431); Treaty of Tordesillas (1494)
- **2026-10-26** — Sports moments / Cold War: Babe Ruth hits 60 home runs (1927); Jesse Owens wins 4 golds in Berlin (1936); Jackie Robinson's MLB debut (1947); Bannister's four-minute mile (1954); NATO founded (1949); Korean War begins (1950); Bay of Pigs invasion (1961); Nixon visits China (1972); Soviet Union dissolves (1991)
- **2026-10-27** — Video games / Renaissance & Reformation: Pong released (1972); Pac-Man released (1980); Game Boy released (1989); PlayStation released (Japan) (1994); Sistine Chapel ceiling completed (1512); Luther's 95 Theses (1517); Shakespeare born (1564); King James Bible published (1611); Mayflower reaches America (1620)
- **2026-10-28** — Modern inventions / World history: Telephone patented (1876); Edison's light bulb (1879); Wright brothers' first flight (1903); First TV demonstration (1926); Black Death reaches Europe (1347); Columbus reaches the Americas (1492); Declaration of Independence (1776); Eiffel Tower completed (1889); Apollo 11 Moon landing (1969)
- **2026-10-29** — Brands / Wars & revolutions: Coca-Cola invented (1886); McDonald brothers open their first restaurant (1940); Apple founded (1976); Google founded (1998); Battle of Hastings (1066); Magna Carta signed (1215); American Revolution begins (1775); Storming of the Bastille (1789); World War I begins (1914)
- **2026-10-30** — Technology / Great discoveries: Gutenberg printing press (1440); First steam locomotive (1804); Marconi's first wireless transmissions (1895); World Wide Web invented (1989); Galileo's telescope (1609); Newton's Principia (1687); Darwin's Origin of Species (1859); Curie discovers radium (1898); Penicillin discovered (1928)
- **2026-10-31** — Sports history / Ancient & medieval: First modern Olympics (1896); First FIFA World Cup (1930); First Super Bowl (1967); Michael Jordan's first title (1991); Great Pyramid of Giza built (-2560); Founding of Rome (legend) (-753); Julius Caesar assassinated (-44); Fall of Western Rome (476); Marco Polo reaches China (1275)
- **2026-11-01** — Classic novels / Renaissance to pirates: Frankenstein published (1818); Alice's Adventures in Wonderland published (1865); Dracula published (1897); The Great Gatsby published (1925); Michelangelo's David completed (1504); Anne Boleyn beheaded (1536); Shakespeare's Globe Theatre opens (1599); Salem witch trials begin (1692); Blackbeard killed in battle (1718)
- **2026-11-02** — Movie classics / Growing America: The Wizard of Oz released (1939); Psycho released (1960); The Godfather released (1972); Back to the Future released (1985); Battle of the Alamo (1836); First transcontinental railroad completed (1869); Grand Canyon becomes a national park (1919); Mount Rushmore completed (1941); Hawaii becomes a state (1959)
- **2026-11-03** — Pop music / Crowns: Aretha Franklin releases "Respect" (1967); Michael Jackson's Thriller released (1982); Spice Girls release "Wannabe" (1996); Taylor Swift releases her debut album (2006); Henry VIII becomes king (1509); Elizabeth I crowned (1559); King Charles I executed (1649); Napoleon crowned Emperor (1804); Queen Victoria crowned (1838)
- **2026-11-04** — Space age / Shots that shook the world: Apollo 13's "Houston, we've had a problem" (1970); Challenger disaster (1986); First crew moves into the ISS (2000); Curiosity rover lands on Mars (2012); Abraham Lincoln assassinated (1865); Archduke Franz Ferdinand assassinated (1914); John F. Kennedy assassinated (1963); John Lennon killed in New York (1980); Yitzhak Rabin assassinated (1995)
- **2026-11-05** — Disney movies / Art moments: Disney's Cinderella released (1950); Mary Poppins released (1964); Disney's Aladdin released (1992); Frozen released (2013); Leonardo finishes The Last Supper (1498); Rembrandt paints The Night Watch (1642); Grant Wood paints American Gothic (1930); Warhol shows his Campbell's Soup Cans (1962); Bob Ross's The Joy of Painting premieres (1983)
- **2026-11-06** — Modern America / War and peace: Prohibition begins (1920); Rosa Parks arrested in Montgomery (1955); Nixon resigns the presidency (1974); September 11 attacks (2001); American Civil War ends (1865); World War I ends (1918); World War II begins in Europe (1939); Falklands War (1982); Iraq War begins (2003)
- **2026-11-07** — Landmarks / Tech milestones: Big Ben's clock tower completed (1859); Hollywood Sign put up (1923); Seattle's Space Needle opens (1962); London Eye opens (2000); Bíró patents the ballpoint pen (1938); First Polaroid instant camera sold (1948); First barcode scanned at a checkout (1974); Bitcoin launched (2009); ChatGPT released (2022)
- **2026-11-08** — TV landmarks / Famous books: Star Trek premieres (1966); M*A*S*H finale airs (1983); The Sopranos premieres (1999); Game of Thrones premieres (2011); Robinson Crusoe published (1719); A Christmas Carol published (1843); First Sherlock Holmes story published (1887); The Hobbit published (1937); To Kill a Mockingbird published (1960)
- **2026-11-09** — Explorers & discoveries / Famous battles: Marco Polo leaves medieval Venice on his journey to Asia (1271); The expedition begun by Magellan completes the first voyage around the world (1522); Charles Darwin sets sail on HMS Beagle, before publishing his theory of evolution (1831); Sojourner, NASA’s first Mars rover, explores the Red Planet (1997); Bunker Hill: colonial militia face British troops near Boston early in the American Revolution. (1775); Yorktown: British surrender in the American Revolutionary War (1781); Gettysburg: Union and Confederate armies clash in the U.S. Civil War (1863); The Somme: a major battle of World War I (1916); Midway: a major U.S.–Japan naval battle in World War II (1942)
- **2026-11-10** — Blockbusters / Women who made history: King Kong released (1933); E.T. released (1982); The Lion King released (1994); Avatar released (2009); Florence Nightingale opens her nursing school (1860); Mother Teresa founds the Missionaries of Charity (1950); Indira Gandhi becomes PM of India (1966); Sally Ride becomes the first American woman in space (1983); Kamala Harris becomes US Vice President (2021)
- **2026-11-11** — Pop-culture debuts / Animated movie milestones: Superman debuts in Action Comics #1 (1938); Peanuts comic strip debuts (1950); First Pokémon games released (1996); Fortnite released (2017); Disney’s original animated Pinocchio is released (1940); Disney’s original animated The Little Mermaid is released (1989); Finding Nemo is released (2003); The first Despicable Me film is released (2010); Encanto is released (2021)
- **2026-11-12** — American events / Great journeys: The Erie Canal opens (1825); The US buys Alaska from Russia (1867); Mount St. Helens erupts (1980); Hurricane Katrina hits the Gulf Coast (2005); Hannibal crosses the Alps with his army (-218); Zheng He sets sail on his first treasure voyage (1405); Magellan's expedition completes the first trip around the world (1522); Nellie Bly finishes her race around the world in 72 days (1890); The Kon-Tiki raft sets sail across the Pacific (1947)
- **2026-11-13** — Sky discoveries / Books that changed minds: Uranus discovered (1781); Neptune discovered (1846); Pluto discovered (1930); Pluto reclassified as a dwarf planet (2006); Adam Smith's The Wealth of Nations (1776); The Communist Manifesto (1848); The Diary of Anne Frank published (1947); Rachel Carson's Silent Spring (1962); Hawking's A Brief History of Time (1988)
- **2026-11-14** — Fun favorites / Famous firsts and big moments: Ford introduces the Mustang (1964); The sports network ESPN launches (1979); The Fresh Prince of Bel-Air premieres on NBC (1990); The Mandalorian premieres (2019); Wonder Woman debuts in All Star Comics (1941); Sam Walton opens the first Walmart in Rogers, Arkansas (1962); The Muppet Show premieres (1976); Cartoon Network launches (1992); The Patriots beat the Falcons in Super Bowl LI after the biggest comeback in Super Bowl history (2017)
- **2026-11-15** — Brands and fun favorites / Fun firsts and crazes: Edwin Perkins creates Kool-Aid (1927); Earl Tupper introduces Tupperware (1946); Jeopardy! premieres on NBC (1964); Angry Birds is released (2009); The Switchback Railway, Coney Island's first roller coaster, opens (1884); Peter Pan premieres on stage in London (1904); Gatorade is developed at the University of Florida (1965); Wheel of Fortune premieres on NBC (1975); Snapchat launches (2011)
- **2026-11-16** — American milestones / American snapshots: Nathan's Famous opens as a hot dog stand on Coney Island (1916); The Little Rock Nine enroll at Central High School (1957); The first Blockbuster Video store opens in Dallas (1985); Apple introduces the first iPad (2010); Mark Twain publishes The Adventures of Tom Sawyer (1876); Gold is discovered in the Klondike (1896); Kleenex is first sold, as a cold-cream remover (1924); Supreme Court rules segregated public schools unconstitutional (1954); Tickle Me Elmo becomes the must-have holiday toy (1996)
- **2026-11-17** — American history / Turning points: Levi Strauss and Jacob Davis receive a patent for blue jeans (1873); The Pledge of Allegiance is first recited by schoolchildren (1892); World War II ends (1945); The first Earth Day is held (1970); The Gunpowder Plot against Parliament (1605); The Great Plague of London begins (1665); Treaty of Paris ends the American Revolutionary War (1783); Mount Tambora erupts (1815); The German Empire is proclaimed (1871)
- **2026-11-18** — Women who made history / Trailblazers through the ages: Helen Keller learns the word "water" with her teacher Anne Sullivan (1887); Marie Curie becomes the first woman to win a Nobel Prize (1903); The Oprah Winfrey Show goes national (1986); Hillary Clinton becomes the first woman nominated for president by a major party (2016); Cleopatra, the last queen of Egypt, dies (-30); Catherine the Great takes the Russian throne (1762); Harriet Tubman escapes slavery (1849); Wilma Rudolph wins three Olympic gold medals in Rome (1960); Malala Yousafzai wins the Nobel Peace Prize (2014)
- **2026-11-19** — Movies and TV / Screen history: The Flintstones premieres as the first prime-time animated series (1960); Willy Wonka & the Chocolate Factory is released (1971); Home Alone is released (1990); The Hunger Games hits theaters (2012); Gone with the Wind is released (1939); Scooby-Doo, Where Are You! premieres (1969); Ghostbusters is released (1984); SpongeBob SquarePants debuts on Nickelodeon (1999); Black Panther is released (2018)
- **2026-11-20** — Snacks and sips / Famous openings: Oreo cookies are introduced (1912); Twinkies are introduced (1930); The Big Mac is introduced (1967); Starbucks starts selling the Pumpkin Spice Latte (2003); John Adams becomes the first president to live in the White House (1800); The capstone is placed atop the Washington Monument (1884); The Lincoln Memorial is dedicated (1922); The Sydney Harbour Bridge opens (1932); The Three Gorges Dam wall is completed (2006)
- **2026-11-21** — Time capsule / Toys and gadgets: The soft drink Dr Pepper is first sold (1885); Ruth Wakefield's Toll House cookie recipe appears in her cookbook (1938); VHS video recorders go on sale in the United States (1977); The word game Wordle is released and goes viral (2021); Mr. Potato Head goes on sale (1952); Mattel introduces Hot Wheels (1968); Coleco produces the first Cabbage Patch Kids dolls (1982); Furby is released (1998); Nintendo Switch is released (2017)
- **2026-11-22** — Rivals and showdowns / Pop-culture favorites: Seabiscuit beats War Admiral in their match race (1938); Marvel launches the Fantastic Four to compete with DC's Justice League (1961); Coca-Cola launches New Coke to fight Pepsi's gains (1985); Apple's "Get a Mac" ads pit a Mac against a PC (2006); Popeye the Sailor Man first appears in a newspaper comic strip (1929); Play-Doh goes on sale as a toy (1956); The Happy Meal goes national in the U.S. (1979); The Teletubbies arrive on TV (1997); The "Gangnam Style" dance craze takes off (2012)
- **2026-11-23** — Games and sports / History's big moments: James Naismith invents basketball (1891); The team that becomes the Harlem Globetrotters starts playing in Chicago (1926); The NBA is born as the Basketball Association of America (1946); ESPN holds the first X Games, then called the Extreme Games (1995); Paul Revere makes his famous midnight ride (1775); Charlie Chaplin's 'Little Tramp' first appears on movie screens (1914); The United Nations is founded (1945); Germany reunifies (1990); Pope Francis becomes the first pope from the Americas (2013)
- **2026-11-24** — Thanksgiving roots / Kitchen helpers: The Pilgrims' harvest feast at Plymouth (1621); President George Washington issues the first Thanksgiving proclamation under the Constitution (1789); Abraham Lincoln proclaims a national day of Thanksgiving (1863); Macy's holds its first Thanksgiving Day Parade (1924); Josephine Cochrane patents the first successful dishwasher (1886); KitchenAid introduces its first stand mixer (1919); The first nonstick Teflon frying pans are made (1954); Cuisinart food processors are introduced (1973); Philips launches the Airfryer, popularizing air fryers (2010)
- **2026-11-25** — Hits everyone remembers: High School Musical premieres on TV (2006); Shakira's "Waka Waka" becomes the official World Cup song (2010); The "Harlem Shake" dance video craze goes viral (2013); Luis Fonsi and Daddy Yankee release "Despacito" (2017); Squid Game premieres and becomes a worldwide hit (2021)
- **2026-11-26** — Games, movies and a mega hit: The first Guitar Hero video game comes out (2005); Kung Fu Panda hits movie theaters (2008); Candy Crush Saga is released (2012); Mad Max: Fury Road hits theaters (2015); "Old Town Road" breaks the US chart record for most weeks at No. 1 (2019)
- **2026-11-27** — Viral videos to chart-toppers: The "Charlie Bit My Finger" video is posted online (2007); Justin Bieber releases "Baby" (2010); Flappy Bird is pulled from app stores at the height of its popularity (2014); Fidget spinners become the must-have toy craze (2017); Olivia Rodrigo releases "drivers license" (2021)
- **2026-11-28** — Apps, memes and a gaming craze: Hannah Montana premieres on TV (2006); WhatsApp launches (2009); Grumpy Cat becomes an internet star (2012); "The Dress" splits the internet: blue and black, or white and gold? (2015); Animal Crossing: New Horizons comes out (2020)
- **2026-11-29** — Songs, swipes and superstars: Rihanna releases "Umbrella" (2007); Fruit Ninja is released for phones (2010); Mark Ronson and Bruno Mars release "Uptown Funk" (2014); Ed Sheeran releases "Shape of You" (2017); KPop Demon Hunters becomes a worldwide hit (2025)
- **2026-11-30** — From Pokémon to a royal wedding: Pokémon arrives in the US (1998); Pixar's WALL-E hits theaters (2008); Temple Run comes out on phones (2011); The first Apple Watch goes on sale (2015); Prince Harry marries Meghan Markle (2018)
- **2026-12-01** — From a rock opera to a streaming smash: Queen's "Bohemian Rhapsody" is released (1975); Seinfeld premieres (1989); The Matrix hits theaters (1999); Breaking Bad premieres (2008); Stranger Things premieres on Netflix (2016)
- **2026-12-02** — From an underdog boxer to a Top Gun reunion: Rocky hits theaters (1976); Die Hard hits theaters (1988); Gladiator hits theaters (2000); Inception hits theaters (2010); Top Gun: Maverick hits theaters (2022)
- **2026-12-03** — Holiday screen favorites: It's a Wonderful Life hits theaters (1946); A Christmas Story hits theaters (1983); Mariah Carey releases "All I Want for Christmas Is You" (1994); How the Grinch Stole Christmas hits theaters (2000); Elf hits theaters (2003)
- **2026-12-04** — From a falling-block classic to a building craze: Tetris is created (1984); Sonic the Hedgehog is released (1991); Halo: Combat Evolved is released (2001); The Nintendo Wii is released in the US (2006); Minecraft 1.0 is officially released (2011)
- **2026-12-05** — From a material-world smash to a whistled hit: Madonna releases "Like a Virgin" (1984); Nirvana releases Nevermind (1991); Britney Spears releases the single "...Baby One More Time" (1998); American Idol premieres on Fox (2002); Pharrell Williams releases "Happy" (2013)
- **2026-12-06** — From a dinosaur blockbuster to a Dark Knight: Jurassic Park hits theaters (1993); Titanic hits theaters (1997); The Lord of the Rings: The Fellowship of the Ring hits theaters (2001); Finding Nemo hits theaters (2003); The Dark Knight hits theaters (2008)
- **2026-12-07** — From a time-traveling DeLorean to a Hollywood biopic: Back to the Future hits theaters (1985); Forrest Gump hits theaters (1994); The Office premieres on NBC (2005); The Avengers hits theaters (2012); Oppenheimer hits theaters (2023)
- **2026-12-08** — From a warrior heroine to a plumber's big-screen jump: Disney's Mulan hits theaters (1998); Mean Girls hits theaters (2004); Shark Tank premieres on ABC (2009); Crazy Rich Asians hits theaters (2018); The Super Mario Bros. Movie hits theaters (2023)
- **2026-12-09** — From a music-sharing shock to a new social app: Napster launches (1999); Apple opens the iTunes Music Store (2003); First Android phone goes on sale (2008); Disney+ launches in the US (2019); Threads launches (2023)
- **2026-12-10** — Headlines the whole world remembers: Dolly the sheep is born, the first mammal cloned from an adult cell (1996); France wins the World Cup on home soil, beating Brazil 3-0 in the final (1998); The world celebrates the start of the new millennium (2000); U.S. forces kill Osama bin Laden in Pakistan (2011); The WHO declares COVID-19 a pandemic (2020)
- **2026-12-11** — Unforgettable sports moments: The U.S. "Dream Team" of NBA stars wins Olympic basketball gold in Barcelona (1992); The U.S. women win the World Cup on penalty kicks, sealed by Brandi Chastain's famous shot (1999); Michael Phelps wins a record eight gold medals at one Olympics (2008); The Chicago Cubs win the World Series, ending a 108-year drought (2016); Tiger Woods wins the Masters, his first major title in 11 years (2019)
- **2026-12-12** — Modern space milestones: The International Space Station welcomes its first crew (2000); Pluto is reclassified as a dwarf planet (2006); NASA's Curiosity rover lands on Mars (2012); The first image of a black hole is released (2019); The James Webb Space Telescope releases its first deep-field image (2022)
- **2026-12-13** — Toy crazes: Bratz dolls hit stores (2001); Webkinz plush pets launch (2005); Zhu Zhu Pets robotic hamsters launch (2009); Hatchimals sell out for the holidays (2016); Bitzee digital pets launch (2023)
- **2026-12-14** — News stories the world followed: President Bill Clinton is impeached by the House of Representatives (1998); Saddam Hussein is captured by US forces (2003); Michael Jackson dies (2009); A huge earthquake and tsunami strike Japan (2011); Donald Trump is elected US president for the first time (2016)
- **2026-12-15** (draft-pending) — Moments the world watched: The Supreme Court ends the Florida recount, settling the Bush-Gore presidential election (2000); The Beijing Summer Olympics open with a spectacular ceremony (2008); All 33 trapped Chilean miners are rescued after 69 days underground (2010); A total solar eclipse sweeps across the United States from Oregon to South Carolina (2017); Tom Brady wins a record seventh Super Bowl (2021)

### Used Spotlight subjects (162 questions)

Format: date, then style: subject. For a reveal ladder or career path the subject is the person; for other styles it is the question stem. Do not reuse a person.

- **2026-10-23**: multiple-choice: How many rings are on the Olympic flag? | typed-answer: Logo clue: NFL team with three four-pointed star shapes (hypocycloids… | typed-answer: Bob Beamon's famous 1968 Olympic long jump happened in which city?
- **2026-10-24**: multiple-choice: In the NBA, a made shot from beyond the arc is worth how many points? | typed-answer: Silhouette clue: Lakers/Bucks center famous for the "skyhook", born L… | typed-answer: Which country won the first FIFA Women's World Cup in 1991?
- **2026-10-25**: multiple-choice: The Stanley Cup is awarded in which sport? | typed-answer: Fill in the blank: Lou Gehrig's nickname was "The Iron ___". | typed-answer: Which player won the "Golden Slam" (all four majors plus Olympic gold…
- **2026-10-26**: multiple-choice: How long is a marathon? | typed-answer: Logo clue: MLB team with a pair of socks in its logo, plays at Fenway… | typed-answer: Who won the first-ever NBA MVP award (1955–56 season)?
- **2026-10-27**: multiple-choice: Sumo wrestling originated in which country? | typed-answer: Which team won Super Bowl I? | typed-answer: In what year did Roger Federer win his first Wimbledon singles title?
- **2026-10-28**: multiple-choice: Which team won Super Bowl LVIII (Feb 2024)? | typed-answer: Silhouette clue: NBA forward, 6'9", taken No. 1 overall in the 2003 d… | typed-answer: Who holds MLB's career home run record (762)?
- **2026-10-29**: multiple-choice: Which country won the 2022 FIFA World Cup? | typed-answer: Logo clue: NFL team, star on the helmet, plays in Arlington, TX. | typed-answer: Which man has won the most Grand Slam singles titles (24)?
- **2026-10-30**: multiple-choice: How many players does each NHL team have on the ice (incl. goalie) at… | typed-answer: Silhouette clue: golfer famous for the red Sunday shirt, 15 majors. | typed-answer: Fill in the blank: Wilt Chamberlain scored ___ points in a single NBA…
- **2026-10-31**: multiple-choice: Which franchise has Michael Jordan's six NBA titles? | typed-answer: Logo clue: MLB team with interlocking 'NY', 27 World Series titles. | typed-answer: Which QB has the most Super Bowl wins (7)?
- **2026-11-01**: typed-answer: The NFL's championship trophy, awarded to the Super Bowl winner, is n… | typed-answer: This bar shows the NFL's all-time career rushing record: 18,355 yards… | bracket: Joe Namath's Jets were 18-point underdogs. Who won Super Bowl III?
- **2026-11-02**: guess: In what year did the Chicago Cubs win the World Series, ending a 108-… | typed-answer: Diagram: Atlanta Olympics, women's team gymnastics — a U.S. gymnast l… | match: Match each legend to their famous record.
- **2026-11-03**: multiple-choice: Exactly one statement is false. Which? | typed-answer: Red and white: an Original Six NHL team from Detroit. Name the team. | team-path-order: Charles Barkley
- **2026-11-04**: multiple-choice: Which happened first? | typed-answer: No. 7 — Denver Broncos quarterback famous for "The Drive" against Cle… | multiple-choice: Who won more NBA championships as a player?
- **2026-11-05**: typed-answer: In ten-pin bowling, what is a perfect game score? | typed-answer: This bar shows 714 career home runs, the MLB record until 1974, set b… | bracket: A last-second field goal went wide right. Who won Super Bowl XXV?
- **2026-11-06**: guess: In what year did Atlanta host the Summer Olympics? | typed-answer: Diagram: 1988 World Series Game 1, bottom of the 9th — a limping Dodg… | match: Match each legend to their record.
- **2026-11-07**: multiple-choice: In tennis, what is a 40–40 score called? | typed-answer: Blue and orange: the NHL team from Alberta's capital. Name the team. | typed-answer: Name the one player who was a teammate (same team, same season) of al…
- **2026-11-08**: multiple-choice: Which happened first? | typed-answer: No. 4 — Green Bay Packers quarterback, the only player to win three s… | typed-answer: In an ordinary singles tennis rally (not wheelchair tennis), your opp…
- **2026-11-09**: multiple-choice: Which player beat Dominique Wilkins in the 1988 NBA Slam Dunk Contest… | typed-answer: Houston Rockets legend Hakeem ___ was nicknamed “The Dream” and dazzl… | typed-answer: Which two-sport star played baseball for the Kansas City Royals and f…
- **2026-11-10**: multiple-choice: In what year did the Boston Red Sox win the World Series and end the… | typed-answer: In 1999, Brandi ___ scored the USA’s winning Women’s World Cup penalt… | typed-answer: After the Knicks and Seattle SuperSonics, Patrick Ewing finished his…
- **2026-11-11**: multiple-choice: Exactly one statement is false. Which? | typed-answer: Blue and white: an Original Six NHL team from Toronto. Name the team. | typed-answer: Which NBA legend nicknamed “The Mailman” finished with more career re…
- **2026-11-12**: either-or-pair: Over or Under? Pick the true side.: Tom Brady won OVER 5 Super Bowls | typed-answer: Which NFL team's rowdy end-zone fans are known as the "Dawg Pound"? | match: Match each NFL legend to the team he is best known for.
- **2026-11-13**: typed-answer: A "hole in one" happens in which sport? | typed-answer: This bar shows 755 career home runs — the MLB record for 33 years, se… | match: Match each Olympian to their feat.
- **2026-11-14**: multiple-choice: Which NFL star co-hosts the hit podcast "New Heights" with his older… | reveal-ladder: Muhammad Ali | match: Match each sports star to his famous nickname.
- **2026-11-15**: multiple-choice: Which team selected French star Victor Wembanyama with the No. 1 pick… | reveal-ladder: Patrick Mahomes | team-path-order: Put these Summer Olympics host cities in order, earliest Ga…
- **2026-11-16**: either-or-pair: Over or Under? Pick the true side.: The Montreal Canadiens have won OVER 20 Stanley Cups | reveal-ladder: Alex Ovechkin | multiple-choice: What is the name of the machine that resurfaces the ice between perio…
- **2026-11-17**: multiple-choice: Which sweet treat, served with cream, is a famous tradition at the Wi… | multiple-choice: Which tennis star won the 2022 US Open at age 19 and became the young… | match: Match each tennis star to the country they play or played for.
- **2026-11-18**: either-or-pair: Which came first?: Kathrine Switzer runs the Boston Marathon as an official entrant | reveal-ladder: Danica Patrick | team-path-order: Put these athletes in order of when each won her first Olym…
- **2026-11-19**: multiple-choice: In casual golf, what is a "mulligan"? | reveal-ladder: Ray Lewis | team-path-order: Put these quarterbacks in order of when each first won a Su…
- **2026-11-20**: either-or-pair: Which came first?: Evel Knievel tries to jump a canyon on a rocket-powered motorcycle | multiple-choice: Which fast-growing paddle sport is played with a hollow plastic ball… | match: Match each star to her or his sport.
- **2026-11-21**: multiple-choice: In the hit TV show "Ted Lasso," an American football coach is hired t… | reveal-ladder: Kevin Durant | team-path-order: Put the three Triple Crown horse races in the order they ar…
- **2026-11-22**: typed-answer: Which former NFL tight end won four Super Bowls, three with the Patri… | reveal-ladder: Michael Strahan | bracket: Host Brazil faced Germany. Which team won, 7-1?
- **2026-11-23**: typed-answer: Which college football program's teams are nicknamed the 'Fighting Ir… | reveal-ladder: Tim Tebow | team-path-order: Put these Heisman Trophy winners in order, earliest first.
- **2026-11-24**: multiple-choice: What is the popular name for the foot races that many towns hold on T… | reveal-ladder: John Madden | team-path-order: Put these sports stars in order of birth year, oldest first.
- **2026-11-25**: multiple-choice: Which superstar singer's fans call themselves the "BeyHive"? | typed-answer: Which NBA star holds the record for the most three-pointers made in a… | reveal-ladder: Canelo Álvarez
- **2026-11-26**: multiple-choice: Which NBA star is famous for his huge beard and the nickname "The Bea… | typed-answer: Which fiery British chef hosts Hell's Kitchen and is famous for yelli… | reveal-ladder: John Cena
- **2026-11-27**: multiple-choice: Which pop star calls her fans her "Little Monsters"? | typed-answer: Which Iowa star became NCAA Division I basketball's all-time leading… | reveal-ladder: Conor McGregor
- **2026-11-28**: multiple-choice: Which tennis star, born in Japan, has won four Grand Slam singles tit… | typed-answer: Which reality TV star, famous from Keeping Up with the Kardashians, c… | reveal-ladder: Tyreek Hill
- **2026-11-29**: multiple-choice: Which actor plays secret agent Ethan Hunt in the Mission: Impossible… | typed-answer: Which spooky WWE legend, known as "The Deadman", wrestled for the com… | reveal-ladder: Jake Paul
- **2026-11-30**: multiple-choice: Which singer released the 2022 smash album "Un Verano Sin Ti"? | typed-answer: Which actor starred as Jack in Titanic and later won a Best Actor Osc… | reveal-ladder: Marshawn Lynch
- **2026-12-01**: multiple-choice: Which baseball star won American League MVP in 2023 and National Leag… | typed-answer: Which British singer released the 2011 smash album "21," with the hit… | reveal-ladder: Denzel Washington
- **2026-12-02**: multiple-choice: Which British Formula One driver won his first world title in 2008 wi… | reveal-ladder: Whitney Houston | reveal-ladder: Robert Downey Jr.
- **2026-12-03**: multiple-choice: Which actor plays the armored bounty hunter in The Mandalorian and Jo… | typed-answer: Which Denver Nuggets center was named NBA Finals MVP when the team wo… | reveal-ladder: Elton John
- **2026-12-04**: multiple-choice: Which boxer became the youngest heavyweight champion in history in 19… | typed-answer: Which American actress starred in Pretty Woman and won a Best Actress… | reveal-ladder: Sidney Crosby
- **2026-12-05**: multiple-choice: Which gymnast has won the most Olympic and World Championship medals… | typed-answer: Which Detroit rapper won an Oscar for the song "Lose Yourself" from t… | reveal-ladder: Robin Williams
- **2026-12-06**: multiple-choice: Which Canadian actor stars as the wisecracking Marvel antihero Deadpo… | typed-answer: Which Boston Red Sox slugger, nicknamed "Big Papi," helped end the Cu… | reveal-ladder: Stevie Wonder
- **2026-12-07**: multiple-choice: Which artist's 2016 album Starboy debuted at No. 1 on the Billboard 2… | typed-answer: Which American actress played Katniss in The Hunger Games and won a B… | reveal-ladder: Chloe Kim
- **2026-12-08**: multiple-choice: Which U.S. midfielder scored a hat-trick, including a shot from midfi… | typed-answer: Which singer starred as Disney Channel's Hannah Montana and won her f… | reveal-ladder: Margot Robbie
- **2026-12-09**: match: Match each actor to the film in which he played Batman. | reveal-ladder: Alex Rodriguez | order: Put these Drake albums in order of release, earliest first.
- **2026-12-10**: match: Holiday hits: match each singer to the Christmas song they're famous… | career-path: Odell Beckham Jr. | order: Put these Dwayne Johnson movies in order of release, earliest first.
- **2026-12-11**: multiple-choice: Who said it? "I'll be back." Which action star made this line famous? | match: Match each athlete to the feat they're known for. | career-path: Justin Timberlake
- **2026-12-12**: order: Put these hit songs in order of release, earliest first. | match: Match each star to the TV comedy they starred in. | career-path: Tony Romo
- **2026-12-13**: order: Put these hit songs in order of release, earliest first. | match: Match each star to the movie or show they're famous for. | career-path: Kawhi Leonard
- **2026-12-14**: either-or-pair: Which came first?: Taylor Swift releases "Love Story" | reveal-ladder: Zendaya | career-path: Mohamed Salah
- **2026-12-15** (draft-pending): either-or-pair: Tribute to Liv and Dan: congrats to the newlyweds!: Which school did Daniel Kuzemka go to… | reveal-ladder: Ed Sheeran | order: Put these Lionel Messi milestones in order, earliest first.

### Used World Rush pins (108)

Format: date, then each pin with its coordinates. Never reuse a pin or pick a place within about 300 km of one already used.

- **2026-10-23**: Dubai, UAE (25.2, 55.27); Rio de Janeiro, Brazil (-22.91, -43.17)
- **2026-10-24**: Athens, Greece (37.98, 23.73); Singapore (1.35, 103.82)
- **2026-10-25**: Stockholm, Sweden (59.33, 18.07); Bogotá, Colombia (4.71, -74.07)
- **2026-10-26**: Addis Ababa, Ethiopia (9.03, 38.74); Chicago, USA (41.88, -87.63)
- **2026-10-27**: Beijing, China (39.9, 116.41); Dublin, Ireland (53.35, -6.26)
- **2026-10-28**: Tbilisi, Georgia (41.72, 44.79); Asunción, Paraguay (-25.28, -57.63)
- **2026-10-29**: Tashkent, Uzbekistan (41.31, 69.28); Lusaka, Zambia (-15.42, 28.28)
- **2026-10-30**: Valletta, Malta (35.9, 14.51); Kampala, Uganda (0.32, 32.58)
- **2026-10-31**: Windhoek, Namibia (-22.57, 17.08); Riga, Latvia (56.95, 24.11)
- **2026-11-01**: Vilnius, Lithuania (54.69, 25.28); Quito, Ecuador (-0.22, -78.51)
- **2026-11-02**: Tallinn, Estonia (59.44, 24.75); Maputo, Mozambique (-25.97, 32.57)
- **2026-11-03**: Bishkek, Kyrgyzstan (42.87, 74.61); Suva, Fiji (-18.14, 178.44)
- **2026-11-04**: Las Vegas, Nevada, USA (36.17, -115.14); Vientiane, Laos (17.98, 102.63)
- **2026-11-05**: Yerevan, Armenia (40.18, 44.51); Seattle, Washington, USA (47.61, -122.33)
- **2026-11-06**: Skopje, North Macedonia (42, 21.43); La Paz, Bolivia (-16.5, -68.13)
- **2026-11-07**: Tirana, Albania (41.33, 19.82); Honolulu, Hawaii, USA (21.3069, -157.8583)
- **2026-11-08**: Vienna, Austria (48.21, 16.37); Melbourne, Australia (-37.81, 144.96)
- **2026-11-09**: Lisbon, Portugal (38.73, -9.15); Hong Kong (22.3, 114.2)
- **2026-11-10**: New York City, USA (40.71, -74.01); Kuala Lumpur, Malaysia (3.15, 101.7)
- **2026-11-11**: Budapest, Hungary (47.49, 19.05); Shanghai, China (31.23, 121.47)
- **2026-11-12**: Machu Picchu, Peru (-13.16, -72.55); Jerusalem (31.78, 35.22)
- **2026-11-13**: Venice, Italy (45.44, 12.34); Kyoto, Japan (35.01, 135.77)
- **2026-11-14**: Key West, Florida, USA (24.56, -81.78); New Orleans, Louisiana, USA (29.95, -90.07)
- **2026-11-15**: Banff National Park, Alberta, Canada (51.5, -116); Istanbul, Türkiye (41.01, 28.96)
- **2026-11-16**: Angkor Wat, Cambodia (13.41, 103.87); Nairobi, Kenya (-1.29, 36.82)
- **2026-11-17**: Crater Lake, Oregon, USA (42.95, -122.1); Neuschwanstein Castle, Germany (47.56, 10.75)
- **2026-11-18**: Cappadocia, Türkiye (38.64, 34.83); Alexandria, Egypt (31.2, 29.89)
- **2026-11-19**: Puerto Rico (main island), Caribbean (18.22, -66.5); Jeju Island, South Korea (33.38, 126.53)
- **2026-11-20**: Torres del Paine, Chile (-50.94, -73.41); Redwood National Park, California, USA (41.3, -124)
- **2026-11-21**: Land's End, England (50.07, -5.71); Cancún, Mexico (21.16, -86.85)
- **2026-11-22**: Cape Canaveral, Florida (the Space Coast rocket launch site) (28.46, -80.53); Okavango Delta, Botswana (-19.4, 22.9)
- **2026-11-23**: Zion National Park, Utah, USA (37.3, -113); Glacier National Park, Montana, USA (48.76, -113.79)
- **2026-11-24**: Plymouth Rock, Massachusetts, USA (41.96, -70.66); Naples, Italy (40.84, 14.25)
- **2026-11-25**: Hudson Bay, Canada (60, -85); Mont-Saint-Michel, France (48.64, -1.51)
- **2026-11-26**: Mount Rushmore, South Dakota, USA (43.88, -103.46); Cliffs of Moher, Ireland (52.97, -9.43)
- **2026-11-27**: Niagara Falls, USA/Canada (43.08, -79.07); Phuket, Thailand (7.88, 98.39)
- **2026-11-28**: Baja California Peninsula, Mexico (28, -113.5); Big Sur, California, USA (36.27, -121.81)
- **2026-11-29**: Nova Scotia, Canada (45, -63); Valley of the Kings, Egypt (25.74, 32.6)
- **2026-11-30**: Outer Banks, North Carolina, USA (35.23, -75.53); Isle of Skye, Scotland (57.3, -6.2)
- **2026-12-01**: Yosemite National Park, California, USA (37.743, -119.576); Santorini, Greece (36.42, 25.432)
- **2026-12-02**: Chichen Itza, Mexico (20.683, -88.569); Table Mountain, Cape Town, South Africa (-33.967, 18.426)
- **2026-12-03**: Sahara Desert, Africa (23.4, 12.9); Minneapolis, Minnesota (44.978, -93.265)
- **2026-12-04**: Sydney, Australia (-33.869, 151.209); Auburn, Alabama (32.61, -85.481)
- **2026-12-05**: Florence, Italy (43.773, 11.257); Arches National Park, Utah, USA (38.744, -109.499)
- **2026-12-06**: Porto, Portugal (41.141, -8.611); Acadia National Park, Maine, USA (44.351, -68.226)
- **2026-12-07**: Bruges, Belgium (51.209, 3.224); Monument Valley, Arizona, USA (36.989, -110.084)
- **2026-12-08**: Hallstatt, Austria (47.562, 13.649); Nashville, Tennessee, USA (36.166, -86.784)
- **2026-12-09**: Mumbai, India (19.076, 72.878); Moscow, Russia (55.7539, 37.6208)
- **2026-12-10**: Munich, Germany (48.1374, 11.5755); Sagrada Família, Barcelona, Spain (41.4037, 2.1743)
- **2026-12-11**: Patagonia, Argentina (-44, -69.5); Mount Fuji, Japan (35.3606, 138.7274)
- **2026-12-12**: Taj Mahal, India (27.1751, 78.0421); Dubrovnik, Croatia (42.6408, 18.11)
- **2026-12-13**: Great Wall of China (Badaling), China (40.3542, 116.0069); Milford Sound, New Zealand (-44.6481, 167.9056)
- **2026-12-14**: Bali, Indonesia (-8.409, 115.189); Salar de Uyuni, Bolivia (-20.1338, -67.4891)
- **2026-12-15** (draft-pending): Great Barrier Reef, Australia (-16.756, 145.972); Lucerne, Switzerland (47.0502, 8.3093)
<!-- USED:END -->

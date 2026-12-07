// Unapproved question drafts for admin.html preview only (2026-12-02 through 2026-12-07).
// Never loaded by index.html, so nothing here is playable or affects live rotation.
// December 1 is live and is not included here.
// Each date is keyed individually so item swaps or approvals can be updated cleanly.
//
// Slot 5 is always an interactive game, never Think Fast text puzzles.
// These slot-5 plans are labels for admin review only. Do not merge or schedule
// them in eagle-eye.js, reaction-tap.js, city-street.js, or memory-match.js
// until Luke OKs each day:
//   Dec 2 — Brain Teaser cups/dots, harder than 11/28.
//   Dec 3 — Reaction Tap.
//   Dec 4 — City Street, a NEW scene (8 subtle but findable differences).
//   Dec 5 — Memory Match (same module as Dec 1).
//   Dec 6 — Brain Teaser cups/dots.
//   Dec 7 — Reaction Tap.
// Word Nerd follows the code rotation: Anagram Rush, Unscramble, Word Bridge,
// Clusters, Imposter, Anagram Rush.
//
// ADMIN_REVIEW_FLAGS marks MVP answers that may not be household names, with a
// suggested swap for Luke. Flags are admin-only and are not part of the questions.
window.ADMIN_DRAFTS = {
  "2026-12-02": {
    "worldRush": {
      "pins": [
        {
          "name": "Chichen Itza, Mexico",
          "lat": 20.683,
          "lon": -88.569
        },
        {
          "name": "Table Mountain, Cape Town, South Africa",
          "lat": -33.967,
          "lon": 18.426
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "From an underdog boxer to a Top Gun reunion",
      "events": [
        [
          "🥊",
          "Rocky hits theaters",
          1976
        ],
        [
          "💣",
          "Die Hard hits theaters",
          1988
        ],
        [
          "⚔️",
          "Gladiator hits theaters",
          2000
        ],
        [
          "🌀",
          "Inception hits theaters",
          2010
        ],
        [
          "✈️",
          "Top Gun: Maverick hits theaters",
          2022
        ]
      ],
      "explain": "Rocky premiered in the US on Nov 21, 1976, and went into general release on Dec 3, 1976 (HISTORY.com; AFI Catalog). Die Hard opened in the US on July 15, 1988 (AFI Catalog; Box Office Mojo). Gladiator opened in the US on May 5, 2000 (AFI Catalog; Box Office Mojo). Inception opened in the US on July 16, 2010 (Warner Bros.; IMDb). Top Gun: Maverick opened in the US on May 27, 2022 (Box Office Mojo; The Numbers)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "Which British Formula One driver won his first world title in 2008 with McLaren and later tied Michael Schumacher with seven world championships?",
        "options": [
          "Lewis Hamilton",
          "Max Verstappen",
          "Fernando Alonso",
          "Sebastian Vettel"
        ],
        "a": 0,
        "explain": "Lewis Hamilton won his first Formula One world title in 2008 with McLaren and later won six more with Mercedes, tying Michael Schumacher with seven championships (Formula1.com; Guinness World Records). He drives for Ferrari as of 2026."
      },
      {
        "type": "reveal",
        "kind": "singer",
        "prompt": "Name this singer.",
        "clues": [
          "This American pop and R&B superstar made her feature-film debut in 1992, starring opposite Kevin Costner.",
          "For that film's soundtrack she recorded a cover of a Dolly Parton song that spent 14 weeks at No. 1 on the Billboard Hot 100.",
          "The film is The Bodyguard, and the song is \"I Will Always Love You.\""
        ],
        "answer": "Whitney Houston",
        "accept": [
          "Whitney Houston",
          "Whitney",
          "Whitny Houston",
          "Whitney Houstan",
          "Whitney Huston",
          "Whitnee Houston",
          "Witney Houston"
        ],
        "exactOnly": [
          "Whitney"
        ],
        "wrong": [
          "houston",
          "dolly parton",
          "dolly",
          "mariah carey",
          "the bodyguard",
          "i will always love you",
          "celine dion",
          "celine",
          "kevin costner",
          "costner"
        ],
        "explain": "Whitney Houston starred in The Bodyguard, which opened in the US on Nov 25, 1992 (Warner Bros.; WhitneyHouston.com; AFI Catalog). Her recording of Dolly Parton's \"I Will Always Love You\" spent 14 consecutive weeks at No. 1 on the Billboard Hot 100, from the Nov 28, 1992 chart through Feb 27, 1993 (Billboard; Guinness World Records)."
      },
      {
        "type": "reveal",
        "kind": "actor",
        "prompt": "Name this actor.",
        "clues": [
          "The Avengers",
          "Iron Man",
          "Sherlock Holmes",
          "Tropic Thunder",
          "Oppenheimer"
        ],
        "answer": "Robert Downey Jr.",
        "accept": [
          "Robert Downey Jr.",
          "Robert Downey Junior",
          "Robert Downey Jr",
          "Robert Downey",
          "RDJ",
          "R.D.J.",
          "Downey Jr.",
          "Downey Jr",
          "Robert Downey Junior"
        ],
        "exactOnly": [
          "RDJ",
          "R.D.J."
        ],
        "wrong": [
          "robert",
          "downey",
          "iron man",
          "tony stark",
          "chris evans",
          "chris hemsworth",
          "chris pratt",
          "opppenheimer",
          "oppenheimer",
          "sherlock holmes",
          "the avengers"
        ],
        "explain": "Robert Downey Jr. starred as Tony Stark / Iron Man in The Avengers (2012) and Iron Man (2008), played the title role in Sherlock Holmes (2009), starred in Tropic Thunder (2008), and won Best Supporting Actor for Oppenheimer at the 96th Academy Awards in 2024 (Marvel; IMDb; Academy of Motion Picture Arts and Sciences)."
      }
    ],
    "anagram": {
      "letters": "PLEASE",
      "valid": [
        "asleep",
        "elapse",
        "please",
        "easel",
        "lapse",
        "leaps",
        "lease",
        "pales",
        "peals",
        "pease",
        "peels",
        "peles",
        "pleas",
        "salep",
        "sepal",
        "sleep",
        "spale",
        "speel",
        "alee",
        "ales",
        "alps",
        "apes",
        "apse",
        "ease",
        "eels",
        "else",
        "laps",
        "lase",
        "leap",
        "leas",
        "lees",
        "pale",
        "pals",
        "pase",
        "peal",
        "peas",
        "peel",
        "pees",
        "pele",
        "plea",
        "sale",
        "salp",
        "seal",
        "seel",
        "seep",
        "slap",
        "spae",
        "ale",
        "alp",
        "als",
        "ape",
        "asp",
        "eel",
        "els",
        "lap",
        "las",
        "lea",
        "lee",
        "pal",
        "pas",
        "pea",
        "pee",
        "pes",
        "sae",
        "sal",
        "sap",
        "sea",
        "see",
        "sel",
        "spa"
      ],
      "common": [
        "asleep",
        "elapse",
        "please",
        "easel",
        "lapse",
        "leaps",
        "lease",
        "peals",
        "pleas",
        "sleep",
        "apes",
        "ease",
        "else",
        "laps",
        "leap",
        "pale",
        "peal",
        "peas",
        "peel",
        "plea",
        "sale",
        "seal",
        "seep",
        "slap",
        "ale",
        "ape",
        "lap",
        "pal",
        "pea",
        "sap",
        "sea",
        "see",
        "spa"
      ]
    }
  },
  "2026-12-03": {
    "worldRush": {
      "pins": [
        {
          "name": "Chengdu, Sichuan, China",
          "lat": 30.657,
          "lon": 104.066
        },
        {
          "name": "Walled City of Cartagena, Colombia",
          "lat": 10.423,
          "lon": -75.549
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "Holiday screen favorites",
      "events": [
        [
          "🧣",
          "A Christmas Story hits theaters",
          1983
        ],
        [
          "🎁",
          "Mariah Carey releases \"All I Want for Christmas Is You\"",
          1994
        ],
        [
          "💚",
          "How the Grinch Stole Christmas hits theaters",
          2000
        ],
        [
          "🧝",
          "Elf hits theaters",
          2003
        ],
        [
          "🎅",
          "The Christmas Chronicles premieres on Netflix",
          2018
        ]
      ],
      "explain": "A Christmas Story opened in the US on Nov 18, 1983 (Warner Bros.; AFI Catalog). Mariah Carey released \"All I Want for Christmas Is You\" as a single on Oct 29, 1994, from the album Merry Christmas (Grammy.com; widely published release date Oct 29, 1994). How the Grinch Stole Christmas, starring Jim Carrey, opened in the US on Nov 17, 2000 (Box Office Mojo; Rotten Tomatoes). Elf, starring Will Ferrell, opened in the US on Nov 7, 2003 (Warner Bros.; AFI Catalog). The Christmas Chronicles premiered on Netflix on Nov 22, 2018 (Netflix; Wikipedia)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "Which actor plays the armored bounty hunter in The Mandalorian and Joel in The Last of Us?",
        "options": [
          "Pedro Pascal",
          "Oscar Isaac",
          "Diego Luna",
          "Gael García Bernal"
        ],
        "a": 0,
        "explain": "Pedro Pascal stars as Din Djarin in The Mandalorian and as Joel Miller in The Last of Us (Lucasfilm/Disney; HBO)."
      },
      {
        "type": "text",
        "q": "Which Denver Nuggets center was named NBA Finals MVP when the team won its first championship in 2023?",
        "answers": [
          "nikola jokic",
          "jokic"
        ],
        "aliases": [
          "nikola jokić",
          "nicola jokic",
          "nikolas jokic",
          "nikola jokic",
          "jokić"
        ],
        "wrong": [
          "nikola",
          "joel embiid",
          "embiid",
          "luka doncic",
          "doncic",
          "jamal murray",
          "denver",
          "nuggets"
        ],
        "explain": "Nikola Jokić led the Denver Nuggets to their first NBA title in 2023 and won the Bill Russell NBA Finals MVP Award (NBA.com). His regular-season MVP awards came in 2020-21, 2021-22, and 2023-24, not in 2022-23, when Joel Embiid won (NBA.com)."
      },
      {
        "type": "reveal",
        "prompt": "Name this musician.",
        "clues": [
          "He is a British singer and pianist famous for hits like \"Rocket Man\" and \"Tiny Dancer.\"",
          "He was knighted in 1998, and his remake of \"Candle in the Wind\" was performed at Princess Diana's funeral.",
          "His first name is Elton."
        ],
        "answer": "Elton John",
        "accept": [
          "Elton John",
          "Elton",
          "Sir Elton John",
          "Sir Elton",
          "Eltonjon"
        ],
        "wrong": [
          "john",
          "elton james",
          "billy joel",
          "rod stewart",
          "rocket man",
          "reginald dwight"
        ],
        "explain": "Elton John, born Reginald Dwight, is the British singer-pianist behind \"Rocket Man\" and \"Tiny Dancer.\" He was knighted on Feb 24, 1998, and performed \"Candle in the Wind 1997\" at Princess Diana's funeral (BBC; Kennedy Center)."
      }
    ],
    "wordFlip": [
      [
        "HORIZON",
        "definition",
        "The line where the earth and sky appear to meet"
      ],
      [
        "CANDLE",
        "riddle",
        "I have a wick, and I get shorter as I light up a room"
      ],
      [
        "LOYAL",
        "antonym",
        "Opposite of unfaithful or traitorous"
      ],
      [
        "CRYSTAL",
        "definition",
        "A clear, glass-like mineral that forms in regular shapes"
      ],
      [
        "HARVEST",
        "synonym",
        "The gathering of crops, or the season for doing it"
      ],
      [
        "LIGHTHOUSE",
        "riddle",
        "I stand on the coast and flash so ships don't hit the rocks"
      ]
    ]
  },
  "2026-12-04": {
    "worldRush": {
      "pins": [
        {
          "name": "Iguazú Falls, Argentina",
          "lat": -25.695,
          "lon": -54.437
        },
        {
          "name": "Reykjavík, Iceland",
          "lat": 64.147,
          "lon": -21.94
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "From a falling-block classic to a building craze",
      "events": [
        [
          "🧱",
          "Tetris is created",
          1984
        ],
        [
          "💨",
          "Sonic the Hedgehog is released",
          1991
        ],
        [
          "🪖",
          "Halo: Combat Evolved is released",
          2001
        ],
        [
          "🎾",
          "The Nintendo Wii is released in the US",
          2006
        ],
        [
          "⛏️",
          "Minecraft 1.0 is officially released",
          2011
        ]
      ],
      "explain": "Alexey Pajitnov completed the first playable version of Tetris on June 6, 1984, in Moscow (WIRED; Reuters; Tetris.com). Sonic the Hedgehog was released for Sega's 16-bit console in 1991 (the Japanese launch is widely cited as June 23, 1991; Video Games Chronicle). Halo: Combat Evolved was released for Xbox in the US on Nov 15, 2001 (Microsoft; MobyGames). The Nintendo Wii launched in the US on Nov 19, 2006 (Nintendo official launch details; BBC). Minecraft Java Edition 1.0.0 was officially released on Nov 18, 2011, at MineCon (Minecraft Wiki; Xbox Wire)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "Which country star wrote \"Jolene\" and \"9 to 5,\" and founded the theme park Dollywood?",
        "options": [
          "Dolly Parton",
          "Reba McEntire",
          "Shania Twain",
          "Loretta Lynn"
        ],
        "a": 0,
        "explain": "Dolly Parton wrote and recorded \"Jolene\" and \"9 to 5\" and founded the Dollywood theme park in Pigeon Forge, Tennessee (Dolly Parton official site / Dollywood)."
      },
      {
        "type": "text",
        "q": "Which American actress starred in Pretty Woman and won a Best Actress Oscar for playing Erin Brockovich?",
        "answers": [
          "julia roberts"
        ],
        "aliases": [
          "julie roberts",
          "julia robert",
          "julia robarts",
          "julia roberts"
        ],
        "wrong": [
          "julia",
          "roberts",
          "erin brockovich",
          "pretty woman",
          "sandra bullock",
          "meg ryan",
          "julianne moore",
          "julia louis dreyfus"
        ],
        "explain": "Julia Roberts starred in Pretty Woman (1990) and won the Academy Award for Best Actress for Erin Brockovich at the 73rd Academy Awards in 2001 (Academy of Motion Picture Arts and Sciences)."
      },
      {
        "type": "reveal",
        "prompt": "Name this hockey star.",
        "clues": [
          "He is a Canadian center and longtime captain of the Pittsburgh Penguins.",
          "He was the first overall pick in 2005 and helped the Penguins win the Stanley Cup in 2009, 2016, and 2017.",
          "He wears No. 87 and is often called \"Sid the Kid.\""
        ],
        "answer": "Sidney Crosby",
        "accept": [
          "Sidney Crosby",
          "Crosby",
          "Sid Crosby",
          "Sidney Patrick Crosby",
          "Sid the Kid",
          "SidtheKid"
        ],
        "wrong": [
          "sidney",
          "evgeni malkin",
          "malkin",
          "penguins",
          "pittsburgh",
          "wayne gretzky",
          "gretzky"
        ],
        "explain": "Sidney Crosby, captain of the Pittsburgh Penguins, was the first overall pick in the 2005 NHL Draft and won the Stanley Cup in 2009, 2016, and 2017 (NHL.com)."
      }
    ],
    "wordBridge": [
      [
        "ROAD",
        "BUSTER",
        "BLOCK"
      ],
      [
        "FOR",
        "AWAY",
        "GIVE"
      ],
      [
        "HIGH",
        "MAN",
        "CHAIR"
      ],
      [
        "BACK",
        "AGE",
        "PACK"
      ],
      [
        "SHOT",
        "POWDER",
        "GUN"
      ],
      [
        "EAR",
        "GET",
        "BUD"
      ]
    ]
  },
  "2026-12-05": {
    "worldRush": {
      "pins": [
        {
          "name": "Florence, Italy",
          "lat": 43.773,
          "lon": 11.257
        },
        {
          "name": "Arches National Park, Utah, USA",
          "lat": 38.744,
          "lon": -109.499
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "From a material-world smash to a whistled hit",
      "events": [
        [
          "👗",
          "Madonna releases \"Like a Virgin\"",
          1984
        ],
        [
          "🎸",
          "Nirvana releases Nevermind",
          1991
        ],
        [
          "🎀",
          "Britney Spears releases \"...Baby One More Time\"",
          1998
        ],
        [
          "🎤",
          "American Idol premieres on Fox",
          2002
        ],
        [
          "😄",
          "Pharrell Williams releases \"Happy\"",
          2013
        ]
      ],
      "explain": "Madonna released the single \"Like a Virgin\" on Oct 31, 1984; the album of the same name followed on Nov 12, 1984 (Madonna official discography archives; Wikipedia). Nirvana's Nevermind was released on Sept 24, 1991 (Sub Pop; Grammy.com; Billboard). Britney Spears released \"...Baby One More Time\" as a single on Sept 29, 1998 (Grammy.com; Legacy Recordings). American Idol premiered on Fox on June 11, 2002 (Grammy.com; Variety). Pharrell Williams's \"Happy,\" from the Despicable Me 2 soundtrack, was released as a single in 2013 (widely cited official single date Nov 21, 2013)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "Which American tennis star won the 2023 US Open women's singles title, rallying past Aryna Sabalenka in the final?",
        "options": [
          "Coco Gauff",
          "Jessica Pegula",
          "Madison Keys",
          "Elena Rybakina"
        ],
        "a": 0,
        "explain": "Coco Gauff defeated Aryna Sabalenka 2-6, 6-3, 6-2 to win the 2023 US Open women's singles title, her first Grand Slam singles crown (USOpen.org; Reuters)."
      },
      {
        "type": "text",
        "q": "Which Detroit rapper won an Oscar for the song \"Lose Yourself\" from the movie 8 Mile?",
        "answers": [
          "eminem",
          "marshall mathers"
        ],
        "aliases": [
          "slim shady",
          "marshall bruce mathers",
          "marshall bruce mathers iii",
          "m&m"
        ],
        "exactOnly": [
          "eminem"
        ],
        "wrong": [
          "8 mile",
          "lose yourself",
          "dr dre",
          "50 cent",
          "marshall",
          "mathers"
        ],
        "explain": "Eminem, born Marshall Mathers, won the Academy Award for Best Original Song for \"Lose Yourself\" from 8 Mile at the 75th Academy Awards in 2003 (Academy of Motion Picture Arts and Sciences)."
      },
      {
        "type": "reveal",
        "prompt": "Name this actor.",
        "clues": [
          "She is an American actress who won the Academy Award for Best Supporting Actress for the film Fences.",
          "She also starred in The Help and the TV drama How to Get Away with Murder.",
          "Her first name is Viola."
        ],
        "answer": "Viola Davis",
        "accept": [
          "Viola Davis",
          "Viola",
          "Viola Davies",
          "Viola Davis"
        ],
        "wrong": [
          "davis",
          "viola davis brown",
          "octavia spencer",
          "taraji p henson",
          "taraji p. henson",
          "the help",
          "fences",
          "how to get away with murder"
        ],
        "explain": "Viola Davis won the Academy Award for Best Supporting Actress for Fences (89th Academy Awards, 2017) and also starred in The Help and How to Get Away with Murder (Academy of Motion Picture Arts and Sciences)."
      }
    ],
    "connections": {
      "groups": [
        {
          "name": "U.S. presidents",
          "words": [
            "LINCOLN",
            "GRANT",
            "FORD"
          ],
          "pts": 300
        },
        {
          "name": "U.S. coins",
          "words": [
            "DOLLAR",
            "PENNY",
            "QUARTER"
          ],
          "pts": 300
        },
        {
          "name": "Ford vehicles",
          "words": [
            "MUSTANG",
            "BRONCO",
            "EXPLORER"
          ],
          "pts": 400
        }
      ]
    }
  },
  "2026-12-06": {
    "worldRush": {
      "pins": [
        {
          "name": "Porto, Portugal",
          "lat": 41.141,
          "lon": -8.611
        },
        {
          "name": "Acadia National Park, Maine, USA",
          "lat": 44.351,
          "lon": -68.226
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "From a galaxy sequel to a pink-carpet smash",
      "events": [
        [
          "❄️",
          "The Empire Strikes Back hits theaters",
          1980
        ],
        [
          "🎸",
          "Wayne's World hits theaters",
          1992
        ],
        [
          "💍",
          "The Lord of the Rings: The Fellowship of the Ring hits theaters",
          2001
        ],
        [
          "🦇",
          "The Dark Knight hits theaters",
          2008
        ],
        [
          "💗",
          "Barbie hits theaters",
          2023
        ]
      ],
      "explain": "Star Wars: The Empire Strikes Back opened in the US on May 21, 1980 (AFI Catalog; StarWars.com; The Numbers). Wayne's World opened in the US on Feb 14, 1992 (AFI Catalog; IMDb). The Lord of the Rings: The Fellowship of the Ring opened in the US on Dec 19, 2001 (Warner Bros.; AFI Catalog; Box Office Mojo). The Dark Knight opened in the US on July 18, 2008 (Warner Bros.; AFI Catalog). Barbie, directed by Greta Gerwig, opened in the US on July 21, 2023 (Warner Bros.; Box Office Mojo)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "Which Canadian actor stars as the wisecracking Marvel antihero Deadpool?",
        "options": [
          "Ryan Reynolds",
          "Ryan Gosling",
          "Chris Pratt",
          "Chris Hemsworth"
        ],
        "a": 0,
        "explain": "Ryan Reynolds stars as Deadpool / Wade Wilson in the Deadpool films (20th Century / Marvel)."
      },
      {
        "type": "text",
        "q": "Which Edmonton Oilers captain was the first overall pick in the 2015 NHL Draft?",
        "answers": [
          "connor mcdavid",
          "mcdavid"
        ],
        "aliases": [
          "conner mcdavid",
          "conor mcdavid",
          "connor mc david",
          "connor mcdavid"
        ],
        "wrong": [
          "connor",
          "leon draisaitl",
          "draisaitl",
          "auston matthews",
          "matthews",
          "wayne gretzky",
          "oilers",
          "edmonton"
        ],
        "explain": "Connor McDavid was selected first overall by the Edmonton Oilers in the 2015 NHL Draft and was named team captain in October 2016 (NHL.com)."
      },
      {
        "type": "reveal",
        "prompt": "Name this musician.",
        "clues": [
          "He is an American Motown legend, famous for hits like \"Superstition\" and \"Isn't She Lovely.\"",
          "He has been blind since infancy and is also known for his harmonica playing.",
          "His first name is Stevie."
        ],
        "answer": "Stevie Wonder",
        "accept": [
          "Stevie Wonder",
          "Stevie",
          "Stevie Wonder",
          "Stevland Morris",
          "Stevland Hardaway Morris"
        ],
        "wrong": [
          "wonder",
          "stevie nicks",
          "nicks",
          "stevie ray vaughan",
          "motown",
          "superstition"
        ],
        "explain": "Stevie Wonder, the Motown star behind \"Superstition\" and \"Isn't She Lovely,\" has been blind since infancy (Motown biographies; Kennedy Center)."
      }
    ],
    "oddOneOut": [
      {
        "words": [
          "Up",
          "Coco",
          "The Incredibles",
          "Frozen"
        ],
        "odd": 3,
        "why": "Frozen is from Walt Disney Animation Studios; the others are Pixar films"
      },
      {
        "words": [
          "Crocodile",
          "Camel",
          "Donkey",
          "Zebra"
        ],
        "odd": 0,
        "why": "A crocodile is a reptile; the others are hoofed mammals"
      },
      {
        "words": [
          "Sahara",
          "Atacama",
          "Andes",
          "Namib"
        ],
        "odd": 2,
        "why": "The Andes are a mountain range; the others are deserts"
      },
      {
        "words": [
          "Skiing",
          "Surfing",
          "Snowboarding",
          "Bobsled"
        ],
        "odd": 1,
        "why": "Surfing isn't a winter sport"
      },
      {
        "words": [
          "Gryffindor",
          "Slytherin",
          "Ravenclaw",
          "Hogwarts"
        ],
        "odd": 3,
        "why": "Hogwarts is the school; the others are its houses"
      },
      {
        "words": [
          "Parsley",
          "Cinnamon",
          "Nutmeg",
          "Clove"
        ],
        "odd": 0,
        "why": "Parsley is a fresh herb; the others are dried spices"
      },
      {
        "words": [
          "Brussels",
          "Bern",
          "Geneva",
          "Ottawa"
        ],
        "odd": 2,
        "why": "Geneva is a famous Swiss city, but the capital of Switzerland is Bern"
      },
      {
        "words": [
          "Wheat",
          "Peanut",
          "Rice",
          "Oats"
        ],
        "odd": 1,
        "why": "A peanut is a legume, not a grain"
      }
    ]
  },
  "2026-12-07": {
    "worldRush": {
      "pins": [
        {
          "name": "Bruges, Belgium",
          "lat": 51.209,
          "lon": 3.224
        },
        {
          "name": "Monument Valley, Arizona, USA",
          "lat": 36.989,
          "lon": -110.084
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "From a time-traveling DeLorean to a Hollywood biopic",
      "events": [
        [
          "⏰",
          "Back to the Future hits theaters",
          1985
        ],
        [
          "🍫",
          "Forrest Gump hits theaters",
          1994
        ],
        [
          "📎",
          "The Office premieres on NBC",
          2005
        ],
        [
          "🛡️",
          "The Avengers hits theaters",
          2012
        ],
        [
          "☢️",
          "Oppenheimer hits theaters",
          2023
        ]
      ],
      "explain": "Back to the Future opened in the US on July 3, 1985 (official site; AFI Catalog; Box Office Mojo). Forrest Gump opened in the US on July 6, 1994 (AFI Catalog; The Numbers). The US version of The Office aired a preview on NBC on March 24, 2005, with the regular-series premiere on March 29, 2005 (NBC / TheFutonCritic; TVWeek). The Avengers opened in the US on May 4, 2012 (Marvel.com; Box Office Mojo). Oppenheimer opened in the US on July 21, 2023 (Universal / Box Office Mojo; The Numbers)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "Which pop star, born Abel Tesfaye, released the smash hit \"Blinding Lights\" and headlined the Super Bowl LV halftime show?",
        "options": [
          "The Weeknd",
          "Drake",
          "Post Malone",
          "Travis Scott"
        ],
        "a": 0,
        "explain": "The Weeknd, born Abel Tesfaye, released \"Blinding Lights\" and performed the Super Bowl LV halftime show on Feb 7, 2021 (NFL; Billboard)."
      },
      {
        "type": "text",
        "q": "Which American actress played Katniss in The Hunger Games and won a Best Actress Oscar for Silver Linings Playbook?",
        "answers": [
          "jennifer lawrence"
        ],
        "aliases": [
          "jennifer shrader lawrence",
          "jen lawrence",
          "jlaw",
          "j-law",
          "j law",
          "jennifer laurence"
        ],
        "wrong": [
          "jennifer",
          "lawrence",
          "katniss",
          "hunger games",
          "jennifer aniston",
          "jennifer lopez",
          "j lo",
          "silver linings playbook"
        ],
        "explain": "Jennifer Lawrence played Katniss Everdeen in The Hunger Games and won the Academy Award for Best Actress for Silver Linings Playbook at the 85th Academy Awards in 2013 (Academy of Motion Picture Arts and Sciences)."
      },
      {
        "type": "reveal",
        "prompt": "Name this baseball star.",
        "clues": [
          "He was a Hall of Fame center fielder who starred for the New York and San Francisco Giants.",
          "In Game 1 of the 1954 World Series, he made a famous over-the-shoulder catch at the Polo Grounds, and he was the National League MVP that season.",
          "He was nicknamed the “Say Hey Kid,” hit 660 career home runs, and his first name is Willie."
        ],
        "answer": "Willie Mays",
        "accept": [
          "Willie Mays",
          "Willie Howard Mays",
          "Willie Howard Mays Jr",
          "Willie Howard Mays Jr.",
          "Willie Howard Mays, Jr.",
          "Willi Mays",
          "Willy Mays",
          "Willie Mayes",
          "Mays",
          "Say Hey Kid",
          "The Say Hey Kid",
          "Say-Hey Kid"
        ],
        "wrong": [
          "willie",
          "barry bonds",
          "bonds",
          "hank aaron",
          "aaron",
          "mickey mantle",
          "mantle",
          "babe ruth",
          "ruth",
          "willie mccovey",
          "mccovey",
          "willie stargell",
          "stargell",
          "giants",
          "san francisco"
        ],
        "explain": "Willie Mays, the “Say Hey Kid,” was a 24-time All-Star and the National League MVP in 1954 and 1965. In Game 1 of the 1954 World Series at the Polo Grounds, he made the over-the-shoulder play known as “The Catch.” He finished with 660 home runs and was elected to the National Baseball Hall of Fame in 1979 (National Baseball Hall of Fame; Baseball-Reference; MLB.com)."
      }
    ],
    "anagram": {
      "letters": "ORANGE",
      "valid": [
        "onager",
        "orange",
        "agone",
        "anger",
        "argon",
        "genoa",
        "genro",
        "goner",
        "groan",
        "orang",
        "organ",
        "range",
        "regna",
        "aeon",
        "aero",
        "ager",
        "agon",
        "earn",
        "ergo",
        "gaen",
        "gane",
        "gear",
        "gnar",
        "goer",
        "gone",
        "gore",
        "gran",
        "near",
        "ogre",
        "rage",
        "rang",
        "roan",
        "age",
        "ago",
        "ane",
        "are",
        "ear",
        "ego",
        "eng",
        "eon",
        "era",
        "erg",
        "ern",
        "gae",
        "gan",
        "gar",
        "gen",
        "goa",
        "gor",
        "nae",
        "nag",
        "nog",
        "nor",
        "oar",
        "one",
        "ora",
        "ore",
        "rag",
        "ran",
        "reg",
        "roe"
      ],
      "common": [
        "orange",
        "anger",
        "groan",
        "organ",
        "range",
        "earn",
        "gear",
        "gone",
        "gore",
        "near",
        "rage",
        "rang",
        "age",
        "ago",
        "are",
        "ear",
        "ego",
        "era",
        "nag",
        "nor",
        "oar",
        "one",
        "ore",
        "ran"
      ]
    }
  }
};
window.ADMIN_DRAFTS_ES = {
  "2026-12-02": {
    "worldRush": {
      "pins": [
        {
          "name": "Chichén Itzá, México",
          "lat": 20.683,
          "lon": -88.569
        },
        {
          "name": "Montaña de la Mesa, Ciudad del Cabo, Sudáfrica",
          "lat": -33.967,
          "lon": 18.426
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "De un boxeador desvalido a una reunión de Top Gun",
      "events": [
        [
          "🥊",
          "Rocky llega a los cines",
          1976
        ],
        [
          "💣",
          "Die Hard llega a los cines",
          1988
        ],
        [
          "⚔️",
          "Gladiator llega a los cines",
          2000
        ],
        [
          "🌀",
          "Inception llega a los cines",
          2010
        ],
        [
          "✈️",
          "Top Gun: Maverick llega a los cines",
          2022
        ]
      ],
      "explain": "Rocky se estrenó en EE. UU. el 21 de noviembre de 1976 y tuvo estreno general el 3 de diciembre de 1976 (HISTORY.com; catálogo AFI). Die Hard se estrenó en EE. UU. el 15 de julio de 1988 (catálogo AFI; Box Office Mojo). Gladiator se estrenó en EE. UU. el 5 de mayo de 2000 (catálogo AFI; Box Office Mojo). Inception se estrenó en EE. UU. el 16 de julio de 2010 (Warner Bros.; IMDb). Top Gun: Maverick se estrenó en EE. UU. el 27 de mayo de 2022 (Box Office Mojo; The Numbers)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "¿Qué piloto británico de Fórmula 1 ganó su primer título mundial en 2008 con McLaren y más tarde igualó a Michael Schumacher con siete campeonatos mundiales?",
        "options": [
          "Lewis Hamilton",
          "Max Verstappen",
          "Fernando Alonso",
          "Sebastian Vettel"
        ],
        "a": 0,
        "explain": "Lewis Hamilton ganó su primer título mundial de Fórmula 1 en 2008 con McLaren y después ganó seis más con Mercedes, igualando los siete campeonatos de Michael Schumacher (Formula1.com; Guinness World Records). En 2026 corre para Ferrari."
      },
      {
        "type": "reveal",
        "kind": "singer",
        "prompt": "Identifica a esta cantante.",
        "clues": [
          "Esta superestrella estadounidense del pop y el R&B debutó en el cine en 1992, protagonizando la película junto a Kevin Costner.",
          "Para la banda sonora de esa película grabó una versión de una canción de Dolly Parton que estuvo 14 semanas en el número 1 del Billboard Hot 100.",
          "La película es El guardaespaldas, y la canción es \"I Will Always Love You\"."
        ],
        "answer": "Whitney Houston",
        "accept": [
          "Whitney Houston",
          "Whitney",
          "Whitny Houston",
          "Whitney Houstan",
          "Whitney Huston"
        ],
        "exactOnly": [
          "Whitney"
        ],
        "wrong": [
          "houston",
          "dolly parton",
          "dolly",
          "mariah carey",
          "el guardaespaldas",
          "the bodyguard",
          "kevin costner",
          "costner"
        ],
        "explain": "Whitney Houston protagonizó El guardaespaldas, que se estrenó en EE. UU. el 25 de noviembre de 1992 (Warner Bros.; WhitneyHouston.com; catálogo AFI). Su versión de \"I Will Always Love You\", de Dolly Parton, estuvo 14 semanas consecutivas en el número 1 del Billboard Hot 100, desde la lista del 28 de noviembre de 1992 hasta el 27 de febrero de 1993 (Billboard; Guinness World Records)."
      },
      {
        "type": "reveal",
        "kind": "actor",
        "prompt": "Identifica a este actor.",
        "clues": [
          "The Avengers (Los Vengadores)",
          "Iron Man",
          "Sherlock Holmes",
          "Tropic Thunder",
          "Oppenheimer"
        ],
        "answer": "Robert Downey Jr.",
        "accept": [
          "Robert Downey Jr.",
          "Robert Downey Junior",
          "Robert Downey Jr",
          "Robert Downey",
          "RDJ",
          "Downey Jr.",
          "Downey Jr"
        ],
        "exactOnly": [
          "RDJ"
        ],
        "wrong": [
          "robert",
          "downey",
          "iron man",
          "tony stark",
          "chris evans",
          "oppenheimer",
          "los vengadores"
        ],
        "explain": "Robert Downey Jr. interpretó a Tony Stark / Iron Man en The Avengers (Los Vengadores, 2012) y en Iron Man (2008), fue Sherlock Holmes en Sherlock Holmes (2009), protagonizó Tropic Thunder (2008) y ganó el Óscar a mejor actor de reparto por Oppenheimer en la 96.ª ceremonia, en 2024 (Marvel; IMDb; Academia)."
      }
    ]
  },
  "2026-12-03": {
    "worldRush": {
      "pins": [
        {
          "name": "Chengdu, Sichuan, China",
          "lat": 30.657,
          "lon": 104.066
        },
        {
          "name": "Ciudad amurallada de Cartagena, Colombia",
          "lat": 10.423,
          "lon": -75.549
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "Favoritos navideños en pantalla",
      "events": [
        [
          "🧣",
          "A Christmas Story llega a los cines",
          1983
        ],
        [
          "🎁",
          "Mariah Carey lanza \"All I Want for Christmas Is You\"",
          1994
        ],
        [
          "💚",
          "How the Grinch Stole Christmas llega a los cines",
          2000
        ],
        [
          "🧝",
          "Elf llega a los cines",
          2003
        ],
        [
          "🎅",
          "The Christmas Chronicles se estrena en Netflix",
          2018
        ]
      ],
      "explain": "A Christmas Story se estrenó en EE. UU. el 18 de noviembre de 1983 (Warner Bros.; catálogo AFI). Mariah Carey lanzó \"All I Want for Christmas Is You\" como sencillo el 29 de octubre de 1994, del álbum Merry Christmas (Grammy.com). How the Grinch Stole Christmas, con Jim Carrey, se estrenó en EE. UU. el 17 de noviembre de 2000 (Box Office Mojo). Elf, con Will Ferrell, se estrenó en EE. UU. el 7 de noviembre de 2003 (Warner Bros.; catálogo AFI). The Christmas Chronicles se estrenó en Netflix el 22 de noviembre de 2018 (Netflix)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "¿Qué actor interpreta al cazarrecompensas con armadura en The Mandalorian y a Joel en The Last of Us?",
        "options": [
          "Pedro Pascal",
          "Oscar Isaac",
          "Diego Luna",
          "Gael García Bernal"
        ],
        "a": 0,
        "explain": "Pedro Pascal interpreta a Din Djarin en The Mandalorian y a Joel Miller en The Last of Us (Lucasfilm/Disney; HBO)."
      },
      {
        "type": "text",
        "q": "¿Qué pívot de los Denver Nuggets fue el MVP de las Finales de la NBA cuando el equipo ganó su primer campeonato en 2023?",
        "answers": [
          "nikola jokic",
          "jokic"
        ],
        "aliases": [
          "nikola jokić",
          "nicola jokic",
          "nikolas jokic",
          "jokić"
        ],
        "wrong": [
          "nikola",
          "joel embiid",
          "embiid",
          "luka doncic",
          "doncic",
          "jamal murray"
        ],
        "explain": "Nikola Jokić llevó a los Denver Nuggets a su primer título de la NBA en 2023 y ganó el MVP de las Finales Bill Russell (NBA.com). Sus premios de MVP de temporada regular fueron en 2020-21, 2021-22 y 2023-24, no en 2022-23, cuando ganó Joel Embiid (NBA.com)."
      },
      {
        "type": "reveal",
        "prompt": "Identifica a este músico.",
        "clues": [
          "Es un cantante y pianista británico, famoso por éxitos como \"Rocket Man\" y \"Tiny Dancer\".",
          "Fue nombrado caballero en 1998, y su nueva versión de \"Candle in the Wind\" se interpretó en el funeral de la princesa Diana.",
          "Su nombre de pila es Elton."
        ],
        "answer": "Elton John",
        "accept": [
          "Elton John",
          "Elton",
          "Sir Elton John",
          "Sir Elton"
        ],
        "wrong": [
          "john",
          "billy joel",
          "rod stewart",
          "rocket man",
          "reginald dwight"
        ],
        "explain": "Elton John, nacido Reginald Dwight, es el cantante y pianista británico de \"Rocket Man\" y \"Tiny Dancer\". Fue nombrado caballero el 24 de febrero de 1998 e interpretó \"Candle in the Wind 1997\" en el funeral de la princesa Diana (BBC; Kennedy Center)."
      }
    ],
    "wordFlip": [
      [
        "REGALO",
        "definition",
        "Algo que das en un cumpleaños o en una fiesta"
      ],
      [
        "NIEVE",
        "definition",
        "Agua congelada que cae en copos blancos"
      ],
      [
        "ESTRELLA",
        "riddle",
        "Brillo en el cielo de noche, y el sol es una de las mías"
      ],
      [
        "MONTAÑA",
        "definition",
        "Una gran elevación natural del terreno"
      ],
      [
        "VENTANA",
        "definition",
        "Una abertura con vidrio que deja entrar la luz a una habitación"
      ],
      [
        "AMISTAD",
        "synonym",
        "El lazo de cariño entre amigos"
      ]
    ]
  },
  "2026-12-04": {
    "worldRush": {
      "pins": [
        {
          "name": "Cataratas del Iguazú, Argentina",
          "lat": -25.695,
          "lon": -54.437
        },
        {
          "name": "Reikiavik, Islandia",
          "lat": 64.147,
          "lon": -21.94
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "De un clásico de bloques que caen a una fiebre por construir",
      "events": [
        [
          "🧱",
          "Se crea Tetris",
          1984
        ],
        [
          "💨",
          "Sale Sonic the Hedgehog",
          1991
        ],
        [
          "🪖",
          "Sale Halo: Combat Evolved",
          2001
        ],
        [
          "🎾",
          "Sale la Nintendo Wii en EE. UU.",
          2006
        ],
        [
          "⛏️",
          "Se lanza oficialmente Minecraft 1.0",
          2011
        ]
      ],
      "explain": "Alexey Pajitnov terminó la primera versión jugable de Tetris el 6 de junio de 1984 en Moscú (WIRED; Reuters; Tetris.com). Sonic the Hedgehog salió para la consola de 16 bits de Sega en 1991 (el lanzamiento en Japón se cita a menudo el 23 de junio de 1991). Halo: Combat Evolved salió para Xbox en EE. UU. el 15 de noviembre de 2001 (Microsoft). La Nintendo Wii se lanzó en EE. UU. el 19 de noviembre de 2006 (Nintendo; BBC). Minecraft Java Edition 1.0.0 se lanzó oficialmente el 18 de noviembre de 2011, en la MineCon (Minecraft Wiki)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "¿Qué estrella de la música country escribió \"Jolene\" y \"9 to 5\", y fundó el parque temático Dollywood?",
        "options": [
          "Dolly Parton",
          "Reba McEntire",
          "Shania Twain",
          "Loretta Lynn"
        ],
        "a": 0,
        "explain": "Dolly Parton escribió y grabó \"Jolene\" y \"9 to 5\" y fundó el parque temático Dollywood en Pigeon Forge, Tennessee (sitio oficial de Dolly Parton / Dollywood)."
      },
      {
        "type": "text",
        "q": "¿Qué actriz estadounidense protagonizó Pretty Woman y ganó el Óscar a mejor actriz por interpretar a Erin Brockovich?",
        "answers": [
          "julia roberts"
        ],
        "aliases": [
          "julie roberts",
          "julia robert",
          "julia robarts"
        ],
        "wrong": [
          "julia",
          "roberts",
          "erin brockovich",
          "pretty woman",
          "sandra bullock",
          "meg ryan"
        ],
        "explain": "Julia Roberts protagonizó Pretty Woman (1990) y ganó el Óscar a mejor actriz por Erin Brockovich en la 73.ª ceremonia de los Óscar, en 2001 (Academia)."
      },
      {
        "type": "reveal",
        "prompt": "Identifica a esta estrella del hockey.",
        "clues": [
          "Es un centro canadiense y capitán de larga data de los Pittsburgh Penguins.",
          "Fue la primera selección del draft de 2005 y ayudó a los Penguins a ganar la Copa Stanley en 2009, 2016 y 2017.",
          "Usa el número 87 y a menudo lo llaman \"Sid the Kid\"."
        ],
        "answer": "Sidney Crosby",
        "accept": [
          "Sidney Crosby",
          "Crosby",
          "Sid Crosby",
          "Sid the Kid"
        ],
        "wrong": [
          "sidney",
          "evgeni malkin",
          "malkin",
          "penguins",
          "pittsburgh",
          "wayne gretzky"
        ],
        "explain": "Sidney Crosby, capitán de los Pittsburgh Penguins, fue la primera selección del draft de la NHL de 2005 y ganó la Copa Stanley en 2009, 2016 y 2017 (NHL.com)."
      }
    ]
  },
  "2026-12-05": {
    "worldRush": {
      "pins": [
        {
          "name": "Florencia, Italia",
          "lat": 43.773,
          "lon": 11.257
        },
        {
          "name": "Parque Nacional Arches, Utah, EE. UU.",
          "lat": 38.744,
          "lon": -109.499
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "De un éxito del mundo material a un hit silbado",
      "events": [
        [
          "👗",
          "Madonna lanza \"Like a Virgin\"",
          1984
        ],
        [
          "🎸",
          "Nirvana lanza Nevermind",
          1991
        ],
        [
          "🎀",
          "Britney Spears lanza \"...Baby One More Time\"",
          1998
        ],
        [
          "🎤",
          "Se estrena American Idol en Fox",
          2002
        ],
        [
          "😄",
          "Pharrell Williams lanza \"Happy\"",
          2013
        ]
      ],
      "explain": "Madonna lanzó el sencillo \"Like a Virgin\" el 31 de octubre de 1984; el álbum del mismo nombre salió el 12 de noviembre de 1984. Nevermind de Nirvana se lanzó el 24 de septiembre de 1991 (Sub Pop; Grammy.com; Billboard). Britney Spears lanzó \"...Baby One More Time\" como sencillo el 29 de septiembre de 1998 (Grammy.com; Legacy Recordings). American Idol se estrenó en Fox el 11 de junio de 2002 (Grammy.com; Variety). \"Happy\" de Pharrell Williams, de la banda sonora de Despicable Me 2, se lanzó como sencillo en 2013 (a menudo se cita el 21 de noviembre de 2013)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "¿Qué estrella estadounidense del tenis ganó el título individual femenino del US Open de 2023, remontando ante Aryna Sabalenka en la final?",
        "options": [
          "Coco Gauff",
          "Jessica Pegula",
          "Madison Keys",
          "Elena Rybakina"
        ],
        "a": 0,
        "explain": "Coco Gauff derrotó a Aryna Sabalenka 2-6, 6-3 y 6-2 y ganó el título individual femenino del US Open de 2023, su primer Grand Slam individual (USOpen.org; Reuters)."
      },
      {
        "type": "text",
        "q": "¿Qué rapero de Detroit ganó un Óscar por la canción \"Lose Yourself\" de la película 8 Mile?",
        "answers": [
          "eminem",
          "marshall mathers"
        ],
        "aliases": [
          "slim shady",
          "marshall bruce mathers",
          "marshall bruce mathers iii"
        ],
        "exactOnly": [
          "eminem"
        ],
        "wrong": [
          "8 mile",
          "lose yourself",
          "dr dre",
          "50 cent",
          "marshall",
          "mathers"
        ],
        "explain": "Eminem, nacido Marshall Mathers, ganó el Óscar a mejor canción original por \"Lose Yourself\", de 8 Mile, en la 75.ª ceremonia de los Óscar, en 2003 (Academia)."
      },
      {
        "type": "reveal",
        "prompt": "Identifica a esta actriz.",
        "clues": [
          "Es una actriz estadounidense que ganó el Óscar a mejor actriz de reparto por la película Fences.",
          "También protagonizó The Help y la serie How to Get Away with Murder.",
          "Su nombre de pila es Viola."
        ],
        "answer": "Viola Davis",
        "accept": [
          "Viola Davis",
          "Viola",
          "Viola Davies"
        ],
        "wrong": [
          "davis",
          "octavia spencer",
          "taraji p henson",
          "the help",
          "fences"
        ],
        "explain": "Viola Davis ganó el Óscar a mejor actriz de reparto por Fences (89.ª ceremonia de los Óscar, 2017) y también protagonizó The Help y How to Get Away with Murder (Academia)."
      }
    ],
    "connections": {
      "groups": [
        {
          "name": "Presidentes de EE. UU.",
          "words": [
            "LINCOLN",
            "GRANT",
            "FORD"
          ],
          "pts": 300
        },
        {
          "name": "Monedas de EE. UU.",
          "words": [
            "DÓLAR",
            "CENTAVO",
            "QUARTER"
          ],
          "pts": 300
        },
        {
          "name": "Vehículos Ford",
          "words": [
            "MUSTANG",
            "BRONCO",
            "EXPLORER"
          ],
          "pts": 400
        }
      ]
    }
  },
  "2026-12-06": {
    "worldRush": {
      "pins": [
        {
          "name": "Oporto, Portugal",
          "lat": 41.141,
          "lon": -8.611
        },
        {
          "name": "Parque Nacional Acadia, Maine, EE. UU.",
          "lat": 44.351,
          "lon": -68.226
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "De una secuela galáctica a un éxito de alfombra rosa",
      "events": [
        [
          "❄️",
          "The Empire Strikes Back llega a los cines",
          1980
        ],
        [
          "🎸",
          "Wayne's World llega a los cines",
          1992
        ],
        [
          "💍",
          "The Lord of the Rings: The Fellowship of the Ring llega a los cines",
          2001
        ],
        [
          "🦇",
          "The Dark Knight llega a los cines",
          2008
        ],
        [
          "💗",
          "Barbie llega a los cines",
          2023
        ]
      ],
      "explain": "Star Wars: The Empire Strikes Back se estrenó en EE. UU. el 21 de mayo de 1980 (catálogo AFI; StarWars.com; The Numbers). Wayne's World se estrenó en EE. UU. el 14 de febrero de 1992 (catálogo AFI; IMDb). The Lord of the Rings: The Fellowship of the Ring se estrenó en EE. UU. el 19 de diciembre de 2001 (Warner Bros.; catálogo AFI; Box Office Mojo). The Dark Knight se estrenó en EE. UU. el 18 de julio de 2008 (Warner Bros.; catálogo AFI). Barbie, dirigida por Greta Gerwig, se estrenó en EE. UU. el 21 de julio de 2023 (Warner Bros.; Box Office Mojo)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "¿Qué actor canadiense interpreta al antihéroe bromista de Marvel, Deadpool?",
        "options": [
          "Ryan Reynolds",
          "Ryan Gosling",
          "Chris Pratt",
          "Chris Hemsworth"
        ],
        "a": 0,
        "explain": "Ryan Reynolds interpreta a Deadpool / Wade Wilson en las películas de Deadpool (20th Century / Marvel)."
      },
      {
        "type": "text",
        "q": "¿Qué capitán de los Edmonton Oilers fue la primera selección del draft de la NHL de 2015?",
        "answers": [
          "connor mcdavid",
          "mcdavid"
        ],
        "aliases": [
          "conner mcdavid",
          "conor mcdavid",
          "connor mc david"
        ],
        "wrong": [
          "connor",
          "leon draisaitl",
          "draisaitl",
          "auston matthews",
          "matthews",
          "wayne gretzky"
        ],
        "explain": "Connor McDavid fue la primera selección de los Edmonton Oilers en el draft de la NHL de 2015 y fue nombrado capitán del equipo en octubre de 2016 (NHL.com)."
      },
      {
        "type": "reveal",
        "prompt": "Identifica a este músico.",
        "clues": [
          "Es una leyenda estadounidense de Motown, famoso por éxitos como \"Superstition\" e \"Isn't She Lovely\".",
          "Es ciego desde la infancia y también se lo conoce por tocar la armónica.",
          "Su nombre de pila es Stevie."
        ],
        "answer": "Stevie Wonder",
        "accept": [
          "Stevie Wonder",
          "Stevie",
          "Stevland Morris",
          "Stevland Hardaway Morris"
        ],
        "wrong": [
          "wonder",
          "stevie nicks",
          "nicks",
          "stevie ray vaughan",
          "motown",
          "superstition"
        ],
        "explain": "Stevie Wonder, la estrella de Motown de \"Superstition\" e \"Isn't She Lovely\", es ciego desde la infancia (biografías de Motown; Kennedy Center)."
      }
    ],
    "oddOneOut": [
      {
        "words": [
          "Up",
          "Coco",
          "Los Increíbles",
          "Frozen"
        ],
        "odd": 3,
        "why": "Frozen es de Walt Disney Animation Studios; las demás son películas de Pixar"
      },
      {
        "words": [
          "Cocodrilo",
          "Camello",
          "Burro",
          "Cebra"
        ],
        "odd": 0,
        "why": "El cocodrilo es un reptil; los demás son mamíferos con pezuñas"
      },
      {
        "words": [
          "Sahara",
          "Atacama",
          "Andes",
          "Namib"
        ],
        "odd": 2,
        "why": "Los Andes son una cordillera; los demás son desiertos"
      },
      {
        "words": [
          "Esquí",
          "Surf",
          "Snowboard",
          "Bobsled"
        ],
        "odd": 1,
        "why": "El surf no es un deporte de invierno"
      },
      {
        "words": [
          "Gryffindor",
          "Slytherin",
          "Ravenclaw",
          "Hogwarts"
        ],
        "odd": 3,
        "why": "Hogwarts es la escuela; las demás son sus casas"
      },
      {
        "words": [
          "Perejil",
          "Canela",
          "Nuez moscada",
          "Clavo"
        ],
        "odd": 0,
        "why": "El perejil es una hierba fresca; las demás son especias secas"
      },
      {
        "words": [
          "Bruselas",
          "Berna",
          "Ginebra",
          "Ottawa"
        ],
        "odd": 2,
        "why": "Ginebra es una ciudad suiza famosa, pero la capital de Suiza es Berna"
      },
      {
        "words": [
          "Trigo",
          "Maní",
          "Arroz",
          "Avena"
        ],
        "odd": 1,
        "why": "El maní es una legumbre, no un cereal"
      }
    ]
  },
  "2026-12-07": {
    "worldRush": {
      "pins": [
        {
          "name": "Brujas, Bélgica",
          "lat": 51.209,
          "lon": 3.224
        },
        {
          "name": "Valle de los Monumentos, Arizona, EE. UU.",
          "lat": 36.989,
          "lon": -110.084
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "De un DeLorean que viaja en el tiempo a un biopic de Hollywood",
      "events": [
        [
          "⏰",
          "Back to the Future llega a los cines",
          1985
        ],
        [
          "🍫",
          "Forrest Gump llega a los cines",
          1994
        ],
        [
          "📎",
          "Se estrena The Office en NBC",
          2005
        ],
        [
          "🛡️",
          "The Avengers llega a los cines",
          2012
        ],
        [
          "☢️",
          "Oppenheimer llega a los cines",
          2023
        ]
      ],
      "explain": "Back to the Future se estrenó en EE. UU. el 3 de julio de 1985 (sitio oficial; catálogo AFI; Box Office Mojo). Forrest Gump se estrenó en EE. UU. el 6 de julio de 1994 (catálogo AFI; The Numbers). La versión estadounidense de The Office tuvo un avance en NBC el 24 de marzo de 2005 y el estreno regular el 29 de marzo de 2005 (NBC / TheFutonCritic; TVWeek). The Avengers se estrenó en EE. UU. el 4 de mayo de 2012 (Marvel.com; Box Office Mojo). Oppenheimer se estrenó en EE. UU. el 21 de julio de 2023 (Universal / Box Office Mojo; The Numbers)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "¿Qué estrella del pop, nacida como Abel Tesfaye, lanzó el éxito \"Blinding Lights\" y fue la atracción principal del show de medio tiempo del Super Bowl LV?",
        "options": [
          "The Weeknd",
          "Drake",
          "Post Malone",
          "Travis Scott"
        ],
        "a": 0,
        "explain": "The Weeknd, nacido Abel Tesfaye, lanzó \"Blinding Lights\" y protagonizó el show de medio tiempo del Super Bowl LV el 7 de febrero de 2021 (NFL; Billboard)."
      },
      {
        "type": "text",
        "q": "¿Qué actriz estadounidense interpretó a Katniss en The Hunger Games y ganó el Óscar a mejor actriz por Silver Linings Playbook?",
        "answers": [
          "jennifer lawrence"
        ],
        "aliases": [
          "jennifer shrader lawrence",
          "jen lawrence",
          "jlaw",
          "j-law",
          "j law",
          "jennifer laurence"
        ],
        "wrong": [
          "jennifer",
          "lawrence",
          "katniss",
          "hunger games",
          "jennifer aniston",
          "jennifer lopez"
        ],
        "explain": "Jennifer Lawrence interpretó a Katniss Everdeen en The Hunger Games y ganó el Óscar a mejor actriz por Silver Linings Playbook en la 85.ª ceremonia de los Óscar, en 2013 (Academia)."
      },
      {
        "type": "reveal",
        "prompt": "Identifica a esta estrella del béisbol.",
        "clues": [
          "Fue un jardinero central del Salón de la Fama que brilló con los Giants de Nueva York y de San Francisco.",
          "En el Juego 1 de la Serie Mundial de 1954, hizo una famosa atrapada por encima del hombro en el Polo Grounds, y fue el MVP de la Liga Nacional esa temporada.",
          "Lo apodaban el “Say Hey Kid,” bateó 660 jonrones en su carrera, y su nombre de pila es Willie."
        ],
        "answer": "Willie Mays",
        "accept": [
          "Willie Mays",
          "Willie Howard Mays",
          "Willie Howard Mays Jr",
          "Willie Howard Mays Jr.",
          "Willie Howard Mays, Jr.",
          "Willi Mays",
          "Willy Mays",
          "Willie Mayes",
          "Mays",
          "Say Hey Kid",
          "The Say Hey Kid",
          "Say-Hey Kid"
        ],
        "wrong": [
          "willie",
          "barry bonds",
          "bonds",
          "hank aaron",
          "aaron",
          "mickey mantle",
          "mantle",
          "babe ruth",
          "ruth",
          "willie mccovey",
          "mccovey",
          "willie stargell",
          "stargell",
          "giants",
          "san francisco"
        ],
        "explain": "Willie Mays, el “Say Hey Kid,” fue 24 veces All-Star y el MVP de la Liga Nacional en 1954 y 1965. En el Juego 1 de la Serie Mundial de 1954, en el Polo Grounds, hizo la atrapada por encima del hombro conocida como “The Catch.” Terminó con 660 jonrones y fue elegido para el Salón de la Fama del Béisbol en 1979 (Salón de la Fama; Baseball-Reference; MLB.com)."
      }
    ]
  }
};
window.ADMIN_REVIEW_FLAGS = {
  "2026-12-03": {
    "sports": {
      "1": {
        "about": "Nikola Jokić",
        "note": "Possibly not a household name for a casual player.",
        "swap": "Suggested swap: Lionel Messi — World Cups, Ballon d'Or, Barcelona and Inter Miami. Never used as an answer (he only appeared as the later event in a “which happened first” question)."
      }
    }
  },
  "2026-12-06": {
    "sports": {
      "1": {
        "about": "Connor McDavid",
        "note": "Possibly not a household name for a casual player.",
        "swap": "Suggested swap: Mike Tyson — former undisputed heavyweight champion, a widely known sports figure. Not used in any live answer, event, or pin."
      }
    }
  }
};

/* Thursday 2026-12-31 draft for Luke. Not approved yet.
   Loaded by index.html and admin.html. Live play reads the pinned set in content.js.
   ?preview=2026-12-31 and admin.html overlay this same draft set.
   Wednesday 2026-12-30 and every earlier date stay on the live schedule.
   Word Nerd is Imposter. Think Fast is Memory Match alone, 1,000, with no riddle. */
(function (root) {
  "use strict";

  const en = {
    worldRush: {
      pins: [
        { name: "Napa Valley, California, USA", lat: 38.40120, lon: -122.33018 },
        { name: "Ephesus, the ancient city in Turkey", lat: 37.94111, lon: 27.34194 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Party songs that filled the dance floor",
      show: [3, 0, 4, 2, 1],
      events: [
        ["🕺", "Chubby Checker's version of \"The Twist\" becomes a number-one hit", 1960],
        ["🎉", "Village People release \"Y.M.C.A.\"", 1978],
        ["💃", "Los del Río release \"Macarena\" as a single in Spain", 1993],
        ["🎧", "LMFAO release \"Party Rock Anthem\"", 2011],
        ["🎤", "Rosé and Bruno Mars release \"APT.\"", 2024]
      ],
      explain: "Chubby Checker's \"The Twist\" reached number one in 1960. Village People released \"Y.M.C.A.\" in 1978, and Los del Río released \"Macarena\" in 1993. LMFAO released \"Party Rock Anthem\" in 2011, and Rosé and Bruno Mars released \"APT.\" in 2024."
    },
    sports: [
      {
        type: "mc",
        q: "Which team did Shai Gilgeous-Alexander lead to the 2025 NBA championship?",
        options: [
          "Portland Trail Blazers",
          "Oklahoma City Thunder",
          "Sacramento Kings",
          "Utah Jazz"
        ],
        a: 1,
        explain: "Shai Gilgeous-Alexander was the 2025 NBA Finals MVP when the Oklahoma City Thunder beat the Indiana Pacers."
      },
      {
        type: "text",
        q: "Which zombie TV series stars Andrew Lincoln as sheriff's deputy Rick Grimes?",
        answers: ["the walking dead", "walking dead", "the walking dead tv series"],
        aliases: ["walking dead tv", "the walking dead series"],
        wrong: ["the last of us", "fear the walking dead", "z nation", "i am a hero"],
        explain: "Andrew Lincoln stars as sheriff's deputy Rick Grimes in The Walking Dead."
      },
      {
        type: "reveal",
        kind: "singer",
        prompt: "Name this music group from these clues.",
        clues: [
          "It began as a hip-hop group, and its Korean name translates literally as \"Bulletproof Boy Scouts.\"",
          "This seven-member group debuted in South Korea in 2013, and its fans are known as ARMY.",
          "Its members include RM, Jin, Suga, J-Hope, Jimin, V, and Jung Kook, and its hits include \"Dynamite.\""
        ],
        answer: "BTS",
        accept: ["BTS", "B.T.S.", "B T S", "Bangtan Boys", "Bangtan Sonyeondan"],
        exactOnly: [],
        wrong: ["blackpink", "exo", "twice", "stray kids", "bts army", "dynamite"],
        explain: "BTS began as a hip-hop group whose Korean name translates as \"Bulletproof Boy Scouts.\" The seven-member group debuted in South Korea in 2013, its fans are known as ARMY, and its hits include \"Dynamite.\""
      }
    ],
    oddOneOut: [
      {
        words: ["Surprise", "Costume", "Drought", "Farewell"],
        odd: 2,
        prompt: "Which word does NOT commonly come before \"PARTY\" to name a kind of party?",
        why: "Surprise parties, costume parties, and farewell parties are common kinds of parties. A drought is a long period without rain."
      },
      {
        words: ["Taurus", "Libra", "Orion", "Scorpio"],
        odd: 2,
        prompt: "Which of these is NOT a sign of the zodiac?",
        why: "Orion is a constellation, but it is not one of the twelve zodiac signs. Taurus, Libra, and Scorpio are zodiac signs."
      },
      {
        words: ["Maine", "Rhode Island", "Connecticut", "New Jersey"],
        odd: 3,
        prompt: "Which of these is NOT a New England state?",
        why: "New Jersey is a Mid-Atlantic state. New England consists of Maine, New Hampshire, Vermont, Massachusetts, Rhode Island, and Connecticut."
      },
      {
        words: ["Jellyfish", "Seahorse", "Sardine", "Cod"],
        odd: 0,
        prompt: "Which of these animals is NOT a fish?",
        why: "Jellyfish are invertebrates in the phylum Cnidaria. Seahorses, sardines, and cod are all fish."
      },
      {
        words: ["Fortnight", "Fathom", "Decade", "Millennium"],
        odd: 1,
        prompt: "Which of these does NOT measure time?",
        why: "A fathom measures length, usually the depth of water. A fortnight is two weeks, a decade is ten years, and a millennium is a thousand years."
      },
      {
        words: ["BREW", "BLEW", "FLEW", "GREW"],
        odd: 0,
        prompt: "Which of these is NOT the past tense of a verb?",
        why: "BREW is the present form; its past tense is BREWED. BLEW, FLEW, and GREW are the past tenses of blow, fly, and grow."
      },
      {
        words: ["GLOVE", "SMILE", "FLAME", "FROWN"],
        odd: 3,
        prompt: "Which word does NOT leave a real English word when you remove its first letter?",
        why: "Removing the first letter leaves LOVE, MILE, and LAME. Removing F from FROWN leaves ROWN, which is not a word."
      },
      {
        words: ["DEBT", "CRUST", "GNOME", "CALF"],
        odd: 1,
        prompt: "Which word has NO silent letters?",
        why: "Every letter in CRUST is pronounced. The B in DEBT, the G in GNOME, and the L in CALF are silent."
      }
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "el valle de Napa, California, EE. UU." },
        { name: "Éfeso, la antigua ciudad en Turquía" }
      ]
    },
    history: {
      theme: "Canciones de fiesta que llenaron la pista de baile",
      events: [
        [null, "La versión de \"The Twist\" de Chubby Checker llega al número uno", null],
        [null, "Village People lanza \"Y.M.C.A.\"", null],
        [null, "Los del Río lanza \"Macarena\" como sencillo en España", null],
        [null, "LMFAO lanza \"Party Rock Anthem\"", null],
        [null, "Rosé y Bruno Mars lanzan \"APT.\"", null]
      ],
      explain: "\"The Twist\" de Chubby Checker llegó al número uno en 1960. Village People lanzó \"Y.M.C.A.\" en 1978, y Los del Río lanzó \"Macarena\" en 1993. LMFAO lanzó \"Party Rock Anthem\" en 2011, y Rosé y Bruno Mars lanzaron \"APT.\" en 2024."
    },
    sports: [
      {
        q: "¿A qué equipo llevó Shai Gilgeous-Alexander al campeonato de la NBA de 2025?",
        options: [
          "Portland Trail Blazers",
          "Oklahoma City Thunder",
          "Sacramento Kings",
          "Utah Jazz"
        ],
        explain: "Shai Gilgeous-Alexander fue el MVP de las Finales de la NBA de 2025 cuando Oklahoma City Thunder venció a Indiana Pacers."
      },
      {
        q: "¿Qué serie de zombis tiene a Andrew Lincoln como el ayudante del sheriff Rick Grimes?",
        answers: ["the walking dead", "walking dead", "the walking dead tv series"],
        aliases: ["walking dead tv", "the walking dead series"],
        explain: "Andrew Lincoln interpreta al ayudante del sheriff Rick Grimes en The Walking Dead."
      },
      {
        prompt: "Nombra a este grupo musical a partir de estas pistas.",
        clues: [
          "Empezó como un grupo de hip-hop, y su nombre en coreano se traduce literalmente como \"Bulletproof Boy Scouts\".",
          "Este grupo de siete integrantes debutó en Corea del Sur en 2013, y sus fans se conocen como ARMY.",
          "Sus integrantes incluyen a RM, Jin, Suga, J-Hope, Jimin, V y Jung Kook, y entre sus éxitos está \"Dynamite\"."
        ],
        answer: "BTS",
        accept: ["BTS", "B.T.S.", "B T S", "Bangtan Boys", "Bangtan Sonyeondan"],
        explain: "BTS empezó como un grupo de hip-hop cuyo nombre en coreano se traduce como \"Bulletproof Boy Scouts\". El grupo de siete integrantes debutó en Corea del Sur en 2013, sus fans se conocen como ARMY, y entre sus éxitos está \"Dynamite\"."
      }
    ],
    oddOneOut: [
      {
        words: ["Surprise", "Costume", "Drought", "Farewell"],
        odd: 2,
        prompt: "Acertijo de palabras en inglés: ¿Qué palabra NO suele ir antes de \"PARTY\" para nombrar un tipo de fiesta?",
        why: "Surprise parties, costume parties y farewell parties son tipos comunes de fiesta. Drought es un largo periodo sin lluvia."
      },
      {
        words: ["Tauro", "Libra", "Orión", "Escorpio"],
        odd: 2,
        prompt: "¿Cuál de estos NO es un signo del zodiaco?",
        why: "Orión es una constelación, pero no es uno de los doce signos del zodiaco. Tauro, Libra y Escorpio sí lo son."
      },
      {
        words: ["Maine", "Rhode Island", "Connecticut", "Nueva Jersey"],
        odd: 3,
        prompt: "¿Cuál de estos NO es un estado de Nueva Inglaterra?",
        why: "Nueva Jersey es un estado del Atlántico Medio. Nueva Inglaterra está formada por Maine, New Hampshire, Vermont, Massachusetts, Rhode Island y Connecticut."
      },
      {
        words: ["Medusa", "Caballito de mar", "Sardina", "Bacalao"],
        odd: 0,
        prompt: "¿Cuál de estos animales NO es un pez?",
        why: "Las medusas son invertebrados del filo Cnidaria. Los caballitos de mar, las sardinas y el bacalao sí son peces."
      },
      {
        words: ["Quincena", "Braza", "Década", "Milenio"],
        odd: 1,
        prompt: "¿Cuál de estos NO mide el tiempo?",
        why: "Una braza mide longitud, por lo general la profundidad del agua. Una quincena son dos semanas, una década son diez años y un milenio son mil años."
      },
      {
        words: ["BREW", "BLEW", "FLEW", "GREW"],
        odd: 0,
        prompt: "Acertijo de palabras en inglés: ¿Cuál de estas NO es el pasado de un verbo?",
        why: "BREW es la forma presente; su pasado es BREWED. BLEW, FLEW y GREW son los pasados de blow, fly y grow."
      },
      {
        words: ["GLOVE", "SMILE", "FLAME", "FROWN"],
        odd: 3,
        prompt: "Acertijo de palabras en inglés: ¿Qué palabra NO deja una palabra real en inglés al quitarle la primera letra?",
        why: "Al quitar la primera letra quedan LOVE, MILE y LAME. Al quitar la F de FROWN queda ROWN, que no es una palabra."
      },
      {
        words: ["DEBT", "CRUST", "GNOME", "CALF"],
        odd: 1,
        prompt: "Acertijo de palabras en inglés: ¿Qué palabra NO tiene letras mudas?",
        why: "En CRUST se pronuncian todas las letras. La B de DEBT, la G de GNOME y la L de CALF son mudas."
      }
    ]
  };

  root.DRAFT_DEC31 = {
    day: "2026-12-31",
    approved: false,
    en: en,
    es: es
  };
})(typeof window !== "undefined" ? window : globalThis);

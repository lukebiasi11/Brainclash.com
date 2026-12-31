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
        { name: "Ephesus, Turkey", lat: 37.94111, lon: 27.34194 }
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
        kind: "actor",
        prompt: "Name this TV star from his career clues.",
        clues: [
          "He got his big break as a correspondent on \"The Daily Show.\"",
          "He starred as Andy Stitzer in the comedy \"The 40-Year-Old Virgin.\"",
          "He played Michael Scott, the boss at Dunder Mifflin, on \"The Office.\""
        ],
        answer: "Steve Carell",
        accept: ["Steve Carell", "Carell", "Steven Carell", "Steve Carrell", "Steve Carel"],
        exactOnly: [],
        wrong: ["michael scott", "ricky gervais", "will ferrell", "john krasinski", "rainn wilson"],
        explain: "Steve Carell got his big break as a correspondent on \"The Daily Show.\" He starred as Andy Stitzer in \"The 40-Year-Old Virgin,\" and he played Michael Scott, the boss at Dunder Mifflin, on \"The Office.\""
      }
    ],
    oddOneOut: [
      {
        words: ["Cheddar", "Brie", "Gouda", "Gnocchi"],
        odd: 3,
        prompt: "Which of these is NOT a type of cheese?",
        why: "Cheddar, Brie, and Gouda are types of cheese. Gnocchi is a pasta dumpling."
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
        words: ["Mercury", "Neptune", "Saturn", "Titan"],
        odd: 3,
        prompt: "Which of these is NOT a planet in our solar system?",
        why: "Mercury, Neptune, and Saturn are planets. Titan is Saturn's largest moon."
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
        words: ["STOP", "LIVE", "DRAW", "LAMP"],
        odd: 3,
        prompt: "Which word does NOT spell a real word backward?",
        why: "STOP spelled backward is POTS, LIVE is EVIL, and DRAW is WARD. LAMP spelled backward is PMAL, which is not a word."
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
        { name: "Éfeso, Turquía" }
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
        prompt: "Nombra a esta estrella de televisión a partir de las pistas de su carrera.",
        clues: [
          "Consiguió su gran oportunidad como corresponsal en \"The Daily Show\".",
          "Protagonizó como Andy Stitzer en la comedia \"The 40-Year-Old Virgin\".",
          "Interpretó a Michael Scott, el jefe en Dunder Mifflin, en \"The Office\"."
        ],
        answer: "Steve Carell",
        accept: ["Steve Carell", "Carell", "Steven Carell", "Steve Carrell", "Steve Carel"],
        explain: "Steve Carell consiguió su gran oportunidad como corresponsal en \"The Daily Show\". Protagonizó como Andy Stitzer en \"The 40-Year-Old Virgin\", e interpretó a Michael Scott, el jefe en Dunder Mifflin, en \"The Office\"."
      }
    ],
    oddOneOut: [
      {
        words: ["Cheddar", "Brie", "Gouda", "Gnocchi"],
        odd: 3,
        prompt: "¿Cuál de estos NO es un tipo de queso?",
        why: "El cheddar, el brie y el gouda son tipos de queso. Los gnocchi son una pasta en forma de dumpling."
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
        words: ["Mercurio", "Neptuno", "Saturno", "Titán"],
        odd: 3,
        prompt: "¿Cuál de estos NO es un planeta de nuestro sistema solar?",
        why: "Mercurio, Neptuno y Saturno son planetas. Titán es la luna más grande de Saturno."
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
        words: ["STOP", "LIVE", "DRAW", "LAMP"],
        odd: 3,
        prompt: "Acertijo de palabras en inglés: ¿Qué palabra NO forma una palabra real en inglés al leerla al revés?",
        why: "STOP al revés es POTS, LIVE es EVIL y DRAW es WARD. LAMP al revés es PMAL, que no es una palabra."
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

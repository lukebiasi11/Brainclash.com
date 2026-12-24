/* DRAFT preview for Thursday 2026-12-24. Not approved by Luke. Do not merge.
   Loaded by index.html and admin.html. Live play (no ?preview=2026-12-24) never reads this file's
   questions: app.js and think-riddle.js apply them only for the Thursday preview link, and on admin.html.
   Wednesday 2026-12-23 and every earlier date stay on the live schedule. Unpinned Thursday stays the fallback. */
(function (root) {
  "use strict";
  const HINT_MATCH = {
    en: "Tap an actor, then the character they play, to pair them.",
    es: "Toca a un actor y luego a su personaje para emparejarlos."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "Leaning Tower of Pisa, Pisa, Italy", lat: 43.7230, lon: 10.3966 },
        { name: "Petra, Jordan", lat: 30.3285, lon: 35.4444 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Family animated hits open in theaters",
      events: [
        ["🧊", "Ice Age hits theaters", 2002],
        ["🦓", "Madagascar hits theaters", 2005],
        ["🐉", "How to Train Your Dragon hits theaters", 2010],
        ["🦊", "Zootopia hits theaters", 2016],
        ["🕷️", "Spider-Man: Into the Spider-Verse hits theaters", 2018]
      ],
      explain: "Ice Age opened in the US on March 15, 2002 (20th Century Fox; Box Office Mojo). Madagascar opened in the US on May 27, 2005 (DreamWorks Animation; Box Office Mojo). How to Train Your Dragon opened in the US on March 26, 2010 (DreamWorks Animation; Box Office Mojo). Zootopia opened in the US on March 4, 2016 (Walt Disney Animation Studios; Box Office Mojo). Spider-Man: Into the Spider-Verse opened in the US on December 14, 2018 (Sony Pictures Animation; Box Office Mojo)."
    },
    sports: [
      {
        type: "mc",
        visual: "⚽",
        q: "Which Spanish teenager was named Young Player of the Tournament at Euro 2024?",
        options: [
          "Lamine Yamal",
          "Pedri",
          "Gavi",
          "Nico Williams"
        ],
        a: 0,
        explain: "Lamine Yamal of Spain was named Young Player of the Tournament at UEFA Euro 2024. He scored in the semi-final against France, and Spain won the final against England (UEFA; Wikipedia)."
      },
      {
        type: "match",
        kind: "actor",
        visual: "🎬",
        q: "Match each actor to the character they play.",
        left: [
          "Gary Oldman",
          "Toni Collette",
          "Paul Giamatti",
          "Michelle Yeoh"
        ],
        right: [
          "Annie Graham",
          "Evelyn Wang",
          "George Smiley",
          "Miles Raymond"
        ],
        pairs: [2, 0, 3, 1],
        hint: HINT_MATCH,
        explain: "Gary Oldman played George Smiley in Tinker Tailor Soldier Spy (2011). Toni Collette played Annie Graham in Hereditary (2018). Paul Giamatti played Miles Raymond in Sideways (2004). Michelle Yeoh played Evelyn Wang in Everything Everywhere All at Once (2022) (Focus Features; A24; Searchlight; A24; Wikipedia)."
      },
      {
        type: "reveal",
        kind: "singer",
        visual: "🎤",
        prompt: "Name this singer from his career clues.",
        clues: [
          "This Irish singer-songwriter broke through in 2013 with a blues-gospel hit that topped charts in several countries.",
          "The song is a plea titled \"Take Me to Church,\" and the video is set around a forbidden romance.",
          "He later released the albums Wasteland, Baby! and Unreal Unearth."
        ],
        answer: "Hozier",
        accept: [
          "Hozier",
          "Andrew Hozier",
          "Andrew Hozier-Byrne",
          "Andrew Hozier Byrne",
          "Hozier Byrne",
          "Hosier",
          "Hoizer",
          "Hozzier",
          "Hozie"
        ],
        exactOnly: [],
        wrong: [
          "andrew",
          "byrne",
          "ed sheeran",
          "lewis capaldi",
          "sam smith",
          "noah kahan",
          "vance joy",
          "take me to church",
          "wasteland baby",
          "unreal unearth"
        ],
        explain: "Hozier, born Andrew Hozier-Byrne, broke through in 2013 with \"Take Me to Church.\" He later released Wasteland, Baby! (2019) and Unreal Unearth (2023) (Rubyworks; Island Records; Billboard; Wikipedia)."
      }
    ],
    wordBridge: [
      ["SAND", "WEIGHT", "PAPER"],
      ["KEY", "GAME", "BOARD"],
      ["FLASH", "LIGHT", "BACK"],
      ["COUNT", "TOWN", "DOWN"],
      ["SHOW", "BOOK", "CASE"],
      ["COW", "BOY", "BELL"]
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "La Torre inclinada de Pisa, Pisa, Italia" },
        { name: "Petra, Jordania" }
      ]
    },
    history: {
      theme: "Éxitos animados familiares llegan al cine",
      events: [
        [null, "Ice Age llega a los cines", null],
        [null, "Madagascar llega a los cines", null],
        [null, "Cómo entrenar a tu dragón llega a los cines", null],
        [null, "Zootopia llega a los cines", null],
        [null, "Spider-Man: un nuevo universo llega a los cines", null]
      ],
      explain: "Ice Age se estrenó en EE. UU. el 15 de marzo de 2002 (20th Century Fox; Box Office Mojo). Madagascar se estrenó en EE. UU. el 27 de mayo de 2005 (DreamWorks Animation; Box Office Mojo). Cómo entrenar a tu dragón se estrenó en EE. UU. el 26 de marzo de 2010 (DreamWorks Animation; Box Office Mojo). Zootopia se estrenó en EE. UU. el 4 de marzo de 2016 (Walt Disney Animation Studios; Box Office Mojo). Spider-Man: un nuevo universo se estrenó en EE. UU. el 14 de diciembre de 2018 (Sony Pictures Animation; Box Office Mojo)."
    },
    sports: [
      {
        q: "¿Qué adolescente español fue nombrado Mejor Jugador Joven del torneo en la Eurocopa 2024?",
        options: [
          "Lamine Yamal",
          "Pedri",
          "Gavi",
          "Nico Williams"
        ],
        explain: "Lamine Yamal, de España, fue nombrado Mejor Jugador Joven del torneo en la Eurocopa 2024. Marcó en la semifinal contra Francia, y España ganó la final contra Inglaterra (UEFA; Wikipedia)."
      },
      {
        q: "Relaciona a cada actor con el personaje que interpreta.",
        left: [
          "Gary Oldman",
          "Toni Collette",
          "Paul Giamatti",
          "Michelle Yeoh"
        ],
        right: [
          "Annie Graham",
          "Evelyn Wang",
          "George Smiley",
          "Miles Raymond"
        ],
        hint: HINT_MATCH,
        explain: "Gary Oldman interpretó a George Smiley en Tinker Tailor Soldier Spy (El topo, 2011). Toni Collette interpretó a Annie Graham en Hereditary (El legado del diablo, 2018). Paul Giamatti interpretó a Miles Raymond en Sideways (Entre copas, 2004). Michelle Yeoh interpretó a Evelyn Wang en Everything Everywhere All at Once (Todo en todas partes al mismo tiempo, 2022) (Focus Features; A24; Searchlight; A24; Wikipedia)."
      },
      {
        prompt: "Identifica a este cantante por las pistas de su carrera.",
        clues: [
          "Este cantautor irlandés triunfó en 2013 con un éxito de blues y góspel que llegó a lo más alto de las listas en varios países.",
          "La canción es una súplica titulada \"Take Me to Church\", y el video gira en torno a un romance prohibido.",
          "Más tarde lanzó los álbumes Wasteland, Baby! y Unreal Unearth."
        ],
        explain: "Hozier, nacido Andrew Hozier-Byrne, triunfó en 2013 con \"Take Me to Church\". Más tarde lanzó Wasteland, Baby! (2019) y Unreal Unearth (2023) (Rubyworks; Island Records; Billboard; Wikipedia)."
      }
    ],
    wordBridge: [
      ["SAND", "WEIGHT", "PAPER"],
      ["KEY", "GAME", "BOARD"],
      ["FLASH", "LIGHT", "BACK"],
      ["COUNT", "TOWN", "DOWN"],
      ["SHOW", "BOOK", "CASE"],
      ["COW", "BOY", "BELL"]
    ]
  };

  const think = {
    pts: 250,
    q: "I'm tall when I'm young, and I'm short when I'm old. What am I?",
    answers: [
      "candle",
      "a candle",
      "the candle",
      "candles",
      "a wax candle"
    ],
    aliases: [
      "candels",
      "candel"
    ],
    wrong: [
      "tree",
      "a tree",
      "person",
      "a person",
      "mountain",
      "pencil",
      "a pencil",
      "crayon",
      "match",
      "a match"
    ],
    explain: "A candle. It starts tall, then burns down and gets shorter as it grows older."
  };
  const thinkEs = {
    q: "Soy alto cuando soy joven y bajo cuando soy viejo. ¿Qué soy?",
    answers: [
      "vela",
      "una vela",
      "la vela",
      "velas",
      "las velas",
      "candle",
      "a candle"
    ],
    aliases: [
      "vela de cera",
      "una vela de cera"
    ],
    wrong: [
      "arbol",
      "árbol",
      "un arbol",
      "un árbol",
      "persona",
      "una persona",
      "montana",
      "montaña",
      "lapiz",
      "lápiz",
      "cerillo",
      "fosforo",
      "fósforo"
    ],
    explain: "Una vela. Empieza alta y se va acortando al quemarse, como si envejeciera."
  };

  root.DRAFT_DEC24 = { day: "2026-12-24", approved: false, en: en, es: es, think: think, thinkEs: thinkEs };
})(typeof window !== "undefined" ? window : globalThis);

/* DRAFT preview for Thursday 2026-12-24. Not approved by Luke. Do not merge.
   Loaded by index.html and admin.html. Live play (no ?preview=2026-12-24) never reads this file's
   questions: app.js applies them only for the Thursday preview link, and on admin.html.
   Wednesday 2026-12-23 and every earlier date stay on the live schedule. Unpinned Thursday stays the fallback.
   Think Fast on this preview is Memory Match alone, worth 1,000. There is no part-1 riddle. */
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
      theme: "Famous landmarks open to the public",
      events: [
        ["🌉", "The Akashi Kaikyō Bridge opens to traffic", 1998],
        ["🏙️", "Taipei 101 opens", 2004],
        ["🏨", "Marina Bay Sands officially opens", 2010],
        ["🔭", "The View from The Shard opens to the public", 2013],
        ["🛣️", "The Hong Kong-Zhuhai-Macau Bridge opens", 2018]
      ],
      explain: "The Akashi Kaikyō Bridge in Japan opened to traffic on April 5, 1998 (Honshu-Shikoku Bridge Expressway; Wikipedia). Taipei 101 held its formal opening on December 31, 2004 (Taipei Times; Wikipedia). Marina Bay Sands in Singapore held its official opening on June 23, 2010 (Marina Bay Sands; Wikipedia). The View from The Shard in London opened to the public on February 1, 2013 (The Shard; Wikipedia). The Hong Kong-Zhuhai-Macau Bridge opened to traffic on October 24, 2018 (Hong Kong government; Wikipedia)."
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
          "Cillian Murphy",
          "Florence Pugh",
          "Saoirse Ronan",
          "Jon Hamm"
        ],
        right: [
          "Yelena Belova",
          "Don Draper",
          "Thomas Shelby",
          "Lady Bird"
        ],
        pairs: [2, 0, 3, 1],
        hint: HINT_MATCH,
        explain: "Cillian Murphy played Thomas Shelby in Peaky Blinders (2013–2022). Florence Pugh played Yelena Belova in Black Widow (2021) and later Marvel projects. Saoirse Ronan played the title role in Lady Bird (2017). Jon Hamm played Don Draper in Mad Men (2007–2015) (BBC; Marvel Studios; A24; AMC; Wikipedia)."
      },
      {
        type: "reveal",
        kind: "singer",
        visual: "🎤",
        prompt: "Name this singer from her career clues.",
        clues: [
          "This American singer released the debut album Can't Take Me Home in 2000, led by the hit \"There You Go.\"",
          "Later No. 1 hits include \"So What\" and \"Raise Your Glass.\"",
          "She sang the national anthem at Super Bowl LII in 2018."
        ],
        answer: "P!nk",
        accept: [
          "P!nk",
          "Pink",
          "P!NK",
          "PINK",
          "Alecia Moore",
          "Alecia Beth Moore",
          "Alecia Beth Moore Hart",
          "Alecia Moore Hart",
          "Pink singer",
          "PnK",
          "Pnk"
        ],
        exactOnly: [
          "Pink",
          "PINK",
          "PnK",
          "Pnk"
        ],
        wrong: [
          "alecia",
          "moore",
          "pink floyd",
          "floyd",
          "christina aguilera",
          "kelly clarkson",
          "katy perry",
          "lady gaga",
          "there you go",
          "so what",
          "raise your glass"
        ],
        explain: "P!nk, born Alecia Beth Moore, released Can't Take Me Home in 2000, led by \"There You Go.\" \"So What\" reached No. 1 on the Billboard Hot 100 in 2008, and \"Raise Your Glass\" reached No. 1 in 2010. She sang the national anthem at Super Bowl LII on February 4, 2018 (LaFace; RCA; Billboard; NFL; Wikipedia)."
      }
    ],
    wordBridge: [
      ["SAND", "WEIGHT", "PAPER"],
      ["KEY", "GAME", "BOARD"],
      ["STAR", "BOWL", "FISH"],
      ["COUNT", "TOWN", "DOWN"],
      ["CLASS", "ROOM", "MATE"],
      ["SIDE", "WALK", "BOARD"]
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
      theme: "Famosos monumentos abren al público",
      events: [
        [null, "El puente Akashi Kaikyō se abre al tráfico", null],
        [null, "Se inaugura Taipei 101", null],
        [null, "Marina Bay Sands abre oficialmente", null],
        [null, "The View from The Shard abre al público", null],
        [null, "Se abre el puente Hong Kong-Zhuhai-Macao", null]
      ],
      explain: "El puente Akashi Kaikyō, en Japón, se abrió al tráfico el 5 de abril de 1998 (Honshu-Shikoku Bridge Expressway; Wikipedia). Taipei 101 celebró su inauguración formal el 31 de diciembre de 2004 (Taipei Times; Wikipedia). Marina Bay Sands, en Singapur, tuvo su apertura oficial el 23 de junio de 2010 (Marina Bay Sands; Wikipedia). The View from The Shard, en Londres, abrió al público el 1 de febrero de 2013 (The Shard; Wikipedia). El puente Hong Kong-Zhuhai-Macao se abrió al tráfico el 24 de octubre de 2018 (gobierno de Hong Kong; Wikipedia)."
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
          "Cillian Murphy",
          "Florence Pugh",
          "Saoirse Ronan",
          "Jon Hamm"
        ],
        right: [
          "Yelena Belova",
          "Don Draper",
          "Thomas Shelby",
          "Lady Bird"
        ],
        hint: HINT_MATCH,
        explain: "Cillian Murphy interpretó a Thomas Shelby en Peaky Blinders (2013–2022). Florence Pugh interpretó a Yelena Belova en Black Widow (Viuda Negra, 2021) y en proyectos posteriores de Marvel. Saoirse Ronan interpretó el papel principal en Lady Bird (2017). Jon Hamm interpretó a Don Draper en Mad Men (2007–2015) (BBC; Marvel Studios; A24; AMC; Wikipedia)."
      },
      {
        prompt: "Identifica a esta cantante por las pistas de su carrera.",
        clues: [
          "Esta cantante estadounidense lanzó el álbum debut Can't Take Me Home en 2000, impulsado por el éxito \"There You Go.\"",
          "Más tarde tuvo éxitos número 1 como \"So What\" y \"Raise Your Glass.\"",
          "Cantó el himno nacional en el Super Bowl LII en 2018."
        ],
        explain: "P!nk, nacida Alecia Beth Moore, lanzó Can't Take Me Home en 2000, impulsado por \"There You Go\". \"So What\" llegó al número 1 del Billboard Hot 100 en 2008, y \"Raise Your Glass\" llegó al número 1 en 2010. Cantó el himno nacional en el Super Bowl LII el 4 de febrero de 2018 (LaFace; RCA; Billboard; NFL; Wikipedia)."
      }
    ],
    wordBridge: [
      ["SAND", "WEIGHT", "PAPER"],
      ["KEY", "GAME", "BOARD"],
      ["STAR", "BOWL", "FISH"],
      ["COUNT", "TOWN", "DOWN"],
      ["CLASS", "ROOM", "MATE"],
      ["SIDE", "WALK", "BOARD"]
    ]
  };

  root.DRAFT_DEC24 = { day: "2026-12-24", approved: false, en: en, es: es };
})(typeof window !== "undefined" ? window : globalThis);

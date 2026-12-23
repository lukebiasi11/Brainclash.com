/* DRAFT preview for Wednesday 2026-12-23. Not approved by Luke. Do not merge.
   Loaded by index.html and admin.html. Live play (no ?preview=2026-12-23) never reads this file's
   questions: app.js and think-riddle.js apply them only for the Wednesday preview link, and on admin.html.
   Tuesday 2026-12-22 and every earlier date stay on the live schedule. */
(function (root) {
  "use strict";
  const HINT_MATCH = {
    en: "Tap a singer, then their song, to pair them.",
    es: "Toca a un cantante y luego su canción para emparejarlos."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "The Alhambra, Granada, Spain", lat: 37.177, lon: -3.590 },
        { name: "Ha Long Bay, Vietnam", lat: 20.9101, lon: 107.1839 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Summer blockbusters hit theaters",
      events: [
        ["👽", "Independence Day hits theaters", 1996],
        ["🤖", "Transformers hits theaters", 2007],
        ["🚀", "Guardians of the Galaxy hits theaters", 2014],
        ["🛡️", "Wonder Woman hits theaters", 2017],
        ["🥋", "Shang-Chi and the Legend of the Ten Rings hits theaters", 2021]
      ],
      explain: "Independence Day opened in the US on July 3, 1996 (20th Century Fox; Box Office Mojo). Transformers opened in the US on July 3, 2007 (Paramount; Wikipedia). Guardians of the Galaxy opened in the US on August 1, 2014 (Marvel Studios; Box Office Mojo). Wonder Woman opened in the US on June 2, 2017 (Warner Bros.). Shang-Chi and the Legend of the Ten Rings opened in the US on September 3, 2021 (Marvel Studios; Box Office Mojo)."
    },
    sports: [
      {
        type: "reveal",
        kind: "celebrity",
        visual: "⚽",
        prompt: "Name this soccer star from his career clues.",
        clues: [
          "He began his club career at Manchester United, won major trophies there, and later played for Real Madrid.",
          "He captained England, became famous for bending free kicks, and later moved to the LA Galaxy.",
          "He is married to Victoria Beckham, known as Posh Spice, and is a co-owner of Inter Miami."
        ],
        answer: "David Beckham",
        accept: [
          "David Beckham",
          "Beckham",
          "David",
          "Dave Beckham",
          "David Beckam",
          "David Bekham",
          "David Beckhamm",
          "Sir David Beckham",
          "David Robert Joseph Beckham"
        ],
        exactOnly: ["David", "Beckham"],
        wrong: [
          "odell beckham",
          "odell beckham jr",
          "odell beckham junior",
          "victoria beckham",
          "posh spice",
          "cristiano ronaldo",
          "lionel messi",
          "wayne rooney",
          "steven gerrard",
          "frank lampard"
        ],
        explain: "David Beckham began his senior career at Manchester United, where he won six Premier League titles and the 1999 Champions League, then played for Real Madrid and won La Liga. He captained England, was famous for bending free kicks, and later played for the LA Galaxy. He married Victoria Beckham, formerly Posh Spice, in 1999 and is a co-owner of Inter Miami (Manchester United; Real Madrid; England Football; MLS; Wikipedia)."
      },
      {
        type: "mc",
        visual: "🎬",
        q: "Which actress played Elle Woods, the fashion-loving student who follows her ex to Harvard Law, in Legally Blonde?",
        options: [
          "Reese Witherspoon",
          "Cameron Diaz",
          "Jennifer Aniston",
          "Kate Hudson"
        ],
        a: 0,
        explain: "Reese Witherspoon starred as Elle Woods in Legally Blonde, which opened in the US on July 13, 2001 (MGM; AFI Catalog; Box Office Mojo)."
      },
      {
        type: "match",
        kind: "singer",
        visual: "🎵",
        q: "Match each singer to their hit song.",
        left: [
          "Bruno Mars",
          "Dua Lipa",
          "Harry Styles",
          "Lizzo"
        ],
        right: [
          "About Damn Time",
          "That's What I Like",
          "Levitating",
          "As It Was"
        ],
        pairs: [1, 2, 3, 0],
        hint: HINT_MATCH,
        explain: "Bruno Mars released \"That's What I Like\" in 2017, Dua Lipa's \"Levitating\" came out in 2020, Harry Styles released \"As It Was\" in 2022, and Lizzo released \"About Damn Time\" in 2022 (Billboard; Wikipedia)."
      }
    ],
    wordFlip: [
      ["ANCHOR", "definition", "A heavy hook that keeps a ship from drifting"],
      ["VELVET", "definition", "A soft fabric with a short, thick pile"],
      ["FALCON", "definition", "A fast bird of prey, sometimes trained to hunt"],
      ["MOSAIC", "definition", "A picture made from small pieces of colored tile or glass"],
      ["CITADEL", "synonym", "A fortress; a stronghold"],
      ["BLIZZARD", "definition", "A severe snowstorm with strong wind"]
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "La Alhambra, Granada, España" },
        { name: "Bahía de Ha Long, Vietnam" }
      ]
    },
    history: {
      theme: "Éxitos de verano en el cine",
      events: [
        [null, "Independence Day llega a los cines", null],
        [null, "Transformers llega a los cines", null],
        [null, "Guardians of the Galaxy llega a los cines", null],
        [null, "Wonder Woman llega a los cines", null],
        [null, "Shang-Chi y la leyenda de los Diez Anillos llega a los cines", null]
      ],
      explain: "Independence Day se estrenó en EE. UU. el 3 de julio de 1996 (20th Century Fox; Box Office Mojo). Transformers se estrenó en EE. UU. el 3 de julio de 2007 (Paramount; Wikipedia). Guardians of the Galaxy se estrenó en EE. UU. el 1 de agosto de 2014 (Marvel Studios; Box Office Mojo). Wonder Woman se estrenó en EE. UU. el 2 de junio de 2017 (Warner Bros.). Shang-Chi y la leyenda de los Diez Anillos se estrenó en EE. UU. el 3 de septiembre de 2021 (Marvel Studios; Box Office Mojo)."
    },
    sports: [
      {
        prompt: "Identifica a esta estrella del fútbol por las pistas de su carrera.",
        clues: [
          "Empezó su carrera en el Manchester United, ganó títulos importantes allí y después jugó en el Real Madrid.",
          "Fue capitán de Inglaterra, se hizo famoso por sus tiros libres con curva y más tarde pasó al LA Galaxy.",
          "Está casado con Victoria Beckham, conocida como Posh Spice, y es copropietario del Inter Miami."
        ],
        explain: "David Beckham empezó su carrera profesional en el Manchester United, donde ganó seis títulos de la Premier League y la Champions League de 1999, y después jugó en el Real Madrid y ganó La Liga. Fue capitán de Inglaterra, se hizo famoso por sus tiros libres con curva y más tarde jugó en el LA Galaxy. Se casó con Victoria Beckham, antes Posh Spice, en 1999 y es copropietario del Inter Miami (Manchester United; Real Madrid; England Football; MLS; Wikipedia)."
      },
      {
        q: "¿Qué actriz interpretó a Elle Woods, la estudiante amante de la moda que sigue a su ex a la facultad de Derecho de Harvard, en Legally Blonde?",
        options: [
          "Reese Witherspoon",
          "Cameron Diaz",
          "Jennifer Aniston",
          "Kate Hudson"
        ],
        explain: "Reese Witherspoon interpretó a Elle Woods en Legally Blonde (Legalmente rubia), que se estrenó en EE. UU. el 13 de julio de 2001 (MGM; catálogo AFI; Box Office Mojo)."
      },
      {
        q: "Relaciona a cada cantante con su éxito.",
        left: [
          "Bruno Mars",
          "Dua Lipa",
          "Harry Styles",
          "Lizzo"
        ],
        right: [
          "About Damn Time",
          "That's What I Like",
          "Levitating",
          "As It Was"
        ],
        hint: HINT_MATCH,
        explain: "Bruno Mars lanzó \"That's What I Like\" en 2017, \"Levitating\" de Dua Lipa salió en 2020, Harry Styles lanzó \"As It Was\" en 2022 y Lizzo lanzó \"About Damn Time\" en 2022 (Billboard; Wikipedia)."
      }
    ],
    wordFlip: [
      ["ANCLA", "definition", "Gancho pesado que evita que un barco se desplace"],
      ["TERCIOPELO", "definition", "Tela suave con pelo corto y espeso"],
      ["HALCÓN", "definition", "Ave de presa rápida, a veces entrenada para cazar"],
      ["MOSAICO", "definition", "Imagen hecha con pequeñas piezas de azulejo o vidrio de colores"],
      ["CIUDADELA", "synonym", "Fortaleza; plaza fuerte"],
      ["VENTISCA", "definition", "Tormenta fuerte de nieve con mucho viento"]
    ]
  };

  const think = {
    part: "guesstimate",
    pts: 250,
    q: "Guesstimate: How many squares are on a standard chessboard?",
    answer: 64,
    unit: "squares",
    min: 0,
    max: 128,
    step: 1,
    start: 0,
    typed: true,
    fullWithinPct: 5,
    zeroAt: 60,
    source: "standard chessboard",
    explain: "A standard chessboard is an 8-by-8 grid, so it has 64 squares."
  };
  const thinkEs = {
    q: "Estimación: ¿Cuántas casillas tiene un tablero de ajedrez estándar?",
    unit: "casillas",
    source: "tablero de ajedrez estándar",
    explain: "Un tablero de ajedrez estándar es una cuadrícula de 8 por 8, así que tiene 64 casillas."
  };

  root.DRAFT_DEC23 = { day: "2026-12-23", approved: false, en: en, es: es, think: think, thinkEs: thinkEs };
})(typeof window !== "undefined" ? window : globalThis);

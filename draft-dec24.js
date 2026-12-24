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
      theme: "Famous snacks and drinks go on sale",
      events: [
        ["🥜", "Reese's Peanut Butter Cups go on sale", 1928],
        ["🍫", "Snickers bars go on sale", 1930],
        ["🍬", "M&M's candies go on sale", 1941],
        ["🥔", "Pringles go on sale in the United States", 1968],
        ["🥤", "Red Bull goes on sale in Austria", 1987]
      ],
      explain: "Reese's Peanut Butter Cups were introduced on November 15, 1928 (Hershey; Wikipedia). Mars launched Snickers in 1930 (Mars; Snickers; Wikipedia). M&M's went on sale on March 3, 1941 (Mars). Pringles were first marketed in the United States in 1968 (Wikipedia). Red Bull Energy Drink launched in Austria on April 1, 1987 (Red Bull)."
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
        type: "multi",
        kind: "singer",
        visual: "🎵",
        q: "Tap all the Michael Jackson songs.",
        options: [
          "Billie Jean",
          "Like a Prayer",
          "Beat It",
          "Purple Rain",
          "Thriller",
          "Sweet Child O' Mine",
          "Smooth Criminal"
        ],
        answers: [0, 2, 4, 6],
        hint: {
          en: "Tap every song that fits, then tap Submit.",
          es: "Toca cada canción que corresponda y luego toca Enviar."
        },
        explain: "Billie Jean, Beat It, and Thriller are Michael Jackson songs from the album Thriller. Smooth Criminal is from his album Bad. Like a Prayer is by Madonna, Purple Rain is by Prince, and Sweet Child O' Mine is by Guns N' Roses (Michael Jackson official site; Madonna; Prince; Guns N' Roses; Wikipedia)."
      }
    ],
    wordBridge: [
      ["SAND", "WEIGHT", "PAPER"],
      ["KEY", "GAME", "BOARD"],
      ["STAR", "BOWL", "FISH"],
      ["COUNT", "TOWN", "DOWN"],
      ["BACK", "STICK", "YARD"],
      ["RAIN", "TIE", "BOW"]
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
      theme: "Famosos snacks y bebidas salen a la venta",
      events: [
        [null, "Los Reese's Peanut Butter Cups salen a la venta", null],
        [null, "Las barras Snickers salen a la venta", null],
        [null, "Los caramelos M&M's salen a la venta", null],
        [null, "Las Pringles salen a la venta en Estados Unidos", null],
        [null, "Red Bull sale a la venta en Austria", null]
      ],
      explain: "Los Reese's Peanut Butter Cups se presentaron el 15 de noviembre de 1928 (Hershey; Wikipedia). Mars lanzó Snickers en 1930 (Mars; Snickers; Wikipedia). Los M&M's salieron a la venta el 3 de marzo de 1941 (Mars). Las Pringles se comercializaron por primera vez en Estados Unidos en 1968 (Wikipedia). Red Bull Energy Drink se lanzó en Austria el 1 de abril de 1987 (Red Bull)."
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
        q: "Toca todas las canciones de Michael Jackson.",
        options: [
          "Billie Jean",
          "Like a Prayer",
          "Beat It",
          "Purple Rain",
          "Thriller",
          "Sweet Child O' Mine",
          "Smooth Criminal"
        ],
        hint: {
          en: "Tap every song that fits, then tap Submit.",
          es: "Toca cada canción que corresponda y luego toca Enviar."
        },
        explain: "Billie Jean, Beat It y Thriller son canciones de Michael Jackson del álbum Thriller. Smooth Criminal es de su álbum Bad. Like a Prayer es de Madonna, Purple Rain es de Prince y Sweet Child O' Mine es de Guns N' Roses (sitio oficial de Michael Jackson; Madonna; Prince; Guns N' Roses; Wikipedia)."
      }
    ],
    wordBridge: [
      ["SAND", "WEIGHT", "PAPER"],
      ["KEY", "GAME", "BOARD"],
      ["STAR", "BOWL", "FISH"],
      ["COUNT", "TOWN", "DOWN"],
      ["BACK", "STICK", "YARD"],
      ["RAIN", "TIE", "BOW"]
    ]
  };

  root.DRAFT_DEC24 = { day: "2026-12-24", approved: false, en: en, es: es };
})(typeof window !== "undefined" ? window : globalThis);

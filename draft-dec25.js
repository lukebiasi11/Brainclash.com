/* DRAFT preview for Friday 2026-12-25. Not approved by Luke.
   Loaded by index.html and admin.html. Live play (no ?preview=2026-12-25) never reads this file's
   questions: app.js, think-riddle.js, eagle-eye.js and reaction-tap.js apply them only for the
   Friday preview link, and on admin.html.
   Thursday 2026-12-24 and every earlier date stay on the live schedule.
   Think Fast is a riddle (250) plus Path Recall (750). */
(function (root) {
  "use strict";
  const HINT_MATCH = {
    en: "Tap a singer, then their song, to pair them.",
    es: "Toca a un cantante y luego su canción para emparejarlos."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "Loch Ness, Scotland", lat: 57.3229, lon: -4.4244 },
        { name: "Abu Simbel, Egypt", lat: 22.3372, lon: 31.6258 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Famous sneakers go on sale",
      events: [
        ["👟", "Converse All Star sneakers go on sale", 1917],
        ["🏀", "Adidas Superstar sneakers go on sale", 1969],
        ["⭐", "Nike Air Force 1 sneakers go on sale", 1982],
        ["🐐", "Air Jordan 1 sneakers go on sale", 1985],
        ["💨", "Nike Air Max 1 sneakers go on sale", 1987]
      ],
      explain: "Converse introduced the All Star basketball shoe in 1917 (Converse; Wikipedia). Adidas released the Superstar in 1969 (Adidas; Wikipedia). Nike released the Air Force 1 in 1982 (Nike; Wikipedia). Nike released the Air Jordan 1 on April 1, 1985 (Nike; Wikipedia). Nike released the Air Max 1, the first Nike shoe with visible Air, in 1987 (Nike; Wikipedia)."
    },
    sports: [
      {
        type: "mc",
        q: "Which Las Vegas Aces star was named WNBA MVP in 2020, 2022, and 2024?",
        options: [
          "A'ja Wilson",
          "Breanna Stewart",
          "Sabrina Ionescu",
          "Napheesa Collier"
        ],
        a: 0,
        explain: "A'ja Wilson of the Las Vegas Aces was named WNBA MVP in 2020, 2022, and 2024. She also won Finals MVP when the Aces won the championship in 2022 and 2023 (WNBA; Wikipedia)."
      },
      {
        type: "reveal",
        kind: "actor",
        prompt: "Name this actress from her career clues.",
        clues: [
          "She won the Academy Award for Best Actress for playing an aspiring actress in the musical La La Land.",
          "She later won Best Actress again for playing a woman brought back to life after a strange surgery in Poor Things.",
          "She also starred as a high-school outcast in Easy A and as tennis champion Billie Jean King in Battle of the Sexes."
        ],
        answer: "Emma Stone",
        accept: [
          "Emma Stone",
          "Emma",
          "Emily Stone",
          "Emma Stonee",
          "Emma Stonne",
          "Emma Ston",
          "Emma Stones"
        ],
        exactOnly: ["Emma"],
        wrong: [
          "stone",
          "emma watson",
          "emma roberts",
          "emma thompson",
          "ryan gosling",
          "la la land",
          "poor things",
          "easy a",
          "billie jean king",
          "jennifer lawrence",
          "emma stone watson"
        ],
        explain: "Emma Stone won Best Actress for La La Land at the 89th Academy Awards in 2017 and again for Poor Things at the 96th Academy Awards in 2024. She also starred in Easy A (2010) and played Billie Jean King in Battle of the Sexes (2017) (Academy of Motion Picture Arts and Sciences; Wikipedia)."
      },
      {
        type: "match",
        kind: "singer",
        q: "Match each singer to their song.",
        left: [
          "John Legend",
          "Sam Smith",
          "Lana Del Rey",
          "Shawn Mendes"
        ],
        right: [
          "Video Games",
          "In My Blood",
          "Ordinary People",
          "Too Good at Goodbyes"
        ],
        pairs: [2, 3, 0, 1],
        hint: HINT_MATCH,
        explain: "John Legend released \"Ordinary People\" in 2004 on Get Lifted. Lana Del Rey released \"Video Games\" in 2011. Sam Smith released \"Too Good at Goodbyes\" in 2017. Shawn Mendes released \"In My Blood\" in 2018 (Billboard; Wikipedia)."
      }
    ],
    connections: {
      groups: [
        { name: "Santa's reindeer", words: ["DASHER", "DANCER", "PRANCER", "CUPID"], pts: 200 },
        { name: "Berries", words: ["STRAWBERRY", "BLUEBERRY", "BLACKBERRY", "RASPBERRY"], pts: 250 },
        { name: "Chess pieces", words: ["KING", "QUEEN", "KNIGHT", "BISHOP"], pts: 250 },
        { name: "___ LIGHT", words: ["FLASH", "SPOT", "HEAD", "MOON"], pts: 300 }
      ]
    }
  };

  const es = {
    worldRush: {
      pins: [
        { name: "Lago Ness, Escocia" },
        { name: "Abu Simbel, Egipto" }
      ]
    },
    history: {
      theme: "Famosos tenis salen a la venta",
      events: [
        [null, "Los tenis Converse All Star salen a la venta", null],
        [null, "Los tenis Adidas Superstar salen a la venta", null],
        [null, "Los tenis Nike Air Force 1 salen a la venta", null],
        [null, "Los tenis Air Jordan 1 salen a la venta", null],
        [null, "Los tenis Nike Air Max 1 salen a la venta", null]
      ],
      explain: "Converse presentó el tenis de básquetbol All Star en 1917 (Converse; Wikipedia). Adidas lanzó el Superstar en 1969 (Adidas; Wikipedia). Nike lanzó el Air Force 1 en 1982 (Nike; Wikipedia). Nike lanzó el Air Jordan 1 el 1 de abril de 1985 (Nike; Wikipedia). Nike lanzó el Air Max 1, el primer tenis Nike con Air visible, en 1987 (Nike; Wikipedia)."
    },
    sports: [
      {
        q: "¿Qué estrella de Las Vegas Aces fue nombrada MVP de la WNBA en 2020, 2022 y 2024?",
        options: [
          "A'ja Wilson",
          "Breanna Stewart",
          "Sabrina Ionescu",
          "Napheesa Collier"
        ],
        explain: "A'ja Wilson, de Las Vegas Aces, fue nombrada MVP de la WNBA en 2020, 2022 y 2024. También ganó el MVP de las Finales cuando las Aces fueron campeonas en 2022 y 2023 (WNBA; Wikipedia)."
      },
      {
        prompt: "Identifica a esta actriz por las pistas de su carrera.",
        clues: [
          "Ganó el Óscar a mejor actriz por interpretar a una actriz aspirante en el musical La La Land.",
          "Más tarde volvió a ganar el Óscar a mejor actriz por interpretar a una mujer que vuelve a la vida después de una cirugía extraña en Poor Things.",
          "También protagonizó Easy A como una marginada de la secundaria e interpretó a la campeona de tenis Billie Jean King en Battle of the Sexes."
        ],
        answer: "Emma Stone",
        accept: [
          "Emma Stone",
          "Emma",
          "Emily Stone",
          "Emma Stonee",
          "Emma Stonne",
          "Emma Ston"
        ],
        exactOnly: ["Emma"],
        wrong: [
          "stone",
          "emma watson",
          "emma roberts",
          "ryan gosling",
          "la la land",
          "poor things",
          "easy a",
          "billie jean king",
          "jennifer lawrence"
        ],
        explain: "Emma Stone ganó el Óscar a mejor actriz por La La Land en la 89.ª ceremonia, en 2017, y otra vez por Poor Things en la 96.ª ceremonia, en 2024. También protagonizó Easy A (2010) e interpretó a Billie Jean King en Battle of the Sexes (La batalla de los sexos, 2017) (Academia; Wikipedia)."
      },
      {
        q: "Relaciona a cada cantante con su canción.",
        left: [
          "John Legend",
          "Sam Smith",
          "Lana Del Rey",
          "Shawn Mendes"
        ],
        right: [
          "Video Games",
          "In My Blood",
          "Ordinary People",
          "Too Good at Goodbyes"
        ],
        hint: HINT_MATCH,
        explain: "John Legend lanzó \"Ordinary People\" en 2004, en Get Lifted. Lana Del Rey lanzó \"Video Games\" en 2011. Sam Smith lanzó \"Too Good at Goodbyes\" en 2017. Shawn Mendes lanzó \"In My Blood\" en 2018 (Billboard; Wikipedia)."
      }
    ],
    connections: {
      groups: [
        { name: "Renos de Santa", words: ["DASHER", "DANCER", "PRANCER", "CUPID"], pts: 200 },
        { name: "Bayas", words: ["STRAWBERRY", "BLUEBERRY", "BLACKBERRY", "RASPBERRY"], pts: 250 },
        { name: "Piezas de ajedrez", words: ["KING", "QUEEN", "KNIGHT", "BISHOP"], pts: 250 },
        { name: "___ LIGHT", words: ["FLASH", "SPOT", "HEAD", "MOON"], pts: 300 }
      ]
    }
  };

  const think = {
    part: "riddle",
    pts: 250,
    q: "What has to be broken before you can use it?",
    answers: ["an egg", "egg", "eggs", "the egg", "a egg"],
    aliases: ["eggshell", "an eggshell"],
    wrong: ["glass", "a glass", "promise", "a promise", "heart", "a heart", "code", "a code", "record", "news"],
    explain: "An egg. You have to crack it open before you can cook it or eat what is inside."
  };
  const thinkEs = {
    q: "¿Qué hay que romper antes de poder usarlo?",
    answers: ["un huevo", "huevo", "el huevo", "huevos", "un huevo de gallina"],
    aliases: ["cascaron", "un cascaron", "cáscara de huevo"],
    wrong: ["vaso", "un vaso", "promesa", "una promesa", "corazon", "un corazon", "codigo", "record", "noticia"],
    explain: "Un huevo. Hay que romperlo para poder cocinarlo o comer lo que tiene dentro."
  };

  root.DRAFT_DEC25 = { day: "2026-12-25", approved: false, en: en, es: es, think: think, thinkEs: thinkEs };
})(typeof window !== "undefined" ? window : globalThis);

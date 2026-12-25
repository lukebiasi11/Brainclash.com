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
        { name: "Sharm El Sheikh, Egypt", lat: 27.9158, lon: 34.3300 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Christmas favorites arrive",
      events: [
        ["🎄", "Rockefeller Center lights its first Christmas tree", 1931],
        ["🦌", "Gene Autry releases \"Rudolph the Red-Nosed Reindeer\"", 1949],
        ["📺", "A Charlie Brown Christmas premieres on TV", 1965],
        ["🎅", "National Lampoon's Christmas Vacation hits theaters", 1989],
        ["🚂", "The Polar Express hits theaters", 2004]
      ],
      explain: "Rockefeller Center lit its first Christmas tree in December 1931 (Rockefeller Center; Wikipedia). Gene Autry released \"Rudolph the Red-Nosed Reindeer\" in 1949 (Billboard; Wikipedia). A Charlie Brown Christmas premiered on CBS on December 9, 1965 (CBS; Wikipedia). National Lampoon's Christmas Vacation opened in the US on December 1, 1989 (Warner Bros.; Box Office Mojo). The Polar Express opened in the US on November 10, 2004 (Warner Bros.; Box Office Mojo)."
    },
    sports: [
      {
        type: "mc",
        q: "Which tennis star won Wimbledon in 1992 and later married Steffi Graf?",
        options: [
          "Pete Sampras",
          "Andre Agassi",
          "Boris Becker",
          "Jim Courier"
        ],
        a: 1,
        explain: "Andre Agassi won the 1992 Wimbledon men's singles title, beating Goran Ivanisevic in the final, and married fellow tennis champion Steffi Graf in 2001 (Wimbledon; ATP; Wikipedia)."
      },
      {
        type: "reveal",
        kind: "actor",
        prompt: "Name this actress from her career clues.",
        clues: [
          "She won the Academy Award for Best Actress for playing Mia, an aspiring actress, in the musical La La Land.",
          "She also starred in the teen comedy Superbad, her breakout high-school role.",
          "She was the main actress in Easy A, and later starred in Poor Things."
        ],
        answer: "Emma Stone",
        accept: [
          "Emma Stone",
          "Emma",
          "Emily Stone",
          "Emma Stonee",
          "Emma Stonne",
          "Emma Ston",
          "Emma Stones",
          "Ema Stone",
          "Emma Stnoe",
          "Emma Stome",
          "Emma Stoen"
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
          "superbad",
          "poor things",
          "jennifer lawrence",
          "emma stone watson"
        ],
        explain: "Emma Stone won Best Actress for playing Mia in La La Land at the 89th Academy Awards in 2017. She had a breakout role in Superbad (2007), starred as the lead in Easy A (2010), and later won Best Actress again for Poor Things at the 96th Academy Awards in 2024 (Academy of Motion Picture Arts and Sciences; Wikipedia)."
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
        { name: "Slang for money", words: ["DOUGH", "BREAD", "BUCKS"], pts: 200 },
        { name: "Types of trees", words: ["PALM", "MAPLE", "BIRCH"], pts: 250 },
        { name: "Winter weather", words: ["SLEET", "BLIZZARD", "FROST"], pts: 250 },
        { name: "BLACK ___", words: ["MAIL", "BELT", "JACK"], pts: 300 }
      ]
    }
  };

  const es = {
    worldRush: {
      pins: [
        { name: "Lago Ness, Escocia" },
        { name: "Sharm El Sheikh, Egipto" }
      ]
    },
    history: {
      theme: "Llegan los favoritos de Navidad",
      events: [
        [null, "El Rockefeller Center enciende su primer árbol de Navidad", null],
        [null, "Gene Autry lanza \"Rudolph the Red-Nosed Reindeer\"", null],
        [null, "A Charlie Brown Christmas se estrena en la televisión", null],
        [null, "National Lampoon's Christmas Vacation llega a los cines", null],
        [null, "The Polar Express llega a los cines", null]
      ],
      explain: "El Rockefeller Center encendió su primer árbol de Navidad en diciembre de 1931 (Rockefeller Center; Wikipedia). Gene Autry lanzó \"Rudolph the Red-Nosed Reindeer\" en 1949 (Billboard; Wikipedia). A Charlie Brown Christmas se estrenó en CBS el 9 de diciembre de 1965 (CBS; Wikipedia). National Lampoon's Christmas Vacation se estrenó en EE. UU. el 1 de diciembre de 1989 (Warner Bros.; Box Office Mojo). The Polar Express se estrenó en EE. UU. el 10 de noviembre de 2004 (Warner Bros.; Box Office Mojo)."
    },
    sports: [
      {
        q: "¿Qué estrella del tenis ganó Wimbledon en 1992 y más tarde se casó con Steffi Graf?",
        options: [
          "Pete Sampras",
          "Andre Agassi",
          "Boris Becker",
          "Jim Courier"
        ],
        explain: "Andre Agassi ganó el título individual masculino de Wimbledon en 1992, al vencer a Goran Ivanisevic en la final, y se casó con la también campeona de tenis Steffi Graf en 2001 (Wimbledon; ATP; Wikipedia)."
      },
      {
        prompt: "Identifica a esta actriz por las pistas de su carrera.",
        clues: [
          "Ganó el Óscar a mejor actriz por interpretar a Mia, una actriz aspirante, en el musical La La Land.",
          "También actuó en la comedia adolescente Superbad, su papel revelación de secundaria.",
          "Fue la actriz principal de Easy A, y más tarde protagonizó Poor Things."
        ],
        answer: "Emma Stone",
        accept: [
          "Emma Stone",
          "Emma",
          "Emily Stone",
          "Emma Stonee",
          "Emma Stonne",
          "Emma Ston",
          "Ema Stone",
          "Emma Stnoe",
          "Emma Stome",
          "Emma Stoen"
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
          "superbad",
          "poor things",
          "jennifer lawrence"
        ],
        explain: "Emma Stone ganó el Óscar a mejor actriz por interpretar a Mia en La La Land en la 89.ª ceremonia, en 2017. Tuvo un papel revelación en Superbad (2007), fue la protagonista de Easy A (2010) y más tarde volvió a ganar el Óscar a mejor actriz por Poor Things en la 96.ª ceremonia, en 2024 (Academia; Wikipedia)."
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
        { name: "Jerga para dinero", words: ["DOUGH", "BREAD", "BUCKS"], pts: 200 },
        { name: "Tipos de árboles", words: ["PALM", "MAPLE", "BIRCH"], pts: 250 },
        { name: "Clima de invierno", words: ["SLEET", "BLIZZARD", "FROST"], pts: 250 },
        { name: "BLACK ___", words: ["MAIL", "BELT", "JACK"], pts: 300 }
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

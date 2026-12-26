/* DRAFT preview for Saturday 2026-12-26. Not approved by Luke.
   Loaded by index.html and admin.html. Live play (no ?preview=2026-12-26) never reads this file's
   questions: app.js and think-riddle.js apply them only for the Saturday preview link, and on admin.html.
   Friday 2026-12-25 and every earlier date stay on the live schedule.
   Saturday is not pinned. Without this draft, fallback-day.js would reuse Dec 12.
   Word Nerd is Imposter. Think Fast is a riddle (250) plus Track the Dot (750). */
(function (root) {
  "use strict";
  const HINT_MATCH = {
    en: "Tap an actor, then the character they play, to pair them.",
    es: "Toca a un actor y luego a su personaje para emparejarlos."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "Mount Kilimanjaro, Tanzania", lat: -3.0674, lon: 37.3556 },
        { name: "Giant's Causeway, Northern Ireland", lat: 55.2408, lon: -6.5116 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Landmark albums hit record stores",
      events: [
        ["🎸", "The Beatles release Abbey Road", 1969],
        ["🌈", "Pink Floyd release The Dark Side of the Moon", 1973],
        ["🦅", "The Eagles release Hotel California", 1976],
        ["🇺🇸", "Bruce Springsteen releases Born in the U.S.A.", 1984],
        ["🍋", "Beyoncé releases Lemonade", 2016]
      ],
      explain: "The Beatles released Abbey Road in the UK on September 26, 1969 (The Beatles official site; Wikipedia). Pink Floyd released The Dark Side of the Moon in the US on March 1, 1973 (Pink Floyd; Wikipedia). The Eagles released Hotel California on December 8, 1976 (Eagles official site; Wikipedia). Bruce Springsteen released Born in the U.S.A. on June 4, 1984 (Bruce Springsteen official site; Wikipedia). Beyoncé released Lemonade on April 23, 2016 (Beyoncé official site; Wikipedia)."
    },
    sports: [
      {
        type: "reveal",
        kind: "celebrity",
        prompt: "Name this sprinter from his career clues.",
        clues: [
          "He is a Jamaican sprinter who won the 100 meters and the 200 meters at three straight Olympics, from 2008 through 2016.",
          "He still holds the men's world records in both the 100 meters, at 9.58 seconds, and the 200 meters, at 19.19 seconds.",
          "He is widely called the fastest man in history, and he later tried a short soccer career in Australia."
        ],
        answer: "Usain Bolt",
        accept: [
          "Usain Bolt",
          "Bolt",
          "Usain",
          "Usain Bolt.",
          "Usaine Bolt",
          "Usain Boldt",
          "Usain Boult",
          "Usan Bolt",
          "Usain Blot"
        ],
        exactOnly: ["Usain", "Bolt"],
        wrong: [
          "yohan blake",
          "justin gatlin",
          "carl lewis",
          "tyson gay",
          "asafa powell",
          "noah lyles",
          "jamaica",
          "usain bolt jr"
        ],
        explain: "Usain Bolt won the 100 meters and 200 meters at the 2008, 2012, and 2016 Olympics. He set the men's 100-meter world record of 9.58 seconds in Berlin in 2009 and the 200-meter world record of 19.19 seconds, also in 2009. After retiring from sprinting he trained with a soccer club in Australia (World Athletics; Olympics.com; Wikipedia)."
      },
      {
        type: "match",
        kind: "actor",
        q: "Match each actor to the character they play.",
        left: [
          "Bob Odenkirk",
          "Rhea Seehorn",
          "Jonathan Banks",
          "Giancarlo Esposito"
        ],
        right: [
          "Kim Wexler",
          "Gus Fring",
          "Saul Goodman",
          "Mike Ehrmantraut"
        ],
        pairs: [2, 0, 3, 1],
        hint: HINT_MATCH,
        explain: "Bob Odenkirk played Saul Goodman, Rhea Seehorn played Kim Wexler, Jonathan Banks played Mike Ehrmantraut, and Giancarlo Esposito played Gus Fring in Breaking Bad and Better Call Saul (AMC; Wikipedia)."
      },
      {
        type: "reveal",
        kind: "singer",
        prompt: "Name this singer from her career clues.",
        clues: [
          "She is a singer from Barbados whose debut album was Music of the Sun.",
          "She broke through with the hit \"Umbrella\" and later released \"Diamonds\" and \"We Found Love.\"",
          "She founded the makeup brand Fenty Beauty."
        ],
        answer: "Rihanna",
        accept: [
          "Rihanna",
          "Rihanna Fenty",
          "Robyn Rihanna Fenty",
          "Rihana",
          "Rhianna",
          "Rianna",
          "Rihanna Fenty"
        ],
        exactOnly: [],
        wrong: [
          "beyonce",
          "beyoncé",
          "nicki minaj",
          "shakira",
          "alicia keys",
          "fenty",
          "fenty beauty",
          "umbrella"
        ],
        explain: "Rihanna, born Robyn Rihanna Fenty in Barbados, released Music of the Sun in 2005, broke through with \"Umbrella\" in 2007, and later released \"Diamonds\" and \"We Found Love.\" She founded Fenty Beauty in 2017 (Rihanna official site; Billboard; Wikipedia)."
      }
    ],
    oddOneOut: [
      {
        words: ["Helium", "Neon", "Nitrogen", "Argon"],
        odd: 2,
        prompt: "Which of these is NOT a noble gas?",
        why: "Nitrogen is not a noble gas; helium, neon and argon are noble gases (IUPAC; Royal Society of Chemistry)"
      },
      {
        words: ["Pacific", "Atlantic", "Caribbean", "Indian"],
        odd: 2,
        prompt: "Which of these is NOT one of the five named oceans?",
        why: "The Caribbean is a sea; the five named oceans are the Pacific, Atlantic, Indian, Southern and Arctic (National Geographic; NOAA)"
      },
      {
        words: ["Red", "Green", "Yellow", "Blue"],
        odd: 2,
        prompt: "Which of these is NOT a primary color of light?",
        why: "The primary colors of light are red, green and blue; yellow is made by mixing red and green light"
      },
      {
        words: ["Hamlet", "Macbeth", "Twelfth Night", "Othello"],
        odd: 2,
        prompt: "Which of these Shakespeare plays is NOT a tragedy?",
        why: "Twelfth Night is a comedy; Hamlet, Macbeth and Othello are tragedies"
      },
      {
        words: ["Superior", "Michigan", "Winnipeg", "Erie"],
        odd: 2,
        prompt: "Which of these is NOT a Great Lake?",
        why: "Lake Winnipeg is in Canada and is not a Great Lake; Superior, Michigan and Erie are Great Lakes, along with Huron and Ontario"
      },
      {
        words: ["Jupiter", "Saturn", "Mars", "Uranus"],
        odd: 2,
        prompt: "Which of these planets is NOT a giant planet?",
        why: "Mars is a rocky planet; Jupiter, Saturn and Uranus are giant planets (NASA)"
      },
      {
        words: ["Viola", "Banjo", "Oboe", "Cello"],
        odd: 2,
        prompt: "Which of these is NOT a string instrument?",
        why: "An oboe is a woodwind instrument; a viola, a banjo and a cello are string instruments"
      },
      {
        words: ["Chile", "Peru", "Panama", "Argentina"],
        odd: 2,
        prompt: "Which of these countries is NOT in South America?",
        why: "Panama is in Central America; Chile, Peru and Argentina are in South America"
      }
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "Monte Kilimanjaro, Tanzania" },
        { name: "La Calzada del Gigante, Irlanda del Norte" }
      ]
    },
    history: {
      theme: "Álbumes históricos llegan a las tiendas",
      events: [
        [null, "The Beatles lanzan Abbey Road", null],
        [null, "Pink Floyd lanza The Dark Side of the Moon", null],
        [null, "The Eagles lanzan Hotel California", null],
        [null, "Bruce Springsteen lanza Born in the U.S.A.", null],
        [null, "Beyoncé lanza Lemonade", null]
      ],
      explain: "The Beatles lanzaron Abbey Road en el Reino Unido el 26 de septiembre de 1969 (sitio oficial de The Beatles; Wikipedia). Pink Floyd lanzó The Dark Side of the Moon en EE. UU. el 1 de marzo de 1973 (Pink Floyd; Wikipedia). The Eagles lanzaron Hotel California el 8 de diciembre de 1976 (sitio oficial de Eagles; Wikipedia). Bruce Springsteen lanzó Born in the U.S.A. el 4 de junio de 1984 (sitio oficial de Bruce Springsteen; Wikipedia). Beyoncé lanzó Lemonade el 23 de abril de 2016 (sitio oficial de Beyoncé; Wikipedia)."
    },
    sports: [
      {
        prompt: "Identifica a este velocista por las pistas de su carrera.",
        clues: [
          "Es un velocista jamaicano que ganó los 100 metros y los 200 metros en tres Juegos Olímpicos seguidos, de 2008 a 2016.",
          "Todavía tiene los récords mundiales masculinos de 100 metros, en 9.58 segundos, y de 200 metros, en 19.19 segundos.",
          "Se le llama ampliamente el hombre más rápido de la historia, y más tarde probó una breve carrera de fútbol en Australia."
        ],
        answer: "Usain Bolt",
        accept: [
          "Usain Bolt",
          "Bolt",
          "Usain",
          "Usaine Bolt",
          "Usain Boldt",
          "Usain Boult",
          "Usan Bolt",
          "Usain Blot"
        ],
        exactOnly: ["Usain", "Bolt"],
        wrong: [
          "yohan blake",
          "justin gatlin",
          "carl lewis",
          "tyson gay",
          "asafa powell",
          "noah lyles",
          "jamaica"
        ],
        explain: "Usain Bolt ganó los 100 metros y los 200 metros en los Juegos Olímpicos de 2008, 2012 y 2016. Impuso el récord mundial masculino de 100 metros, 9.58 segundos, en Berlín en 2009, y el de 200 metros, 19.19 segundos, también en 2009. Después de retirarse del sprint entrenó con un club de fútbol en Australia (World Athletics; Olympics.com; Wikipedia)."
      },
      {
        q: "Relaciona a cada actor con el personaje que interpreta.",
        left: [
          "Bob Odenkirk",
          "Rhea Seehorn",
          "Jonathan Banks",
          "Giancarlo Esposito"
        ],
        right: [
          "Kim Wexler",
          "Gus Fring",
          "Saul Goodman",
          "Mike Ehrmantraut"
        ],
        hint: HINT_MATCH,
        explain: "Bob Odenkirk interpretó a Saul Goodman, Rhea Seehorn interpretó a Kim Wexler, Jonathan Banks interpretó a Mike Ehrmantraut y Giancarlo Esposito interpretó a Gus Fring en Breaking Bad y Better Call Saul (AMC; Wikipedia)."
      },
      {
        prompt: "Identifica a esta cantante por las pistas de su carrera.",
        clues: [
          "Es una cantante de Barbados cuyo álbum debut fue Music of the Sun.",
          "Saltó a la fama con el éxito \"Umbrella\" y más tarde lanzó \"Diamonds\" y \"We Found Love\".",
          "Fundó la marca de maquillaje Fenty Beauty."
        ],
        answer: "Rihanna",
        accept: [
          "Rihanna",
          "Rihanna Fenty",
          "Robyn Rihanna Fenty",
          "Rihana",
          "Rhianna",
          "Rianna"
        ],
        exactOnly: [],
        wrong: [
          "beyonce",
          "beyoncé",
          "nicki minaj",
          "shakira",
          "alicia keys",
          "fenty",
          "fenty beauty",
          "umbrella"
        ],
        explain: "Rihanna, nacida Robyn Rihanna Fenty en Barbados, lanzó Music of the Sun en 2005, saltó a la fama con \"Umbrella\" en 2007 y más tarde lanzó \"Diamonds\" y \"We Found Love\". Fundó Fenty Beauty en 2017 (sitio oficial de Rihanna; Billboard; Wikipedia)."
      }
    ],
    oddOneOut: [
      {
        words: ["Helio", "Neón", "Nitrógeno", "Argón"],
        odd: 2,
        prompt: "¿Cuál de estos NO es un gas noble?",
        why: "El nitrógeno no es un gas noble; el helio, el neón y el argón sí lo son (IUPAC; Royal Society of Chemistry)"
      },
      {
        words: ["Pacífico", "Atlántico", "Caribe", "Índico"],
        odd: 2,
        prompt: "¿Cuál de estos NO es uno de los cinco océanos con nombre?",
        why: "El Caribe es un mar; los cinco océanos con nombre son el Pacífico, el Atlántico, el Índico, el Austral y el Ártico (National Geographic; NOAA)"
      },
      {
        words: ["Rojo", "Verde", "Amarillo", "Azul"],
        odd: 2,
        prompt: "¿Cuál de estos NO es un color primario de la luz?",
        why: "Los colores primarios de la luz son rojo, verde y azul; el amarillo se forma al mezclar luz roja y verde"
      },
      {
        words: ["Hamlet", "Macbeth", "Noche de Reyes", "Otelo"],
        odd: 2,
        prompt: "¿Cuál de estas obras de Shakespeare NO es una tragedia?",
        why: "Noche de Reyes es una comedia; Hamlet, Macbeth y Otelo son tragedias"
      },
      {
        words: ["Superior", "Michigan", "Winnipeg", "Erie"],
        odd: 2,
        prompt: "¿Cuál de estos NO es un Gran Lago?",
        why: "El lago Winnipeg está en Canadá y no es un Gran Lago; Superior, Michigan y Erie sí lo son, junto con Hurón y Ontario"
      },
      {
        words: ["Júpiter", "Saturno", "Marte", "Urano"],
        odd: 2,
        prompt: "¿Cuál de estos planetas NO es un planeta gigante?",
        why: "Marte es un planeta rocoso; Júpiter, Saturno y Urano son planetas gigantes (NASA)"
      },
      {
        words: ["Viola", "Banjo", "Oboe", "Violonchelo"],
        odd: 2,
        prompt: "¿Cuál de estos NO es un instrumento de cuerda?",
        why: "El oboe es un instrumento de viento madera; la viola, el banjo y el violonchelo son instrumentos de cuerda"
      },
      {
        words: ["Chile", "Perú", "Panamá", "Argentina"],
        odd: 2,
        prompt: "¿Cuál de estos países NO está en Sudamérica?",
        why: "Panamá está en Centroamérica; Chile, Perú y Argentina están en Sudamérica"
      }
    ]
  };

  const think = {
    pts: 250,
    q: "What has a head and a tail, but no body?",
    answers: [
      "a coin",
      "coin",
      "the coin",
      "coins",
      "a penny",
      "penny",
      "a quarter",
      "quarter",
      "a nickel",
      "nickel",
      "a dime",
      "dime"
    ],
    aliases: [
      "coin toss",
      "a coin toss"
    ],
    wrong: [
      "a snake",
      "snake",
      "a person",
      "person",
      "a comet",
      "comet",
      "a pin",
      "pin",
      "a nail",
      "nail",
      "a match",
      "match",
      "a tadpole",
      "tadpole"
    ],
    explain: "A coin. It has a heads side and a tails side, but no body."
  };
  const thinkEs = {
    q: "¿Qué tiene cara y cruz, pero no tiene cuerpo?",
    answers: [
      "una moneda",
      "moneda",
      "la moneda",
      "monedas",
      "un centavo",
      "centavo",
      "una moneda de un centavo"
    ],
    aliases: [
      "cara o cruz",
      "cara y cruz"
    ],
    wrong: [
      "una serpiente",
      "serpiente",
      "una persona",
      "persona",
      "un cometa",
      "cometa",
      "un alfiler",
      "alfiler",
      "un clavo",
      "clavo"
    ],
    explain: "Una moneda. Tiene cara y cruz, pero no tiene cuerpo."
  };

  root.DRAFT_DEC26 = { day: "2026-12-26", approved: false, en: en, es: es, think: think, thinkEs: thinkEs };
})(typeof window !== "undefined" ? window : globalThis);

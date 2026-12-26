/* DRAFT preview for Saturday 2026-12-26. Not approved by Luke.
   Loaded by index.html and admin.html. Live play (no ?preview=2026-12-26) never reads this file's
   questions: app.js and think-riddle.js apply them only for the Saturday preview link, and on admin.html.
   Friday 2026-12-25 and every earlier date stay on the live schedule.
   Saturday is not pinned. Without this draft, fallback-day.js would reuse Dec 12.
   Word Nerd is Imposter. Think Fast is Track the Dot alone, 1,000, with no riddle. */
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
        ["🕊️", "Fleetwood Mac release Rumours", 1977],
        ["💜", "Prince releases Purple Rain", 1984],
        ["🎤", "Eminem releases The Marshall Mathers LP", 2000],
        ["🎤", "Adele releases 21", 2011]
      ],
      explain: "The Beatles released Abbey Road in the UK on September 26, 1969 (The Beatles official site; Wikipedia). Fleetwood Mac released Rumours on February 4, 1977 (Warner Bros.; Wikipedia). Prince released Purple Rain on June 25, 1984 (Warner Bros.; Wikipedia). Eminem released The Marshall Mathers LP on May 23, 2000 (Aftermath; Wikipedia). Adele released 21 on January 24, 2011 (XL Recordings; Wikipedia). Britney Spears' \"...Baby One More Time\" was already a Dec 5 Time Warp event, so The Marshall Mathers LP is the album in that slot."
    },
    sports: [
      {
        type: "mc",
        q: "Which NFL quarterback was the first to win a Super Bowl as a starter with two different franchises?",
        options: [
          "Tom Brady",
          "Peyton Manning",
          "Joe Montana",
          "Brett Favre"
        ],
        a: 1,
        explain: "Peyton Manning won Super Bowl XLI with the Indianapolis Colts and Super Bowl 50 with the Denver Broncos, the first starting quarterback to win a Super Bowl with two different franchises. Tom Brady later did it with the Tampa Bay Buccaneers in Super Bowl LV in 2021 (NFL.com; Pro Football Hall of Fame)."
      },
      {
        type: "match",
        kind: "actor",
        q: "Match each actor to the character they play.",
        left: [
          "Keanu Reeves",
          "Christian Bale",
          "Uma Thurman",
          "Jodie Foster"
        ],
        right: [
          "Mia Wallace",
          "Clarice Starling",
          "Neo",
          "Patrick Bateman"
        ],
        pairs: [2, 3, 0, 1],
        hint: HINT_MATCH,
        explain: "Keanu Reeves played Neo in The Matrix (1999). Christian Bale played Patrick Bateman in American Psycho (2000). Uma Thurman played Mia Wallace in Pulp Fiction (1994). Jodie Foster played Clarice Starling in The Silence of the Lambs (1991) (Wikipedia)."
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
        [null, "Fleetwood Mac lanza Rumours", null],
        [null, "Prince lanza Purple Rain", null],
        [null, "Eminem lanza The Marshall Mathers LP", null],
        [null, "Adele lanza 21", null]
      ],
      explain: "The Beatles lanzaron Abbey Road en el Reino Unido el 26 de septiembre de 1969 (sitio oficial de The Beatles; Wikipedia). Fleetwood Mac lanzó Rumours el 4 de febrero de 1977 (Warner Bros.; Wikipedia). Prince lanzó Purple Rain el 25 de junio de 1984 (Warner Bros.; Wikipedia). Eminem lanzó The Marshall Mathers LP el 23 de mayo de 2000 (Aftermath; Wikipedia). Adele lanzó 21 el 24 de enero de 2011 (XL Recordings; Wikipedia). \"...Baby One More Time\", de Britney Spears, ya fue un evento de Time Warp el 5 de diciembre, así que The Marshall Mathers LP es el álbum de ese espacio."
    },
    sports: [
      {
        q: "¿Qué quarterback de la NFL fue el primero en ganar un Super Bowl como titular con dos franquicias distintas?",
        options: [
          "Tom Brady",
          "Peyton Manning",
          "Joe Montana",
          "Brett Favre"
        ],
        explain: "Peyton Manning ganó el Super Bowl XLI con los Indianapolis Colts y el Super Bowl 50 con los Denver Broncos, y fue el primer quarterback titular en ganar un Super Bowl con dos franquicias distintas. Tom Brady lo logró después con los Tampa Bay Buccaneers en el Super Bowl LV, en 2021 (NFL.com; Salón de la Fama del Fútbol Americano Profesional)."
      },
      {
        q: "Relaciona a cada actor con el personaje que interpreta.",
        left: [
          "Keanu Reeves",
          "Christian Bale",
          "Uma Thurman",
          "Jodie Foster"
        ],
        right: [
          "Mia Wallace",
          "Clarice Starling",
          "Neo",
          "Patrick Bateman"
        ],
        hint: HINT_MATCH,
        explain: "Keanu Reeves interpretó a Neo en The Matrix (Matrix, 1999). Christian Bale interpretó a Patrick Bateman en American Psycho (2000). Uma Thurman interpretó a Mia Wallace en Pulp Fiction (Tiempos violentos, 1994). Jodie Foster interpretó a Clarice Starling en The Silence of the Lambs (El silencio de los inocentes, 1991) (Wikipedia)."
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

  root.DRAFT_DEC26 = { day: "2026-12-26", approved: false, en: en, es: es };
})(typeof window !== "undefined" ? window : globalThis);

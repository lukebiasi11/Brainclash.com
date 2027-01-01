/* Saturday 2027-01-02 draft for Luke. Not approved yet.
   Loaded by index.html and admin.html. Live play reads the pinned set in content.js.
   ?preview=2027-01-02 and admin.html overlay this same draft set.
   Friday 2027-01-01 and every earlier date stay on the live schedule.
   Word Nerd is Unscramble. Think Fast is Reaction Tap alone, 1,000, with no riddle. */
(function (root) {
  "use strict";

  const HINT_MULTI = {
    en: "You can select more than one. Tap every movie that fits, then tap Submit.",
    es: "Puedes elegir más de una. Toca cada película que corresponda y luego toca Enviar."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "San Diego Zoo, San Diego, USA", lat: 32.73611, lon: -117.15139 },
        { name: "Pamukkale, Turkey", lat: 37.92389, lon: 29.12333 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Famous museums open their doors",
      show: [2, 4, 0, 3, 1],
      events: [
        ["🏛️", "The British Museum opens to the public", 1759],
        ["🖼️", "The Louvre opens as a public museum", 1793],
        ["🎨", "The Metropolitan Museum of Art opens in New York", 1872],
        ["🖌️", "The Museum of Modern Art opens in New York", 1929],
        ["🌀", "The Guggenheim Museum opens in New York", 1959]
      ],
      explain: "The British Museum opened to the public in London on January 15, 1759 (British Museum). The Louvre opened as a public museum in Paris in 1793 (Louvre). The Metropolitan Museum of Art opened in New York on February 20, 1872 (The Met). The Museum of Modern Art opened in New York on November 7, 1929 (MoMA). The Solomon R. Guggenheim Museum opened in New York on October 21, 1959 (Guggenheim)."
    },
    sports: [
      {
        type: "mc",
        q: "How many players does a soccer team have on the field at the start of a match, including the goalkeeper?",
        options: ["9", "10", "11", "12"],
        a: 2,
        explain: "A soccer team starts a match with 11 players on the field, including the goalkeeper (IFAB Laws of the Game)."
      },
      {
        type: "multi",
        kind: "movie",
        q: "Which of these movies won the Academy Award for Best Picture?",
        options: [
          "Get Out",
          "The Departed",
          "Birdman",
          "The Martian",
          "Slumdog Millionaire",
          "No Country for Old Men"
        ],
        answers: [1, 4, 5],
        hint: HINT_MULTI,
        explain: "The Departed won Best Picture at the 2007 Oscars, No Country for Old Men won at the 2008 Oscars, and Slumdog Millionaire won at the 2009 Oscars. Get Out, Birdman, and The Martian were nominated in other years and did not win Best Picture (Academy of Motion Picture Arts and Sciences)."
      },
      {
        type: "reveal",
        kind: "singer",
        prompt: "Name this singer from his career clues.",
        clues: [
          "Born in Nine Mile, Jamaica, in 1945, he later moved to Kingston and formed a group with childhood friends.",
          "His international breakthrough included the live hit \"No Woman, No Cry.\"",
          "His 1977 album Exodus includes \"Three Little Birds,\" \"Jamming,\" and \"One Love.\""
        ],
        answer: "Bob Marley",
        accept: [
          "Bob Marley",
          "Bob Marly",
          "Bob Marleyy",
          "Robert Marley",
          "Robert Nesta Marley",
          "Nesta Marley",
          "Bob Marley and the Wailers"
        ],
        exactOnly: [],
        wrong: [
          "bob",
          "marley",
          "peter tosh",
          "bunny wailer",
          "jimmy cliff",
          "shaggy",
          "sean paul",
          "exodus",
          "three little birds"
        ],
        explain: "Bob Marley was born Robert Nesta Marley in Nine Mile, Jamaica, in 1945, formed the Wailers, broke through internationally with the live hit \"No Woman, No Cry,\" and released Exodus in 1977, with \"Three Little Birds,\" \"Jamming,\" and \"One Love\" (Bob Marley official site; Wikipedia)."
      }
    ],
    wordFlip: [
      ["VOLCANO", "definition", "A mountain that can erupt and pour out lava and ash"],
      ["DOLPHIN", "definition", "A smart sea mammal that breathes air and often leaps beside boats"],
      ["SPHINX", "definition", "A mythical creature with a lion's body and a human head"],
      ["LABYRINTH", "synonym", "A maze"],
      ["TELESCOPE", "definition", "A tube with lenses used to look at distant stars and planets"],
      ["CATHEDRAL", "definition", "A large important church, often the seat of a bishop"]
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "San Diego Zoo, San Diego, EE. UU." },
        { name: "Pamukkale, Turquía" }
      ]
    },
    history: {
      theme: "Famosos museos abren sus puertas",
      events: [
        [null, "El Museo Británico abre al público", null],
        [null, "El Louvre abre como museo público", null],
        [null, "El Museo Metropolitano de Arte abre en Nueva York", null],
        [null, "El Museo de Arte Moderno abre en Nueva York", null],
        [null, "El Museo Guggenheim abre en Nueva York", null]
      ],
      explain: "El Museo Británico abrió al público en Londres el 15 de enero de 1759 (British Museum). El Louvre abrió como museo público en París en 1793 (Louvre). El Museo Metropolitano de Arte abrió en Nueva York el 20 de febrero de 1872 (The Met). El Museo de Arte Moderno abrió en Nueva York el 7 de noviembre de 1929 (MoMA). El Museo Solomon R. Guggenheim abrió en Nueva York el 21 de octubre de 1959 (Guggenheim)."
    },
    sports: [
      {
        q: "¿Cuántos jugadores tiene un equipo de fútbol en el campo al inicio del partido, incluido el portero?",
        options: ["9", "10", "11", "12"],
        explain: "Un equipo de fútbol empieza el partido con 11 jugadores en el campo, incluido el portero (Reglas de Juego de la IFAB)."
      },
      {
        q: "¿Cuáles de estas películas ganaron el Óscar a mejor película?",
        options: [
          "Get Out",
          "The Departed",
          "Birdman",
          "The Martian",
          "Slumdog Millionaire",
          "No Country for Old Men"
        ],
        hint: HINT_MULTI,
        explain: "The Departed ganó el Óscar a mejor película en 2007, No Country for Old Men lo ganó en 2008 y Slumdog Millionaire lo ganó en 2009. Get Out, Birdman y The Martian fueron nominadas en otros años y no ganaron mejor película (Academia de Artes y Ciencias Cinematográficas)."
      },
      {
        prompt: "Identifica a este cantante por las pistas de su carrera.",
        clues: [
          "Nacido en Nine Mile, Jamaica, en 1945, más tarde se mudó a Kingston y formó un grupo con amigos de la infancia.",
          "Su salto internacional incluyó el éxito en vivo \"No Woman, No Cry.\"",
          "Su álbum Exodus, de 1977, incluye \"Three Little Birds\", \"Jamming\" y \"One Love.\""
        ],
        answer: "Bob Marley",
        accept: [
          "Bob Marley",
          "Bob Marly",
          "Bob Marleyy",
          "Robert Marley",
          "Robert Nesta Marley",
          "Nesta Marley",
          "Bob Marley and the Wailers"
        ],
        exactOnly: [],
        wrong: [
          "bob",
          "marley",
          "peter tosh",
          "bunny wailer",
          "jimmy cliff",
          "shaggy",
          "sean paul",
          "exodus",
          "three little birds"
        ],
        explain: "Bob Marley, nacido Robert Nesta Marley en Nine Mile, Jamaica, en 1945, formó los Wailers, dio el salto internacional con el éxito en vivo \"No Woman, No Cry\" y lanzó Exodus en 1977, con \"Three Little Birds\", \"Jamming\" y \"One Love\" (sitio oficial de Bob Marley; Wikipedia)."
      }
    ],
    wordFlip: [
      ["VOLCÁN", "definition", "Una montaña que puede hacer erupción y lanzar lava y ceniza"],
      ["DELFÍN", "definition", "Mamífero marino inteligente que respira aire y a menudo salta junto a los barcos"],
      ["ESFINGE", "definition", "Criatura mítica con cuerpo de león y cabeza humana"],
      ["LABERINTO", "synonym", "Un dédalo"],
      ["TELESCOPIO", "definition", "Tubo con lentes que sirve para mirar estrellas y planetas lejanos"],
      ["CATEDRAL", "definition", "Iglesia grande e importante, a menudo sede de un obispo"]
    ]
  };

  root.DRAFT_JAN02 = {
    day: "2027-01-02",
    approved: false,
    en: en,
    es: es
  };
})(typeof window !== "undefined" ? window : globalThis);

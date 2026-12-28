/* Monday 2026-12-28 draft for Luke. Not approved yet.
   Loaded by index.html and admin.html. Live play reads the pinned set in content.js.
   ?preview=2026-12-28 and admin.html overlay this same draft set.
   Sunday 2026-12-27 and every earlier date stay on the live schedule.
   Word Nerd is Unscramble. Think Fast is Slice It alone, 1,000, with no riddle. */
(function (root) {
  "use strict";
  const HINT_MATCH = {
    en: "Tap an actor, then the character they play, to pair them.",
    es: "Toca a un actor y luego a su personaje para emparejarlos."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "Graceland, Memphis, Tennessee, USA", lat: 35.0459, lon: -90.0229 },
        { name: "Great Blue Hole, Belize", lat: 17.31528, lon: -87.53444 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Famous theme parks open their gates",
      events: [
        ["🏰", "Walt Disney World opens", 1971],
        ["🌐", "EPCOT Center opens", 1982],
        ["🎬", "Universal Studios Florida opens", 1990],
        ["🎢", "Islands of Adventure opens", 1999],
        ["🇭🇰", "Hong Kong Disneyland opens", 2005]
      ],
      explain: "Walt Disney World's Magic Kingdom opened in Florida on October 1, 1971 (Walt Disney World; Wikipedia). EPCOT Center opened at Walt Disney World on October 1, 1982 (Walt Disney World; Wikipedia). Universal Studios Florida opened in Orlando on June 7, 1990 (Universal Orlando; Wikipedia). Islands of Adventure opened next door on May 28, 1999 (Universal Orlando; Wikipedia). Hong Kong Disneyland opened on Lantau Island on September 12, 2005 (Hong Kong Disneyland; Wikipedia). Disneyland's 1955 opening was already a Time Warp event, so this timeline starts with Walt Disney World."
    },
    sports: [
      {
        type: "mc",
        q: "Before turning to basketball as a teenager, Tim Duncan hoped to compete in which sport?",
        options: [
          "Tennis",
          "Swimming",
          "Baseball",
          "Track and field"
        ],
        a: 1,
        explain: "Tim Duncan grew up swimming competitively in the U.S. Virgin Islands and hoped to swim in the Olympics. Hurricane Hugo destroyed the island's only Olympic-size pool in 1989, and he turned to basketball as a teenager (NBA.com; ESPN; Wikipedia)."
      },
      {
        type: "match",
        kind: "actor",
        q: "Match each actor to the character they play.",
        left: [
          "Russell Crowe",
          "Mark Hamill",
          "Nicolas Cage",
          "Anthony Hopkins"
        ],
        right: [
          "Hannibal Lecter",
          "Benjamin Gates",
          "Maximus Decimus Meridius",
          "Luke Skywalker"
        ],
        pairs: [2, 3, 1, 0],
        hint: HINT_MATCH,
        explain: "Russell Crowe played Maximus Decimus Meridius in Gladiator (2000). Mark Hamill played Luke Skywalker in the Star Wars films, starting with the original Star Wars in 1977. Nicolas Cage played Benjamin Gates in National Treasure (2004) and its sequel. Anthony Hopkins played Hannibal Lecter in The Silence of the Lambs (1991) (DreamWorks; Lucasfilm; Disney; Orion; Wikipedia)."
      },
      {
        type: "reveal",
        kind: "singer",
        prompt: "Name this singer from his career clues.",
        clues: [
          "Born in Zanzibar in 1946, he learned piano at boarding school in India and later sang \"Bicycle Race.\"",
          "As a young art student in England, he joined a band called Smile and persuaded its members to rename it.",
          "He wrote and sang \"Killer Queen,\" \"Somebody to Love,\" and \"Don't Stop Me Now.\""
        ],
        answer: "Freddie Mercury",
        accept: [
          "Freddie Mercury",
          "Freddy Mercury",
          "Fred Mercury",
          "Freddie Mercuri",
          "Freddy Mercuri",
          "Farrokh Bulsara",
          "Freddie Mercuryy",
          "Freddie Mercurry",
          "Freddie Mercery"
        ],
        exactOnly: [],
        wrong: [
          "freddie",
          "freddy",
          "brian may",
          "roger taylor",
          "john deacon",
          "david bowie",
          "elton john",
          "bicycle race",
          "killer queen"
        ],
        explain: "Freddie Mercury, born Farrokh Bulsara in Zanzibar in 1946, learned piano at boarding school in India, joined the band Smile in England and persuaded the others to rename it, and wrote and sang \"Bicycle Race,\" \"Killer Queen,\" \"Somebody to Love,\" and \"Don't Stop Me Now\" (Queen official site; Wikipedia)."
      }
    ],
    wordFlip: [
      ["MELODY", "synonym", "A tune; a succession of musical notes"],
      ["FOSSIL", "definition", "Preserved remains or traces of an organism from a past geological age"],
      ["ENCORE", "riddle", "Applause brings me out after the performers seem to have finished"],
      ["TUNDRA", "definition", "A treeless Arctic region where the ground below the surface stays frozen"],
      ["BALCONY", "definition", "A railed platform projecting from an upper floor of a building"],
      ["DINOSAUR", "definition", "A prehistoric reptile that lived millions of years ago"]
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "Graceland, Memphis, Tennessee, EE. UU." },
        { name: "El Gran Agujero Azul, Belice" }
      ]
    },
    history: {
      theme: "Famosos parques temáticos abren sus puertas",
      events: [
        [null, "Walt Disney World abre sus puertas", null],
        [null, "EPCOT Center abre sus puertas", null],
        [null, "Universal Studios Florida abre sus puertas", null],
        [null, "Islands of Adventure abre sus puertas", null],
        [null, "Hong Kong Disneyland abre sus puertas", null]
      ],
      explain: "El Magic Kingdom de Walt Disney World abrió en Florida el 1 de octubre de 1971 (Walt Disney World; Wikipedia). EPCOT Center abrió en Walt Disney World el 1 de octubre de 1982 (Walt Disney World; Wikipedia). Universal Studios Florida abrió en Orlando el 7 de junio de 1990 (Universal Orlando; Wikipedia). Islands of Adventure abrió al lado el 28 de mayo de 1999 (Universal Orlando; Wikipedia). Hong Kong Disneyland abrió en la isla de Lantau el 12 de septiembre de 2005 (Hong Kong Disneyland; Wikipedia). La apertura de Disneyland en 1955 ya fue un evento de Time Warp, así que esta línea de tiempo empieza con Walt Disney World."
    },
    sports: [
      {
        q: "Antes de dedicarse al baloncesto en la adolescencia, ¿en qué deporte esperaba competir Tim Duncan?",
        options: [
          "Tenis",
          "Natación",
          "Béisbol",
          "Atletismo"
        ],
        explain: "Tim Duncan creció nadando de forma competitiva en las Islas Vírgenes de EE. UU. y esperaba nadar en los Juegos Olímpicos. El huracán Hugo destruyó en 1989 la única piscina olímpica de la isla, y él se dedicó al baloncesto en la adolescencia (NBA.com; ESPN; Wikipedia)."
      },
      {
        q: "Relaciona a cada actor con el personaje que interpreta.",
        left: [
          "Russell Crowe",
          "Mark Hamill",
          "Nicolas Cage",
          "Anthony Hopkins"
        ],
        right: [
          "Hannibal Lecter",
          "Benjamin Gates",
          "Maximus Decimus Meridius",
          "Luke Skywalker"
        ],
        hint: HINT_MATCH,
        explain: "Russell Crowe interpretó a Maximus Decimus Meridius en Gladiator (Gladiador, 2000). Mark Hamill interpretó a Luke Skywalker en las películas de Star Wars, empezando por la primera, Star Wars, en 1977. Nicolas Cage interpretó a Benjamin Gates en National Treasure (La búsqueda, 2004) y su secuela. Anthony Hopkins interpretó a Hannibal Lecter en The Silence of the Lambs (El silencio de los inocentes, 1991) (DreamWorks; Lucasfilm; Disney; Orion; Wikipedia)."
      },
      {
        prompt: "Identifica a este cantante por las pistas de su carrera.",
        clues: [
          "Nacido en Zanzíbar en 1946, aprendió piano en un internado en India y más tarde cantó \"Bicycle Race.\"",
          "De joven, como estudiante de arte en Inglaterra, se unió a una banda llamada Smile y convenció a sus miembros de cambiarle el nombre.",
          "Escribió y cantó \"Killer Queen\", \"Somebody to Love\" y \"Don't Stop Me Now.\""
        ],
        answer: "Freddie Mercury",
        accept: [
          "Freddie Mercury",
          "Freddy Mercury",
          "Fred Mercury",
          "Freddie Mercuri",
          "Freddy Mercuri",
          "Farrokh Bulsara",
          "Freddie Mercuryy",
          "Freddie Mercurry",
          "Freddie Mercery"
        ],
        exactOnly: [],
        wrong: [
          "freddie",
          "freddy",
          "brian may",
          "roger taylor",
          "john deacon",
          "david bowie",
          "elton john",
          "bicycle race",
          "killer queen"
        ],
        explain: "Freddie Mercury, nacido Farrokh Bulsara en Zanzíbar en 1946, aprendió piano en un internado en India, se unió a la banda Smile en Inglaterra y convenció a los demás de cambiarle el nombre, y escribió y cantó \"Bicycle Race\", \"Killer Queen\", \"Somebody to Love\" y \"Don't Stop Me Now\" (sitio oficial de Queen; Wikipedia)."
      }
    ],
    wordFlip: [
      ["MELODÍA", "synonym", "Una tonada; una sucesión de notas musicales"],
      ["FÓSIL", "definition", "Restos o huellas conservados de un organismo de una era geológica pasada"],
      ["BIS", "riddle", "El aplauso me hace salir cuando los artistas parecen haber terminado"],
      ["TUNDRA", "definition", "Región ártica sin árboles donde el suelo bajo la superficie permanece congelado"],
      ["BALCÓN", "definition", "Plataforma con baranda que sobresale de un piso alto de un edificio"],
      ["DINOSAURIO", "definition", "Reptil prehistórico que vivió hace millones de años"]
    ]
  };

  root.DRAFT_DEC28 = { day: "2026-12-28", approved: false, en: en, es: es };
})(typeof window !== "undefined" ? window : globalThis);

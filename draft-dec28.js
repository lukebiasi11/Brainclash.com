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
      theme: "Social media giants launch",
      events: [
        ["👥", "Myspace launches", 2003],
        ["👍", "Facebook launches", 2004],
        ["🐦", "Twitter launches", 2006],
        ["📸", "Instagram launches", 2010],
        ["👻", "Snapchat launches", 2011]
      ],
      explain: "Myspace launched in August 2003 (Wikipedia). Facebook launched as TheFacebook for Harvard students on February 4, 2004 (Meta; Wikipedia). Twitter was founded in March 2006 and launched to the public in July 2006 (HISTORY; Wikipedia). Instagram launched on the App Store on October 6, 2010 (Instagram; Wikipedia). Snapchat launched as Picaboo in July 2011 and took the Snapchat name in September 2011 (Snap Inc.; Wikipedia)."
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
      theme: "Los gigantes de las redes sociales se lanzan",
      events: [
        [null, "Myspace se lanza", null],
        [null, "Facebook se lanza", null],
        [null, "Twitter se lanza", null],
        [null, "Instagram se lanza", null],
        [null, "Snapchat se lanza", null]
      ],
      explain: "Myspace se lanzó en agosto de 2003 (Wikipedia). Facebook se lanzó como TheFacebook para estudiantes de Harvard el 4 de febrero de 2004 (Meta; Wikipedia). Twitter se fundó en marzo de 2006 y se lanzó al público en julio de 2006 (HISTORY; Wikipedia). Instagram se lanzó en la App Store el 6 de octubre de 2010 (Instagram; Wikipedia). Snapchat se lanzó como Picaboo en julio de 2011 y tomó el nombre Snapchat en septiembre de 2011 (Snap Inc.; Wikipedia)."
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

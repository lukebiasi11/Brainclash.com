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
      theme: "Classic board games reach store shelves",
      events: [
        ["🍬", "Candy Land goes on sale", 1949],
        ["🌍", "Risk goes on sale", 1959],
        ["🕺", "Twister goes on sale", 1966],
        ["🔴", "Connect Four goes on sale in the United States", 1974],
        ["🪵", "Jenga goes on sale", 1983]
      ],
      explain: "Milton Bradley published Candy Land in 1949, from a game Eleanor Abbott made while recovering in a polio ward (Hasbro; The Strong National Museum of Play). Parker Brothers released Risk in the United States in 1959, after Albert Lamorisse's earlier French edition (Hasbro; Wikipedia). Milton Bradley released Twister in 1966 (Hasbro; Wikipedia). Milton Bradley released Connect Four in the United States in 1974 (Hasbro; Wikipedia). Leslie Scott launched Jenga at the 1983 London Toy Fair, and the first sets went on sale that year (Pokonobe Associates; Wikipedia). Parker Brothers' 1935 Monopoly release was already a Time Warp event, so Candy Land opens this timeline."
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
          "Keira Knightley",
          "Anthony Hopkins"
        ],
        right: [
          "Hannibal Lecter",
          "Elizabeth Swann",
          "Maximus Decimus Meridius",
          "Luke Skywalker"
        ],
        pairs: [2, 3, 1, 0],
        hint: HINT_MATCH,
        explain: "Russell Crowe played Maximus Decimus Meridius in Gladiator (2000). Mark Hamill played Luke Skywalker in the Star Wars films, starting with the original Star Wars in 1977. Keira Knightley played Elizabeth Swann in Pirates of the Caribbean: The Curse of the Black Pearl (2003) and its sequels. Anthony Hopkins played Hannibal Lecter in The Silence of the Lambs (1991) (DreamWorks; Lucasfilm; Disney; Orion; Wikipedia)."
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
      ["PENDULUM", "definition", "A suspended weight whose regular swinging regulates some clocks"]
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
      theme: "Juegos de mesa clásicos llegan a las tiendas",
      events: [
        [null, "Candy Land sale a la venta", null],
        [null, "Risk sale a la venta", null],
        [null, "Twister sale a la venta", null],
        [null, "Connect Four sale a la venta en Estados Unidos", null],
        [null, "Jenga sale a la venta", null]
      ],
      explain: "Milton Bradley publicó Candy Land en 1949, a partir de un juego que Eleanor Abbott creó mientras se recuperaba en una sala de polio (Hasbro; The Strong National Museum of Play). Parker Brothers lanzó Risk en Estados Unidos en 1959, después de la edición francesa anterior de Albert Lamorisse (Hasbro; Wikipedia). Milton Bradley lanzó Twister en 1966 (Hasbro; Wikipedia). Milton Bradley lanzó Connect Four en Estados Unidos en 1974 (Hasbro; Wikipedia). Leslie Scott presentó Jenga en la Feria del Juguete de Londres de 1983, y los primeros juegos salieron a la venta ese año (Pokonobe Associates; Wikipedia). El lanzamiento de Monopoly de Parker Brothers en 1935 ya fue un evento de Time Warp, así que Candy Land abre esta línea de tiempo."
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
          "Keira Knightley",
          "Anthony Hopkins"
        ],
        right: [
          "Hannibal Lecter",
          "Elizabeth Swann",
          "Maximus Decimus Meridius",
          "Luke Skywalker"
        ],
        hint: HINT_MATCH,
        explain: "Russell Crowe interpretó a Maximus Decimus Meridius en Gladiator (Gladiador, 2000). Mark Hamill interpretó a Luke Skywalker en las películas de Star Wars, empezando por la primera, Star Wars, en 1977. Keira Knightley interpretó a Elizabeth Swann en Pirates of the Caribbean: The Curse of the Black Pearl (Piratas del Caribe: La maldición de la Perla Negra, 2003) y sus secuelas. Anthony Hopkins interpretó a Hannibal Lecter en The Silence of the Lambs (El silencio de los inocentes, 1991) (DreamWorks; Lucasfilm; Disney; Orion; Wikipedia)."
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
      ["PÉNDULO", "definition", "Peso suspendido cuyo balanceo regular regula algunos relojes"]
    ]
  };

  root.DRAFT_DEC28 = { day: "2026-12-28", approved: false, en: en, es: es };
})(typeof window !== "undefined" ? window : globalThis);

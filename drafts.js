// Unapproved question drafts for admin.html preview only (2026-12-01 through 2026-12-07).
// Never loaded by index.html, so nothing here is playable or affects live rotation.
// Each date is keyed individually so item swaps or approvals can be updated cleanly.
//
// Slot-5 plan (do not merge or schedule these until Luke OKs each day):
//   Dec 1 — Think Fast (puzzles in this draft). No extra code.
//   Dec 2 — Brain Teaser cups/dots, harder than 11/28. Add "2026-12-02" to
//            eagle-eye.js DAY_SCORE (e.g. 3 cups, ~20 moves, ~220 ms; faster dots).
//   Dec 3 — Reaction Tap. Add "2026-12-03" to reaction-tap.js DAY / DAY_TIMING.
//   Dec 4 — City Street, a NEW scene (8 subtle but findable differences; not a
//            10:10 vs 10:12 clock). New scene data + "2026-12-04" in city-street.js DAYS.
//   Dec 5 — Think Fast (puzzles in this draft). No extra code.
//   Dec 6 — Brain Teaser cups/dots. Add "2026-12-06" to eagle-eye.js DAY_SCORE.
//   Dec 7 — Reaction Tap. Add "2026-12-07" to reaction-tap.js DAY / DAY_TIMING.
// Word Nerd follows the code rotation: Imposter, Anagram Rush, Unscramble,
// Word Bridge, Clusters, Imposter, Anagram Rush.
window.ADMIN_DRAFTS = {
  "2026-12-01": {
    "worldRush": {
      "pins": [
        {
          "name": "Yosemite National Park, California, USA",
          "lat": 37.743,
          "lon": -119.576
        },
        {
          "name": "Santorini, Greece",
          "lat": 36.42,
          "lon": 25.432
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "From a rock opera to a streaming smash",
      "events": [
        [
          "🎤",
          "Queen's \"Bohemian Rhapsody\" is released",
          1975
        ],
        [
          "📺",
          "Seinfeld premieres",
          1989
        ],
        [
          "🕶️",
          "The Matrix hits theaters",
          1999
        ],
        [
          "🧪",
          "Breaking Bad premieres",
          2008
        ],
        [
          "🚲",
          "Stranger Things premieres on Netflix",
          2016
        ]
      ],
      "explain": "Queen released \"Bohemian Rhapsody\" as a single on Oct 31, 1975 (Official Charts; Billboard). Seinfeld's pilot aired on NBC on July 5, 1989 (Paley Center; Library of Congress). The Matrix opened in the US on March 31, 1999 (AFI Catalog; HISTORY.com). Breaking Bad premiered on AMC on Jan 20, 2008 (AMC). Stranger Things premiered on Netflix on July 15, 2016 (Netflix Tudum; Entertainment Weekly)."
    },
    "sports": [
      {
        "type": "mc",
        "q": "Which baseball star won American League MVP in 2023 and National League MVP in 2024, and is famous as a two-way pitcher and hitter?",
        "options": [
          "Shohei Ohtani",
          "Mike Trout",
          "Aaron Judge",
          "Mookie Betts"
        ],
        "a": 0,
        "explain": "Shohei Ohtani won the AL MVP in 2023 with the Angels and the NL MVP in 2024 with the Dodgers, both unanimously (BBWAA; MLB.com). He is famous as a two-way pitcher and hitter."
      },
      {
        "type": "text",
        "q": "Which British singer released the 2011 smash album \"21,\" with the hits \"Rolling in the Deep\" and \"Someone Like You\"?",
        "answers": [
          "adele",
          "adele adkins"
        ],
        "aliases": [
          "adele laurie blue adkins",
          "adele addkins",
          "adel"
        ],
        "exactOnly": [
          "adele"
        ],
        "wrong": [
          "dua lipa",
          "beyonce",
          "beyoncé",
          "lady gaga",
          "rihanna",
          "taylor swift",
          "amy winehouse",
          "sade",
          "21"
        ],
        "explain": "Adele's album \"21\" was released on Jan 24, 2011 and includes \"Rolling in the Deep\" and \"Someone Like You\" (Official Charts; XL Recordings)."
      },
      {
        "type": "reveal",
        "prompt": "Name this actor.",
        "clues": [
          "He is an American actor who has won two Academy Awards, including Best Actor for playing a crooked LAPD detective.",
          "He starred in Malcolm X, Remember the Titans, and The Equalizer.",
          "His first name is Denzel."
        ],
        "answer": "Denzel Washington",
        "accept": [
          "Denzel Washington",
          "Denzel",
          "Denzell Washington",
          "Denzel Wasington",
          "Denzil Washington",
          "Denzel Washinton"
        ],
        "wrong": [
          "will smith",
          "morgan freeman",
          "samuel l jackson",
          "samuel l. jackson",
          "denzel ward",
          "washington",
          "george washington",
          "training day",
          "the equalizer",
          "malcolm x",
          "idris elba"
        ],
        "explain": "Denzel Washington won the Academy Award for Best Actor for Training Day (2002 Oscars) and also starred in Malcolm X, Remember the Titans, and The Equalizer (Academy of Motion Picture Arts and Sciences)."
      }
    ],
    "oddOneOut": [
      {
        "words": ["Cheetah", "Leopard", "Jaguar", "Hyena"],
        "odd": 3,
        "why": "A hyena isn't a big cat; the others are all in the cat family"
      },
      {
        "words": ["Latte", "Espresso", "Cappuccino", "Smoothie"],
        "odd": 3,
        "why": "A smoothie isn't a coffee drink"
      },
      {
        "words": ["Neutron", "Proton", "Electron", "Atom"],
        "odd": 3,
        "why": "An atom isn't a subatomic particle; it is made of the other three"
      },
      {
        "words": ["Fedora", "Beret", "Beanie", "Scarf"],
        "odd": 3,
        "why": "A scarf isn't a hat"
      },
      {
        "words": ["Brie", "Cheddar", "Gouda", "Sourdough"],
        "odd": 3,
        "why": "Sourdough is a bread; the others are cheeses"
      },
      {
        "words": ["Square", "Rectangle", "Triangle", "Cube"],
        "odd": 3,
        "why": "A cube is three-dimensional; the others are flat shapes"
      },
      {
        "words": ["Chevrolet", "Ford", "Toyota", "Boeing"],
        "odd": 3,
        "why": "Boeing makes airplanes, not cars"
      },
      {
        "words": ["Poached", "Fried", "Scrambled", "Toasted"],
        "odd": 3,
        "prompt": "Which is not a way to cook eggs?",
        "why": "Toasted isn't a way to cook eggs; the others are"
      }
    ],
    "thinkFast": [
      {
        "cat": "thinking",
        "kind": "logic",
        "q": "Five cards lie in a row, face down, numbered 1 to 5 from left to right. The ace is next to the king. The queen is in an odd-numbered position. The jack is immediately right of the queen. The king is not at either end. The 10 is somewhere left of the ace. In which position is the ace?",
        "answers": ["5", "position 5", "the fifth", "fifth", "card 5", "spot 5"],
        "aliases": ["fifth position", "the 5th", "5th", "number 5", "place 5", "ace is 5"],
        "wrong": ["1", "2", "3", "4"],
        "explain": "The queen-jack pair can only sit in positions 1-2, and the king can't sit at an end, so the only order that fits is Queen, Jack, 10, King, Ace. The ace is in position 5."
      },
      {
        "cat": "fun",
        "kind": "riddle",
        "q": "I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?",
        "answers": ["echo", "an echo"],
        "aliases": ["the echo", "echoes"],
        "wrong": ["wind", "sound", "voice", "air", "whistle"],
        "explain": "An echo. It 'speaks' and 'hears' as a bounced sound, and a gust of wind or a shout can bring it to life."
      }
    ]
  }
};
window.ADMIN_DRAFTS_ES = {
  "2026-12-01": {
    "worldRush": {
      "pins": [
        {
          "name": "Parque Nacional de Yosemite, California, EE. UU."
        },
        {
          "name": "Santorini, Grecia"
        }
      ]
    },
    "history": {
      "theme": "De una ópera rock a un éxito en streaming",
      "events": [
        [
          null,
          "Sale \"Bohemian Rhapsody\" de Queen",
          null
        ],
        [
          null,
          "Se estrena Seinfeld",
          null
        ],
        [
          null,
          "The Matrix llega a los cines",
          null
        ],
        [
          null,
          "Se estrena Breaking Bad",
          null
        ],
        [
          null,
          "Se estrena Stranger Things en Netflix",
          null
        ]
      ],
      "explain": "Queen lanzó \"Bohemian Rhapsody\" como sencillo el 31 de octubre de 1975 (Official Charts; Billboard). El episodio piloto de Seinfeld se emitió en NBC el 5 de julio de 1989 (Paley Center; Biblioteca del Congreso). The Matrix se estrenó en EE. UU. el 31 de marzo de 1999 (catálogo AFI; HISTORY.com). Breaking Bad se estrenó en AMC el 20 de enero de 2008 (AMC). Stranger Things se estrenó en Netflix el 15 de julio de 2016 (Netflix Tudum; Entertainment Weekly)."
    },
    "sports": [
      {
        "q": "¿Qué estrella del béisbol ganó el MVP de la Liga Americana en 2023 y el MVP de la Liga Nacional en 2024, y es famoso como lanzador y bateador a la vez?",
        "options": [
          "Shohei Ohtani",
          "Mike Trout",
          "Aaron Judge",
          "Mookie Betts"
        ],
        "explain": "Shohei Ohtani ganó el MVP de la Liga Americana en 2023 con los Angels y el MVP de la Liga Nacional en 2024 con los Dodgers, ambos por unanimidad (BBWAA; MLB.com). Es famoso como lanzador y bateador a la vez."
      },
      {
        "q": "¿Qué cantante británica lanzó en 2011 el exitoso álbum \"21\", con los éxitos \"Rolling in the Deep\" y \"Someone Like You\"?",
        "answers": [
          "adele",
          "adele adkins"
        ],
        "aliases": [
          "adele laurie blue adkins",
          "adele addkins",
          "adel"
        ],
        "exactOnly": [
          "adele"
        ],
        "wrong": [
          "dua lipa",
          "beyonce",
          "beyoncé",
          "lady gaga",
          "rihanna",
          "taylor swift",
          "amy winehouse",
          "sade",
          "21"
        ],
        "explain": "El álbum \"21\" de Adele salió el 24 de enero de 2011 e incluye \"Rolling in the Deep\" y \"Someone Like You\" (Official Charts; XL Recordings)."
      },
      {
        "prompt": "Identifica a este actor.",
        "clues": [
          "Es un actor estadounidense que ha ganado dos Óscar, entre ellos el de mejor actor por interpretar a un detective corrupto de la policía de Los Ángeles.",
          "Protagonizó Malcolm X, Remember the Titans y The Equalizer.",
          "Su nombre de pila es Denzel."
        ],
        "explain": "Denzel Washington ganó el Óscar a mejor actor por Training Day (Oscars de 2002) y también protagonizó Malcolm X, Remember the Titans y The Equalizer (Academia de Artes y Ciencias Cinematográficas)."
      }
    ],
    "oddOneOut": [
      {
        "words": ["Guepardo", "Leopardo", "Jaguar", "Hiena"],
        "odd": 3,
        "why": "La hiena no es un gran felino; los demás sí pertenecen a la familia de los gatos"
      },
      {
        "words": ["Latte", "Espresso", "Capuchino", "Batido"],
        "odd": 3,
        "why": "El batido no es una bebida de café"
      },
      {
        "words": ["Neutrón", "Protón", "Electrón", "Átomo"],
        "odd": 3,
        "why": "El átomo no es una partícula subatómica; está formado por las otras tres"
      },
      {
        "words": ["Fedora", "Boina", "Gorro", "Bufanda"],
        "odd": 3,
        "why": "La bufanda no es un sombrero"
      },
      {
        "words": ["Brie", "Cheddar", "Gouda", "Masa madre"],
        "odd": 3,
        "why": "La masa madre es un pan; los demás son quesos"
      },
      {
        "words": ["Cuadrado", "Rectángulo", "Triángulo", "Cubo"],
        "odd": 3,
        "why": "El cubo es tridimensional; los demás son formas planas"
      },
      {
        "words": ["Chevrolet", "Ford", "Toyota", "Boeing"],
        "odd": 3,
        "why": "Boeing fabrica aviones, no coches"
      },
      {
        "words": ["Escalfado", "Frito", "Revuelto", "Tostado"],
        "odd": 3,
        "prompt": "¿Cuál no es una forma de cocinar huevos?",
        "why": "Tostado no es una forma de cocinar huevos; las demás sí lo son"
      }
    ],
    "thinkFast": [
      {
        "q": "Cinco cartas están en fila, boca abajo, numeradas del 1 al 5 de izquierda a derecha. El as está junto al rey. La reina está en una posición impar. La jota está inmediatamente a la derecha de la reina. El rey no está en ninguno de los extremos. El 10 está en algún lugar a la izquierda del as. ¿En qué posición está el as?",
        "answers": ["5", "position 5", "the fifth", "fifth", "card 5", "spot 5", "posición 5", "la quinta", "quinta", "carta 5"],
        "aliases": ["fifth position", "the 5th", "5th", "number 5", "place 5", "ace is 5", "la posición 5", "el 5", "quinto"],
        "wrong": ["1", "2", "3", "4"],
        "explain": "La pareja reina-jota solo puede ir en las posiciones 1-2, y el rey no puede ir en un extremo, así que el único orden posible es reina, jota, 10, rey, as. El as está en la posición 5."
      },
      {
        "q": "Hablo sin boca y oigo sin oídos. No tengo cuerpo, pero cobro vida con el viento. ¿Qué soy?",
        "answers": ["echo", "an echo", "eco", "un eco", "el eco"],
        "aliases": ["the echo", "echoes", "ecos"],
        "wrong": ["wind", "sound", "voice", "air", "whistle", "viento", "sonido", "voz", "aire", "silbido"],
        "explain": "Un eco. 'Habla' y 'oye' al rebotar un sonido, y una ráfaga de viento o un grito pueden hacerlo aparecer."
      }
    ]
  }
};

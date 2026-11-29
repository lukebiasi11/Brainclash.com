// Unapproved question drafts for admin.html preview only (2026-11-30).
// Never loaded by index.html, so nothing here is playable or affects live rotation.
// Each date is keyed individually so item swaps or approvals can be updated cleanly.
window.ADMIN_DRAFTS = {
    "2026-11-30": {
    "worldRush": {
      "pins": [
        {
          "name": "Outer Banks, North Carolina, USA",
          "lat": 35.23,
          "lon": -75.53
        },
        {
          "name": "Isle of Skye, Scotland",
          "lat": 57.3,
          "lon": -6.2
        }
      ]
    },
    "history": {
      "type": "timeline",
      "theme": "From robots to a toy craze",
      "events": [
        [
          "🤖",
          "Pixar's WALL-E hits theaters",
          2008
        ],
        [
          "🏃",
          "Temple Run comes out on phones",
          2011
        ],
        [
          "⌚",
          "The first Apple Watch goes on sale",
          2015
        ],
        [
          "👰",
          "Prince Harry marries Meghan Markle",
          2018
        ],
        [
          "🧸",
          "Labubu toys spark a viral collecting craze",
          2024
        ]
      ],
      "explain": "WALL-E opened June 2008; Temple Run came out Aug 2011; the Apple Watch went on sale April 2015; Harry and Meghan married May 19, 2018; Labubu toys sparked a viral collecting craze in 2024."
    },
    "sports": [
      {
        "type": "mc",
        "q": "Which singer released the 2022 smash album \"Un Verano Sin Ti\"?",
        "options": [
          "J Balvin",
          "Karol G",
          "Peso Pluma",
          "Bad Bunny"
        ],
        "a": 3,
        "explain": "Bad Bunny's \"Un Verano Sin Ti\" was the most successful album in the world in 2022."
      },
      {
        "type": "text",
        "q": "Which professional football defensive star, known as J.J., was named a first-team All-Pro five times?",
        "answers": [
          "j.j. watt",
          "jj watt",
          "j j watt",
          "justin watt",
          "justin james watt",
          "justin j. watt",
          "justin j watt"
        ],
        "aliases": [
          "j.j watt",
          "j.j. watts",
          "jj watts",
          "jay jay watt",
          "jai j. watt",
          "j.j. wats",
          "justin watts"
        ],
        "wrong": [
          "watt",
          "james watt",
          "t.j. watt",
          "tj watt",
          "t j watt",
          "derek watt",
          "aaron donald",
          "von miller",
          "khalil mack"
        ],
        "explain": "J.J. Watt is an American professional football defensive end who was named a first-team All-Pro five times and retired in 2022."
      },
      {
        "type": "reveal",
        "prompt": "Name this football star.",
        "clues": [
          "He is an American professional football running back, famous for running over tacklers.",
          "He became famous for snacking on Skittles during games.",
          "His nickname is \"Beast Mode.\""
        ],
        "answer": "Marshawn Lynch",
        "accept": [
          "Marshawn Lynch",
          "Marshawn",
          "Beast Mode",
          "Beastmode",
          "Beast-Mode",
          "Marshawn Lynch Beast Mode",
          "Marshawnn Lynch",
          "Marshawn Linch",
          "Marshawn Lunch",
          "Marshaun Lynch",
          "Marsawn Lynch"
        ],
        "wrong": [
          "adrian peterson",
          "ezekiel elliott",
          "frank gore",
          "marshall faulk",
          "david lynch",
          "lynch"
        ],
        "explain": "Marshawn Lynch, nicknamed \"Beast Mode,\" is an American professional football running back known for his powerful running style and for snacking on Skittles during games."
      }
    ]
  }
};
window.ADMIN_DRAFTS_ES = {
    "2026-11-30": {
    "worldRush": {
      "pins": [
        {
          "name": "Outer Banks, Carolina del Norte, EE. UU."
        },
        {
          "name": "Isla de Skye, Escocia"
        }
      ]
    },
    "history": {
      "theme": "De robots a una fiebre de juguetes",
      "events": [
        [
          null,
          "Llega a los cines WALL-E de Pixar",
          null
        ],
        [
          null,
          "Sale Temple Run para celulares",
          null
        ],
        [
          null,
          "Sale a la venta el primer Apple Watch",
          null
        ],
        [
          null,
          "El príncipe Harry se casa con Meghan Markle",
          null
        ],
        [
          null,
          "Los juguetes Labubu desatan una fiebre viral de coleccionistas",
          null
        ]
      ],
      "explain": "WALL-E se estrenó en junio de 2008; Temple Run salió en agosto de 2011; el Apple Watch salió a la venta en abril de 2015; Harry y Meghan se casaron el 19 de mayo de 2018; los juguetes Labubu desataron una fiebre viral de coleccionistas en 2024."
    },
    "sports": [
      {
        "q": "¿Qué cantante lanzó en 2022 el exitoso álbum \"Un verano sin ti\"?",
        "options": [
          "J Balvin",
          "Karol G",
          "Peso Pluma",
          "Bad Bunny"
        ],
        "explain": "\"Un verano sin ti\" de Bad Bunny fue el álbum más exitoso del mundo en 2022."
      },
      {
        "q": "¿Qué estrella defensiva del fútbol americano profesional, conocida como J.J., fue nombrada All-Pro del primer equipo en cinco ocasiones?",
        "explain": "J.J. Watt es un ala defensiva estadounidense de fútbol americano profesional que fue All-Pro del primer equipo en cinco ocasiones y se retiró en 2022."
      },
      {
        "prompt": "Identifica a esta estrella del fútbol americano.",
        "clues": [
          "Es un corredor estadounidense de fútbol americano profesional, famoso por arrollar a la defensa.",
          "Se hizo famoso por comer Skittles durante los partidos.",
          "Su apodo es \"Beast Mode\"."
        ],
        "explain": "Marshawn Lynch, apodado \"Beast Mode\", es un corredor estadounidense de fútbol americano profesional, conocido por su estilo de carrera poderoso y por comer Skittles durante los partidos."
      }
    ]
  }
};

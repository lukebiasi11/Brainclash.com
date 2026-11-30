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
          "🃏",
          "A rare Pokémon card sells for a record $5 million",
          2021
        ]
      ],
      "explain": "WALL-E opened June 2008; Temple Run came out Aug 2011; the Apple Watch went on sale April 2015; Harry and Meghan married May 19, 2018; a rare Pokémon card, a PSA 10 Pikachu Illustrator, sold for a record $5.275 million on July 22, 2021."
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
        "q": "Which actor starred as Jack in Titanic and later won a Best Actor Oscar for The Revenant?",
        "answers": [
          "leonardo dicaprio",
          "leo dicaprio",
          "leonardo di caprio",
          "leo di caprio",
          "dicaprio"
        ],
        "aliases": [
          "leonardo de caprio",
          "leo de caprio",
          "leonardo decaprio",
          "leo decaprio",
          "leonardo di-caprio",
          "leonardo di'caprio",
          "leonard dicaprio",
          "leonado dicaprio",
          "leonardo dicapri",
          "leonardo dicaprioo",
          "leonardo di capri",
          "leonardo",
          "leo"
        ],
        "exactOnly": [
          "leonardo",
          "leo"
        ],
        "wrong": [
          "leonardo da vinci",
          "da vinci",
          "davinci",
          "kate winslet",
          "jack dawson",
          "jack",
          "brad pitt",
          "tom hanks",
          "tom cruise",
          "johnny depp",
          "matt damon",
          "titanic"
        ],
        "explain": "Leonardo DiCaprio starred as Jack Dawson in Titanic (1997) and won the Academy Award for Best Actor for The Revenant (2015)."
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
    ],
    "connections": {
      "groups": [
        {
          "name": "Fruits",
          "words": ["CHERRY", "PEACH", "PLUM"],
          "pts": 300
        },
        {
          "name": "Rivers",
          "words": ["NILE", "MISSISSIPPI", "COLORADO"],
          "pts": 300
        },
        {
          "name": "Companies",
          "words": ["APPLE", "AMAZON", "TARGET"],
          "pts": 400
        }
      ]
    }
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
          "Una carta rara de Pokémon se vende por un récord de 5 millones de dólares",
          null
        ]
      ],
      "explain": "WALL-E se estrenó en junio de 2008; Temple Run salió en agosto de 2011; el Apple Watch salió a la venta en abril de 2015; Harry y Meghan se casaron el 19 de mayo de 2018; una carta rara de Pokémon, un Pikachu Illustrator con calificación PSA 10, se vendió por un récord de 5.275 millones de dólares el 22 de julio de 2021."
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
        "q": "¿Qué actor interpretó a Jack en Titanic y más tarde ganó el Óscar a mejor actor por El renacido?",
        "answers": [
          "leonardo dicaprio",
          "leo dicaprio",
          "leonardo di caprio",
          "leo di caprio",
          "dicaprio"
        ],
        "aliases": [
          "leonardo de caprio",
          "leo de caprio",
          "leonardo decaprio",
          "leo decaprio",
          "leonardo di-caprio",
          "leonardo di'caprio",
          "leonard dicaprio",
          "leonado dicaprio",
          "leonardo dicapri",
          "leonardo dicaprioo",
          "leonardo di capri",
          "leonardo",
          "leo"
        ],
        "exactOnly": [
          "leonardo",
          "leo"
        ],
        "wrong": [
          "leonardo da vinci",
          "da vinci",
          "davinci",
          "kate winslet",
          "jack dawson",
          "jack",
          "brad pitt",
          "tom hanks",
          "tom cruise",
          "johnny depp",
          "matt damon",
          "titanic"
        ],
        "explain": "Leonardo DiCaprio interpretó a Jack Dawson en Titanic (1997) y ganó el Óscar a mejor actor por El renacido (2015)."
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
    ],
    "connections": {
      "groups": [
        {
          "name": "Frutas",
          "words": ["CEREZA", "DURAZNO", "CIRUELA"],
          "pts": 300
        },
        {
          "name": "Ríos",
          "words": ["NILO", "MISISIPI", "COLORADO"],
          "pts": 300
        },
        {
          "name": "Empresas",
          "words": ["APPLE", "AMAZON", "TARGET"],
          "pts": 400
        }
      ]
    }
  }
};

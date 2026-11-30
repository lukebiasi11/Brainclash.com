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
      "theme": "From a Pet Rock to Pokémon",
      "events": [
        [
          "🪨",
          "The Pet Rock goes on sale",
          1975
        ],
        [
          "🚗",
          "The Transformers toy line debuts",
          1984
        ],
        [
          "🧸",
          "Beanie Babies hit store shelves",
          1994
        ],
        [
          "📺",
          "The Pokémon TV series premieres in the US",
          1998
        ],
        [
          "📱",
          "Pokémon Go launches",
          2016
        ]
      ],
      "explain": "The Pet Rock went on sale in 1975 after Gary Dahl introduced it at an August trade show; Hasbro's Transformers toys reached US shelves in April 1984; Beanie Babies hit store shelves in early 1994 after Ty introduced them in 1993; the Pokémon TV series premiered in the US on Sept 8, 1998; Pokémon Go launched on July 6, 2016."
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
      "theme": "De una Pet Rock a Pokémon",
      "events": [
        [
          null,
          "Sale a la venta la Pet Rock",
          null
        ],
        [
          null,
          "Se lanza la línea de juguetes Transformers",
          null
        ],
        [
          null,
          "Los Beanie Babies llegan a las tiendas",
          null
        ],
        [
          null,
          "Se estrena en EE. UU. la serie de televisión de Pokémon",
          null
        ],
        [
          null,
          "Se lanza Pokémon Go",
          null
        ]
      ],
      "explain": "La Pet Rock salió a la venta en 1975, después de que Gary Dahl la presentara en una feria en agosto; los juguetes Transformers de Hasbro llegaron a las tiendas de EE. UU. en abril de 1984; los Beanie Babies llegaron a las tiendas a principios de 1994, tras ser presentados por Ty en 1993; la serie de televisión de Pokémon se estrenó en EE. UU. el 8 de septiembre de 1998; Pokémon Go se lanzó el 6 de julio de 2016."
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

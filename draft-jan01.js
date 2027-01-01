/* Friday 2027-01-01 draft for Luke. Not approved yet.
   Loaded by index.html and admin.html. Live play reads the pinned set in content.js.
   ?preview=2027-01-01 and admin.html overlay this same draft set.
   Thursday 2026-12-31 and every earlier date stay on the live schedule.
   Word Nerd is Anagram Rush CLOSET. Think Fast is Path Recall alone, 1,000, with no riddle. */
(function (root) {
  "use strict";

  const HINT_MATCH = {
    en: "Tap an actor, then the character they play, to pair them.",
    es: "Toca a un actor y luego a su personaje para emparejarlos."
  };
  const HINT_MULTI = {
    en: "You can select more than one. Tap every song that fits, then tap Submit.",
    es: "Puedes elegir más de una. Toca cada canción que corresponda y luego toca Enviar."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "Walt Disney World, Florida, USA", lat: 28.41767, lon: -81.58124 },
        { name: "Meteora, Greece", lat: 39.71667, lon: 21.63333 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Famous New Year's moments",
      show: [3, 0, 4, 1, 2],
      events: [
        ["📜", "The Emancipation Proclamation takes effect on New Year's Day", 1863],
        ["🏝️", "Ellis Island opens on New Year's Day", 1892],
        ["🎉", "The first ball drops in Times Square", 1907],
        ["📺", "Dick Clark's New Year's Rockin' Eve premieres", 1972],
        ["💶", "Euro coins and notes go into circulation on New Year's Day", 2002]
      ],
      explain: "The Emancipation Proclamation took effect on New Year's Day, January 1, 1863 (National Archives; Wikipedia). Ellis Island opened as a federal immigration station on January 1, 1892 (National Park Service; Wikipedia). The first Times Square ball dropped on December 31, 1907 (One Times Square; Wikipedia). Dick Clark's New Year's Rockin' Eve premiered on December 31, 1972 (Wikipedia). Euro coins and notes went into circulation on New Year's Day, January 1, 2002 (European Central Bank)."
    },
    sports: [
      {
        type: "mc",
        q: "Which NFL team plays its home games at Lambeau Field?",
        options: [
          "Chicago Bears",
          "Green Bay Packers",
          "Detroit Lions",
          "Minnesota Vikings"
        ],
        a: 1,
        explain: "The Green Bay Packers play their home games at Lambeau Field in Green Bay, Wisconsin (Packers.com; NFL)."
      },
      {
        type: "match",
        kind: "actor",
        q: "Match each actor to the character they play.",
        left: [
          "Brad Pitt",
          "Samuel L. Jackson",
          "Anne Hathaway",
          "Leonardo DiCaprio"
        ],
        right: [
          "Benjamin Button",
          "Andy Sachs",
          "Mace Windu",
          "Frank Abagnale Jr."
        ],
        pairs: [0, 2, 1, 3],
        hint: HINT_MATCH,
        explain: "Brad Pitt played Benjamin Button in The Curious Case of Benjamin Button (2008). Samuel L. Jackson played Mace Windu in the Star Wars prequel films, starting with The Phantom Menace (1999). Anne Hathaway played Andy Sachs in The Devil Wears Prada (2006). Leonardo DiCaprio played Frank Abagnale Jr. in Catch Me If You Can (2002) (Paramount; Lucasfilm; 20th Century Fox; DreamWorks; Wikipedia)."
      },
      {
        type: "multi",
        kind: "singer",
        q: "Which of these songs did Elvis Presley record?",
        options: [
          "Hound Dog",
          "Like a Prayer",
          "Jailhouse Rock",
          "Thriller",
          "Can't Help Falling in Love",
          "Billie Jean"
        ],
        answers: [0, 2, 4],
        hint: HINT_MULTI,
        explain: "Elvis Presley recorded \"Hound Dog,\" \"Jailhouse Rock,\" and \"Can't Help Falling in Love.\" \"Like a Prayer\" is by Madonna, and \"Thriller\" and \"Billie Jean\" are by Michael Jackson (Elvis Presley official site; Billboard; Wikipedia)."
      }
    ],
    anagram: {
      letters: "CLOSET",
      valid: ["cel","col","cos","cot","els","let","lot","oes","ole","ose","sec","sel","set","sol","sot","tel","toe","cels","celt","clot","cole","cols","colt","cost","cote","cots","lest","lets","lose","lost","lots","oles","scot","sect","sloe","slot","sole","tels","toes","tole","celts","close","clots","coles","colts","coset","cotes","escot","socle","stole","telos","toles","closet"],
      common: ["closet","close","stole","sole","slot","cost","lost","lose","lots","toes","colt","clot","lets","cole","lest"]
    }
  };

  const es = {
    worldRush: {
      pins: [
        { name: "Walt Disney World, Florida, EE. UU." },
        { name: "Meteora, Grecia" }
      ]
    },
    history: {
      theme: "Momentos famosos de Año Nuevo",
      events: [
        [null, "La Proclamación de Emancipación entra en vigor el Día de Año Nuevo", null],
        [null, "Ellis Island abre el Día de Año Nuevo", null],
        [null, "Cae por primera vez la bola en Times Square", null],
        [null, "Se estrena Dick Clark's New Year's Rockin' Eve", null],
        [null, "Las monedas y los billetes de euro entran en circulación el Día de Año Nuevo", null]
      ],
      explain: "La Proclamación de Emancipación entró en vigor el Día de Año Nuevo, el 1 de enero de 1863 (National Archives; Wikipedia). Ellis Island abrió como estación federal de inmigración el 1 de enero de 1892 (National Park Service; Wikipedia). La primera bola de Times Square cayó el 31 de diciembre de 1907 (One Times Square; Wikipedia). Dick Clark's New Year's Rockin' Eve se estrenó el 31 de diciembre de 1972 (Wikipedia). Las monedas y los billetes de euro entraron en circulación el Día de Año Nuevo, el 1 de enero de 2002 (Banco Central Europeo)."
    },
    sports: [
      {
        q: "¿Qué equipo de la NFL juega sus partidos de local en Lambeau Field?",
        options: [
          "Chicago Bears",
          "Green Bay Packers",
          "Detroit Lions",
          "Minnesota Vikings"
        ],
        explain: "Los Green Bay Packers juegan sus partidos de local en Lambeau Field, en Green Bay, Wisconsin (Packers.com; NFL)."
      },
      {
        q: "Relaciona a cada actor con el personaje que interpreta.",
        left: [
          "Brad Pitt",
          "Samuel L. Jackson",
          "Anne Hathaway",
          "Leonardo DiCaprio"
        ],
        right: [
          "Benjamin Button",
          "Andy Sachs",
          "Mace Windu",
          "Frank Abagnale Jr."
        ],
        hint: HINT_MATCH,
        explain: "Brad Pitt interpretó a Benjamin Button en The Curious Case of Benjamin Button (El curioso caso de Benjamin Button, 2008). Samuel L. Jackson interpretó a Mace Windu en las películas de la precuela de Star Wars, empezando por The Phantom Menace (La amenaza fantasma, 1999). Anne Hathaway interpretó a Andy Sachs en The Devil Wears Prada (El diablo viste a la moda, 2006). Leonardo DiCaprio interpretó a Frank Abagnale Jr. en Catch Me If You Can (Atrápame si puedes, 2002) (Paramount; Lucasfilm; 20th Century Fox; DreamWorks; Wikipedia)."
      },
      {
        q: "¿Cuáles de estas canciones grabó Elvis Presley?",
        options: [
          "Hound Dog",
          "Like a Prayer",
          "Jailhouse Rock",
          "Thriller",
          "Can't Help Falling in Love",
          "Billie Jean"
        ],
        hint: HINT_MULTI,
        explain: "Elvis Presley grabó \"Hound Dog\", \"Jailhouse Rock\" y \"Can't Help Falling in Love\". \"Like a Prayer\" es de Madonna, y \"Thriller\" y \"Billie Jean\" son de Michael Jackson (sitio oficial de Elvis Presley; Billboard; Wikipedia)."
      }
    ]
  };

  root.DRAFT_JAN01 = {
    day: "2027-01-01",
    approved: false,
    en: en,
    es: es
  };
})(typeof window !== "undefined" ? window : globalThis);

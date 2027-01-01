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
        { name: "Teotihuacan, Mexico", lat: 19.69228, lon: -98.84350 }
      ]
    },
    history: {
      type: "timeline",
      theme: "New Year traditions take hold",
      show: [2, 4, 0, 3, 1],
      events: [
        ["📅", "Pope Gregory XIII introduces the Gregorian calendar", 1582],
        ["🎶", "Robert Burns writes the New Year song \"Auld Lang Syne\"", 1788],
        ["🌹", "The first Tournament of Roses Parade is held in Pasadena", 1890],
        ["🎉", "The first ball drop is held in Times Square", 1907],
        ["📺", "New Year's Rockin' Eve premieres on television", 1972]
      ],
      explain: "Pope Gregory XIII introduced the Gregorian calendar in 1582, and it keeps January 1 as New Year's Day (CNN; Wikipedia). Robert Burns wrote \"Auld Lang Syne\" in 1788, the song traditionally sung at midnight on New Year's Eve (CNN; Wikipedia). The first Tournament of Roses Parade was held in Pasadena in 1890 (Tournament of Roses; Wikipedia). The first Times Square ball drop was held on December 31, 1907 (CNN; Wikipedia). New Year's Rockin' Eve premiered on December 31, 1972 (Wikipedia)."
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
          "Natalie Portman",
          "Samuel L. Jackson",
          "Leonardo DiCaprio"
        ],
        right: [
          "Nina Sayers",
          "Jordan Belfort",
          "Tyler Durden",
          "Jules Winnfield"
        ],
        pairs: [2, 0, 3, 1],
        hint: HINT_MATCH,
        explain: "Brad Pitt played Tyler Durden in Fight Club (1999). Natalie Portman played Nina Sayers in Black Swan (2010). Samuel L. Jackson played Jules Winnfield in Pulp Fiction (1994). Leonardo DiCaprio played Jordan Belfort in The Wolf of Wall Street (2013) (20th Century Fox; Searchlight; Miramax; Paramount; Wikipedia)."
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
        { name: "Teotihuacán, México" }
      ]
    },
    history: {
      theme: "Las tradiciones de Año Nuevo se afianzan",
      events: [
        [null, "El papa Gregorio XIII introduce el calendario gregoriano", null],
        [null, "Robert Burns escribe la canción de Año Nuevo \"Auld Lang Syne\"", null],
        [null, "Se celebra el primer Desfile de las Rosas en Pasadena", null],
        [null, "Se celebra la primera bajada de la bola en Times Square", null],
        [null, "New Year's Rockin' Eve se estrena en televisión", null]
      ],
      explain: "El papa Gregorio XIII introdujo el calendario gregoriano en 1582, y ese calendario mantiene el 1 de enero como Día de Año Nuevo (CNN; Wikipedia). Robert Burns escribió \"Auld Lang Syne\" en 1788, la canción que se canta tradicionalmente a medianoche en Nochevieja (CNN; Wikipedia). El primer Desfile de las Rosas se celebró en Pasadena en 1890 (Tournament of Roses; Wikipedia). La primera bajada de la bola en Times Square se celebró el 31 de diciembre de 1907 (CNN; Wikipedia). New Year's Rockin' Eve se estrenó el 31 de diciembre de 1972 (Wikipedia)."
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
          "Natalie Portman",
          "Samuel L. Jackson",
          "Leonardo DiCaprio"
        ],
        right: [
          "Nina Sayers",
          "Jordan Belfort",
          "Tyler Durden",
          "Jules Winnfield"
        ],
        hint: HINT_MATCH,
        explain: "Brad Pitt interpretó a Tyler Durden en Fight Club (El club de la pelea, 1999). Natalie Portman interpretó a Nina Sayers en Black Swan (El cisne negro, 2010). Samuel L. Jackson interpretó a Jules Winnfield en Pulp Fiction (Tiempos violentos, 1994). Leonardo DiCaprio interpretó a Jordan Belfort en The Wolf of Wall Street (El lobo de Wall Street, 2013) (20th Century Fox; Searchlight; Miramax; Paramount; Wikipedia)."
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

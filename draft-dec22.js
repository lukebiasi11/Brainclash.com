/* DRAFT preview for Tuesday 2026-12-22. Not approved by Luke.
   Loaded by index.html and admin.html. Live play (no ?preview=2026-12-22) never reads this file's
   questions: app.js and think-riddle.js apply them only for the Tuesday preview link, and on admin.html.
   Monday 2026-12-21 and every other date stay on the live schedule. */
(function (root) {
  "use strict";
  const HINT_MATCH = {
    en: "Tap a star, then their Disney Channel show or movie, to pair them.",
    es: "Toca a una estrella y luego su serie o película de Disney Channel para emparejarlas."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "The Alamo, San Antonio, Texas, USA", lat: 29.4258, lon: -98.4861 },
        { name: "Kingston, Jamaica", lat: 17.9970, lon: -76.7936 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Video game consoles take off",
      events: [
        ["🎮", "The Sega Genesis launches in North America", 1989],
        ["🕹️", "The Nintendo 64 launches in North America", 1996],
        ["💿", "The PlayStation 2 launches in North America", 2000],
        ["🟢", "The Xbox 360 launches in North America", 2005],
        ["🎾", "The Nintendo Wii launches in North America", 2006]
      ],
      explain: "The Sega Genesis launched in North America on August 14, 1989 (Sega; GamesBeat). The Nintendo 64 launched in North America on September 29, 1996 (Nintendo; Wikipedia). The PlayStation 2 launched in North America on October 26, 2000 (Sony; Wikipedia). The Xbox 360 launched in North America on November 22, 2005 (Microsoft; Wikipedia). The Nintendo Wii launched in North America on November 19, 2006 (Nintendo; Wikipedia)."
    },
    sports: [
      {
        type: "mc",
        visual: "🏈",
        q: "Which wide receiver, famous for spectacular one-handed catches, was drafted by the Minnesota Vikings out of LSU in 2020?",
        options: [
          "Ja'Marr Chase",
          "Justin Jefferson",
          "CeeDee Lamb",
          "Amon-Ra St. Brown"
        ],
        a: 1,
        explain: "Justin Jefferson was drafted by the Minnesota Vikings with the 22nd overall pick in the 2020 NFL Draft out of LSU. He is famous for spectacular one-handed catches, including a 2022 grab against the Buffalo Bills that was named the NFL Play of the Year (Minnesota Vikings; NFL.com; Wikipedia)."
      },
      {
        type: "match",
        kind: "actor",
        visual: "📺",
        q: "Match each star to their breakout Disney Channel show or movie.",
        left: [
          "Zac Efron",
          "Selena Gomez",
          "Hilary Duff",
          "Dylan & Cole Sprouse"
        ],
        right: [
          "Lizzie McGuire",
          "The Suite Life of Zack & Cody",
          "High School Musical",
          "Wizards of Waverly Place"
        ],
        pairs: [2, 3, 0, 1],
        hint: HINT_MATCH,
        explain: "Zac Efron starred in High School Musical (2006), Selena Gomez starred in Wizards of Waverly Place (2007–2012), Hilary Duff starred in Lizzie McGuire (2001–2004), and Dylan and Cole Sprouse starred in The Suite Life of Zack & Cody (2005–2008) (Disney Channel; Wikipedia)."
      },
      {
        type: "reveal",
        kind: "singer",
        visual: "🎤",
        prompt: "Name this singer from his career clues.",
        clues: [
          "Broke through in the late 1990s with R&B hits like \"Nice & Slow\" and \"You Make Me Wanna.\"",
          "His 2004 album Confessions produced the No. 1 hits \"Yeah!\", \"Burn,\" and \"Confessions Part II.\"",
          "Headlined the Super Bowl LVIII halftime show in Las Vegas in 2024."
        ],
        answer: "Usher",
        accept: [
          "Usher",
          "Usher Raymond",
          "Usher Raymond IV",
          "Usher Raymond 4",
          "Usher IV",
          "Usher Raymond IV",
          "Usher Ramond",
          "Usher Raymund",
          "Usher Raymond Iv"
        ],
        exactOnly: [],
        wrong: [
          "justin bieber",
          "chris brown",
          "trey songz",
          "the weeknd",
          "usher's son",
          "usher raymond v",
          "raymond"
        ],
        explain: "Usher broke through in the late 1990s with R&B hits including \"You Make Me Wanna...\" and \"Nice & Slow.\" His 2004 album Confessions produced the Billboard Hot 100 No. 1 hits \"Yeah!\", \"Burn,\" and \"Confessions Part II.\" He headlined the Super Bowl LVIII halftime show in Las Vegas in 2024 (Billboard; Recording Academy; NFL; Wikipedia)."
      }
    ],
    anagram: {
      letters: "BREATH",
      valid: [
        "bather", "bertha", "breath",
        "barth", "bathe", "berta", "berth", "brahe", "earth", "haber", "harte", "hater", "heart", "herat", "rathe", "rehab",
        "abet", "baht", "bare", "bart", "bate", "bath", "bear", "beat", "bert", "beta", "beth", "brae", "brat", "bret", "hare", "hart", "hate", "hear", "heat", "hera", "herb", "rate", "rath", "reba", "rhea", "rhet", "tahr", "tare", "tear", "thar", "thea",
        "abe", "abr", "arb", "are", "art", "ate", "bah", "bar", "bat", "bet", "bht", "bra", "ear", "eat", "era", "ert", "eta", "hab", "hae", "hat", "heb", "her", "rae", "rah", "rat", "rte", "tab", "tar", "tba", "tea", "the"
      ],
      common: [
        "breath", "bather", "bertha",
        "bathe", "berth", "earth", "hater", "heart", "rehab",
        "bath", "bear", "beat", "beta", "brat", "hare", "hart", "hate", "hear", "heat", "herb", "rate", "tear", "tare",
        "are", "art", "ate", "bar", "bat", "bet", "bra", "ear", "eat", "era", "hat", "her", "rat", "tab", "tea", "the"
      ]
    }
  };

  const es = {
    worldRush: {
      pins: [
        { name: "El Álamo, San Antonio, Texas, EE. UU." },
        { name: "Kingston, Jamaica" }
      ]
    },
    history: {
      theme: "Despegan las consolas de videojuegos",
      events: [
        [null, "Sale a la venta la Sega Genesis en Norteamérica", null],
        [null, "Sale a la venta la Nintendo 64 en Norteamérica", null],
        [null, "Sale a la venta la PlayStation 2 en Norteamérica", null],
        [null, "Sale a la venta la Xbox 360 en Norteamérica", null],
        [null, "Sale a la venta la Nintendo Wii en Norteamérica", null]
      ],
      explain: "La Sega Genesis salió a la venta en Norteamérica el 14 de agosto de 1989 (Sega; GamesBeat). La Nintendo 64 salió a la venta en Norteamérica el 29 de septiembre de 1996 (Nintendo; Wikipedia). La PlayStation 2 salió a la venta en Norteamérica el 26 de octubre de 2000 (Sony; Wikipedia). La Xbox 360 salió a la venta en Norteamérica el 22 de noviembre de 2005 (Microsoft; Wikipedia). La Nintendo Wii salió a la venta en Norteamérica el 19 de noviembre de 2006 (Nintendo; Wikipedia)."
    },
    sports: [
      {
        q: "¿Qué receptor abierto, famoso por sus atrapadas espectaculares con una mano, fue seleccionado por los Minnesota Vikings procedente de LSU en 2020?",
        options: [
          "Ja'Marr Chase",
          "Justin Jefferson",
          "CeeDee Lamb",
          "Amon-Ra St. Brown"
        ],
        explain: "Justin Jefferson fue seleccionado por los Minnesota Vikings con la elección 22 del draft de la NFL de 2020, procedente de LSU. Es famoso por atrapadas espectaculares con una mano, incluida una de 2022 contra los Buffalo Bills que fue nombrada la jugada del año de la NFL (Minnesota Vikings; NFL.com; Wikipedia)."
      },
      {
        q: "Relaciona a cada estrella con su serie o película revelación de Disney Channel.",
        left: [
          "Zac Efron",
          "Selena Gomez",
          "Hilary Duff",
          "Dylan y Cole Sprouse"
        ],
        right: [
          "Lizzie McGuire",
          "The Suite Life of Zack & Cody",
          "High School Musical",
          "Wizards of Waverly Place"
        ],
        hint: HINT_MATCH,
        explain: "Zac Efron protagonizó High School Musical (2006), Selena Gomez protagonizó Wizards of Waverly Place (Los hechiceros de Waverly Place, 2007–2012), Hilary Duff protagonizó Lizzie McGuire (2001–2004) y Dylan y Cole Sprouse protagonizaron The Suite Life of Zack & Cody (Zack y Cody: Gemelos en acción, 2005–2008) (Disney Channel; Wikipedia)."
      },
      {
        prompt: "Identifica a este cantante por las pistas de su carrera.",
        clues: [
          "Triunfó a finales de los años 90 con éxitos de R&B como \"Nice & Slow\" y \"You Make Me Wanna.\"",
          "Su álbum Confessions, de 2004, produjo los éxitos número 1 \"Yeah!\", \"Burn\" y \"Confessions Part II.\"",
          "Encabezó el espectáculo de medio tiempo del Super Bowl LVIII en Las Vegas en 2024."
        ],
        explain: "Usher triunfó a finales de los años 90 con éxitos de R&B como \"You Make Me Wanna...\" y \"Nice & Slow\". Su álbum Confessions, de 2004, produjo los éxitos número 1 del Billboard Hot 100 \"Yeah!\", \"Burn\" y \"Confessions Part II\". Encabezó el espectáculo de medio tiempo del Super Bowl LVIII en Las Vegas en 2024 (Billboard; Academia de la Grabación; NFL; Wikipedia)."
      }
    ]
  };

  const think = {
    pts: 250,
    q: "What goes up and down but never moves?",
    answers: [
      "stairs",
      "a stairs",
      "the stairs",
      "stair",
      "a stair",
      "staircase",
      "a staircase",
      "the staircase",
      "stairway",
      "a stairway",
      "the stairway",
      "staircases",
      "stairways",
      "steps",
      "a step",
      "the steps"
    ],
    aliases: [
      "flight of stairs",
      "a flight of stairs",
      "stair case",
      "stair way"
    ],
    wrong: [
      "elevator",
      "an elevator",
      "escalator",
      "an escalator",
      "temperature",
      "the temperature",
      "age",
      "your age",
      "smoke",
      "the sun",
      "a mountain",
      "prices"
    ],
    explain: "Stairs. You can go up and down them, but the stairs themselves never move."
  };
  const thinkEs = {
    q: "¿Qué sube y baja, pero nunca se mueve?",
    answers: [
      "escaleras",
      "las escaleras",
      "una escalera",
      "escalera",
      "la escalera",
      "escalinata",
      "una escalinata",
      "la escalinata",
      "escaleras de la casa",
      "stairs",
      "staircase",
      "a staircase",
      "stairway"
    ],
    aliases: [
      "escalones",
      "los escalones",
      "un escalon",
      "escalón"
    ],
    wrong: [
      "ascensor",
      "un ascensor",
      "elevador",
      "un elevador",
      "escalera mecanica",
      "escalera mecánica",
      "temperatura",
      "la temperatura",
      "edad",
      "el sol",
      "humo"
    ],
    explain: "Las escaleras. Puedes subirlas y bajarlas, pero las escaleras mismas nunca se mueven."
  };

  root.DRAFT_DEC22 = { day: "2026-12-22", approved: false, en: en, es: es, think: think, thinkEs: thinkEs };
})(typeof window !== "undefined" ? window : globalThis);

/* Tuesday 2026-12-29 draft for Luke. Not approved yet.
   Loaded by index.html and admin.html. Live play reads the pinned set in content.js.
   ?preview=2026-12-29 and admin.html overlay this same draft set.
   Monday 2026-12-28 and every earlier date stay on the live schedule.
   Word Nerd is Word Bridge. Think Fast is City Street alone, 1,000, with no riddle. */
(function (root) {
  "use strict";
  const HINT_MULTI = {
    en: "Tap every character that fits, then tap Submit.",
    es: "Toca a cada personaje que corresponda y luego toca Enviar."
  };
  const HINT_MATCH = {
    en: "Tap a song, then the artist who made it famous, to pair them.",
    es: "Toca una canción y luego al artista que la hizo famosa para emparejarlos."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "the Liberty Bell, Philadelphia, Pennsylvania, USA", lat: 39.94944, lon: -75.15028 },
        { name: "Bran Castle, Transylvania, Romania", lat: 45.51500, lon: 25.36722 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Landmark moments in politics",
      events: [
        ["⛓️", "The 13th Amendment is ratified, abolishing slavery in the United States", 1865],
        ["🤝", "Leaders of the United States, Britain, and the Soviet Union meet at the Yalta Conference", 1945],
        ["🗳️", "The Voting Rights Act is signed into law in the United States", 1965],
        ["📦", "NAFTA takes effect between the United States, Canada, and Mexico", 1994],
        ["🌍", "Countries adopt the Paris Agreement on climate change", 2015]
      ],
      explain: "The 13th Amendment, abolishing slavery in the United States, was ratified on December 6, 1865 (National Archives; U.S. Senate). The Yalta Conference brought together Franklin Roosevelt, Winston Churchill, and Joseph Stalin from February 4 to 11, 1945 (U.S. Office of the Historian; Wikipedia). President Lyndon Johnson signed the Voting Rights Act on August 6, 1965 (National Archives; U.S. Department of Justice). NAFTA took effect on January 1, 1994 (Office of the United States Trade Representative; Wikipedia). The Paris Agreement was adopted on December 12, 2015, at COP21 (UNFCCC; Wikipedia)."
    },
    sports: [
      {
        type: "mc",
        q: "Which coach, nicknamed the 'Zen Master,' won a record 11 NBA championships as head coach of the Chicago Bulls and Los Angeles Lakers?",
        options: [
          "Gregg Popovich",
          "Phil Jackson",
          "Pat Riley",
          "Steve Kerr"
        ],
        a: 1,
        explain: "Phil Jackson, nicknamed the Zen Master, won six NBA championships as head coach of the Chicago Bulls and five more with the Los Angeles Lakers, a record 11 titles as a head coach (NBA.com; Basketball-Reference; Wikipedia)."
      },
      {
        type: "multi",
        kind: "celebrity",
        q: "Which of these characters are main characters on Friends?",
        options: [
          "Ted Mosby",
          "Phoebe Buffay",
          "George Costanza",
          "Michael Scott",
          "Joey Tribbiani",
          "Elaine Benes",
          "Rachel Green",
          "Cosmo Kramer"
        ],
        answers: [1, 4, 6],
        hint: HINT_MULTI,
        explain: "Phoebe Buffay, Joey Tribbiani, and Rachel Green are main characters on Friends. Ted Mosby is from How I Met Your Mother, Michael Scott is from The Office, and George Costanza, Elaine Benes, and Cosmo Kramer are from Seinfeld (NBC; Wikipedia)."
      },
      {
        type: "match",
        kind: "singer",
        q: "Match each song to the artist who made it famous.",
        left: [
          "Purple Haze",
          "Girls Just Want to Have Fun",
          "Stairway to Heaven",
          "Sk8er Boi"
        ],
        right: [
          "Led Zeppelin",
          "Avril Lavigne",
          "Jimi Hendrix",
          "Cyndi Lauper"
        ],
        pairs: [2, 3, 0, 1],
        hint: HINT_MATCH,
        explain: "Jimi Hendrix made \"Purple Haze\" famous in 1967. Cyndi Lauper made \"Girls Just Want to Have Fun\" famous in 1983. Led Zeppelin made \"Stairway to Heaven\" famous in 1971. Avril Lavigne made \"Sk8er Boi\" famous in 2002 (official artist catalogs; Wikipedia)."
      }
    ],
    wordBridge: [
      ["COB", "SITE", "WEB"],
      ["BEACH", "RUNNER", "FRONT"],
      ["COLOR", "FOLD", "BLIND"],
      ["MOUTH", "CLOTH", "WASH"],
      ["MULTI", "SAVER", "SCREEN"],
      ["HENCE", "COMING", "FORTH"]
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "la Campana de la Libertad, Filadelfia, Pensilvania, EE. UU." },
        { name: "el Castillo de Bran, Transilvania, Rumania" }
      ]
    },
    history: {
      theme: "Momentos clave de la política",
      events: [
        [null, "Se ratifica la 13.ª Enmienda, que abolió la esclavitud en Estados Unidos", null],
        [null, "Los líderes de Estados Unidos, Gran Bretaña y la Unión Soviética se reúnen en la Conferencia de Yalta", null],
        [null, "Se firma la Ley de Derecho al Voto en Estados Unidos", null],
        [null, "Entra en vigor el TLCAN entre Estados Unidos, Canadá y México", null],
        [null, "Los países adoptan el Acuerdo de París sobre el cambio climático", null]
      ],
      explain: "La 13.ª Enmienda, que abolió la esclavitud en Estados Unidos, se ratificó el 6 de diciembre de 1865 (Archivos Nacionales; Senado de EE. UU.). La Conferencia de Yalta reunió a Franklin Roosevelt, Winston Churchill y Joseph Stalin del 4 al 11 de febrero de 1945 (Oficina del Historiador de EE. UU.; Wikipedia). El presidente Lyndon Johnson firmó la Ley de Derecho al Voto el 6 de agosto de 1965 (Archivos Nacionales; Departamento de Justicia de EE. UU.). El TLCAN entró en vigor el 1 de enero de 1994 (Oficina del Representante Comercial de EE. UU.; Wikipedia). El Acuerdo de París se adoptó el 12 de diciembre de 2015 en la COP21 (CMNUCC; Wikipedia)."
    },
    sports: [
      {
        q: "¿Qué entrenador, apodado el 'Maestro Zen', ganó un récord de 11 campeonatos de la NBA como entrenador en jefe de los Chicago Bulls y Los Angeles Lakers?",
        options: [
          "Gregg Popovich",
          "Phil Jackson",
          "Pat Riley",
          "Steve Kerr"
        ],
        explain: "Phil Jackson, apodado el Maestro Zen, ganó seis campeonatos de la NBA como entrenador en jefe de los Chicago Bulls y cinco más con Los Angeles Lakers, un récord de 11 títulos como entrenador en jefe (NBA.com; Basketball-Reference; Wikipedia)."
      },
      {
        q: "¿Cuáles de estos personajes son personajes principales de Friends?",
        options: [
          "Ted Mosby",
          "Phoebe Buffay",
          "George Costanza",
          "Michael Scott",
          "Joey Tribbiani",
          "Elaine Benes",
          "Rachel Green",
          "Cosmo Kramer"
        ],
        hint: HINT_MULTI,
        explain: "Phoebe Buffay, Joey Tribbiani y Rachel Green son personajes principales de Friends. Ted Mosby es de How I Met Your Mother (Cómo conocí a vuestra madre), Michael Scott es de The Office (La oficina), y George Costanza, Elaine Benes y Cosmo Kramer son de Seinfeld (NBC; Wikipedia)."
      },
      {
        q: "Relaciona cada canción con el artista que la hizo famosa.",
        left: [
          "Purple Haze",
          "Girls Just Want to Have Fun",
          "Stairway to Heaven",
          "Sk8er Boi"
        ],
        right: [
          "Led Zeppelin",
          "Avril Lavigne",
          "Jimi Hendrix",
          "Cyndi Lauper"
        ],
        hint: HINT_MATCH,
        explain: "Jimi Hendrix hizo famosa \"Purple Haze\" en 1967. Cyndi Lauper hizo famosa \"Girls Just Want to Have Fun\" en 1983. Led Zeppelin hizo famosa \"Stairway to Heaven\" en 1971. Avril Lavigne hizo famosa \"Sk8er Boi\" en 2002 (catálogos oficiales de los artistas; Wikipedia)."
      }
    ],
    wordBridge: [
      ["COB", "SITE", "WEB"],
      ["BEACH", "RUNNER", "FRONT"],
      ["COLOR", "FOLD", "BLIND"],
      ["MOUTH", "CLOTH", "WASH"],
      ["MULTI", "SAVER", "SCREEN"],
      ["HENCE", "COMING", "FORTH"]
    ]
  };

  root.DRAFT_DEC29 = { day: "2026-12-29", approved: false, en: en, es: es };
})(typeof window !== "undefined" ? window : globalThis);

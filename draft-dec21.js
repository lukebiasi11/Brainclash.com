/* DRAFT preview for Monday 2026-12-21. Not approved by Luke.
   Loaded by index.html and admin.html. Live play (no ?preview=2026-12-21) never reads this file's
   questions: app.js and think-riddle.js apply them only for the Monday preview link, and on admin.html.
   Sunday 2026-12-20 and every other date stay on the live schedule. */
(function (root) {
  "use strict";
  const HINT_ORDER = {
    en: "Drag the items into order, earliest at the top.",
    es: "Arrastra los elementos en orden, el más antiguo arriba."
  };
  const HINT_MATCH = {
    en: "Tap a band, then their song, to pair them.",
    es: "Toca una banda y luego su canción para emparejarlas."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "Grand Palace, Bangkok, Thailand", lat: 13.7501, lon: 100.492 },
        { name: "Oslo, Norway", lat: 59.91, lon: 10.75 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Wars from Korea to Ukraine",
      events: [
        ["🕊️", "An armistice is signed, ending active fighting in the Korean War", 1953],
        ["🎖️", "The Tet Offensive begins during the Vietnam War", 1968],
        ["🏜️", "Operation Desert Storm begins in the Gulf War", 1991],
        ["🏔️", "U.S.-led forces invade Afghanistan after the September 11 attacks", 2001],
        ["🛡️", "Russia launches a full-scale invasion of Ukraine", 2022]
      ],
      explain: "The Korean War armistice was signed at Panmunjom on July 27, 1953, ending active fighting (U.S. Department of Defense, Defense Casualty Analysis System; U.S. Army Center of Military History). The Tet Offensive began on January 30, 1968, during the Vietnam War (U.S. Army Center of Military History; Wikipedia). Operation Desert Storm began on January 17, 1991, with the air campaign of the Gulf War (U.S. Department of Defense; U.S. Army Center of Military History). U.S.-led forces invaded Afghanistan on October 7, 2001, after the September 11 attacks (U.S. Department of Defense; Congressional Research Service via Wikipedia). Russia launched a full-scale invasion of Ukraine on February 24, 2022 (Wikipedia timeline of the invasion; contemporary reports)."
    },
    sports: [
      {
        type: "order",
        kind: "celebrity",
        visual: "🏆",
        pairScoring: true,
        q: "Starting in 2019, put these consecutive NBA champions in order from earliest to most recent.",
        items: [
          "Toronto Raptors",
          "Los Angeles Lakers",
          "Milwaukee Bucks",
          "Golden State Warriors",
          "Denver Nuggets"
        ],
        hint: HINT_ORDER,
        explain: "The consecutive NBA champions from 2019 through 2023 are the Toronto Raptors (2019), Los Angeles Lakers (2020), Milwaukee Bucks (2021), Golden State Warriors (2022), and Denver Nuggets (2023) (NBA.com list of champions)."
      },
      {
        type: "reveal",
        kind: "actor",
        visual: "🎬",
        prompt: "Name this actor from his career clues.",
        clues: [
          "He played Red, a longtime inmate, in The Shawshank Redemption.",
          "He played Lucius Fox in Christopher Nolan's Batman films.",
          "His famous deep voice is known from narrating March of the Penguins and from his unmistakable voiceover work."
        ],
        answer: "Morgan Freeman",
        accept: [
          "Morgan Freeman",
          "Freeman",
          "Morgan",
          "Morgan Freman",
          "Morgan Freemen",
          "Morgan Freemann",
          "Morgen Freeman"
        ],
        exactOnly: ["Morgan"],
        wrong: [
          "denzel washington",
          "samuel l jackson",
          "samuel jackson",
          "forest whitaker",
          "morgan freeman's son",
          "james earl jones",
          "morgan freeman jr"
        ],
        explain: "Morgan Freeman played Red in The Shawshank Redemption (1994) and Lucius Fox in Christopher Nolan's Batman films, and his deep voice is famous from narrating March of the Penguins and other voiceover work (Wikipedia)."
      },
      {
        type: "match",
        kind: "singer",
        visual: "🎵",
        q: "Match each band to their hit song.",
        left: [
          "Imagine Dragons",
          "Twenty One Pilots",
          "Panic! at the Disco",
          "Blink-182",
          "Green Day"
        ],
        right: [
          "Boulevard of Broken Dreams",
          "Believer",
          "All the Small Things",
          "High Hopes",
          "Stressed Out"
        ],
        pairs: [1, 4, 3, 2, 0],
        hint: HINT_MATCH,
        explain: "Imagine Dragons' \"Believer\" came out in 2017, Twenty One Pilots' \"Stressed Out\" in 2015, Panic! at the Disco's \"High Hopes\" in 2018, Blink-182's \"All the Small Things\" in 1999, and Green Day's \"Boulevard of Broken Dreams\" in 2004 (Billboard; Wikipedia)."
      }
    ],
    oddOneOut: [
      {
        words: ["Austria", "Liechtenstein", "Slovenia", "Italy"],
        odd: 2,
        prompt: "Which of these countries does NOT border Switzerland?",
        why: "Slovenia does not border Switzerland; Austria, Liechtenstein and Italy do, along with France and Germany (Swiss Federal Department of Foreign Affairs; swisstopo)"
      },
      {
        words: ["Finland", "Sweden", "Austria", "Norway"],
        odd: 2,
        prompt: "Which of these countries is NOT a member of NATO?",
        why: "Austria is not in NATO; Finland joined in 2023, Sweden in 2024, and Norway was a founding member in 1949 (NATO)"
      },
      {
        words: ["Calliope", "Clio", "Athena", "Terpsichore"],
        odd: 2,
        prompt: "Which of these is NOT one of the nine Muses?",
        why: "Athena is a goddess, not a Muse; Calliope, Clio and Terpsichore are three of the nine Muses"
      },
      {
        words: ["Finland", "Portugal", "Denmark", "Greece"],
        odd: 2,
        prompt: "Which of these European Union countries does NOT use the euro?",
        why: "Denmark kept the krone under a euro opt-out; Finland, Portugal and Greece use the euro (European Commission; European Central Bank)"
      },
      {
        words: ["Optic", "Vagus", "Sciatic", "Trigeminal"],
        odd: 2,
        prompt: "Which of these is NOT a cranial nerve?",
        why: "The sciatic nerve leaves the lower spine; the optic, vagus and trigeminal nerves are cranial nerves"
      },
      {
        words: ["Psycho", "Vertigo", "Chinatown", "North by Northwest"],
        odd: 2,
        prompt: "Which of these films was NOT directed by Alfred Hitchcock?",
        why: "Chinatown was directed by Roman Polanski; Psycho, Vertigo and North by Northwest were directed by Alfred Hitchcock"
      },
      {
        words: ["China", "United Kingdom", "Germany", "France"],
        odd: 2,
        prompt: "Which of these countries is NOT a permanent member of the UN Security Council?",
        why: "Germany is not a permanent member; China, the United Kingdom and France are, along with Russia and the United States (United Nations)"
      },
      {
        words: ["Vitamin A", "Vitamin D", "Vitamin C", "Vitamin E"],
        odd: 2,
        prompt: "Which of these is NOT a fat-soluble vitamin?",
        why: "Vitamin C dissolves in water; vitamins A, D and E are fat-soluble, as is vitamin K (NIH Office of Dietary Supplements)"
      }
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "Gran Palacio, Bangkok, Tailandia" },
        { name: "Oslo, Noruega" }
      ]
    },
    history: {
      theme: "Guerras desde Corea hasta Ucrania",
      events: [
        [null, "Se firma un armisticio que pone fin a los combates activos de la guerra de Corea", null],
        [null, "Comienza la ofensiva del Tet durante la guerra de Vietnam", null],
        [null, "Comienza la Operación Tormenta del Desierto en la guerra del Golfo", null],
        [null, "Fuerzas lideradas por EE. UU. invaden Afganistán tras los atentados del 11 de septiembre", null],
        [null, "Rusia lanza una invasión a gran escala de Ucrania", null]
      ],
      explain: "El armisticio de la guerra de Corea se firmó en Panmunjom el 27 de julio de 1953 y puso fin a los combates activos (Departamento de Defensa de EE. UU.; Centro de Historia Militar del Ejército de EE. UU.). La ofensiva del Tet comenzó el 30 de enero de 1968, durante la guerra de Vietnam (Centro de Historia Militar del Ejército de EE. UU.; Wikipedia). La Operación Tormenta del Desierto comenzó el 17 de enero de 1991 con la campaña aérea de la guerra del Golfo (Departamento de Defensa de EE. UU.; Centro de Historia Militar del Ejército de EE. UU.). Fuerzas lideradas por EE. UU. invadieron Afganistán el 7 de octubre de 2001, tras los atentados del 11 de septiembre (Departamento de Defensa de EE. UU.; Servicio de Investigación del Congreso, vía Wikipedia). Rusia lanzó una invasión a gran escala de Ucrania el 24 de febrero de 2022 (cronología de Wikipedia; crónicas contemporáneas)."
    },
    sports: [
      {
        q: "A partir de 2019, ordena a estos campeones consecutivos de la NBA del más antiguo al más reciente.",
        items: [
          "Toronto Raptors",
          "Los Angeles Lakers",
          "Milwaukee Bucks",
          "Golden State Warriors",
          "Denver Nuggets"
        ],
        hint: HINT_ORDER,
        explain: "Los campeones consecutivos de la NBA de 2019 a 2023 son los Toronto Raptors (2019), Los Angeles Lakers (2020), Milwaukee Bucks (2021), Golden State Warriors (2022) y Denver Nuggets (2023) (lista de campeones de NBA.com)."
      },
      {
        prompt: "Identifica a este actor por las pistas de su carrera.",
        clues: [
          "Interpretó a Red, un preso de muchos años, en The Shawshank Redemption (Cadena perpetua).",
          "Interpretó a Lucius Fox en las películas de Batman de Christopher Nolan.",
          "Su famosa voz grave se conoce por narrar La marcha de los pingüinos y por su inconfundible trabajo de voz en off."
        ],
        explain: "Morgan Freeman interpretó a Red en The Shawshank Redemption (Cadena perpetua, 1994) y a Lucius Fox en las películas de Batman de Christopher Nolan, y su voz grave es famosa por narrar La marcha de los pingüinos y otros trabajos de voz en off (Wikipedia)."
      },
      {
        q: "Relaciona a cada banda con su éxito.",
        left: [
          "Imagine Dragons",
          "Twenty One Pilots",
          "Panic! at the Disco",
          "Blink-182",
          "Green Day"
        ],
        right: [
          "Boulevard of Broken Dreams",
          "Believer",
          "All the Small Things",
          "High Hopes",
          "Stressed Out"
        ],
        hint: HINT_MATCH,
        explain: "\"Believer\", de Imagine Dragons, salió en 2017; \"Stressed Out\", de Twenty One Pilots, en 2015; \"High Hopes\", de Panic! at the Disco, en 2018; \"All the Small Things\", de Blink-182, en 1999; y \"Boulevard of Broken Dreams\", de Green Day, en 2004 (Billboard; Wikipedia)."
      }
    ],
    oddOneOut: [
      {
        words: ["Austria", "Liechtenstein", "Eslovenia", "Italia"],
        odd: 2,
        prompt: "¿Cuál de estos países NO tiene frontera con Suiza?",
        why: "Eslovenia no limita con Suiza; Austria, Liechtenstein e Italia sí, junto con Francia y Alemania (Departamento Federal de Asuntos Exteriores de Suiza; swisstopo)"
      },
      {
        words: ["Finlandia", "Suecia", "Austria", "Noruega"],
        odd: 2,
        prompt: "¿Cuál de estos países NO es miembro de la OTAN?",
        why: "Austria no está en la OTAN; Finlandia ingresó en 2023, Suecia en 2024 y Noruega fue miembro fundador en 1949 (OTAN)"
      },
      {
        words: ["Calíope", "Clío", "Atenea", "Terpsícore"],
        odd: 2,
        prompt: "¿Cuál de estas NO es una de las nueve musas?",
        why: "Atenea es una diosa, no una musa; Calíope, Clío y Terpsícore son tres de las nueve musas"
      },
      {
        words: ["Finlandia", "Portugal", "Dinamarca", "Grecia"],
        odd: 2,
        prompt: "¿Cuál de estos países de la Unión Europea NO usa el euro?",
        why: "Dinamarca conservó la corona por una exclusión del euro; Finlandia, Portugal y Grecia usan el euro (Comisión Europea; Banco Central Europeo)"
      },
      {
        words: ["Óptico", "Vago", "Ciático", "Trigémino"],
        odd: 2,
        prompt: "¿Cuál de estos NO es un nervio craneal?",
        why: "El nervio ciático sale de la parte baja de la columna; el óptico, el vago y el trigémino son nervios craneales"
      },
      {
        words: ["Psicosis", "Vértigo", "Chinatown", "Con la muerte en los talones"],
        odd: 2,
        prompt: "¿Cuál de estas películas NO fue dirigida por Alfred Hitchcock?",
        why: "Chinatown fue dirigida por Roman Polanski; Psicosis, Vértigo y Con la muerte en los talones fueron dirigidas por Alfred Hitchcock"
      },
      {
        words: ["China", "Reino Unido", "Alemania", "Francia"],
        odd: 2,
        prompt: "¿Cuál de estos países NO es miembro permanente del Consejo de Seguridad de la ONU?",
        why: "Alemania no es miembro permanente; China, el Reino Unido y Francia sí lo son, junto con Rusia y Estados Unidos (Naciones Unidas)"
      },
      {
        words: ["Vitamina A", "Vitamina D", "Vitamina C", "Vitamina E"],
        odd: 2,
        prompt: "¿Cuál de estas NO es una vitamina liposoluble?",
        why: "La vitamina C se disuelve en agua; las vitaminas A, D y E son liposolubles, igual que la vitamina K (Oficina de Suplementos Dietéticos de los NIH)"
      }
    ]
  };

  const think = {
    part: "guesstimate",
    pts: 250,
    q: "Guesstimate: How many hearts does an octopus have?",
    answer: 3,
    unit: "hearts",
    min: 0,
    max: 12,
    step: 1,
    start: 0,
    typed: true,
    fullWithinPct: 5,
    zeroAt: 60,
    source: "Smithsonian Ocean",
    explain: "An octopus has three hearts. Two pump blood through the gills, and a third pumps oxygen-rich blood through the rest of the body (Smithsonian Ocean; Smithsonian Magazine)."
  };
  const thinkEs = {
    q: "Estimación: ¿Cuántos corazones tiene un pulpo?",
    unit: "corazones",
    source: "Smithsonian Ocean",
    explain: "Un pulpo tiene tres corazones. Dos bombean sangre por las branquias y un tercero bombea la sangre oxigenada por el resto del cuerpo (Smithsonian Ocean; Smithsonian Magazine)."
  };

  root.DRAFT_DEC21 = { day: "2026-12-21", approved: false, en: en, es: es, think: think, thinkEs: thinkEs };
})(typeof window !== "undefined" ? window : globalThis);

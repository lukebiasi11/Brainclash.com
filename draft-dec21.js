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
        q: "Put these NBA franchises in order of the year each won its first championship, earliest first. Count every title in that franchise's history, including championships won before a move or a name change.",
        items: [
          "Golden State Warriors",
          "Los Angeles Lakers",
          "Milwaukee Bucks",
          "Toronto Raptors",
          "Denver Nuggets"
        ],
        hint: HINT_ORDER,
        explain: "Count each franchise's first title, including earlier cities and names. The Golden State Warriors franchise first won in 1947 as the Philadelphia Warriors. The Los Angeles Lakers franchise first won in 1949 as the Minneapolis Lakers. The Milwaukee Bucks first won in 1971, the Toronto Raptors in 2019, and the Denver Nuggets in 2023 (NBA.com list of champions; NBA.com franchise title counts)."
      },
      {
        type: "reveal",
        kind: "actor",
        visual: "🎬",
        prompt: "Name this actor from his career clues.",
        clues: [
          "Before he was famous, he worked as a dancer in New York and later served as a radar technician in the U.S. Air Force.",
          "He played Red, a longtime inmate, in The Shawshank Redemption, and Lucius Fox in Christopher Nolan's Batman films.",
          "He won the Oscar for Best Supporting Actor for Million Dollar Baby, and his deep voice is famous from narrating films such as March of the Penguins."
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
        explain: "Morgan Freeman worked as a dancer and later as a U.S. Air Force radar technician, played Red in The Shawshank Redemption (1994) and Lucius Fox in Christopher Nolan's Batman films, won the Best Supporting Actor Oscar for Million Dollar Baby (2005), and narrated March of the Penguins (Academy of Motion Picture Arts and Sciences; Wikipedia)."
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
        words: ["Fluorine", "Chlorine", "Bromine", "Sulfur"],
        odd: 3,
        prompt: "Which of these is NOT a halogen?",
        why: "Sulfur is a chalcogen; fluorine, chlorine and bromine are halogens, along with iodine and astatine"
      },
      {
        words: ["Statue of Zeus", "Temple of Artemis", "Parthenon", "Mausoleum at Halicarnassus"],
        odd: 2,
        prompt: "Which of these is NOT one of the Seven Wonders of the Ancient World?",
        why: "The Parthenon is a famous Athenian temple, but it was not one of the Seven Wonders; the Statue of Zeus, the Temple of Artemis and the Mausoleum at Halicarnassus were, along with the Great Pyramid, the Hanging Gardens, the Colossus of Rhodes and the Lighthouse of Alexandria"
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
        words: ["Moonlight", "The Godfather", "No Country for Old Men", "La La Land"],
        odd: 3,
        prompt: "Which of these films did NOT win the Academy Award for Best Picture?",
        why: "La La Land was briefly announced in error, but Moonlight won Best Picture; The Godfather and No Country for Old Men also won (Academy of Motion Picture Arts and Sciences)"
      },
      {
        words: ["Vienna", "Budapest", "Belgrade", "Prague"],
        odd: 3,
        prompt: "Which of these capital cities is NOT on the Danube?",
        why: "Prague is on the Vltava; Vienna, Budapest and Belgrade are on the Danube, as is Bratislava"
      },
      {
        words: ["Malleus", "Incus", "Cochlea", "Stapes"],
        odd: 2,
        prompt: "Which of these is NOT one of the three bones of the middle ear?",
        why: "The cochlea is in the inner ear; the malleus, incus and stapes are the three middle-ear bones"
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
        q: "Ordena estas franquicias de la NBA según el año en que cada una ganó su primer campeonato, de la más antigua a la más reciente. Cuenta todos los títulos de la historia de cada franquicia, incluidos los ganados antes de un traslado o un cambio de nombre.",
        items: [
          "Golden State Warriors",
          "Los Angeles Lakers",
          "Milwaukee Bucks",
          "Toronto Raptors",
          "Denver Nuggets"
        ],
        hint: HINT_ORDER,
        explain: "Cuenta el primer título de cada franquicia, incluidas ciudades y nombres anteriores. La franquicia de los Golden State Warriors ganó por primera vez en 1947 como Philadelphia Warriors. La de los Los Angeles Lakers ganó por primera vez en 1949 como Minneapolis Lakers. Los Milwaukee Bucks ganaron por primera vez en 1971, los Toronto Raptors en 2019 y los Denver Nuggets en 2023 (lista de campeones de NBA.com; recuento de títulos por franquicia de NBA.com)."
      },
      {
        prompt: "Identifica a este actor por las pistas de su carrera.",
        clues: [
          "Antes de ser famoso, trabajó como bailarín en Nueva York y más tarde sirvió como técnico de radar en la Fuerza Aérea de EE. UU.",
          "Interpretó a Red, un preso de muchos años, en The Shawshank Redemption (Cadena perpetua), y a Lucius Fox en las películas de Batman de Christopher Nolan.",
          "Ganó el Óscar a Mejor Actor de Reparto por Million Dollar Baby, y su voz grave es famosa por narrar películas como La marcha de los pingüinos."
        ],
        explain: "Morgan Freeman trabajó como bailarín y más tarde como técnico de radar de la Fuerza Aérea de EE. UU., interpretó a Red en The Shawshank Redemption (1994) y a Lucius Fox en las películas de Batman de Christopher Nolan, ganó el Óscar a Mejor Actor de Reparto por Million Dollar Baby (2005) y narró La marcha de los pingüinos (Academia de Cine; Wikipedia)."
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
        words: ["Flúor", "Cloro", "Bromo", "Azufre"],
        odd: 3,
        prompt: "¿Cuál de estos NO es un halógeno?",
        why: "El azufre es un calcógeno; el flúor, el cloro y el bromo son halógenos, junto con el yodo y el astato"
      },
      {
        words: ["Estatua de Zeus", "Templo de Artemisa", "Partenón", "Mausoleo de Halicarnaso"],
        odd: 2,
        prompt: "¿Cuál de estos NO es una de las siete maravillas del mundo antiguo?",
        why: "El Partenón es un templo famoso de Atenas, pero no fue una de las siete maravillas; la Estatua de Zeus, el Templo de Artemisa y el Mausoleo de Halicarnaso sí lo fueron, junto con la Gran Pirámide, los Jardines Colgantes, el Coloso de Rodas y el Faro de Alejandría"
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
        words: ["Moonlight", "El Padrino", "No es país para viejos", "La La Land"],
        odd: 3,
        prompt: "¿Cuál de estas películas NO ganó el Óscar a Mejor Película?",
        why: "La La Land se anunció por error un momento, pero Moonlight ganó el Óscar a Mejor Película; El Padrino y No es país para viejos también lo ganaron (Academia de Cine)"
      },
      {
        words: ["Viena", "Budapest", "Belgrado", "Praga"],
        odd: 3,
        prompt: "¿Cuál de estas capitales NO está a orillas del Danubio?",
        why: "Praga está a orillas del Moldava; Viena, Budapest y Belgrado están a orillas del Danubio, igual que Bratislava"
      },
      {
        words: ["Martillo", "Yunque", "Cóclea", "Estribo"],
        odd: 2,
        prompt: "¿Cuál de estos NO es uno de los tres huesos del oído medio?",
        why: "La cóclea está en el oído interno; el martillo, el yunque y el estribo son los tres huesos del oído medio"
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

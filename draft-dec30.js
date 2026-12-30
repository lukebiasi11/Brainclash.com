/* Wednesday 2026-12-30 locked by Luke. The live schedule in content.js is the source of truth.
   This file still matches that locked set on ?preview=2026-12-30 and admin.html.
   Tuesday 2026-12-29 and every earlier date stay on the live schedule.
   Word Nerd is Clusters. Think Fast is Rule Breaker alone, 1,000, with no riddle. */
(function (root) {
  "use strict";

  const HINT_MULTI = {
    en: "You can select more than one. Tap every actor that fits, then tap Submit.",
    es: "Puedes elegir más de uno. Toca a cada actor que corresponda y luego toca Enviar."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "Lake Como, Lombardy, Italy", lat: 46, lon: 9.26667 },
        { name: "Tikal, the ancient Maya city in Guatemala", lat: 17.22194, lon: -89.62361 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Famous books",
      show: [1, 4, 2, 0, 3],
      events: [
        ["🏝️", "Robert Louis Stevenson's Treasure Island is first published as a book", 1883],
        ["🌿", "Frances Hodgson Burnett's The Secret Garden is first published as a book", 1911],
        ["🐵", "The first Curious George book, by H. A. Rey and Margret Rey, is published", 1941],
        ["🍳", "Dr. Seuss's Green Eggs and Ham is published", 1960],
        ["🔐", "Dan Brown's The Da Vinci Code is published", 2003]
      ],
      explain: "Treasure Island was first published as a book in 1883, after appearing as a serial (Wikipedia). The Secret Garden was first published as a book in 1911 (Wikipedia). The first Curious George book, by H. A. Rey and Margret Rey, was published in 1941 (Wikipedia). Green Eggs and Ham was published in 1960 (Wikipedia). The Da Vinci Code was published in 2003 (Wikipedia)."
    },
    sports: [
      {
        type: "text",
        q: "What two-word nickname is given to the NCAA's annual college basketball tournament, when fans fill out brackets?",
        answers: ["march madness", "marchmadness", "the march madness"],
        aliases: ["march madnes", "march madess", "march madnness", "marc madness", "march madnss"],
        wrong: ["final four", "sweet sixteen", "ncaa tournament", "the big dance", "elite eight"],
        explain: "March Madness is the nickname for the NCAA Division I men's college basketball tournament, when fans fill out brackets. The women's tournament is also often called March Madness (NCAA; Wikipedia)."
      },
      {
        type: "multi",
        kind: "celebrity",
        q: "Which of these actors appeared in the 2019 movie Knives Out?",
        options: ["Chris Evans", "Ryan Reynolds", "Jamie Lee Curtis", "Channing Tatum", "Ana de Armas", "Anna Kendrick"],
        answers: [0, 2, 4],
        hint: HINT_MULTI,
        explain: "Chris Evans played Ransom Drysdale, Jamie Lee Curtis played Linda Drysdale, and Ana de Armas played Marta Cabrera in Knives Out (2019). Ryan Reynolds, Channing Tatum, and Anna Kendrick did not appear in that film (Lionsgate; Wikipedia)."
      },
      {
        type: "reveal",
        kind: "singer",
        prompt: "Name this musician from his career clues.",
        clues: [
          "He helped pioneer soul music by combining gospel, blues, and jazz.",
          "He lost his sight as a child and became known for wearing dark sunglasses.",
          "His hits include \"Hit the Road Jack\" and \"Georgia on My Mind.\""
        ],
        answer: "Ray Charles",
        accept: ["Ray Charles", "Ray Charles Robinson", "Ray", "Charles", "Ray Charlse", "Ray Charle", "Ray Charls"],
        exactOnly: ["Ray", "Charles"],
        wrong: ["ray charles jr", "stevie wonder", "sam cooke", "james brown", "aretha franklin", "hit the road jack", "georgia on my mind"],
        explain: "Ray Charles, born Ray Charles Robinson, lost his sight as a child, became known for wearing dark sunglasses, and helped pioneer soul music by combining gospel, blues, and jazz. His hits include \"Hit the Road Jack\" and \"Georgia on My Mind\" (Ray Charles official site; Billboard; Wikipedia)."
      }
    ],
    connections: {
      order: ["SPOKE", "WISH", "METAL", "CHAT", "SADDLE", "CHEEK", "PATCH", "SPEAK", "BRAKE", "JAW", "FRAME", "TALK"],
      groups: [
        { name: "Add BONE to the end", words: ["CHEEK", "JAW", "WISH"], pts: 250 },
        { name: "Add WORK to the end", words: ["PATCH", "FRAME", "METAL"], pts: 250 },
        { name: "Parts of a bicycle", words: ["SADDLE", "BRAKE", "SPOKE"], pts: 250 },
        { name: "Ways to talk", words: ["TALK", "CHAT", "SPEAK"], pts: 250 }
      ]
    }
  };

  const es = {
    worldRush: {
      pins: [
        { name: "el lago de Como, Lombardía, Italia" },
        { name: "Tikal, la antigua ciudad maya en Guatemala" }
      ]
    },
    history: {
      theme: "Libros famosos",
      events: [
        [null, "La isla del tesoro, de Robert Louis Stevenson, se publica por primera vez como libro", null],
        [null, "El jardín secreto, de Frances Hodgson Burnett, se publica por primera vez como libro", null],
        [null, "Se publica el primer libro de Jorge el curioso, de H. A. Rey y Margret Rey", null],
        [null, "Se publica Huevos verdes con jamón, del Dr. Seuss", null],
        [null, "Se publica El código Da Vinci, de Dan Brown", null]
      ],
      explain: "La isla del tesoro se publicó por primera vez como libro en 1883, después de aparecer por entregas (Wikipedia). El jardín secreto se publicó por primera vez como libro en 1911 (Wikipedia). El primer libro de Jorge el curioso, de H. A. Rey y Margret Rey, se publicó en 1941 (Wikipedia). Huevos verdes con jamón se publicó en 1960 (Wikipedia). El código Da Vinci se publicó en 2003 (Wikipedia)."
    },
    sports: [
      {
        q: "¿Qué apodo de dos palabras se le da al torneo anual de baloncesto universitario de la NCAA, cuando los aficionados llenan brackets?",
        answers: ["march madness", "marchmadness", "the march madness"],
        aliases: ["march madnes", "march madess", "marc madness", "march madnss"],
        explain: "March Madness es el apodo del torneo de baloncesto universitario masculino de la División I de la NCAA, cuando los aficionados llenan brackets. El torneo femenino también se suele llamar March Madness (NCAA; Wikipedia)."
      },
      {
        q: "¿Cuáles de estos actores aparecieron en la película Knives Out de 2019?",
        options: ["Chris Evans", "Ryan Reynolds", "Jamie Lee Curtis", "Channing Tatum", "Ana de Armas", "Anna Kendrick"],
        hint: HINT_MULTI,
        explain: "Chris Evans interpretó a Ransom Drysdale, Jamie Lee Curtis a Linda Drysdale y Ana de Armas a Marta Cabrera en Knives Out (2019). Ryan Reynolds, Channing Tatum y Anna Kendrick no aparecieron en esa película (Lionsgate; Wikipedia)."
      },
      {
        prompt: "Nombra a este músico a partir de las pistas de su carrera.",
        clues: [
          "Ayudó a crear la música soul al combinar gospel, blues y jazz.",
          "Perdió la vista de niño y se hizo conocido por usar gafas oscuras.",
          "Entre sus éxitos están \"Hit the Road Jack\" y \"Georgia on My Mind\"."
        ],
        explain: "Ray Charles, nacido Ray Charles Robinson, perdió la vista de niño, se hizo conocido por usar gafas oscuras y ayudó a crear la música soul al combinar gospel, blues y jazz. Entre sus éxitos están \"Hit the Road Jack\" y \"Georgia on My Mind\" (sitio oficial de Ray Charles; Billboard; Wikipedia)."
      }
    ],
    connections: {
      groups: [
        { name: "Añade BONE al final", words: ["CHEEK", "JAW", "WISH"], pts: 250 },
        { name: "Añade WORK al final", words: ["PATCH", "FRAME", "METAL"], pts: 250 },
        { name: "Partes de una bicicleta", words: ["SADDLE", "BRAKE", "SPOKE"], pts: 250 },
        { name: "Formas de hablar", words: ["TALK", "CHAT", "SPEAK"], pts: 250 }
      ]
    }
  };

  root.DRAFT_DEC30 = {
    day: "2026-12-30",
    approved: true,
    en: en,
    es: es
  };
})(typeof window !== "undefined" ? window : globalThis);

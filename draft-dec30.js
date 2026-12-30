/* Wednesday 2026-12-30 draft for Luke. Not fully approved yet.
   Loaded by index.html and admin.html. Live play, ?preview=2026-12-30, and admin.html
   overlay the approved pieces: World Rush, Time Warp, and Spotlight Q3.
   Spotlight Q1, Spotlight Q2, and Word Nerd Clusters are pending replacements.
   Tuesday 2026-12-29 and every earlier date stay on the live schedule.
   Think Fast is Rule Breaker alone, 1,000, with no riddle. */
(function (root) {
  "use strict";

  const q3 = {
    type: "reveal",
    kind: "singer",
    prompt: "Name this musician from his career clues.",
    clues: [
      "He helped pioneer soul music by combining gospel, blues, and jazz.",
      "He lost his sight as a child and became known for wearing dark sunglasses.",
      "His hits include \"Hit the Road Jack\" and \"Georgia on My Mind.\""
    ],
    answer: "Ray Charles",
    accept: [
      "Ray Charles",
      "Ray Charles Robinson",
      "Ray",
      "Charles",
      "Ray Charlse",
      "Ray Charle",
      "Ray Charls"
    ],
    exactOnly: ["Ray", "Charles"],
    wrong: [
      "ray charles jr",
      "stevie wonder",
      "sam cooke",
      "james brown",
      "aretha franklin",
      "hit the road jack",
      "georgia on my mind"
    ],
    explain: "Ray Charles, born Ray Charles Robinson, lost his sight as a child, became known for wearing dark sunglasses, and helped pioneer soul music by combining gospel, blues, and jazz. His hits include \"Hit the Road Jack\" and \"Georgia on My Mind\" (Ray Charles official site; Billboard; Wikipedia)."
  };

  const q3es = {
    prompt: "Nombra a este músico a partir de las pistas de su carrera.",
    clues: [
      "Ayudó a crear la música soul al combinar gospel, blues y jazz.",
      "Perdió la vista de niño y se hizo conocido por usar gafas oscuras.",
      "Entre sus éxitos están \"Hit the Road Jack\" y \"Georgia on My Mind\"."
    ],
    explain: "Ray Charles, nacido Ray Charles Robinson, perdió la vista de niño, se hizo conocido por usar gafas oscuras y ayudó a crear la música soul al combinar gospel, blues y jazz. Entre sus éxitos están \"Hit the Road Jack\" y \"Georgia on My Mind\" (sitio oficial de Ray Charles; Billboard; Wikipedia)."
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
    sportsQ3: q3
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
    sportsQ3: q3es
  };

  root.DRAFT_DEC30 = { day: "2026-12-30", approved: false, pending: ["spotlight-q1", "spotlight-q2", "word-nerd"], en: en, es: es };
})(typeof window !== "undefined" ? window : globalThis);

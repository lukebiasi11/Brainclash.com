/* Sunday 2026-12-27 locked by Luke. The live schedule in content.js is the source of truth.
   This file still matches that locked set on ?preview=2026-12-27 and admin.html.
   Saturday 2026-12-26 and every earlier date stay on the live schedule.
   Word Nerd is Anagram Rush THREAD. Think Fast is Memory Match alone, 1,000, with no riddle. */
(function (root) {
  "use strict";
  const HINT_MULTI = {
    en: "Tap every actor that fits, then tap Submit.",
    es: "Toca a cada actor que corresponda y luego toca Enviar."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "Gateway Arch, St. Louis, USA", lat: 38.6247, lon: -90.1848 },
        { name: "Blue Lagoon, Grindavik, Iceland", lat: 63.8804, lon: -22.4495 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Iconic food chains open their first store",
      events: [
        ["🍔", "In-N-Out Burger opens in Baldwin Park, California", 1948],
        ["🍩", "Dunkin' Donuts opens in Quincy, Massachusetts", 1950],
        ["🌮", "Taco Bell opens in Downey, California", 1962],
        ["🍔", "Wendy's opens in Columbus, Ohio", 1969],
        ["🌯", "Chipotle opens in Denver, Colorado", 1993]
      ],
      explain: "Harry and Esther Snyder opened the first In-N-Out Burger in Baldwin Park, California, in 1948 (In-N-Out; Wikipedia). William Rosenberg opened Dunkin' Donuts in Quincy, Massachusetts, in 1950, after the shop's earlier Open Kettle name (Dunkin'; Wikipedia). Glen Bell opened the first Taco Bell in Downey, California, in 1962 (Taco Bell; Wikipedia). Dave Thomas opened the first Wendy's in Columbus, Ohio, in 1969 (Wendy's; Wikipedia). Steve Ells opened the first Chipotle Mexican Grill in Denver, Colorado, in 1993 (Chipotle; Wikipedia). McDonald's 1940 San Bernardino opening and Starbucks' 1971 founding were already Time Warp events, so In-N-Out and Wendy's take those slots."
    },
    sports: [
      {
        type: "mc",
        q: "Which tennis player holds the women's record for the most French Open singles titles?",
        options: [
          "Chris Evert",
          "Justine Henin",
          "Monica Seles",
          "Ashleigh Barty"
        ],
        a: 0,
        explain: "Chris Evert won the French Open women's singles title seven times, in 1974, 1975, 1979, 1980, 1983, 1985 and 1986, the most of any woman (Roland-Garros; Guinness World Records; Wikipedia)."
      },
      {
        type: "multi",
        kind: "actor",
        q: "Which of these actors played the title role in a live-action Superman film?",
        options: [
          "Christopher Reeve",
          "Jack Nicholson",
          "Henry Cavill",
          "Al Pacino",
          "Brandon Routh",
          "Robert De Niro"
        ],
        answers: [0, 2, 4],
        hint: HINT_MULTI,
        explain: "Christopher Reeve played Superman in Superman (1978) and its sequels. Brandon Routh played Superman in Superman Returns (2006). Henry Cavill played Superman in Man of Steel (2013) and later DC films. Jack Nicholson, Al Pacino and Robert De Niro have not played the title role in a live-action Superman film (Wikipedia)."
      },
      {
        type: "reveal",
        kind: "singer",
        prompt: "Name this singer from his career clues.",
        clues: [
          "He was a country singer from Arkansas who often performed dressed in black.",
          "He recorded the hits \"I Walk the Line,\" \"Ring of Fire,\" and \"Folsom Prison Blues.\"",
          "He was married to June Carter and was inducted into the Country Music Hall of Fame."
        ],
        answer: "Johnny Cash",
        accept: [
          "Johnny Cash",
          "John Cash",
          "J. R. Cash",
          "JR Cash",
          "John R. Cash",
          "Johnny Cashh",
          "Jonny Cash",
          "Johnny Cashe",
          "Johnny Cach"
        ],
        exactOnly: [],
        wrong: [
          "cash",
          "johnny",
          "june carter",
          "june carter cash",
          "willie nelson",
          "waylon jennings",
          "kris kristofferson",
          "merle haggard",
          "ring of fire",
          "folsom prison"
        ],
        explain: "Johnny Cash, born J. R. Cash in Kingsland, Arkansas, became known as the Man in Black, recorded \"I Walk the Line,\" \"Ring of Fire,\" and \"Folsom Prison Blues,\" married June Carter, and was inducted into the Country Music Hall of Fame in 1980 (Country Music Hall of Fame; Johnny Cash official site; Wikipedia)."
      }
    ],
    anagram: {
      letters: "THREAD",
      valid: ["dearth","hatred","thread","dater","death","derat","earth","hared","hated","hater","heard","heart","rated","rathe","tared","trade","tread","dare","dart","date","dear","drat","eath","hade","haed","haet","hard","hare","hart","hate","head","hear","heat","herd","rate","rath","read","rhea","tahr","tare","tear","thae","trad","are","art","ate","dah","ear","eat","edh","era","eta","eth","had","hae","hat","her","het","rad","rah","rat","red","ret","tad","tae","tar","tea","ted","the"],
      common: ["hatred","thread","death","earth","hated","heard","heart","rated","trade","tread","dare","dart","date","dear","hard","hare","hart","hate","head","hear","heat","herd","rate","read","tear","are","art","ate","ear","eat","era","eta","had","hat","her","het","rad","rat","red","ret","tad","tar","tea","ted","the"]
    }
  };

  const es = {
    worldRush: {
      pins: [
        { name: "El Gateway Arch, San Luis, Misuri, EE. UU." },
        { name: "Laguna Azul, Grindavík, Islandia" }
      ]
    },
    history: {
      theme: "Cadenas icónicas de comida abren su primer local",
      events: [
        [null, "In-N-Out Burger abre en Baldwin Park, California", null],
        [null, "Dunkin' Donuts abre en Quincy, Massachusetts", null],
        [null, "Taco Bell abre en Downey, California", null],
        [null, "Wendy's abre en Columbus, Ohio", null],
        [null, "Chipotle abre en Denver, Colorado", null]
      ],
      explain: "Harry y Esther Snyder abrieron el primer In-N-Out Burger en Baldwin Park, California, en 1948 (In-N-Out; Wikipedia). William Rosenberg abrió Dunkin' Donuts en Quincy, Massachusetts, en 1950, después del nombre anterior Open Kettle (Dunkin'; Wikipedia). Glen Bell abrió el primer Taco Bell en Downey, California, en 1962 (Taco Bell; Wikipedia). Dave Thomas abrió el primer Wendy's en Columbus, Ohio, en 1969 (Wendy's; Wikipedia). Steve Ells abrió el primer Chipotle Mexican Grill en Denver, Colorado, en 1993 (Chipotle; Wikipedia). La apertura de McDonald's en San Bernardino en 1940 y la fundación de Starbucks en 1971 ya fueron eventos de Time Warp, así que In-N-Out y Wendy's ocupan esos espacios."
    },
    sports: [
      {
        q: "¿Qué tenista tiene el récord femenino de más títulos individuales del Abierto de Francia?",
        options: [
          "Chris Evert",
          "Justine Henin",
          "Monica Seles",
          "Ashleigh Barty"
        ],
        explain: "Chris Evert ganó el título individual femenino del Abierto de Francia siete veces, en 1974, 1975, 1979, 1980, 1983, 1985 y 1986, más que cualquier otra mujer (Roland-Garros; Guinness World Records; Wikipedia)."
      },
      {
        q: "¿Cuáles de estos actores interpretaron el papel principal en una película de Superman de acción real?",
        options: [
          "Christopher Reeve",
          "Jack Nicholson",
          "Henry Cavill",
          "Al Pacino",
          "Brandon Routh",
          "Robert De Niro"
        ],
        hint: HINT_MULTI,
        explain: "Christopher Reeve interpretó a Superman en Superman (1978) y sus secuelas. Brandon Routh interpretó a Superman en Superman Returns (2006). Henry Cavill interpretó a Superman en El hombre de acero (Man of Steel, 2013) y en películas posteriores de DC. Jack Nicholson, Al Pacino y Robert De Niro no han interpretado el papel principal en una película de Superman de acción real (Wikipedia)."
      },
      {
        prompt: "Identifica a este cantante por las pistas de su carrera.",
        clues: [
          "Fue un cantante de country de Arkansas que a menudo actuaba vestido de negro.",
          "Grabó los éxitos \"I Walk the Line\", \"Ring of Fire\" y \"Folsom Prison Blues\".",
          "Estuvo casado con June Carter y fue incluido en el Salón de la Fama de la Música Country."
        ],
        answer: "Johnny Cash",
        accept: [
          "Johnny Cash",
          "John Cash",
          "J. R. Cash",
          "JR Cash",
          "John R. Cash",
          "Johnny Cashh",
          "Jonny Cash",
          "Johnny Cashe",
          "Johnny Cach"
        ],
        exactOnly: [],
        wrong: [
          "cash",
          "johnny",
          "june carter",
          "june carter cash",
          "willie nelson",
          "waylon jennings",
          "kris kristofferson",
          "merle haggard",
          "ring of fire",
          "folsom prison"
        ],
        explain: "Johnny Cash, nacido J. R. Cash en Kingsland, Arkansas, fue conocido como el Hombre de Negro, grabó \"I Walk the Line\", \"Ring of Fire\" y \"Folsom Prison Blues\", se casó con June Carter y fue incluido en el Salón de la Fama de la Música Country en 1980 (Salón de la Fama de la Música Country; sitio oficial de Johnny Cash; Wikipedia)."
      }
    ]
  };

  root.DRAFT_DEC27 = { day: "2026-12-27", approved: true, en: en, es: es };
})(typeof window !== "undefined" ? window : globalThis);

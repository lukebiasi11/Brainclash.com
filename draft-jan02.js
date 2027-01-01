/* Saturday 2027-01-02 draft for Luke. Not approved yet.
   Loaded by index.html and admin.html. Live play reads the pinned set in content.js.
   ?preview=2027-01-02 and admin.html overlay this same draft set.
   Friday 2027-01-01 and every earlier date stay on the live schedule.
   Word Nerd is Unscramble. Think Fast is Reaction Tap alone, 1,000, with no riddle. */
(function (root) {
  "use strict";

  const HINT_MULTI = {
    en: "You can select more than one. Tap every movie that fits, then tap Submit.",
    es: "Puedes elegir más de una. Toca cada película que corresponda y luego toca Enviar."
  };

  const en = {
    worldRush: {
      pins: [
        { name: "San Diego, USA", lat: 32.7157, lon: -117.1647 },
        { name: "Krakow, Poland", lat: 50.0617, lon: 19.9372 }
      ]
    },
    history: {
      type: "timeline",
      theme: "Famous bridges open",
      show: [3, 0, 4, 1, 2],
      events: [
        ["🌉", "The Brooklyn Bridge opens", 1883],
        ["🌉", "Tower Bridge opens", 1894],
        ["🌉", "The Golden Gate Bridge opens", 1937],
        ["🌉", "The Oresund Bridge opens", 2000],
        ["🌉", "The Millau Viaduct opens", 2004]
      ],
      explain: "The Brooklyn Bridge opened on May 24, 1883 (New York City; Wikipedia). Tower Bridge opened in London on June 30, 1894 (Tower Bridge; Wikipedia). The Golden Gate Bridge opened on May 27, 1937 (Golden Gate Bridge Highway and Transportation District; Wikipedia). The Oresund Bridge, linking Denmark and Sweden, opened on July 1, 2000 (Oresundsbron). The Millau Viaduct opened in France on December 16, 2004 (Wikipedia). The Sydney Harbour Bridge opening already ran as a Nov 20 Time Warp event, so it is not reused here."
    },
    sports: [
      {
        type: "mc",
        q: "Once a player gets a red card in a soccer match, how many field players are left on that team?",
        options: ["9", "10", "11", "12"],
        a: 0,
        explain: "A sent-off player can't be replaced, so the team is left with 9 field players plus the goalkeeper (IFAB Laws of the Game)."
      },
      {
        type: "multi",
        kind: "movie",
        q: "Which of these movies won the Academy Award for Best Picture?",
        options: [
          "Get Out",
          "The Departed",
          "Birdman",
          "The Martian",
          "Slumdog Millionaire",
          "No Country for Old Men"
        ],
        answers: [1, 4, 5],
        hint: HINT_MULTI,
        explain: "The Departed won Best Picture at the 2007 Oscars, No Country for Old Men won at the 2008 Oscars, and Slumdog Millionaire won at the 2009 Oscars. Get Out, Birdman, and The Martian were nominated in other years and did not win Best Picture (Academy of Motion Picture Arts and Sciences)."
      },
      {
        type: "reveal",
        kind: "singer",
        prompt: "Name this singer from his career clues.",
        clues: [
          "Born in Nine Mile, Jamaica, in 1945, he later moved to Kingston and formed a group with childhood friends.",
          "His international breakthrough included the live hit \"No Woman, No Cry.\"",
          "His 1977 album Exodus includes \"Three Little Birds,\" \"Jamming,\" and \"One Love.\""
        ],
        answer: "Bob Marley",
        accept: [
          "Bob Marley",
          "Bob Marly",
          "Bob Marleyy",
          "Robert Marley",
          "Robert Nesta Marley",
          "Nesta Marley",
          "Bob Marley and the Wailers"
        ],
        exactOnly: [],
        wrong: [
          "bob",
          "marley",
          "peter tosh",
          "bunny wailer",
          "jimmy cliff",
          "shaggy",
          "sean paul",
          "exodus",
          "three little birds"
        ],
        explain: "Bob Marley was born Robert Nesta Marley in Nine Mile, Jamaica, in 1945, formed the Wailers, broke through internationally with the live hit \"No Woman, No Cry,\" and released Exodus in 1977, with \"Three Little Birds,\" \"Jamming,\" and \"One Love\" (Bob Marley official site; Wikipedia)."
      }
    ],
    wordFlip: [
      ["VOLCANO", "definition", "A mountain that can erupt and pour out lava and ash"],
      ["DOLPHIN", "definition", "A smart sea mammal that breathes air and often leaps beside boats"],
      ["SPHINX", "definition", "A mythical creature with a lion's body and a human head"],
      ["BREAD", "definition", "A baked food made from flour, water and yeast, often sliced for sandwiches."],
      ["TELESCOPE", "definition", "A tube with lenses used to look at distant stars and planets"],
      ["CATHEDRAL", "definition", "A large important church, often the seat of a bishop"]
    ]
  };

  const es = {
    worldRush: {
      pins: [
        { name: "San Diego, EE. UU." },
        { name: "Cracovia, Polonia" }
      ]
    },
    history: {
      theme: "Famosos puentes se inauguran",
      events: [
        [null, "Se inaugura el puente de Brooklyn", null],
        [null, "Se inaugura el Tower Bridge", null],
        [null, "Se inaugura el puente Golden Gate", null],
        [null, "Se inaugura el puente de Oresund", null],
        [null, "Se inaugura el viaducto de Millau", null]
      ],
      explain: "El puente de Brooklyn se inauguró el 24 de mayo de 1883 (ciudad de Nueva York; Wikipedia). El Tower Bridge se inauguró en Londres el 30 de junio de 1894 (Tower Bridge; Wikipedia). El puente Golden Gate se inauguró el 27 de mayo de 1937 (Golden Gate Bridge Highway and Transportation District; Wikipedia). El puente de Oresund, que une Dinamarca y Suecia, se inauguró el 1 de julio de 2000 (Oresundsbron). El viaducto de Millau se inauguró en Francia el 16 de diciembre de 2004 (Wikipedia). La inauguración del puente de la bahía de Sídney ya fue un evento de Time Warp el 20 de noviembre, así que no se repite aquí."
    },
    sports: [
      {
        q: "Cuando un jugador recibe una tarjeta roja en un partido de fútbol, ¿cuántos jugadores de campo le quedan a ese equipo?",
        options: ["9", "10", "11", "12"],
        explain: "Un jugador expulsado no puede ser sustituido, así que el equipo queda con 9 jugadores de campo más el portero (Reglas de Juego de la IFAB)."
      },
      {
        q: "¿Cuáles de estas películas ganaron el Óscar a mejor película?",
        options: [
          "Get Out",
          "The Departed",
          "Birdman",
          "The Martian",
          "Slumdog Millionaire",
          "No Country for Old Men"
        ],
        hint: HINT_MULTI,
        explain: "The Departed ganó el Óscar a mejor película en 2007, No Country for Old Men lo ganó en 2008 y Slumdog Millionaire lo ganó en 2009. Get Out, Birdman y The Martian fueron nominadas en otros años y no ganaron mejor película (Academia de Artes y Ciencias Cinematográficas)."
      },
      {
        prompt: "Identifica a este cantante por las pistas de su carrera.",
        clues: [
          "Nacido en Nine Mile, Jamaica, en 1945, más tarde se mudó a Kingston y formó un grupo con amigos de la infancia.",
          "Su salto internacional incluyó el éxito en vivo \"No Woman, No Cry.\"",
          "Su álbum Exodus, de 1977, incluye \"Three Little Birds\", \"Jamming\" y \"One Love.\""
        ],
        answer: "Bob Marley",
        accept: [
          "Bob Marley",
          "Bob Marly",
          "Bob Marleyy",
          "Robert Marley",
          "Robert Nesta Marley",
          "Nesta Marley",
          "Bob Marley and the Wailers"
        ],
        exactOnly: [],
        wrong: [
          "bob",
          "marley",
          "peter tosh",
          "bunny wailer",
          "jimmy cliff",
          "shaggy",
          "sean paul",
          "exodus",
          "three little birds"
        ],
        explain: "Bob Marley, nacido Robert Nesta Marley en Nine Mile, Jamaica, en 1945, formó los Wailers, dio el salto internacional con el éxito en vivo \"No Woman, No Cry\" y lanzó Exodus en 1977, con \"Three Little Birds\", \"Jamming\" y \"One Love\" (sitio oficial de Bob Marley; Wikipedia)."
      }
    ],
    wordFlip: [
      ["VOLCÁN", "definition", "Una montaña que puede hacer erupción y lanzar lava y ceniza"],
      ["DELFÍN", "definition", "Mamífero marino inteligente que respira aire y a menudo salta junto a los barcos"],
      ["ESFINGE", "definition", "Criatura mítica con cuerpo de león y cabeza humana"],
      ["PAN", "definition", "Alimento horneado hecho con harina, agua y levadura, que suele cortarse en rebanadas para sándwiches."],
      ["TELESCOPIO", "definition", "Tubo con lentes que sirve para mirar estrellas y planetas lejanos"],
      ["CATEDRAL", "definition", "Iglesia grande e importante, a menudo sede de un obispo"]
    ]
  };

  root.DRAFT_JAN02 = {
    day: "2027-01-02",
    approved: false,
    en: en,
    es: es
  };
})(typeof window !== "undefined" ? window : globalThis);

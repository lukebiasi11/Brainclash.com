/* Reserve bank content data (source for reserve.js). Every item approved:false. Authored Dec 14, 2026; revised Dec 14 (evening) to drop used, rejected and Dec 16-draft items (tools/reserve-blocklist.js). */
const wr = [
  { id: "rsv-wr-1", en: { pins: [{ name: "Great Smoky Mountains National Park, USA", lat: 35.6118, lon: -83.4895 }, { name: "Bagan, Myanmar", lat: 21.1717, lon: 94.8585 }] },
    es: { pins: [{ name: "Parque Nacional de las Great Smoky Mountains, EE. UU." }, { name: "Bagan, Myanmar" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-2", en: { pins: [{ name: "Iguazu Falls, Argentina/Brazil", lat: -25.6953, lon: -54.4367 }, { name: "Geirangerfjord, Norway", lat: 62.1049, lon: 7.2057 }] },
    es: { pins: [{ name: "Cataratas del Iguazú, Argentina/Brasil" }, { name: "Fiordo de Geiranger, Noruega" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-3", en: { pins: [{ name: "Blue Lagoon, Iceland", lat: 63.8804, lon: -22.4495 }, { name: "Zhangjiajie National Forest Park, China", lat: 29.3167, lon: 110.4333 }] },
    es: { pins: [{ name: "Laguna Azul, Islandia" }, { name: "Parque Forestal Nacional de Zhangjiajie, China" }] }, difficulty: ["easy", "medium-hard"] }
];

const hist = [
  { id: "rsv-tw-1",
    en: { type: "timeline", theme: "Moments nobody saw coming", events: [
      ["✈️", "A pilot lands a jet safely on the Hudson River after birds knock out its engines", 2009],
      ["🪂", "Felix Baumgartner free-falls from the edge of space and breaks the sound barrier", 2012],
      ["🏇", "American Pharoah wins the first horse racing Triple Crown in 37 years", 2015],
      ["🏆", "The wrong movie is announced as Best Picture at the Oscars before Moonlight is named the real winner", 2017],
      ["🚀", "William Shatner, Captain Kirk from Star Trek, flies to space at age 90", 2021]],
      explain: "US Airways Flight 1549 landed on the Hudson River on January 15, 2009, and all 155 people on board survived (NTSB; Wikipedia). Felix Baumgartner jumped from about 128,000 feet on October 14, 2012 and broke the sound barrier in free fall (Red Bull Stratos; Wikipedia). American Pharoah won the Belmont Stakes on June 6, 2015, the first Triple Crown since 1978 (Belmont Stakes; Wikipedia). At the Oscars on February 26, 2017, La La Land was announced as Best Picture by mistake before Moonlight was named the real winner (Academy of Motion Picture Arts and Sciences; BBC). William Shatner flew to space on Blue Origin's New Shepard on October 13, 2021, at age 90 (Blue Origin; NASA)." },
    es: { theme: "Momentos que nadie vio venir", events: [
      [null, "Un piloto aterriza un avión con éxito en el río Hudson después de que unas aves dañaran sus motores", null],
      [null, "Felix Baumgartner cae en caída libre desde el borde del espacio y rompe la barrera del sonido", null],
      [null, "American Pharoah gana la primera Triple Corona de las carreras de caballos en 37 años", null],
      [null, "Anuncian por error la película equivocada como Mejor Película en los Óscar antes de nombrar a Moonlight como la verdadera ganadora", null],
      [null, "William Shatner, el capitán Kirk de Star Trek, viaja al espacio a los 90 años", null]],
      explain: "El vuelo 1549 de US Airways aterrizó en el río Hudson el 15 de enero de 2009 y las 155 personas a bordo sobrevivieron (NTSB; Wikipedia). Felix Baumgartner saltó desde unos 128,000 pies el 14 de octubre de 2012 y rompió la barrera del sonido en caída libre (Red Bull Stratos; Wikipedia). American Pharoah ganó el Belmont Stakes el 6 de junio de 2015, la primera Triple Corona desde 1978 (Belmont Stakes; Wikipedia). En los Óscar del 26 de febrero de 2017 se anunció por error La La Land como Mejor Película antes de nombrar a Moonlight como la verdadera ganadora (Academia de Cine; BBC). William Shatner viajó al espacio en el New Shepard de Blue Origin el 13 de octubre de 2021, a los 90 años (Blue Origin; NASA)." } },
  { id: "rsv-tw-2",
    en: { type: "timeline", theme: "Screen hits we all watched", events: [
      ["🏝️", "Survivor premieres on CBS and sparks the reality TV boom", 2000],
      ["☕", "The Friends finale draws more than 50 million viewers", 2004],
      ["🧛", "Twilight hits theaters and the vampire craze takes over", 2008],
      ["⭐", "Star Wars: The Force Awakens hits theaters", 2015],
      ["🦸", "Avengers: Endgame hits theaters and breaks the opening weekend record", 2019]],
      explain: "Survivor premiered on CBS on May 31, 2000 (CBS; Wikipedia). The Friends finale aired on May 6, 2004 to about 52.5 million viewers (Nielsen; Wikipedia). Twilight opened on November 21, 2008 (Summit Entertainment; Box Office Mojo). Star Wars: The Force Awakens opened in the US on December 18, 2015 (Lucasfilm; Box Office Mojo). Avengers: Endgame opened on April 26, 2019 and set a global opening weekend record of about $1.2 billion (Marvel Studios; Box Office Mojo)." },
    es: { theme: "Éxitos de la pantalla que todos vimos", events: [
      [null, "Survivor se estrena en CBS y desata el auge de los reality shows", null],
      [null, "El final de Friends atrae a más de 50 millones de espectadores", null],
      [null, "Twilight llega a los cines y la fiebre de los vampiros lo invade todo", null],
      [null, "Star Wars: El despertar de la Fuerza llega a los cines", null],
      [null, "Avengers: Endgame llega a los cines y rompe el récord de taquilla de su primer fin de semana", null]],
      explain: "Survivor se estrenó en CBS el 31 de mayo de 2000 (CBS; Wikipedia). El final de Friends se emitió el 6 de mayo de 2004 ante unos 52.5 millones de espectadores (Nielsen; Wikipedia). Twilight se estrenó el 21 de noviembre de 2008 (Summit Entertainment; Box Office Mojo). Star Wars: El despertar de la Fuerza se estrenó en EE. UU. el 18 de diciembre de 2015 (Lucasfilm; Box Office Mojo). Avengers: Endgame se estrenó el 26 de abril de 2019 y logró un récord mundial de taquilla de su primer fin de semana de unos 1,200 millones de dólares (Marvel Studios; Box Office Mojo)." } },
  { id: "rsv-tw-3",
    en: { type: "timeline", theme: "Websites and gadgets we use every day", events: [
      ["📚", "Wikipedia launches as a free online encyclopedia anyone can edit", 2001],
      ["📹", "The first video, \"Me at the zoo\", is uploaded to YouTube", 2005],
      ["📖", "Amazon releases the first Kindle e-reader", 2007],
      ["📸", "Instagram launches as a photo-sharing app", 2010],
      ["🔊", "Amazon introduces the Echo smart speaker with Alexa", 2014]],
      explain: "Wikipedia launched on January 15, 2001 (Wikipedia). The first YouTube video, \"Me at the zoo\", was uploaded on April 23, 2005 (YouTube; Wikipedia). Amazon released the first Kindle on November 19, 2007 (Amazon). Instagram launched on October 6, 2010 (Instagram; Wikipedia). Amazon introduced the Echo with Alexa on November 6, 2014 (Amazon)." },
    es: { theme: "Sitios web y aparatos que usamos a diario", events: [
      [null, "Wikipedia se lanza como una enciclopedia en línea gratuita que cualquiera puede editar", null],
      [null, "Se sube el primer video, \"Me at the zoo\", a YouTube", null],
      [null, "Amazon lanza el primer lector de libros electrónicos Kindle", null],
      [null, "Instagram se lanza como una aplicación para compartir fotos", null],
      [null, "Amazon presenta el altavoz inteligente Echo con Alexa", null]],
      explain: "Wikipedia se lanzó el 15 de enero de 2001 (Wikipedia). El primer video de YouTube, \"Me at the zoo\", se subió el 23 de abril de 2005 (YouTube; Wikipedia). Amazon lanzó el primer Kindle el 19 de noviembre de 2007 (Amazon). Instagram se lanzó el 6 de octubre de 2010 (Instagram; Wikipedia). Amazon presentó el Echo con Alexa el 6 de noviembre de 2014 (Amazon)." } }
];

const hintOrder = { en: "Drag the items into order, earliest at the top.", es: "Arrastra los elementos en orden, el más antiguo arriba." };
const hintMatchStar = { en: "Tap a star, then their role, to pair them.", es: "Toca a una estrella y luego su papel para emparejarlos." };
const hintMatchArtist = { en: "Tap an artist, then their song, to pair them.", es: "Toca a un artista y luego su canción para emparejarlos." };
const sports = [
  { id: "rsv-sp-1", subjects: ["Coco Gauff", "Daniel Craig as James Bond", "Olivia Rodrigo"], styles: ["reveal-ladder", "order", "either-or-pair"],
    en: [
      { type: "reveal", kind: "celebrity", visual: "🎾", prompt: "Name this tennis star from her career clues.",
        clues: ["At 15 she qualified for Wimbledon as one of the youngest players ever, and she beat Venus Williams in the first round in 2019.", "She won her first Grand Slam singles title at the 2023 US Open at age 19, beating Aryna Sabalenka in the final.", "She carried the U.S. flag at the 2024 Paris Olympics opening ceremony, and in 2025 she won the French Open."],
        answer: "Coco Gauff", accept: ["Coco Gauff", "Gauff", "Coco", "Cori Gauff", "Coco Gauf", "Coco Goff", "Coco Gaugh", "Coco Gouff"], exactOnly: ["Coco"],
        wrong: ["serena williams", "venus williams", "naomi osaka", "iga swiatek", "aryna sabalenka", "emma raducanu", "jessica pegula", "coco chanel"],
        explain: "Coco Gauff qualified for Wimbledon at 15 and beat Venus Williams in 2019, won the 2023 US Open by beating Aryna Sabalenka in the final, was a U.S. flag bearer at the Paris 2024 opening ceremony, and won the 2025 French Open (WTA; Olympics.com; Wikipedia)." },
      { type: "order", kind: "celebrity", visual: "🎬", pairScoring: true, q: "Put these Daniel Craig James Bond films in order of release, earliest first.",
        items: ["Casino Royale", "Quantum of Solace", "Skyfall", "Spectre", "No Time to Die"], hint: hintOrder,
        explain: "In the US, Casino Royale opened on November 17, 2006, Quantum of Solace on November 14, 2008, Skyfall on November 9, 2012, Spectre on November 6, 2015 and No Time to Die on October 8, 2021 (Wikipedia; Box Office Mojo)." },
      { type: "pair", kind: "singer", visual: "🎤", prompt: { en: "Which came first?", es: "¿Cuál ocurrió primero?" },
        rounds: [
          { left: { en: "Olivia Rodrigo releases the album SOUR", es: "Olivia Rodrigo lanza el álbum SOUR" }, right: { en: "Olivia Rodrigo releases the song \"deja vu\"", es: "Olivia Rodrigo lanza la canción \"deja vu\"" }, correct: "right", note: { en: "\"deja vu\": April 1, 2021. SOUR: May 21, 2021.", es: "\"deja vu\": 1 de abril de 2021. SOUR: 21 de mayo de 2021." } },
          { left: { en: "Olivia Rodrigo wins Best New Artist at the Grammys", es: "Olivia Rodrigo gana Mejor Artista Nuevo en los Grammy" }, right: { en: "Olivia Rodrigo releases the song \"vampire\"", es: "Olivia Rodrigo lanza la canción \"vampire\"" }, correct: "left", note: { en: "Grammys: April 3, 2022. \"vampire\": June 30, 2023.", es: "Grammy: 3 de abril de 2022. \"vampire\": 30 de junio de 2023." } },
          { left: { en: "Olivia Rodrigo releases the album GUTS", es: "Olivia Rodrigo lanza el álbum GUTS" }, right: { en: "Olivia Rodrigo performs at Glastonbury Festival", es: "Olivia Rodrigo se presenta en el Festival de Glastonbury" }, correct: "right", note: { en: "Glastonbury: June 25, 2022. GUTS: September 8, 2023.", es: "Glastonbury: 25 de junio de 2022. GUTS: 8 de septiembre de 2023." } },
          { left: { en: "Olivia Rodrigo stars in the Disney+ series High School Musical: The Musical: The Series", es: "Olivia Rodrigo protagoniza la serie de Disney+ High School Musical: The Musical: The Series" }, right: { en: "Olivia Rodrigo releases the song \"good 4 u\"", es: "Olivia Rodrigo lanza la canción \"good 4 u\"" }, correct: "left", note: { en: "The series premiered on Disney+ in November 2019. \"good 4 u\": May 14, 2021.", es: "La serie se estrenó en Disney+ en noviembre de 2019. \"good 4 u\": 14 de mayo de 2021." } },
          { left: { en: "Olivia Rodrigo opens the GUTS World Tour in Palm Springs", es: "Olivia Rodrigo inaugura la gira GUTS World Tour en Palm Springs" }, right: { en: "Olivia Rodrigo opens the Sour Tour in Salt Lake City", es: "Olivia Rodrigo inaugura la gira Sour Tour en Salt Lake City" }, correct: "right", note: { en: "Sour Tour: April 5, 2022. GUTS World Tour: February 23, 2024.", es: "Sour Tour: 5 de abril de 2022. GUTS World Tour: 23 de febrero de 2024." } }
        ],
        explain: "\"deja vu\" came out on April 1, 2021 and SOUR on May 21, 2021. She won Best New Artist at the Grammys on April 3, 2022, and \"vampire\" came out on June 30, 2023. She played Glastonbury on June 25, 2022 and released GUTS on September 8, 2023. High School Musical: The Musical: The Series premiered in November 2019 and \"good 4 u\" came out on May 14, 2021. The Sour Tour opened on April 5, 2022 and the GUTS World Tour on February 23, 2024 (Billboard; Recording Academy; setlist.fm; Wikipedia)." }
    ],
    es: [
      { prompt: "Identifica a esta tenista por las pistas de su carrera.",
        clues: ["A los 15 años se clasificó para Wimbledon como una de las jugadoras más jóvenes de la historia y en 2019 venció a Venus Williams en la primera ronda.", "Ganó su primer título individual de Grand Slam en el US Open 2023, a los 19 años, al vencer a Aryna Sabalenka en la final.", "Fue abanderada de EE. UU. en la ceremonia inaugural de los Juegos Olímpicos de París 2024 y en 2025 ganó Roland Garros."],
        explain: "Coco Gauff se clasificó para Wimbledon a los 15 años y venció a Venus Williams en 2019, ganó el US Open 2023 al vencer a Aryna Sabalenka en la final, fue abanderada de EE. UU. en la ceremonia inaugural de París 2024 y ganó Roland Garros 2025 (WTA; Olympics.com; Wikipedia)." },
      { q: "Ordena estas películas de James Bond con Daniel Craig por fecha de estreno, de la más antigua a la más reciente.",
        items: ["Casino Royale", "Quantum of Solace", "Skyfall", "Spectre", "Sin tiempo para morir (No Time to Die)"], hint: hintOrder,
        explain: "En EE. UU., Casino Royale se estrenó el 17 de noviembre de 2006, Quantum of Solace el 14 de noviembre de 2008, Skyfall el 9 de noviembre de 2012, Spectre el 6 de noviembre de 2015 y Sin tiempo para morir (No Time to Die) el 8 de octubre de 2021 (Wikipedia; Box Office Mojo)." },
      { prompt: "¿Cuál ocurrió primero?",
        explain: "\"deja vu\" salió el 1 de abril de 2021 y SOUR el 21 de mayo de 2021. Ganó Mejor Artista Nuevo en los Grammy el 3 de abril de 2022 y \"vampire\" salió el 30 de junio de 2023. Tocó en Glastonbury el 25 de junio de 2022 y lanzó GUTS el 8 de septiembre de 2023. High School Musical: The Musical: The Series se estrenó en noviembre de 2019 y \"good 4 u\" salió el 14 de mayo de 2021. La Sour Tour comenzó el 5 de abril de 2022 y la GUTS World Tour el 23 de febrero de 2024 (Billboard; Academia de la Grabación; setlist.fm; Wikipedia)." }
    ] },
  { id: "rsv-sp-2", subjects: ["Rory McIlroy", "Meryl Streep, Gal Gadot, Sigourney Weaver, Keanu Reeves", "Dolly Parton"], styles: ["order", "match", "reveal-ladder"],
    en: [
      { type: "order", kind: "celebrity", visual: "⛳", pairScoring: true, q: "Put these Rory McIlroy major wins in order, earliest first.",
        items: ["Wins the U.S. Open at Congressional by eight shots", "Wins the PGA Championship at Kiawah Island", "Wins the Open Championship at Royal Liverpool", "Wins the Masters to complete the career Grand Slam"], hint: hintOrder,
        explain: "Rory McIlroy won the U.S. Open at Congressional on June 19, 2011, the PGA Championship at Kiawah Island on August 12, 2012, and the Open Championship at Royal Liverpool on July 20, 2014. He won the Masters on April 13, 2025, completing the career Grand Slam (PGA Tour; Masters Tournament; Wikipedia)." },
      { type: "match", kind: "actor", visual: "🎬", q: "Match each star to the role they're famous for.",
        left: ["Meryl Streep", "Gal Gadot", "Sigourney Weaver", "Keanu Reeves"], right: ["Wonder Woman", "John Wick", "Miranda Priestly", "Ellen Ripley"], pairs: [2, 0, 3, 1],
        hint: hintMatchStar,
        explain: "Meryl Streep played fashion editor Miranda Priestly in The Devil Wears Prada (2006), Gal Gadot plays Wonder Woman, Sigourney Weaver played Ellen Ripley in the Alien films, and Keanu Reeves plays the assassin John Wick (20th Century Fox; Warner Bros.; Lionsgate; Wikipedia)." },
      { type: "reveal", kind: "singer", visual: "🎤", prompt: "Name this singer from her career clues.",
        clues: ["She was born in a one-room cabin in Sevier County, Tennessee, one of twelve children.", "She wrote and sang the hits \"Jolene\" and \"9 to 5\", and the second was the title song of a 1980 comedy she starred in.", "She opened a Tennessee theme park and started the Imagination Library, which mails free books to children."],
        answer: "Dolly Parton", accept: ["Dolly Parton", "Parton", "Dolly", "Dolly Partin", "Dolly Parten", "Dolly Partan", "Dolley Parton", "Dollie Parton"], exactOnly: ["Dolly"],
        wrong: ["reba mcentire", "loretta lynn", "tammy wynette", "shania twain", "carrie underwood", "patsy cline", "miranda lambert", "kelly clarkson", "emmylou harris"],
        explain: "Dolly Parton was born in Sevier County, Tennessee, the fourth of twelve children, wrote and sang \"Jolene\" and \"9 to 5\" (the title song of the 1980 film she starred in), and is the founder of the Dollywood theme park and the Imagination Library book program (Dolly Parton; Dollywood; Wikipedia)." }
    ],
    es: [
      { q: "Ordena estos triunfos de Rory McIlroy en torneos grandes, del más antiguo al más reciente.",
        items: ["Gana el Abierto de EE. UU. en Congressional por ocho golpes", "Gana el Campeonato de la PGA en Kiawah Island", "Gana el Abierto Británico en Royal Liverpool", "Gana el Masters y completa el Grand Slam de su carrera"], hint: hintOrder,
        explain: "Rory McIlroy ganó el Abierto de EE. UU. en Congressional el 19 de junio de 2011, el Campeonato de la PGA en Kiawah Island el 12 de agosto de 2012 y el Abierto Británico en Royal Liverpool el 20 de julio de 2014. Ganó el Masters el 13 de abril de 2025 y completó el Grand Slam de su carrera (PGA Tour; Masters Tournament; Wikipedia)." },
      { q: "Relaciona a cada estrella con el papel por el que es famosa.",
        left: ["Meryl Streep", "Gal Gadot", "Sigourney Weaver", "Keanu Reeves"], right: ["Wonder Woman (Mujer Maravilla)", "John Wick", "Miranda Priestly", "Ellen Ripley"],
        hint: hintMatchStar,
        explain: "Meryl Streep interpretó a la editora de moda Miranda Priestly en El diablo viste de Prada (2006), Gal Gadot interpreta a Wonder Woman (Mujer Maravilla), Sigourney Weaver interpretó a Ellen Ripley en las películas de Alien y Keanu Reeves interpreta al asesino John Wick (20th Century Fox; Warner Bros.; Lionsgate; Wikipedia)." },
      { prompt: "Identifica a esta cantante por las pistas de su carrera.",
        clues: ["Nació en una cabaña de una sola habitación en el condado de Sevier, Tennessee, una de doce hermanos.", "Escribió y cantó los éxitos \"Jolene\" y \"9 to 5\", y la segunda fue la canción principal de una comedia de 1980 que protagonizó.", "Abrió un parque temático en Tennessee y creó la Imagination Library, que envía libros gratis a los niños."],
        explain: "Dolly Parton nació en el condado de Sevier, Tennessee, la cuarta de doce hermanos, escribió y cantó \"Jolene\" y \"9 to 5\" (la canción principal de la película de 1980 que protagonizó) y es la fundadora del parque temático Dollywood y del programa de libros Imagination Library (Dolly Parton; Dollywood; Wikipedia)." }
    ] },
  { id: "rsv-sp-3", subjects: ["Connor McDavid", "Pixar films", "Doja Cat, Chappell Roan, Travis Scott, Cardi B"], styles: ["career-path", "order", "match"],
    en: [
      { type: "reveal", kind: "celebrity", visual: "🏒", prompt: "Name this NHL star from his career stops, in order.",
        clues: ["He was the No. 1 pick in the 2015 NHL Draft after starring for the Erie Otters in Ontario.", "He became captain of the Edmonton Oilers in 2016 at age 19 and won the Hart Trophy as league MVP in 2017.", "He won the Hart Trophy again in 2021 and 2023, and in 2024 led the Oilers to a Game 7 of the Stanley Cup Final."],
        answer: "Connor McDavid", accept: ["Connor McDavid", "McDavid", "Conor McDavid", "Connor Mcdavid", "Connor MacDavid", "Connor McDavit", "Connor McDavis"],
        wrong: ["sidney crosby", "wayne gretzky", "auston matthews", "leon draisaitl", "nathan mackinnon", "connor bedard", "connor", "connor hellebuyck"],
        explain: "Connor McDavid went first overall in the 2015 NHL Draft after starring for the Erie Otters, became captain of the Edmonton Oilers in October 2016 at age 19, won the Hart Trophy in 2017, 2021 and 2023, and led Edmonton to Game 7 of the 2024 Stanley Cup Final (NHL.com; Wikipedia)." },
      { type: "order", kind: "actor", visual: "🎬", pairScoring: true, q: "Put these Pixar movies in order of release, earliest first.",
        items: ["Toy Story", "Monsters, Inc.", "Ratatouille", "Up", "Inside Out"], hint: hintOrder,
        explain: "In the US, Toy Story opened on November 22, 1995, Monsters, Inc. on November 2, 2001, Ratatouille on June 29, 2007, Up on May 29, 2009 and Inside Out on June 19, 2015 (Pixar; Box Office Mojo; Wikipedia)." },
      { type: "match", kind: "singer", visual: "🎵", q: "Match each artist to their hit song.",
        left: ["Doja Cat", "Chappell Roan", "Travis Scott", "Cardi B"], right: ["Sicko Mode", "Say So", "Bodak Yellow", "Good Luck, Babe!"], pairs: [1, 3, 0, 2],
        hint: hintMatchArtist,
        explain: "Doja Cat's \"Say So\" came out in 2019, Chappell Roan's \"Good Luck, Babe!\" came out in 2024, Travis Scott's \"Sicko Mode\" came out in 2018, and Cardi B's \"Bodak Yellow\" came out in 2017 (Billboard; Wikipedia)." }
    ],
    es: [
      { prompt: "Identifica a esta estrella de la NHL por las paradas de su carrera, en orden.",
        clues: ["Fue la primera selección del Draft de la NHL de 2015 tras brillar con los Erie Otters en Ontario.", "Fue nombrado capitán de los Edmonton Oilers en 2016, a los 19 años, y ganó el Trofeo Hart como MVP de la liga en 2017.", "Volvió a ganar el Trofeo Hart en 2021 y 2023, y en 2024 llevó a los Oilers al séptimo juego de la Final de la Copa Stanley."],
        explain: "Connor McDavid fue la primera selección global del Draft de 2015 tras brillar con los Erie Otters, fue capitán de los Edmonton Oilers desde octubre de 2016 a los 19 años, ganó el Trofeo Hart en 2017, 2021 y 2023, y llevó a Edmonton al séptimo juego de la Final de la Copa Stanley 2024 (NHL.com; Wikipedia)." },
      { q: "Ordena estas películas de Pixar por fecha de estreno, de la más antigua a la más reciente.",
        items: ["Toy Story", "Monsters, Inc.", "Ratatouille", "Up", "Intensamente (Inside Out)"], hint: hintOrder,
        explain: "En EE. UU., Toy Story se estrenó el 22 de noviembre de 1995, Monsters, Inc. el 2 de noviembre de 2001, Ratatouille el 29 de junio de 2007, Up el 29 de mayo de 2009 e Intensamente (Inside Out) el 19 de junio de 2015 (Pixar; Box Office Mojo; Wikipedia)." },
      { q: "Relaciona a cada artista con su éxito.",
        left: ["Doja Cat", "Chappell Roan", "Travis Scott", "Cardi B"], right: ["Sicko Mode", "Say So", "Bodak Yellow", "Good Luck, Babe!"],
        hint: hintMatchArtist,
        explain: "\"Say So\", de Doja Cat, salió en 2019; \"Good Luck, Babe!\", de Chappell Roan, salió en 2024; \"Sicko Mode\", de Travis Scott, salió en 2018; y \"Bodak Yellow\", de Cardi B, salió en 2017 (Billboard; Wikipedia)." }
    ] }
];

const think = [
  { id: "rsv-tf-1", part: "riddle",
    en: { part: "riddle", pts: 250, q: "I have cities, but no houses. I have forests, but no trees. I have water, but no fish. What am I?",
      answers: ["a map", "map", "the map", "maps"], aliases: ["a mape"], wrong: [], explain: "A map. It shows cities, forests and water, but none of the real things." },
    es: { q: "Tengo ciudades, pero no casas. Tengo bosques, pero no árboles. Tengo agua, pero no peces. ¿Qué soy?",
      answers: ["un mapa", "mapa", "el mapa", "mapas"], aliases: [], wrong: [], explain: "Un mapa. Muestra ciudades, bosques y agua, pero ninguna de las cosas reales." } },
  { id: "rsv-tf-2", part: "sequence",
    en: { part: "sequence", pts: 250, q: "What number comes next in this sequence?", seq: [3, 6, 11, 18, 27],
      answers: ["38"], aliases: ["thirty eight", "thirty-eight"], explain: "38. The gaps between the numbers are the odd numbers: +3, +5, +7, +9, so the next gap is +11 and 27 + 11 = 38." },
    es: { q: "¿Qué número sigue en esta secuencia?", answers: ["38"], aliases: ["treinta y ocho"], explain: "38. Las diferencias entre los números son los números impares: +3, +5, +7, +9, así que la siguiente es +11 y 27 + 11 = 38." } },
  { id: "rsv-tf-3", part: "guesstimate",
    en: { part: "guesstimate", pts: 250, q: "Guesstimate: How tall is the Empire State Building from the ground to the tip of its antenna, in feet?", answer: 1454, unit: "feet",
      min: 0, max: 3000, step: 1, start: 0, typed: true, fullWithinPct: 5, zeroAt: 60, source: "Empire State Building",
      explain: "The Empire State Building is 1,454 feet (443.2 m) tall from the ground to the tip of its antenna; its roof is 1,250 feet (381 m) high (Empire State Building)." },
    es: { q: "Estimación: ¿Qué altura tiene el Empire State Building desde el suelo hasta la punta de su antena, en pies?", unit: "pies", source: "Empire State Building",
      explain: "El Empire State Building mide 1,454 pies (443.2 m) desde el suelo hasta la punta de su antena; su azotea está a 1,250 pies (381 m) (Empire State Building)." } }
];

// Word Nerd: one set per game, keyed by WORD_GAMES id.
const word = {
  flip: { id: "rsv-wn-flip",
    en: [["BLANKET", "definition", "A large piece of soft cloth used to keep warm in bed"], ["ORCHARD", "definition", "A piece of land where fruit trees are grown"], ["SHADOW", "riddle", "I follow you in the sun, but I vanish in the dark"], ["DISTANT", "antonym", "Opposite of nearby"], ["VOLCANO", "riddle", "I can sleep for centuries, then wake up and erupt"], ["PLATEAU", "synonym", "Tableland; a flat area of high ground"]],
    es: [["VENTANA", "definition", "Abertura en la pared por donde entran la luz y el aire"], ["GUITARRA", "definition", "Instrumento musical de seis cuerdas que se toca con los dedos"], ["DISTANTE", "antonym", "Lo contrario de cercano"], ["ESCALERA", "riddle", "Tengo peldaños, pero nunca me muevo del lugar"], ["TORMENTA", "synonym", "Temporal con truenos, rayos y lluvia"], ["MARIPOSA", "riddle", "Fui oruga y ahora vuelo con alas de colores"]] },
  bridge: { id: "rsv-wn-bridge", en: [["BOOK", "MARK", "DOWN"], ["RAIN", "FALL", "OUT"], ["SUN", "SET", "BACK"], ["FIRE", "PLACE", "MAT"], ["BIRTH", "DAY", "LIGHT"], ["UP", "SIDE", "WALK"]] },
  conn: { id: "rsv-wn-conn",
    en: { groups: [{ name: "Spreads", words: ["HUMMUS", "JAM", "PESTO"], pts: 300 }, { name: "In the night sky", words: ["COMET", "NEBULA", "STAR"], pts: 300 }, { name: "Add FISH to make a sea creature", words: ["CAT", "SWORD", "JELLY"], pts: 400 }] },
    es: { groups: [{ name: "Frutas", words: ["FRESA", "UVA", "LIMÓN"], pts: 300 }, { name: "Flores", words: ["ROSA", "MARGARITA", "GIRASOL"], pts: 300 }, { name: "Colores", words: ["AZUL", "VERDE", "NARANJA"], pts: 400 }] },
    // Verification predicates (not shipped): every word belongs to the groups named here, so the solver can prove exactly one full solution.
    fits: { en: { Spreads: ["HUMMUS", "JAM", "PESTO", "JELLY"], Sky: ["COMET", "NEBULA", "STAR"], Fish: ["CAT", "SWORD", "JELLY", "STAR"] }, es: { Frutas: ["FRESA", "UVA", "LIMÓN", "NARANJA"], Flores: ["ROSA", "MARGARITA", "GIRASOL"], Colores: ["AZUL", "VERDE", "NARANJA", "ROSA"] } } },
  odd: { id: "rsv-wn-odd",
    en: [
      { words: ["Daisy", "Rose", "Lily", "Oak"], odd: 3, why: "An oak is a tree (the others are flowers)" },
      { words: ["Dolphin", "Whale", "Shark", "Seal"], odd: 2, why: "A shark is a fish (the others are mammals)" },
      { words: ["Cello", "Flute", "Trumpet", "Clarinet"], odd: 0, why: "A cello is a string instrument (the others are wind instruments)" },
      { words: ["Venus", "Mars", "Moon", "Jupiter"], odd: 2, why: "The Moon isn't a planet (the others are)" },
      { words: ["Hawaii", "Alaska", "Texas", "Puerto Rico"], odd: 3, why: "Puerto Rico is a territory, not a state" },
      { words: ["Tomato", "Cucumber", "Avocado", "Carrot"], odd: 3, why: "A carrot is a root vegetable (the others are botanically fruits)" },
      { words: ["Spider", "Tick", "Mite", "Beetle"], odd: 3, why: "A beetle is an insect (the others are arachnids)" },
      { words: ["Gold", "Silver", "Copper", "Bronze"], odd: 3, why: "Bronze is an alloy (the others are pure elements)" }],
    es: [
      { words: ["Margarita", "Rosa", "Lirio", "Roble"], odd: 3, why: "Un roble es un árbol (los demás son flores)" },
      { words: ["Delfín", "Ballena", "Tiburón", "Foca"], odd: 2, why: "Un tiburón es un pez (los demás son mamíferos)" },
      { words: ["Violonchelo", "Flauta", "Trompeta", "Clarinete"], odd: 0, why: "El violonchelo es de cuerda (los demás son instrumentos de viento)" },
      { words: ["Venus", "Marte", "Luna", "Júpiter"], odd: 2, why: "La Luna no es un planeta (los demás sí)" },
      { words: ["Hawái", "Alaska", "Texas", "Puerto Rico"], odd: 3, why: "Puerto Rico es un territorio, no un estado" },
      { words: ["Tomate", "Pepino", "Aguacate", "Zanahoria"], odd: 3, why: "La zanahoria es una raíz (los demás son botánicamente frutos)" },
      { words: ["Araña", "Garrapata", "Ácaro", "Escarabajo"], odd: 3, why: "El escarabajo es un insecto (los demás son arácnidos)" },
      { words: ["Oro", "Plata", "Cobre", "Bronce"], odd: 3, why: "El bronce es una aleación (los demás son elementos puros)" }] },
  anag: { id: "rsv-wn-anag",
    en: { letters: "STREAK", valid: ["skater","strake","streak","takers","asker","aster","eskar","karst","karts","rakes","rates","saker","skate","stake","stare","stark","steak","taker","takes","tares","teaks","tears","treks","ares","arks","arse","arts","ates","ears","east","eats","eras","erst","etas","kaes","kart","kats","keas","rake","rase","rate","rats","rest","rets","sake","sark","sate","sear","seat","sera","seta","skat","star","take","tare","tars","task","teak","tear","teas","trek","tsar","are","ark","ars","art","ask","ate","ear","eat","era","ers","eta","kae","kas","kat","kea","ras","rat","res","ret","sae","sat","sea","ser","set","ska","tae","tar","tas","tea","tsk"],
      common: ["skater","streak","takers","asker","rakes","rates","skate","stake","stare","stark","steak","taker","takes","tears","arts","east","eats","rake","rate","sake","seat","star","take","task","teak","tear","trek","tsar","are","ark","art","ask","ate","ear","eat","era","rat","sat","sea","set","tar","tea"] } }
};
module.exports = { wr, hist, sports, think, word };

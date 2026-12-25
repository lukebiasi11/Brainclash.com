/* Reserve bank content data (source for reserve.js). Every item approved:false. Authored Dec 14, 2026; revised Dec 14 (evening) to drop used, rejected and Dec 16-draft items (tools/reserve-blocklist.js). */
const wr = [
  { id: "rsv-wr-1", en: { pins: [{ name: "Great Smoky Mountains National Park, USA", lat: 35.6118, lon: -83.4895 }, { name: "Bagan, Myanmar", lat: 21.1717, lon: 94.8585 }] },
    es: { pins: [{ name: "Parque Nacional de las Great Smoky Mountains, EE. UU." }, { name: "Bagan, Myanmar" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-2", en: { pins: [{ name: "Iguazu Falls, Argentina/Brazil", lat: -25.6953, lon: -54.4367 }, { name: "Geirangerfjord, Norway", lat: 62.1049, lon: 7.2057 }] },
    es: { pins: [{ name: "Cataratas del Iguazú, Argentina/Brasil" }, { name: "Fiordo de Geiranger, Noruega" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-3", en: { pins: [{ name: "Blue Lagoon, Iceland", lat: 63.8804, lon: -22.4495 }, { name: "Zhangjiajie National Forest Park, China", lat: 29.3167, lon: 110.4333 }] },
    es: { pins: [{ name: "Laguna Azul, Islandia" }, { name: "Parque Forestal Nacional de Zhangjiajie, China" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-4", en: { pins: [{ name: "Panama Canal (Miraflores Locks), Panama", lat: 8.9971, lon: -79.5919 }, { name: "Terracotta Army, Xi'an, China", lat: 34.385, lon: 109.2731 }] },
    es: { pins: [{ name: "Canal de Panamá (esclusas de Miraflores), Panamá" }, { name: "Ejército de Terracota, Xi'an, China" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-5", en: { pins: [{ name: "Galápagos Islands, Ecuador", lat: -0.6255, lon: -90.3679 }, { name: "Rock-hewn churches of Lalibela, Ethiopia", lat: 12.0317, lon: 39.0411 }] },
    es: { pins: [{ name: "Islas Galápagos, Ecuador" }, { name: "Iglesias excavadas en la roca de Lalibela, Etiopía" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-6", en: { pins: [{ name: "Grand Palace, Bangkok, Thailand", lat: 13.7501, lon: 100.492 }, { name: "Reine, Lofoten Islands, Norway", lat: 67.9324, lon: 13.0887 }] },
    es: { pins: [{ name: "Gran Palacio, Bangkok, Tailandia" }, { name: "Reine, islas Lofoten, Noruega" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-7", en: { pins: [{ name: "Easter Island (Rapa Nui), Chile", lat: -27.12, lon: -109.35 }, { name: "Angel Falls, Venezuela", lat: 5.9675, lon: -62.5356 }] },
    es: { pins: [{ name: "Isla de Pascua (Rapa Nui), Chile" }, { name: "Salto Ángel, Venezuela" }] }, difficulty: ["easy", "medium-hard"] }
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
    en: { type: "timeline", theme: "Super Bowl halftime shows", events: [
      ["🌧️", "Prince plays through a downpour at the Super Bowl halftime show", 2007],
      ["👑", "Beyoncé headlines the Super Bowl halftime show and reunites Destiny's Child", 2013],
      ["🦁", "Katy Perry rides a giant mechanical lion into her Super Bowl halftime show", 2015],
      ["⭐", "Lady Gaga opens her Super Bowl halftime show from the stadium roof", 2017],
      ["💃", "Shakira and Jennifer Lopez share the Super Bowl halftime stage", 2020]],
      explain: "Prince played the Super Bowl XLI halftime show in a downpour on February 4, 2007 (NFL; Wikipedia). Beyoncé headlined the Super Bowl XLVII halftime show on February 3, 2013, with a Destiny's Child reunion (NFL; Wikipedia). Katy Perry headlined the Super Bowl XLIX halftime show on February 1, 2015, riding in on a giant mechanical lion (NFL; Wikipedia). Lady Gaga performed at the Super Bowl LI halftime show on February 5, 2017, opening on the roof of NRG Stadium (NFL; Wikipedia). Shakira and Jennifer Lopez co-headlined the Super Bowl LIV halftime show on February 2, 2020 (NFL; Wikipedia)." },
    es: { theme: "Shows de medio tiempo del Super Bowl", events: [
      [null, "Prince toca bajo un aguacero en el show de medio tiempo del Super Bowl", null],
      [null, "Beyoncé encabeza el show de medio tiempo del Super Bowl y reúne a Destiny's Child", null],
      [null, "Katy Perry entra montada en un león mecánico gigante a su show de medio tiempo del Super Bowl", null],
      [null, "Lady Gaga abre su show de medio tiempo del Super Bowl desde el techo del estadio", null],
      [null, "Shakira y Jennifer Lopez comparten el escenario del medio tiempo del Super Bowl", null]],
      explain: "Prince tocó en el show de medio tiempo del Super Bowl XLI bajo un aguacero el 4 de febrero de 2007 (NFL; Wikipedia). Beyoncé encabezó el show de medio tiempo del Super Bowl XLVII el 3 de febrero de 2013, con la reunión de Destiny's Child (NFL; Wikipedia). Katy Perry encabezó el show de medio tiempo del Super Bowl XLIX el 1 de febrero de 2015 y entró montada en un león mecánico gigante (NFL; Wikipedia). Lady Gaga se presentó en el show de medio tiempo del Super Bowl LI el 5 de febrero de 2017 y abrió desde el techo del NRG Stadium (NFL; Wikipedia). Shakira y Jennifer Lopez encabezaron juntas el show de medio tiempo del Super Bowl LIV el 2 de febrero de 2020 (NFL; Wikipedia)." } },
  { id: "rsv-tw-4",
    en: { type: "timeline", theme: "TV moments everyone talked about", events: [
      ["💰", "Who Wants to Be a Millionaire premieres on ABC and becomes a prime-time hit", 1999],
      ["🚗", "Oprah Winfrey gives a new car to every person in her studio audience", 2004],
      ["🎭", "Betty White hosts Saturday Night Live at age 88", 2010],
      ["🤳", "Ellen DeGeneres snaps a star-packed Oscars selfie that breaks the record for most retweets", 2014],
      ["🏀", "The Last Dance, a documentary series about Michael Jordan's Chicago Bulls, premieres on ESPN", 2020]],
      explain: "Who Wants to Be a Millionaire premiered on ABC on August 16, 1999 (ABC; Wikipedia). On September 13, 2004, Oprah Winfrey gave a new Pontiac G6 to each of the 276 people in her studio audience (The Oprah Winfrey Show; Autoweek). Betty White hosted Saturday Night Live on May 8, 2010, at age 88 (NBC; Wikipedia). Ellen DeGeneres took her Oscars selfie on March 2, 2014, and it became the most retweeted post on Twitter at the time (ABC; Wikipedia). The Last Dance premiered on ESPN on April 19, 2020 (ESPN; Wikipedia)." },
    es: { theme: "Momentos de la tele de los que todos hablaron", events: [
      [null, "Who Wants to Be a Millionaire se estrena en ABC y se convierte en un éxito en horario estelar", null],
      [null, "Oprah Winfrey regala un auto nuevo a cada persona del público de su estudio", null],
      [null, "Betty White presenta Saturday Night Live a los 88 años", null],
      [null, "Ellen DeGeneres se toma una selfie con estrellas en los Óscar que rompe el récord de retuits", null],
      [null, "The Last Dance, una serie documental sobre los Chicago Bulls de Michael Jordan, se estrena en ESPN", null]],
      explain: "Who Wants to Be a Millionaire se estrenó en ABC el 16 de agosto de 1999 (ABC; Wikipedia). El 13 de septiembre de 2004, Oprah Winfrey regaló un Pontiac G6 nuevo a cada una de las 276 personas del público de su estudio (The Oprah Winfrey Show; Autoweek). Betty White presentó Saturday Night Live el 8 de mayo de 2010, a los 88 años (NBC; Wikipedia). Ellen DeGeneres se tomó su selfie de los Óscar el 2 de marzo de 2014 y fue la publicación más retuiteada de Twitter hasta ese momento (ABC; Wikipedia). The Last Dance se estrenó en ESPN el 19 de abril de 2020 (ESPN; Wikipedia)." } },
  { id: "rsv-tw-5",
    en: { type: "timeline", theme: "Underdogs who stunned sports fans", events: [
      ["⛸️", "Steven Bradbury wins Australia's first Winter Olympic gold after the skaters ahead of him fall", 2002],
      ["🏈", "The New York Giants stun the unbeaten Patriots in Super Bowl XLII", 2008],
      ["🏆", "The Dallas Mavericks beat the Miami Heat for their first NBA championship", 2011],
      ["🔥", "The Cleveland Cavaliers come back from 3-1 down to beat the 73-win Warriors in the NBA Finals", 2016],
      ["🏀", "UMBC becomes the first 16 seed to beat a 1 seed in the men's NCAA tournament", 2018]],
      explain: "Steven Bradbury won the 1000 m short track final at the Salt Lake City Olympics on February 16, 2002, Australia's first Winter Olympic gold (International Olympic Committee; Wikipedia). The New York Giants beat the Patriots 17-14 in Super Bowl XLII on February 3, 2008, ending New England's unbeaten season (NFL; Wikipedia). The Dallas Mavericks beat the Miami Heat in six games to win their first NBA title on June 12, 2011 (NBA.com; Wikipedia). The Cleveland Cavaliers beat the 73-9 Golden State Warriors in Game 7 on June 19, 2016, after trailing the series 3-1 (NBA.com; Wikipedia). UMBC beat top-seeded Virginia 74-54 on March 16, 2018, the first 16 seed to beat a 1 seed (NCAA; Wikipedia)." },
    es: { theme: "Sorpresas que dejaron boquiabiertos a los fanáticos del deporte", events: [
      [null, "Steven Bradbury gana el primer oro olímpico de invierno de Australia después de que caen los patinadores que iban delante", null],
      [null, "Los New York Giants sorprenden a los invictos Patriots en el Super Bowl XLII", null],
      [null, "Los Dallas Mavericks vencen al Miami Heat y ganan su primer campeonato de la NBA", null],
      [null, "Los Cleveland Cavaliers remontan un 3-1 en contra y vencen a los Warriors de las 73 victorias en las Finales de la NBA", null],
      [null, "UMBC se convierte en el primer equipo sembrado 16 que vence a uno sembrado 1 en el torneo masculino de la NCAA", null]],
      explain: "Steven Bradbury ganó la final de 1000 m de patinaje de velocidad en pista corta en los Juegos de Salt Lake City el 16 de febrero de 2002, el primer oro olímpico de invierno de Australia (Comité Olímpico Internacional; Wikipedia). Los New York Giants vencieron 17-14 a los Patriots en el Super Bowl XLII el 3 de febrero de 2008 y acabaron con la temporada invicta de Nueva Inglaterra (NFL; Wikipedia). Los Dallas Mavericks vencieron al Miami Heat en seis juegos y ganaron su primer título de la NBA el 12 de junio de 2011 (NBA.com; Wikipedia). Los Cleveland Cavaliers vencieron a los Golden State Warriors (73-9) en el séptimo juego el 19 de junio de 2016, tras ir abajo 3-1 en la serie (NBA.com; Wikipedia). UMBC venció 74-54 a Virginia, sembrado número 1, el 16 de marzo de 2018, y fue el primer sembrado 16 en vencer a un sembrado 1 (NCAA; Wikipedia)." } },
  { id: "rsv-tw-6",
    en: { type: "timeline", theme: "Launches and landings", events: [
      ["👨‍🚀", "John Glenn returns to space at age 77", 1998],
      ["🚀", "Atlantis lands and the Space Shuttle program comes to an end", 2011],
      ["♻️", "SpaceX lands a rocket booster upright for the first time", 2015],
      ["🚗", "SpaceX launches a Tesla Roadster into space on the Falcon Heavy", 2018],
      ["🔴", "NASA's Perseverance rover lands on Mars", 2021]],
      explain: "John Glenn lifted off aboard the space shuttle Discovery on October 29, 1998, at age 77 (NASA; Wikipedia). Atlantis landed on July 21, 2011, ending the Space Shuttle program that began in 1981 (NASA; Wikipedia). SpaceX landed a Falcon 9 first stage upright for the first time on December 21, 2015 (SpaceX; Wikipedia). The Falcon Heavy launched Elon Musk's Tesla Roadster into space on February 6, 2018 (SpaceX; Wikipedia). NASA's Perseverance rover landed on Mars on February 18, 2021 (NASA; Wikipedia)." },
    es: { theme: "Lanzamientos y aterrizajes", events: [
      [null, "John Glenn regresa al espacio a los 77 años", null],
      [null, "Atlantis aterriza y el programa del transbordador espacial llega a su fin", null],
      [null, "SpaceX aterriza un propulsor de cohete en posición vertical por primera vez", null],
      [null, "SpaceX lanza un Tesla Roadster al espacio en el Falcon Heavy", null],
      [null, "El róver Perseverance de la NASA aterriza en Marte", null]],
      explain: "John Glenn despegó a bordo del transbordador espacial Discovery el 29 de octubre de 1998, a los 77 años (NASA; Wikipedia). Atlantis aterrizó el 21 de julio de 2011 y puso fin al programa del transbordador espacial, que comenzó en 1981 (NASA; Wikipedia). SpaceX aterrizó en posición vertical la primera etapa de un Falcon 9 por primera vez el 21 de diciembre de 2015 (SpaceX; Wikipedia). El Falcon Heavy lanzó al espacio el Tesla Roadster de Elon Musk el 6 de febrero de 2018 (SpaceX; Wikipedia). El róver Perseverance de la NASA aterrizó en Marte el 18 de febrero de 2021 (NASA; Wikipedia)." } },
  { id: "rsv-tw-7",
    en: { type: "timeline", theme: "Broadway sensations", events: [
      ["🎶", "Rent opens on Broadway", 1996],
      ["🕺", "Mamma Mia! opens on Broadway", 2001],
      ["🧙", "Wicked opens on Broadway", 2003],
      ["🎭", "The Book of Mormon opens on Broadway", 2011],
      ["🎩", "Hamilton opens on Broadway", 2015]],
      explain: "Rent opened on Broadway at the Nederlander Theatre on April 29, 1996 (Wikipedia). Mamma Mia! opened on Broadway on October 18, 2001 (Wikipedia). Wicked opened on Broadway on October 30, 2003 (Wikipedia). The Book of Mormon opened on Broadway on March 24, 2011 (Wikipedia). Hamilton opened on Broadway on August 6, 2015 (Wikipedia)." },
    es: { theme: "Éxitos de Broadway", events: [
      [null, "Rent se estrena en Broadway", null],
      [null, "Mamma Mia! se estrena en Broadway", null],
      [null, "Wicked se estrena en Broadway", null],
      [null, "The Book of Mormon se estrena en Broadway", null],
      [null, "Hamilton se estrena en Broadway", null]],
      explain: "Rent se estrenó en Broadway, en el teatro Nederlander, el 29 de abril de 1996 (Wikipedia). Mamma Mia! se estrenó en Broadway el 18 de octubre de 2001 (Wikipedia). Wicked se estrenó en Broadway el 30 de octubre de 2003 (Wikipedia). The Book of Mormon se estrenó en Broadway el 24 de marzo de 2011 (Wikipedia). Hamilton se estrenó en Broadway el 6 de agosto de 2015 (Wikipedia)." } }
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
        clues: ["She was born in a one-room cabin in Sevier County, Tennessee, one of twelve children.", "She wrote and sang the hits \"Jolene\" and \"9 to 5\", and the second was the title song of a 1980 comedy she starred in.", "She became a co-owner of a Tennessee theme park and started the Imagination Library, which mails free books to children."],
        answer: "Dolly Parton", accept: ["Dolly Parton", "Parton", "Dolly", "Dolly Partin", "Dolly Parten", "Dolly Partan", "Dolley Parton", "Dollie Parton"], exactOnly: ["Dolly"],
        wrong: ["reba mcentire", "loretta lynn", "tammy wynette", "shania twain", "carrie underwood", "patsy cline", "miranda lambert", "kelly clarkson", "emmylou harris"],
        explain: "Dolly Parton was born in Sevier County, Tennessee, the fourth of twelve children, wrote and sang \"Jolene\" and \"9 to 5\" (the title song of the 1980 film she starred in), and has been a co-owner of the Dollywood theme park since 1986 and the founder of the Imagination Library book program (Dolly Parton; Dollywood; Wikipedia)." }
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
        clues: ["Nació en una cabaña de una sola habitación en el condado de Sevier, Tennessee, una de doce hermanos.", "Escribió y cantó los éxitos \"Jolene\" y \"9 to 5\", y la segunda fue la canción principal de una comedia de 1980 que protagonizó.", "Se convirtió en copropietaria de un parque temático en Tennessee y creó la Imagination Library, que envía libros gratis a los niños."],
        explain: "Dolly Parton nació en el condado de Sevier, Tennessee, la cuarta de doce hermanos, escribió y cantó \"Jolene\" y \"9 to 5\" (la canción principal de la película de 1980 que protagonizó) y es copropietaria del parque temático Dollywood desde 1986 y fundadora del programa de libros Imagination Library (Dolly Parton; Dollywood; Wikipedia)." }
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
        explain: "Doja Cat's \"Say So\" is from her 2019 album Hot Pink and was released as a single in January 2020, Chappell Roan's \"Good Luck, Babe!\" came out in 2024, Travis Scott's \"Sicko Mode\" came out in 2018, and Cardi B's \"Bodak Yellow\" came out in 2017 (Billboard; Wikipedia)." }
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
        explain: "\"Say So\", de Doja Cat, es de su álbum Hot Pink de 2019 y salió como sencillo en enero de 2020; \"Good Luck, Babe!\", de Chappell Roan, salió en 2024; \"Sicko Mode\", de Travis Scott, salió en 2018; y \"Bodak Yellow\", de Cardi B, salió en 2017 (Billboard; Wikipedia)." }
    ] },
  { id: "rsv-sp-4", subjects: ["Mike Myers, Eddie Murphy, Cameron Diaz, Antonio Banderas", "Scottie Scheffler", "Bruce Springsteen"], styles: ["match", "order", "reveal-ladder"],
    en: [
      { type: "match", kind: "actor", visual: "🎬", q: "Match each star to the animated character they voice.",
        left: ["Mike Myers", "Eddie Murphy", "Cameron Diaz", "Antonio Banderas"], right: ["Princess Fiona", "Shrek", "Puss in Boots", "Donkey"], pairs: [1, 3, 0, 2],
        hint: hintMatchStar,
        explain: "In the Shrek movies, Mike Myers voices Shrek, Eddie Murphy voices Donkey, Cameron Diaz voices Princess Fiona and Antonio Banderas voices Puss in Boots (DreamWorks Animation; Wikipedia)." },
      { type: "order", kind: "celebrity", visual: "⛳", pairScoring: true, q: "Put these Scottie Scheffler wins in order, earliest first.",
        items: ["Wins his first Masters", "Wins his second Masters", "Wins Olympic gold in Paris", "Wins the PGA Championship at Quail Hollow", "Wins the Open Championship at Royal Portrush"], hint: hintOrder,
        explain: "Scottie Scheffler won his first Masters on April 10, 2022, his second on April 14, 2024, and the Olympic gold medal in Paris on August 4, 2024. In 2025 he won the PGA Championship at Quail Hollow on May 18 and the Open Championship at Royal Portrush on July 20 (Masters Tournament; PGA Tour; Olympics.com; Wikipedia)." },
      { type: "reveal", kind: "singer", visual: "🎸", prompt: "Name this rock star from his career clues.",
        clues: ["He was born in Long Branch, New Jersey, in 1949, and he grew up in nearby Freehold.", "His 1975 album Born to Run made him a star, and his 1984 album Born in the U.S.A. produced a record-tying seven Top 10 singles.", "Nicknamed \"The Boss\", he leads the E Street Band and has played a hit solo show on Broadway."],
        answer: "Bruce Springsteen", accept: ["Bruce Springsteen", "Springsteen", "Bruce", "Bruce Springstein", "Bruce Springsteene", "Bruce Springsten", "Bruce Springstine", "Bruce Springsteem"], exactOnly: ["Bruce"],
        wrong: ["bruce willis", "billy joel", "bon jovi", "bob dylan", "tom petty", "neil diamond", "john mellencamp", "bruce lee"],
        explain: "Bruce Springsteen was born in Long Branch, New Jersey, on September 23, 1949, and grew up in Freehold. Born to Run came out in 1975, and Born in the U.S.A. (1984) produced a record-tying seven Top 10 singles. He is nicknamed \"The Boss\", leads the E Street Band and has performed Springsteen on Broadway (Wikipedia; Billboard)." }
    ],
    es: [
      { q: "Relaciona a cada estrella con el personaje animado al que le da voz.",
        left: ["Mike Myers", "Eddie Murphy", "Cameron Diaz", "Antonio Banderas"], right: ["Princesa Fiona", "Shrek", "El Gato con Botas", "Burro"],
        hint: hintMatchStar,
        explain: "En las películas de Shrek, Mike Myers le da voz a Shrek, Eddie Murphy a Burro, Cameron Diaz a la princesa Fiona y Antonio Banderas al Gato con Botas (DreamWorks Animation; Wikipedia)." },
      { q: "Ordena estos triunfos de Scottie Scheffler, del más antiguo al más reciente.",
        items: ["Gana su primer Masters", "Gana su segundo Masters", "Gana el oro olímpico en París", "Gana el Campeonato de la PGA en Quail Hollow", "Gana el Abierto Británico en Royal Portrush"], hint: hintOrder,
        explain: "Scottie Scheffler ganó su primer Masters el 10 de abril de 2022, el segundo el 14 de abril de 2024 y la medalla de oro olímpica en París el 4 de agosto de 2024. En 2025 ganó el Campeonato de la PGA en Quail Hollow el 18 de mayo y el Abierto Británico en Royal Portrush el 20 de julio (Masters Tournament; PGA Tour; Olympics.com; Wikipedia)." },
      { prompt: "Identifica a esta estrella del rock por las pistas de su carrera.",
        clues: ["Nació en Long Branch, Nueva Jersey, en 1949, y creció en la cercana Freehold.", "Su álbum Born to Run de 1975 lo convirtió en estrella, y su álbum Born in the U.S.A. de 1984 produjo siete sencillos en el Top 10, un récord compartido.", "Apodado \"The Boss\", dirige la E Street Band y ha presentado un exitoso espectáculo en solitario en Broadway."],
        explain: "Bruce Springsteen nació en Long Branch, Nueva Jersey, el 23 de septiembre de 1949 y creció en Freehold. Born to Run salió en 1975 y Born in the U.S.A. (1984) produjo siete sencillos en el Top 10, un récord compartido. Es apodado \"The Boss\", dirige la E Street Band y ha presentado Springsteen on Broadway (Wikipedia; Billboard)." }
    ] },
  { id: "rsv-sp-5", subjects: ["Coldplay albums", "Jimmy Butler", "Matthew McConaughey"], styles: ["order", "career-path", "reveal-ladder"],
    en: [
      { type: "order", kind: "singer", visual: "🎵", pairScoring: true, q: "Put these Coldplay albums in order of release, earliest first.",
        items: ["Parachutes", "A Rush of Blood to the Head", "X&Y", "Viva la Vida or Death and All His Friends", "Mylo Xyloto"], hint: hintOrder,
        explain: "Coldplay released Parachutes in 2000, A Rush of Blood to the Head in 2002, X&Y in 2005, Viva la Vida or Death and All His Friends in 2008 and Mylo Xyloto in 2011 (Coldplay; Wikipedia)." },
      { type: "reveal", kind: "celebrity", visual: "🏀", prompt: "Name this NBA star from his career stops, in order.",
        clues: ["He played at Marquette and was the 30th pick of the 2011 NBA Draft, taken by the Chicago Bulls.", "He won Most Improved Player in 2015, then played for the Minnesota Timberwolves and the Philadelphia 76ers.", "He led the Miami Heat to the NBA Finals in 2020 and 2023, and the Golden State Warriors traded for him in 2025."],
        answer: "Jimmy Butler", accept: ["Jimmy Butler", "Butler", "Jimmy", "Jimmy Buttler", "Jimmy Butlar", "Jimmy Butler III", "Jimmy Buttlers"], exactOnly: ["Jimmy"],
        wrong: ["jayson tatum", "bam adebayo", "devin booker", "kyle lowry", "dwyane wade", "kawhi leonard", "paul george", "karl-anthony towns"],
        explain: "Jimmy Butler was the 30th pick of the 2011 NBA Draft out of Marquette (Chicago Bulls), won Most Improved Player in 2015, played for the Timberwolves and the 76ers, led the Heat to the NBA Finals in 2020 and 2023, and was traded to the Golden State Warriors in February 2025 (NBA.com; Wikipedia)." },
      { type: "reveal", kind: "actor", visual: "🎬", prompt: "Name this actor from his career clues.",
        clues: ["He first became famous for the line \"Alright, alright, alright\" in the 1993 film Dazed and Confused.", "He won the Best Actor Oscar for playing Ron Woodroof in Dallas Buyers Club.", "He starred in the space epic Interstellar and in the first season of the HBO series True Detective."],
        answer: "Matthew McConaughey", accept: ["Matthew McConaughey", "McConaughey", "Matthew McConaughy", "Matthew Mcconaughey", "Matthew McConnaughey", "Matthew McConaghey", "Matthew Mcconaughy", "Matthew McConnaughy"],
        wrong: ["brad pitt", "ryan gosling", "christian bale", "leonardo dicaprio", "matthew perry", "woody harrelson", "jared leto", "owen wilson"],
        explain: "Matthew McConaughey said \"Alright, alright, alright\" in his first film, Dazed and Confused (1993), won the Oscar for Best Actor for Dallas Buyers Club at the March 2, 2014 ceremony, and starred in Interstellar (2014) and the first season of True Detective (2014) (Academy of Motion Picture Arts and Sciences; HBO; Wikipedia)." }
    ],
    es: [
      { q: "Ordena estos álbumes de Coldplay por fecha de lanzamiento, del más antiguo al más reciente.",
        items: ["Parachutes", "A Rush of Blood to the Head", "X&Y", "Viva la Vida or Death and All His Friends", "Mylo Xyloto"], hint: hintOrder,
        explain: "Coldplay lanzó Parachutes en 2000, A Rush of Blood to the Head en 2002, X&Y en 2005, Viva la Vida or Death and All His Friends en 2008 y Mylo Xyloto en 2011 (Coldplay; Wikipedia)." },
      { prompt: "Identifica a esta estrella de la NBA por las paradas de su carrera, en orden.",
        clues: ["Jugó en Marquette y fue la selección número 30 del Draft de la NBA de 2011, elegido por los Chicago Bulls.", "Ganó el premio al Jugador Más Mejorado en 2015 y después jugó con los Minnesota Timberwolves y los Philadelphia 76ers.", "Llevó al Miami Heat a las Finales de la NBA en 2020 y 2023, y en 2025 los Golden State Warriors lo adquirieron mediante un traspaso."],
        explain: "Jimmy Butler fue la selección número 30 del Draft de la NBA de 2011 desde Marquette (Chicago Bulls), ganó el premio al Jugador Más Mejorado en 2015, jugó con los Timberwolves y los 76ers, llevó al Heat a las Finales de la NBA en 2020 y 2023, y fue traspasado a los Golden State Warriors en febrero de 2025 (NBA.com; Wikipedia)." },
      { prompt: "Identifica a este actor por las pistas de su carrera.",
        clues: ["Se hizo famoso por la frase \"Alright, alright, alright\" en la película Dazed and Confused de 1993.", "Ganó el Óscar a Mejor Actor por interpretar a Ron Woodroof en Dallas Buyers Club.", "Protagonizó la epopeya espacial Interstellar y la primera temporada de la serie de HBO True Detective."],
        explain: "Matthew McConaughey dijo \"Alright, alright, alright\" en su primera película, Dazed and Confused (1993), ganó el Óscar a Mejor Actor por Dallas Buyers Club en la ceremonia del 2 de marzo de 2014 y protagonizó Interstellar (2014) y la primera temporada de True Detective (2014) (Academia de Cine; HBO; Wikipedia)." }
    ] },
  { id: "rsv-sp-6", subjects: ["NBA champions", "Viola Davis", "Imagine Dragons, Twenty One Pilots, Panic! at the Disco, Fall Out Boy"], styles: ["order", "reveal-ladder", "match"],
    en: [
      { type: "order", kind: "celebrity", visual: "🏆", pairScoring: true, q: "Put these NBA champions in order of the year they won the title, earliest first.",
        items: ["Toronto Raptors", "Los Angeles Lakers", "Milwaukee Bucks", "Golden State Warriors", "Denver Nuggets"], hint: hintOrder,
        explain: "The Toronto Raptors won the NBA title in 2019, the Los Angeles Lakers in 2020, the Milwaukee Bucks in 2021, the Golden State Warriors in 2022 and the Denver Nuggets in 2023 (NBA.com; Wikipedia)." },
      { type: "reveal", kind: "actor", visual: "🏆", prompt: "Name this actor from her career clues.",
        clues: ["She won Tony Awards for the plays King Hedley II in 2001 and Fences in 2010.", "In 2015 she became the first Black woman to win the Emmy for Outstanding Lead Actress in a Drama Series, for How to Get Away with Murder.", "She won the Oscar for Best Supporting Actress for the film version of Fences and completed her EGOT with a 2023 Grammy for the audiobook of her memoir Finding Me."],
        answer: "Viola Davis", accept: ["Viola Davis", "Davis", "Viola Davies", "Viola Daviss", "Viola Davi", "Viola Davies"],
        wrong: ["octavia spencer", "regina king", "lupita nyongo", "angela bassett", "taraji p henson", "whoopi goldberg", "halle berry", "jennifer hudson"],
        explain: "Viola Davis won Tony Awards for King Hedley II (2001) and Fences (2010), became the first Black woman to win the Emmy for Outstanding Lead Actress in a Drama Series in 2015 for How to Get Away with Murder, won the Oscar for Best Supporting Actress for the film Fences, and earned a Grammy for the audiobook of Finding Me in 2023 to complete her EGOT (Tony Awards; Television Academy; Wikipedia)." },
      { type: "match", kind: "singer", visual: "🎵", q: "Match each band to their hit song.",
        left: ["Imagine Dragons", "Twenty One Pilots", "Panic! at the Disco", "Fall Out Boy"], right: ["High Hopes", "Centuries", "Believer", "Stressed Out"], pairs: [2, 3, 0, 1],
        hint: { en: "Tap a band, then their song, to pair them.", es: "Toca una banda y luego su canción para emparejarlas." },
        explain: "Imagine Dragons' \"Believer\" came out in 2017, Twenty One Pilots' \"Stressed Out\" in 2015, Panic! at the Disco's \"High Hopes\" in 2018 and Fall Out Boy's \"Centuries\" in 2014 (Billboard; Wikipedia)." }
    ],
    es: [
      { q: "Ordena estos campeones de la NBA por el año en que ganaron el título, del más antiguo al más reciente.",
        items: ["Toronto Raptors", "Los Angeles Lakers", "Milwaukee Bucks", "Golden State Warriors", "Denver Nuggets"], hint: hintOrder,
        explain: "Los Toronto Raptors ganaron el título de la NBA en 2019, los Los Angeles Lakers en 2020, los Milwaukee Bucks en 2021, los Golden State Warriors en 2022 y los Denver Nuggets en 2023 (NBA.com; Wikipedia)." },
      { prompt: "Identifica a esta actriz por las pistas de su carrera.",
        clues: ["Ganó premios Tony por las obras King Hedley II en 2001 y Fences en 2010.", "En 2015 se convirtió en la primera mujer negra en ganar el Emmy a Mejor Actriz Principal en una serie dramática, por How to Get Away with Murder.", "Ganó el Óscar a Mejor Actriz de Reparto por la versión cinematográfica de Fences y completó su EGOT con un Grammy en 2023 por el audiolibro de sus memorias Finding Me."],
        explain: "Viola Davis ganó premios Tony por King Hedley II (2001) y Fences (2010), fue en 2015 la primera mujer negra en ganar el Emmy a Mejor Actriz Principal en una serie dramática por How to Get Away with Murder, ganó el Óscar a Mejor Actriz de Reparto por la película Fences y obtuvo en 2023 un Grammy por el audiolibro de Finding Me, con lo que completó su EGOT (Premios Tony; Academia de Televisión; Wikipedia)." },
      { q: "Relaciona a cada banda con su éxito.",
        left: ["Imagine Dragons", "Twenty One Pilots", "Panic! at the Disco", "Fall Out Boy"], right: ["High Hopes", "Centuries", "Believer", "Stressed Out"],
        hint: { en: "Tap a band, then their song, to pair them.", es: "Toca una banda y luego su canción para emparejarlas." },
        explain: "\"Believer\", de Imagine Dragons, salió en 2017; \"Stressed Out\", de Twenty One Pilots, en 2015; \"High Hopes\", de Panic! at the Disco, en 2018; y \"Centuries\", de Fall Out Boy, en 2014 (Billboard; Wikipedia)." }
    ] },
  { id: "rsv-sp-7", subjects: ["Pirates of the Caribbean films", "Jalen Hurts", "Jay-Z (Shawn Carter)"], styles: ["order", "reveal-ladder", "either-or-pair"],
    en: [
      { type: "order", kind: "actor", visual: "🏴‍☠️", pairScoring: true, q: "Put these Pirates of the Caribbean movies in order of release, earliest first.",
        items: ["The Curse of the Black Pearl", "Dead Man's Chest", "At World's End", "On Stranger Tides", "Dead Men Tell No Tales"], hint: hintOrder,
        explain: "In the US, The Curse of the Black Pearl opened on July 9, 2003, Dead Man's Chest on July 7, 2006, At World's End on May 25, 2007, On Stranger Tides on May 20, 2011 and Dead Men Tell No Tales on May 26, 2017 (Disney; Box Office Mojo; Wikipedia)." },
      { type: "reveal", kind: "celebrity", visual: "🏈", prompt: "Name this NFL quarterback from his career clues.",
        clues: ["He started at quarterback as a freshman at Alabama, then transferred to Oklahoma, where he finished second in the 2019 Heisman Trophy voting.", "The Philadelphia Eagles drafted him in the second round in 2020, and he led them to Super Bowl LVII in 2023.", "He was named Super Bowl MVP in 2025 when the Eagles beat the Kansas City Chiefs in Super Bowl LIX."],
        answer: "Jalen Hurts", accept: ["Jalen Hurts", "Hurts", "Jalen", "Jalen Hurt", "Jalen Hurtz", "Jalen Hurst", "Jaylen Hurts", "Jalen Hurtts"], exactOnly: ["Jalen"],
        wrong: ["patrick mahomes", "josh allen", "lamar jackson", "joe burrow", "jayden daniels", "dak prescott", "tua tagovailoa", "kyler murray"],
        explain: "Jalen Hurts started as a freshman at Alabama, transferred to Oklahoma and finished second in the 2019 Heisman voting, was drafted by the Eagles in the second round in 2020, led them to Super Bowl LVII in 2023, and was named MVP of Super Bowl LIX in 2025 (NFL; Wikipedia)." },
      { type: "pair", kind: "singer", visual: "🎤", prompt: { en: "Which came first?", es: "¿Cuál ocurrió primero?" },
        rounds: [
          { left: { en: "Jay-Z releases The Black Album", es: "Jay-Z lanza The Black Album" }, right: { en: "Jay-Z releases his debut album Reasonable Doubt", es: "Jay-Z lanza su álbum debut Reasonable Doubt" }, correct: "right", note: { en: "Reasonable Doubt: June 25, 1996. The Black Album: November 14, 2003.", es: "Reasonable Doubt: 25 de junio de 1996. The Black Album: 14 de noviembre de 2003." } },
          { left: { en: "Jay-Z marries Beyoncé", es: "Jay-Z se casa con Beyoncé" }, right: { en: "Jay-Z and Kanye West release Watch the Throne", es: "Jay-Z y Kanye West lanzan Watch the Throne" }, correct: "left", note: { en: "Wedding: April 4, 2008. Watch the Throne: August 8, 2011.", es: "Boda: 4 de abril de 2008. Watch the Throne: 8 de agosto de 2011." } },
          { left: { en: "Jay-Z and Beyoncé welcome their daughter Blue Ivy", es: "Jay-Z y Beyoncé dan la bienvenida a su hija Blue Ivy" }, right: { en: "Jay-Z releases \"Empire State of Mind\" with Alicia Keys", es: "Jay-Z lanza \"Empire State of Mind\" con Alicia Keys" }, correct: "right", note: { en: "\"Empire State of Mind\": 2009. Blue Ivy was born January 7, 2012.", es: "\"Empire State of Mind\": 2009. Blue Ivy nació el 7 de enero de 2012." } },
          { left: { en: "Jay-Z releases the album 4:44", es: "Jay-Z lanza el álbum 4:44" }, right: { en: "Jay-Z relaunches the streaming service Tidal", es: "Jay-Z relanza el servicio de streaming Tidal" }, correct: "right", note: { en: "Tidal relaunch: March 30, 2015. 4:44: June 30, 2017.", es: "Relanzamiento de Tidal: 30 de marzo de 2015. 4:44: 30 de junio de 2017." } },
          { left: { en: "Jay-Z becomes the first rapper inducted into the Songwriters Hall of Fame", es: "Jay-Z es el primer rapero incluido en el Salón de la Fama de los Compositores" }, right: { en: "Jay-Z is inducted into the Rock and Roll Hall of Fame", es: "Jay-Z es incluido en el Salón de la Fama del Rock and Roll" }, correct: "left", note: { en: "Songwriters Hall of Fame: June 15, 2017. Rock and Roll Hall of Fame: October 30, 2021.", es: "Salón de la Fama de los Compositores: 15 de junio de 2017. Salón de la Fama del Rock and Roll: 30 de octubre de 2021." } }
        ],
        explain: "Reasonable Doubt came out on June 25, 1996 and The Black Album on November 14, 2003. Jay-Z married Beyoncé on April 4, 2008, and Watch the Throne with Kanye West came out on August 8, 2011. \"Empire State of Mind\" came out in 2009 and Blue Ivy was born on January 7, 2012. Tidal was relaunched on March 30, 2015, and 4:44 came out on June 30, 2017. He became the first rapper in the Songwriters Hall of Fame on June 15, 2017, and joined the Rock and Roll Hall of Fame on October 30, 2021 (Billboard; Songwriters Hall of Fame; Rock and Roll Hall of Fame; Wikipedia)." }
    ],
    es: [
      { q: "Ordena estas películas de Piratas del Caribe por fecha de estreno, de la más antigua a la más reciente.",
        items: ["La maldición de la Perla Negra", "El cofre del hombre muerto", "En el fin del mundo", "En mareas misteriosas", "La venganza de Salazar"], hint: hintOrder,
        explain: "En EE. UU., La maldición de la Perla Negra se estrenó el 9 de julio de 2003, El cofre del hombre muerto el 7 de julio de 2006, En el fin del mundo el 25 de mayo de 2007, En mareas misteriosas el 20 de mayo de 2011 y La venganza de Salazar (Dead Men Tell No Tales) el 26 de mayo de 2017 (Disney; Box Office Mojo; Wikipedia)." },
      { prompt: "Identifica a este mariscal de campo de la NFL por las pistas de su carrera.",
        clues: ["Fue mariscal de campo titular como estudiante de primer año en Alabama y luego se transfirió a Oklahoma, donde terminó segundo en la votación del Trofeo Heisman de 2019.", "Los Philadelphia Eagles lo eligieron en la segunda ronda en 2020 y los llevó al Super Bowl LVII en 2023.", "Fue nombrado MVP del Super Bowl en 2025, cuando los Eagles vencieron a los Kansas City Chiefs en el Super Bowl LIX."],
        explain: "Jalen Hurts fue titular como estudiante de primer año en Alabama, se transfirió a Oklahoma y terminó segundo en la votación del Heisman de 2019, fue elegido por los Eagles en la segunda ronda en 2020, los llevó al Super Bowl LVII en 2023 y fue nombrado MVP del Super Bowl LIX en 2025 (NFL; Wikipedia)." },
      { prompt: "¿Cuál ocurrió primero?",
        explain: "Reasonable Doubt salió el 25 de junio de 1996 y The Black Album el 14 de noviembre de 2003. Jay-Z se casó con Beyoncé el 4 de abril de 2008 y Watch the Throne, con Kanye West, salió el 8 de agosto de 2011. \"Empire State of Mind\" salió en 2009 y Blue Ivy nació el 7 de enero de 2012. Tidal se relanzó el 30 de marzo de 2015 y 4:44 salió el 30 de junio de 2017. Fue el primer rapero en el Salón de la Fama de los Compositores el 15 de junio de 2017 y entró al Salón de la Fama del Rock and Roll el 30 de octubre de 2021 (Billboard; Salón de la Fama de los Compositores; Salón de la Fama del Rock and Roll; Wikipedia)." }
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
      explain: "El Empire State Building mide 1,454 pies (443.2 m) desde el suelo hasta la punta de su antena; su azotea está a 1,250 pies (381 m) (Empire State Building)." } },
  { id: "rsv-tf-4", part: "riddle",
    en: { part: "riddle", pts: 250, q: "What gets wetter the more it dries?",
      answers: ["a towel", "towel", "the towel", "towels"], aliases: ["a towle"], wrong: [], explain: "A towel. The more it dries you, the wetter it gets." },
    es: { q: "¿Qué se moja más cuanto más seca?",
      answers: ["una toalla", "toalla", "la toalla", "toallas"], aliases: [], wrong: [], explain: "Una toalla. Cuanto más te seca, más mojada queda." } },
  { id: "rsv-tf-5", part: "guesstimate",
    en: { part: "guesstimate", pts: 250, q: "Guesstimate: How tall is the Gateway Arch in St. Louis, in feet?", answer: 630, unit: "feet",
      min: 0, max: 1500, step: 1, start: 0, typed: true, fullWithinPct: 5, zeroAt: 60, source: "Gateway Arch",
      explain: "The Gateway Arch in St. Louis, Missouri, is 630 feet (192 m) tall, making it the world's tallest arch (Gateway Arch National Park; Wikipedia)." },
    es: { q: "Estimación: ¿Qué altura tiene el Gateway Arch de San Luis, en pies?", unit: "pies", source: "Gateway Arch",
      explain: "El Gateway Arch de San Luis, Misuri, mide 630 pies (192 m), por lo que es el arco más alto del mundo (Gateway Arch National Park; Wikipedia)." } },
  { id: "rsv-tf-6", part: "riddle",
    en: { part: "riddle", pts: 250, q: "The more of me you take, the more you leave behind. What am I?",
      answers: ["footsteps", "steps", "footprints", "your footsteps", "footstep", "a footstep", "a footprint", "footprint"], aliases: ["foot steps", "foot prints"], wrong: [], explain: "Footsteps. Every step you take leaves another one behind you." },
    es: { q: "Cuantos más me llevas, más dejas atrás. ¿Qué soy?",
      answers: ["pasos", "los pasos", "huellas", "las huellas", "un paso", "una huella", "pisadas", "las pisadas"], aliases: [], wrong: [], explain: "Los pasos. Cada paso que das deja otro detrás de ti." } },
  { id: "rsv-tf-7", part: "sequence",
    en: { part: "sequence", pts: 250, q: "What number comes next in this sequence?", seq: [2, 6, 12, 20, 30],
      answers: ["42"], aliases: ["forty two", "forty-two"], explain: "42. The gaps between the numbers grow by 2 each time: +4, +6, +8, +10, so the next gap is +12 and 30 + 12 = 42." },
    es: { q: "¿Qué número sigue en esta secuencia?", answers: ["42"], aliases: ["cuarenta y dos"], explain: "42. Las diferencias entre los números aumentan de 2 en 2: +4, +6, +8, +10, así que la siguiente es +12 y 30 + 12 = 42." } }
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
// Second Word Nerd sets for the games that come round again inside the first week (Imposter on Dec 21, Anagram Rush on Dec 22): keyed by WORD_GAMES id, used for the second cycle.
const word2 = {
  odd: { id: "rsv-wn-odd-2",
    en: [
      { words: ["Apple", "Banana", "Grape", "Potato"], odd: 3, why: "A potato is a vegetable (the others are fruits)" },
      { words: ["Trumpet", "Guitar", "Violin", "Harp"], odd: 0, why: "A trumpet is a wind instrument (the others have strings)" },
      { words: ["Sparrow", "Bat", "Robin", "Eagle"], odd: 1, why: "A bat is a mammal (the others are birds)" },
      { words: ["Mercury", "Sun", "Venus", "Saturn"], odd: 1, why: "The Sun is a star (the others are planets)" },
      { words: ["Canada", "Cuba", "Peru", "Mexico"], odd: 2, why: "Peru is in South America (the others are in North America)" },
      { words: ["Lion", "Tiger", "Wolf", "Leopard"], odd: 2, why: "A wolf is a canine (the others are big cats)" },
      { words: ["Granite", "Ruby", "Emerald", "Sapphire"], odd: 0, why: "Granite is a rock (the others are gemstones)" },
      { words: ["Autumn", "Summer", "Monday", "Winter"], odd: 2, why: "Monday is a day of the week (the others are seasons)" }],
    es: [
      { words: ["Manzana", "Plátano", "Uva", "Papa"], odd: 3, why: "La papa es una verdura (los demás son frutas)" },
      { words: ["Trompeta", "Guitarra", "Violín", "Arpa"], odd: 0, why: "La trompeta es un instrumento de viento (los demás tienen cuerdas)" },
      { words: ["Gorrión", "Murciélago", "Petirrojo", "Águila"], odd: 1, why: "El murciélago es un mamífero (los demás son aves)" },
      { words: ["Mercurio", "Sol", "Venus", "Saturno"], odd: 1, why: "El Sol es una estrella (los demás son planetas)" },
      { words: ["Canadá", "Cuba", "Perú", "México"], odd: 2, why: "Perú está en Sudamérica (los demás están en Norteamérica)" },
      { words: ["León", "Tigre", "Lobo", "Leopardo"], odd: 2, why: "El lobo es un cánido (los demás son grandes felinos)" },
      { words: ["Granito", "Rubí", "Esmeralda", "Zafiro"], odd: 0, why: "El granito es una roca (los demás son gemas)" },
      { words: ["Otoño", "Verano", "Lunes", "Invierno"], odd: 2, why: "El lunes es un día de la semana (los demás son estaciones)" }] },
  anag: { id: "rsv-wn-anag-2",
    en: { letters: "CASTLE", valid: ["ace","aces","act","acts","ale","alec","alecs","ales","als","alt","alts","ate","ates","case","cast","caste","castle","cat","cate","cates","cats","cel","cels","celt","celts","cesta","clast","cleat","cleats","east","eat","eats","eclat","eclats","els","eta","etas","lac","lace","laces","lacs","las","lase","last","lat","late","lats","lea","leas","least","lest","let","lets","sac","sae","sal","sale","salt","sat","sate","scale","scat","sea","seal","seat","sec","sect","sel","set","seta","setal","slat","slate","stale","steal","stela","tace","taces","tae","tael","taels","talc","talcs","tale","tales","tas","tea","teal","teals","teas","tel","tela","tels","tesla"],
      common: ["castle","scale","slate","stale","steal","least","case","cast","east","eat","eats","ace","aces","act","acts","cat","cats","ale","ales","lace","laces","late","last","salt","sale","seal","seat","tale","tales","teal","tea","teas","let","lets","set","sat","sea","talc"] } }
};
// Banked for a future date. Not part of the 7 fallback Spotlight days, so the fallback never deals it.
const banked = [
  {
    id: "rsv-bank-mcenroe",
    approved: false,
    subjects: ["John McEnroe"],
    styles: ["multiple-choice"],
    en: {
      type: "mc",
      q: "Which tennis star is famous for fiery arguments with chair umpires and for shouting \"You cannot be serious!\" at Wimbledon in 1981?",
      options: ["Pete Sampras", "John McEnroe", "Boris Becker", "Jimmy Connors"],
      a: 1,
      explain: "John McEnroe was famous for arguing with chair umpires. At Wimbledon in 1981 he shouted \"You cannot be serious!\" after a linesman's call in his first-round match against Tom Gullikson (Wimbledon; Wikipedia)."
    },
    es: {
      q: "¿Qué estrella del tenis es famosa por discutir con los jueces de silla y por gritar \"You cannot be serious!\" en Wimbledon en 1981?",
      options: ["Pete Sampras", "John McEnroe", "Boris Becker", "Jimmy Connors"],
      explain: "John McEnroe era famoso por discutir con los jueces de silla. En Wimbledon, en 1981, gritó \"You cannot be serious!\" después de una decisión de un juez de línea en su partido de primera ronda contra Tom Gullikson (Wimbledon; Wikipedia)."
    }
  }
];
module.exports = { wr, hist, sports, think, word, word2, banked };

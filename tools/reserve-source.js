/* Reserve bank content data (source for reserve.js). Every item approved:false. Authored Dec 14, 2026. */
const wr = [
  { id: "rsv-wr-1", en: { pins: [{ name: "Uluru, Australia", lat: -25.3444, lon: 131.0369 }, { name: "Bagan, Myanmar", lat: 21.1717, lon: 94.8585 }] },
    es: { pins: [{ name: "Uluru (Ayers Rock), Australia" }, { name: "Bagan, Myanmar" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-2", en: { pins: [{ name: "Iguazu Falls, Argentina/Brazil", lat: -25.6953, lon: -54.4367 }, { name: "Geirangerfjord, Norway", lat: 62.1049, lon: 7.2057 }] },
    es: { pins: [{ name: "Cataratas del Iguazú, Argentina/Brasil" }, { name: "Fiordo de Geiranger, Noruega" }] }, difficulty: ["easy", "medium-hard"] },
  { id: "rsv-wr-3", en: { pins: [{ name: "Blue Lagoon, Iceland", lat: 63.8804, lon: -22.4495 }, { name: "Zhangjiajie National Forest Park, China", lat: 29.3167, lon: 110.4333 }] },
    es: { pins: [{ name: "Laguna Azul, Islandia" }, { name: "Parque Forestal Nacional de Zhangjiajie, China" }] }, difficulty: ["easy", "medium-hard"] }
];

const hist = [
  { id: "rsv-tw-1",
    en: { type: "timeline", theme: "Stories that stopped the world", events: [
      ["👑", "Princess Diana dies in a car crash in Paris", 1997],
      ["🚀", "The space shuttle Columbia breaks apart returning to Earth", 2003],
      ["🛢️", "The Deepwater Horizon oil rig explodes, causing the huge BP oil spill in the Gulf of Mexico", 2010],
      ["🌀", "Hurricane Sandy slams into the US East Coast", 2012],
      ["✊", "The killing of George Floyd sparks protests around the world", 2020]],
      explain: "Princess Diana died in a car crash in Paris on August 31, 1997 (BBC; Wikipedia). The space shuttle Columbia broke apart on re-entry on February 1, 2003 (NASA). The Deepwater Horizon rig exploded on April 20, 2010 and spilled oil into the Gulf of Mexico for 87 days (NOAA; Wikipedia). Hurricane Sandy made landfall in New Jersey on October 29, 2012 (National Hurricane Center). George Floyd was killed in Minneapolis on May 25, 2020, and protests spread worldwide (Wikipedia)." },
    es: { theme: "Noticias que paralizaron al mundo", events: [
      [null, "La princesa Diana muere en un accidente de auto en París", null],
      [null, "El transbordador espacial Columbia se desintegra al regresar a la Tierra", null],
      [null, "La plataforma Deepwater Horizon explota y provoca el enorme derrame de petróleo de BP en el Golfo de México", null],
      [null, "El huracán Sandy golpea la costa este de EE. UU.", null],
      [null, "El asesinato de George Floyd provoca protestas en todo el mundo", null]],
      explain: "La princesa Diana murió en un accidente de auto en París el 31 de agosto de 1997 (BBC; Wikipedia). El transbordador espacial Columbia se desintegró al reingresar a la atmósfera el 1 de febrero de 2003 (NASA). La plataforma Deepwater Horizon explotó el 20 de abril de 2010 y derramó petróleo en el Golfo de México durante 87 días (NOAA; Wikipedia). El huracán Sandy tocó tierra en Nueva Jersey el 29 de octubre de 2012 (Centro Nacional de Huracanes). George Floyd murió en Minneapolis el 25 de mayo de 2020 y las protestas se extendieron por el mundo (Wikipedia)." } },
  { id: "rsv-tw-2",
    en: { type: "timeline", theme: "Internet and viral moments", events: [
      ["👍", "Facebook launches from a Harvard dorm room", 2004],
      ["📱", "The first iPhone goes on sale", 2007],
      ["🧊", "The Ice Bucket Challenge takes over social media", 2014],
      ["🎵", "TikTok goes global after merging with Musical.ly", 2018],
      ["🐯", "Tiger King premieres on Netflix and becomes a lockdown obsession", 2020]],
      explain: "Facebook launched on February 4, 2004 (Wikipedia). The first iPhone went on sale on June 29, 2007 (Apple). The ALS Ice Bucket Challenge went viral in August 2014 (ALS Association). TikTok absorbed Musical.ly and went global on August 2, 2018 (Wikipedia). Tiger King premiered on Netflix on March 20, 2020 (Netflix)." },
    es: { theme: "Momentos de internet y virales", events: [
      [null, "Facebook se lanza desde un dormitorio de Harvard", null],
      [null, "El primer iPhone sale a la venta", null],
      [null, "El Ice Bucket Challenge (reto del balde de hielo) invade las redes sociales", null],
      [null, "TikTok se vuelve global tras fusionarse con Musical.ly", null],
      [null, "Tiger King se estrena en Netflix y se vuelve una obsesión del confinamiento", null]],
      explain: "Facebook se lanzó el 4 de febrero de 2004 (Wikipedia). El primer iPhone salió a la venta el 29 de junio de 2007 (Apple). El Ice Bucket Challenge contra la ELA se hizo viral en agosto de 2014 (Asociación ELA). TikTok absorbió a Musical.ly y se volvió global el 2 de agosto de 2018 (Wikipedia). Tiger King se estrenó en Netflix el 20 de marzo de 2020 (Netflix)." } },
  { id: "rsv-tw-3",
    en: { type: "timeline", theme: "Headlines around the globe", events: [
      ["🕊️", "Pope John Paul II dies", 2005],
      ["🏃", "Bombs explode at the Boston Marathon finish line", 2013],
      ["🗳️", "The United Kingdom votes to leave the European Union (Brexit)", 2016],
      ["🔥", "A fire destroys the spire and roof of Notre-Dame cathedral in Paris", 2019],
      ["👑", "Queen Elizabeth II dies after 70 years on the throne", 2022]],
      explain: "Pope John Paul II died on April 2, 2005 (Vatican). Two bombs exploded at the Boston Marathon finish line on April 15, 2013 (FBI; Wikipedia). The UK voted to leave the European Union on June 23, 2016 (BBC). A fire destroyed the spire and much of the roof of Notre-Dame on April 15, 2019 (Wikipedia). Queen Elizabeth II died on September 8, 2022, after reigning for 70 years (Royal Household; BBC)." },
    es: { theme: "Titulares de todo el mundo", events: [
      [null, "Muere el papa Juan Pablo II", null],
      [null, "Explotan bombas en la meta del Maratón de Boston", null],
      [null, "El Reino Unido vota por salir de la Unión Europea (Brexit)", null],
      [null, "Un incendio destruye la aguja y el techo de la catedral de Notre-Dame en París", null],
      [null, "Muere la reina Isabel II tras 70 años en el trono", null]],
      explain: "El papa Juan Pablo II murió el 2 de abril de 2005 (Vaticano). Dos bombas explotaron en la meta del Maratón de Boston el 15 de abril de 2013 (FBI; Wikipedia). El Reino Unido votó por salir de la Unión Europea el 23 de junio de 2016 (BBC). Un incendio destruyó la aguja y gran parte del techo de Notre-Dame el 15 de abril de 2019 (Wikipedia). La reina Isabel II murió el 8 de septiembre de 2022 tras reinar 70 años (Casa Real; BBC)." } }
];

const hintOrder = { en: "Drag the items into order, earliest at the top.", es: "Arrastra los elementos en orden, el más antiguo arriba." };
const sports = [
  { id: "rsv-sp-1", subjects: ["Usain Bolt", "Daniel Craig as James Bond", "Kendrick Lamar"], styles: ["reveal-ladder", "order", "either-or-pair"],
    en: [
      { type: "reveal", kind: "celebrity", visual: "🏃", prompt: "Name this sprinter from his career clues.",
        clues: ["He won the 200 m at the 2002 World Junior Championships in Kingston at age 15.", "He won both the 100 m and the 200 m at the 2008 Beijing Olympics, each in world-record time.", "His world records of 9.58 s in the 100 m and 19.19 s in the 200 m, set at the 2009 World Championships in Berlin, still stand."],
        answer: "Usain Bolt", accept: ["Usain Bolt", "Bolt", "Usain", "Usain St Leo Bolt", "Usian Bolt", "Usain Bolte", "Usain Boult"], exactOnly: ["Usain"],
        wrong: ["yohan blake", "tyson gay", "justin gatlin", "carl lewis", "michael johnson", "asafa powell", "noah lyles", "jesse owens", "bolt"].filter(x => x !== "bolt"),
        explain: "Usain Bolt won the 200 m at the 2002 World Junior Championships at 15, won the 100 m and 200 m at the 2008 Beijing Olympics in world-record times, and still holds the world records of 9.58 s (100 m) and 19.19 s (200 m) from the 2009 World Championships in Berlin (World Athletics; Olympics.com; Wikipedia)." },
      { type: "order", kind: "celebrity", visual: "🎬", pairScoring: true, q: "Put these Daniel Craig James Bond films in order of release, earliest first.",
        items: ["Casino Royale", "Quantum of Solace", "Skyfall", "Spectre", "No Time to Die"], hint: hintOrder,
        explain: "In the US, Casino Royale opened on November 17, 2006, Quantum of Solace on November 14, 2008, Skyfall on November 9, 2012, Spectre on November 6, 2015 and No Time to Die on October 8, 2021 (Wikipedia; Box Office Mojo)." },
      { type: "pair", kind: "singer", visual: "🎤", prompt: { en: "Which came first?", es: "¿Cuál ocurrió primero?" },
        rounds: [
          { left: { en: "Kendrick Lamar releases the album To Pimp a Butterfly", es: "Kendrick Lamar lanza el álbum To Pimp a Butterfly" }, right: { en: "Kendrick Lamar releases the album good kid, m.A.A.d city", es: "Kendrick Lamar lanza el álbum good kid, m.A.A.d city" }, correct: "right", note: { en: "good kid, m.A.A.d city: October 22, 2012. To Pimp a Butterfly: March 15, 2015.", es: "good kid, m.A.A.d city: 22 de octubre de 2012. To Pimp a Butterfly: 15 de marzo de 2015." } },
          { left: { en: "Kendrick Lamar releases the album DAMN.", es: "Kendrick Lamar lanza el álbum DAMN." }, right: { en: "Kendrick Lamar wins the Pulitzer Prize for Music", es: "Kendrick Lamar gana el Premio Pulitzer de Música" }, correct: "left", note: { en: "DAMN.: April 14, 2017. Pulitzer Prize for Music: April 16, 2018.", es: "DAMN.: 14 de abril de 2017. Premio Pulitzer de Música: 16 de abril de 2018." } },
          { left: { en: "Kendrick Lamar releases the album GNX", es: "Kendrick Lamar lanza el álbum GNX" }, right: { en: "Kendrick Lamar releases the song \"Not Like Us\"", es: "Kendrick Lamar lanza la canción \"Not Like Us\"" }, correct: "right", note: { en: "\"Not Like Us\": May 4, 2024. GNX: November 22, 2024.", es: "\"Not Like Us\": 4 de mayo de 2024. GNX: 22 de noviembre de 2024." } },
          { left: { en: "Kendrick Lamar and others release the album Black Panther: The Album", es: "Kendrick Lamar y otros lanzan el álbum Black Panther: The Album" }, right: { en: "Kendrick Lamar releases the album Mr. Morale & the Big Steppers", es: "Kendrick Lamar lanza el álbum Mr. Morale & the Big Steppers" }, correct: "left", note: { en: "Black Panther: The Album: February 9, 2018. Mr. Morale & the Big Steppers: May 13, 2022.", es: "Black Panther: The Album: 9 de febrero de 2018. Mr. Morale & the Big Steppers: 13 de mayo de 2022." } },
          { left: { en: "Kendrick Lamar headlines the Super Bowl LIX halftime show", es: "Kendrick Lamar es la estrella del show de medio tiempo del Super Bowl LIX" }, right: { en: "Kendrick Lamar wins Record of the Year at the Grammys for \"Not Like Us\"", es: "Kendrick Lamar gana Grabación del Año en los Grammy por \"Not Like Us\"" }, correct: "right", note: { en: "Grammys: February 2, 2025. Super Bowl LIX halftime show: February 9, 2025.", es: "Grammy: 2 de febrero de 2025. Show de medio tiempo del Super Bowl LIX: 9 de febrero de 2025." } }
        ],
        explain: "good kid, m.A.A.d city came out on October 22, 2012 and To Pimp a Butterfly on March 15, 2015. DAMN. was released on April 14, 2017 and won the Pulitzer Prize for Music on April 16, 2018. Black Panther: The Album arrived on February 9, 2018 and Mr. Morale & the Big Steppers on May 13, 2022. \"Not Like Us\" came out on May 4, 2024 and GNX on November 22, 2024. He won Record of the Year for \"Not Like Us\" on February 2, 2025 and headlined the Super Bowl LIX halftime show on February 9, 2025 (Billboard; Pulitzer Prizes; Recording Academy; Wikipedia)." }
    ],
    es: [
      { prompt: "Identifica a este velocista por las pistas de su carrera.",
        clues: ["Ganó los 200 m en el Mundial Juvenil de 2002 en Kingston, a los 15 años.", "Ganó los 100 m y los 200 m en los Juegos Olímpicos de Pekín 2008, ambos con récord mundial.", "Sus récords mundiales de 9.58 s en los 100 m y 19.19 s en los 200 m, logrados en el Mundial de Berlín 2009, siguen vigentes."],
        explain: "Usain Bolt ganó los 200 m del Mundial Juvenil de 2002 a los 15 años, ganó los 100 m y 200 m en Pekín 2008 con récords mundiales y todavía tiene los récords de 9.58 s (100 m) y 19.19 s (200 m) del Mundial de Berlín 2009 (World Athletics; Olympics.com; Wikipedia)." },
      { q: "Ordena estas películas de James Bond con Daniel Craig por fecha de estreno, de la más antigua a la más reciente.",
        items: ["Casino Royale", "Quantum of Solace", "Skyfall", "Spectre", "Sin tiempo para morir (No Time to Die)"], hint: hintOrder,
        explain: "En EE. UU., Casino Royale se estrenó el 17 de noviembre de 2006, Quantum of Solace el 14 de noviembre de 2008, Skyfall el 9 de noviembre de 2012, Spectre el 6 de noviembre de 2015 y Sin tiempo para morir (No Time to Die) el 8 de octubre de 2021 (Wikipedia; Box Office Mojo)." },
      { prompt: "¿Cuál ocurrió primero?",
        explain: "good kid, m.A.A.d city salió el 22 de octubre de 2012 y To Pimp a Butterfly el 15 de marzo de 2015. DAMN. salió el 14 de abril de 2017 y ganó el Pulitzer de Música el 16 de abril de 2018. Black Panther: The Album llegó el 9 de febrero de 2018 y Mr. Morale & the Big Steppers el 13 de mayo de 2022. \"Not Like Us\" salió el 4 de mayo de 2024 y GNX el 22 de noviembre de 2024. Ganó Grabación del Año por \"Not Like Us\" el 2 de febrero de 2025 y fue la estrella del show de medio tiempo del Super Bowl LIX el 9 de febrero de 2025 (Billboard; Premios Pulitzer; Academia de la Grabación; Wikipedia)." }
    ] },
  { id: "rsv-sp-2", subjects: ["Rory McIlroy", "Meryl Streep, Millie Bobby Brown, Sigourney Weaver, Keanu Reeves", "Sabrina Carpenter"], styles: ["order", "match", "reveal-ladder"],
    en: [
      { type: "order", kind: "celebrity", visual: "⛳", pairScoring: true, q: "Put these Rory McIlroy major wins in order, earliest first.",
        items: ["Wins the U.S. Open at Congressional by eight shots", "Wins the PGA Championship at Kiawah Island", "Wins the Open Championship at Royal Liverpool", "Wins the Masters to complete the career Grand Slam"], hint: hintOrder,
        explain: "Rory McIlroy won the U.S. Open at Congressional on June 19, 2011, the PGA Championship at Kiawah Island on August 12, 2012, and the Open Championship at Royal Liverpool on July 20, 2014. He won the Masters on April 13, 2025, completing the career Grand Slam (PGA Tour; Masters Tournament; Wikipedia)." },
      { type: "match", kind: "actor", visual: "🎬", q: "Match each star to the role they're famous for.",
        left: ["Meryl Streep", "Millie Bobby Brown", "Sigourney Weaver", "Keanu Reeves"], right: ["Eleven", "John Wick", "Miranda Priestly", "Ellen Ripley"], pairs: [2, 0, 3, 1],
        hint: { en: "Tap a star, then their role, to pair them.", es: "Toca a una estrella y luego su papel para emparejarlos." },
        explain: "Meryl Streep played fashion editor Miranda Priestly in The Devil Wears Prada (2006), Millie Bobby Brown plays Eleven in Stranger Things, Sigourney Weaver played Ellen Ripley in the Alien films, and Keanu Reeves plays the assassin John Wick (20th Century Fox; Netflix; Lionsgate; Wikipedia)." },
      { type: "reveal", kind: "singer", visual: "🎤", prompt: "Name this singer from her career clues.",
        clues: ["She started as a Disney Channel actress on Girl Meets World before launching her pop career.", "She won two Grammys in 2025, including Best Pop Vocal Album for Short n' Sweet.", "She sang the hits \"Espresso\", \"Please Please Please\" and \"Taste\"."],
        answer: "Sabrina Carpenter", accept: ["Sabrina Carpenter", "Carpenter", "Sabrina", "Sabrina Carpentar", "Sabrina Carpentier", "Sabrina Carpener"], exactOnly: ["Sabrina"],
        wrong: ["taylor swift", "olivia rodrigo", "billie eilish", "chappell roan", "ariana grande", "gracie abrams", "sabrina spellman"],
        explain: "Sabrina Carpenter starred in Girl Meets World on Disney Channel, won the 2025 Grammys for Best Pop Solo Performance (\"Espresso\") and Best Pop Vocal Album (Short n' Sweet), and her hits include \"Espresso\", \"Please Please Please\" and \"Taste\" (Recording Academy; Billboard; Wikipedia)." }
    ],
    es: [
      { q: "Ordena estos triunfos de Rory McIlroy en torneos grandes, del más antiguo al más reciente.",
        items: ["Gana el Abierto de EE. UU. en Congressional por ocho golpes", "Gana el Campeonato de la PGA en Kiawah Island", "Gana el Abierto Británico en Royal Liverpool", "Gana el Masters y completa el Grand Slam de su carrera"], hint: hintOrder,
        explain: "Rory McIlroy ganó el Abierto de EE. UU. en Congressional el 19 de junio de 2011, el Campeonato de la PGA en Kiawah Island el 12 de agosto de 2012 y el Abierto Británico en Royal Liverpool el 20 de julio de 2014. Ganó el Masters el 13 de abril de 2025 y completó el Grand Slam de su carrera (PGA Tour; Masters Tournament; Wikipedia)." },
      { q: "Relaciona a cada estrella con el papel por el que es famosa.",
        left: ["Meryl Streep", "Millie Bobby Brown", "Sigourney Weaver", "Keanu Reeves"], right: ["Eleven", "John Wick", "Miranda Priestly", "Ellen Ripley"],
        hint: { en: "Tap a star, then their role, to pair them.", es: "Toca a una estrella y luego su papel para emparejarlos." },
        explain: "Meryl Streep interpretó a la editora de moda Miranda Priestly en El diablo viste de Prada (2006), Millie Bobby Brown interpreta a Eleven en Stranger Things, Sigourney Weaver interpretó a Ellen Ripley en las películas de Alien y Keanu Reeves interpreta al asesino John Wick (20th Century Fox; Netflix; Lionsgate; Wikipedia)." },
      { prompt: "Identifica a esta cantante por las pistas de su carrera.",
        clues: ["Empezó como actriz de Disney Channel en Girl Meets World antes de lanzar su carrera pop.", "Ganó dos premios Grammy en 2025, incluido Mejor Álbum Vocal Pop por Short n' Sweet.", "Cantó los éxitos \"Espresso\", \"Please Please Please\" y \"Taste\"."],
        explain: "Sabrina Carpenter protagonizó Girl Meets World en Disney Channel, ganó en los Grammy 2025 Mejor Interpretación Pop Solista (\"Espresso\") y Mejor Álbum Vocal Pop (Short n' Sweet), y sus éxitos incluyen \"Espresso\", \"Please Please Please\" y \"Taste\" (Academia de la Grabación; Billboard; Wikipedia)." }
    ] },
  { id: "rsv-sp-3", subjects: ["Connor McDavid", "Harry Potter movies", "Doja Cat, SZA, Travis Scott, Cardi B"], styles: ["career-path", "order", "match"],
    en: [
      { type: "reveal", kind: "celebrity", visual: "🏒", prompt: "Name this NHL star from his career stops, in order.",
        clues: ["He was the No. 1 pick in the 2015 NHL Draft after starring for the Erie Otters in Ontario.", "He became captain of the Edmonton Oilers in 2016 at age 19 and won the Hart Trophy as league MVP in 2017.", "He won the Hart Trophy again in 2021 and 2023, and in 2024 led the Oilers to a Game 7 of the Stanley Cup Final."],
        answer: "Connor McDavid", accept: ["Connor McDavid", "McDavid", "Conor McDavid", "Connor Mcdavid", "Connor MacDavid", "Connor McDavit", "Connor McDavis"],
        wrong: ["sidney crosby", "wayne gretzky", "auston matthews", "leon draisaitl", "nathan mackinnon", "connor bedard", "connor", "connor hellebuyck"],
        explain: "Connor McDavid went first overall in the 2015 NHL Draft after starring for the Erie Otters, became captain of the Edmonton Oilers in October 2016 at age 19, won the Hart Trophy in 2017, 2021 and 2023, and led Edmonton to Game 7 of the 2024 Stanley Cup Final (NHL.com; Wikipedia)." },
      { type: "order", kind: "actor", visual: "🎬", pairScoring: true, q: "Put these Harry Potter movies in order of release, earliest first.",
        items: ["Harry Potter and the Sorcerer's Stone", "Harry Potter and the Chamber of Secrets", "Harry Potter and the Prisoner of Azkaban", "Harry Potter and the Goblet of Fire", "Harry Potter and the Order of the Phoenix"], hint: hintOrder,
        explain: "In the US, Sorcerer's Stone opened on November 16, 2001, Chamber of Secrets on November 15, 2002, Prisoner of Azkaban on June 4, 2004, Goblet of Fire on November 18, 2005 and Order of the Phoenix on July 11, 2007 (Warner Bros.; Box Office Mojo; Wikipedia)." },
      { type: "match", kind: "singer", visual: "🎵", q: "Match each artist to their hit song.",
        left: ["Doja Cat", "SZA", "Travis Scott", "Cardi B"], right: ["Sicko Mode", "Say So", "Bodak Yellow", "Kill Bill"], pairs: [1, 3, 0, 2],
        hint: { en: "Tap an artist, then their song, to pair them.", es: "Toca a un artista y luego su canción para emparejarlos." },
        explain: "Doja Cat's \"Say So\" came out in 2019, SZA's \"Kill Bill\" is from her 2022 album SOS, Travis Scott's \"Sicko Mode\" came out in 2018, and Cardi B's \"Bodak Yellow\" came out in 2017 (Billboard; Wikipedia)." }
    ],
    es: [
      { prompt: "Identifica a esta estrella de la NHL por las paradas de su carrera, en orden.",
        clues: ["Fue la primera selección del Draft de la NHL de 2015 tras brillar con los Erie Otters en Ontario.", "Fue nombrado capitán de los Edmonton Oilers en 2016, a los 19 años, y ganó el Trofeo Hart como MVP de la liga en 2017.", "Volvió a ganar el Trofeo Hart en 2021 y 2023, y en 2024 llevó a los Oilers al séptimo juego de la Final de la Copa Stanley."],
        explain: "Connor McDavid fue la primera selección global del Draft de 2015 tras brillar con los Erie Otters, fue capitán de los Edmonton Oilers desde octubre de 2016 a los 19 años, ganó el Trofeo Hart en 2017, 2021 y 2023, y llevó a Edmonton al séptimo juego de la Final de la Copa Stanley 2024 (NHL.com; Wikipedia)." },
      { q: "Ordena estas películas de Harry Potter por fecha de estreno, de la más antigua a la más reciente.",
        items: ["Harry Potter y la piedra filosofal", "Harry Potter y la cámara secreta", "Harry Potter y el prisionero de Azkaban", "Harry Potter y el cáliz de fuego", "Harry Potter y la Orden del Fénix"], hint: hintOrder,
        explain: "En EE. UU., La piedra filosofal se estrenó el 16 de noviembre de 2001, La cámara secreta el 15 de noviembre de 2002, El prisionero de Azkaban el 4 de junio de 2004, El cáliz de fuego el 18 de noviembre de 2005 y La Orden del Fénix el 11 de julio de 2007 (Warner Bros.; Box Office Mojo; Wikipedia)." },
      { q: "Relaciona a cada artista con su éxito.",
        left: ["Doja Cat", "SZA", "Travis Scott", "Cardi B"], right: ["Sicko Mode", "Say So", "Bodak Yellow", "Kill Bill"],
        hint: { en: "Tap an artist, then their song, to pair them.", es: "Toca a un artista y luego su canción para emparejarlos." },
        explain: "\"Say So\", de Doja Cat, salió en 2019; \"Kill Bill\", de SZA, es de su álbum SOS de 2022; \"Sicko Mode\", de Travis Scott, salió en 2018; y \"Bodak Yellow\", de Cardi B, salió en 2017 (Billboard; Wikipedia)." }
    ] }
];

const think = [
  { id: "rsv-tf-1", part: "riddle",
    en: { part: "riddle", pts: 250, q: "I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?",
      answers: ["an echo", "echo", "the echo", "echoes"], aliases: ["a echo", "echos"], wrong: [], explain: "An echo. It repeats your voice without a mouth, hears it without ears, and has no body at all." },
    es: { q: "Hablo sin boca y escucho sin oídos. No tengo cuerpo, pero cobro vida con el viento. ¿Qué soy?",
      answers: ["un eco", "eco", "el eco", "ecos"], aliases: [], wrong: [], explain: "Un eco. Repite tu voz sin tener boca, la escucha sin oídos y no tiene cuerpo." } },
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

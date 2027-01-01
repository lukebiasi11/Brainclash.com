/* =====================================================================
   DAILY GAUNTLET — QUESTION FILE  (this is the only file you need to edit
   to change questions. Edit it in GitHub, click "Commit", done.)
   ---------------------------------------------------------------------
   HOW DAYS WORK: each section below is a LIST of days, written [ day, day, ... ].
   The site rotates through the list one day at a time and starts over
   at the end. To add a new day, copy one whole day block (from its
   opening { or [ to its matching } or ]), paste it after the last one, put
   a comma between them, and change the text.

   GOLDEN RULES (most mistakes come from these):
     • Text goes inside "double quotes". Need a quote inside? Write \"
     • Items are separated by commas. No comma after the LAST item is fine.
     • Multiple-choice "a" is the POSITION of the right answer, counting
       from 0:  options: ["Japan", "South Korea", "China"], a: 1  → South Korea
     • Typed answers: list every spelling you'll accept in "answers".
       Capitals and punctuation are ignored ("Tom Brady" = "tom brady").
     • After editing, open the site — if it shows a blank page, a comma or
       quote is missing. Undo your last change in GitHub and try again.

   SECTIONS (in game order):
     worldRush   – 2 map pins (name + lat/lon from Google Maps) + 1 multiple choice
     history     – r1 = 4 events, r2 = 5 events: ["emoji", "Event name", year]
                   (use a negative year for BC, e.g. -44 = 44 BC)
     sports      – 3 questions: easy (250), medium (350), hard (400)
                   type "mc" = multiple choice, type "text" = typed answer
     wordFlip    – 6 words: ["ANSWER", "hint type", "hint text"]  (CAPITALS)
     wordBridge  – 6 puzzles: ["FIRST", "SECOND", "ANSWER"]  → FIRST+ANSWER, ANSWER+SECOND
     connections – 3 groups of 3 words, worth 300 / 300 / 400
     oddOneOut   – 8 puzzles: 4 words, odd = position (from 0) of the odd one, why = explanation
     thinkFast   – 2 puzzles (400 + 600), typed answers
   Anagram Rush letter sets live in anagrams.js (generated from a dictionary).
   Scoring rules live in app.js — no need to touch it for content.
   ===================================================================== */
window.CONTENT = {
  // ---------- 1. WORLD RUSH ----------
  worldRush: [
    {"pins":[{"name":"Tbilisi, Georgia","lat":41.72,"lon":44.79},{"name":"Asunción, Paraguay","lat":-25.28,"lon":-57.63}],"mc":{"q":"The historic city of Timbuktu is in which country?","options":["Niger","Mali","Mauritania","Chad"],"a":1}},
    {"pins":[{"name":"Tashkent, Uzbekistan","lat":41.31,"lon":69.28},{"name":"Lusaka, Zambia","lat":-15.42,"lon":28.28}],"mc":{"q":"The Bosphorus strait runs through which city?","options":["Athens","Istanbul","Cairo","Odesa"],"a":1}},
    {"pins":[{"name":"Valletta, Malta","lat":35.9,"lon":14.51},{"name":"Kampala, Uganda","lat":0.32,"lon":32.58}],"mc":{"q":"The temple complex of Angkor Wat is in which country?","options":["Thailand","Laos","Cambodia","Vietnam"],"a":2}},
    {"pins":[{"name":"Windhoek, Namibia","lat":-22.57,"lon":17.08},{"name":"Riga, Latvia","lat":56.95,"lon":24.11}],"mc":{"q":"Which mountain range forms much of the border between France and Spain?","options":["Alps","Apennines","Pyrenees","Carpathians"],"a":2}},
    {"pins":[{"name":"Antananarivo, Madagascar","lat":-18.91,"lon":47.54},{"name":"Baku, Azerbaijan","lat":40.41,"lon":49.87}],"mc":{"q":"The Mekong River reaches the sea in which country?","options":["Vietnam","Thailand","Myanmar","China"],"a":0}},
    {"pins":[{"name":"Muscat, Oman","lat":23.59,"lon":58.41},{"name":"Hobart, Australia","lat":-42.88,"lon":147.33}],"mc":{"q":"The Bering Strait separates Russia from which US state?","options":["Washington","Hawaii","Alaska","Maine"],"a":2}},
    {"pins":[{"name":"Dakar, Senegal","lat":14.69,"lon":-17.45},{"name":"Ljubljana, Slovenia","lat":46.05,"lon":14.51}],"mc":{"q":"Mount Fuji is on which of Japan's main islands?","options":["Hokkaido","Honshu","Kyushu","Shikoku"],"a":1}},
    { pins: [{ name: "Tokyo, Japan", lat: 35.68, lon: 139.69 }, { name: "Santiago, Chile", lat: -33.45, lon: -70.67 }],
      mc: { q: "What is the capital of Australia?", options: ["Sydney", "Melbourne", "Perth", "Canberra"], a: 3 } },
    { pins: [{ name: "Oslo, Norway", lat: 59.91, lon: 10.75 }, { name: "Johannesburg, South Africa", lat: -26.2, lon: 28.05 }],
      mc: { q: "Which is the longest river in South America?", options: ["Amazon", "Paraná", "Orinoco", "Magdalena"], a: 0 } },
    { pins: [{ name: "Lagos, Nigeria", lat: 6.52, lon: 3.38 }, { name: "Vancouver, Canada", lat: 49.28, lon: -123.12 }],
      mc: { q: "Which of these countries is landlocked?", options: ["Ecuador", "Peru", "Chile", "Bolivia"], a: 3 } },
    { pins: [{ name: "Rome, Italy", lat: 41.9, lon: 12.5 }, { name: "Seoul, South Korea", lat: 37.57, lon: 126.98 }],
      mc: { q: "What is the capital of Türkiye?", options: ["Ankara", "Istanbul", "Izmir", "Antalya"], a: 0 } },
    { pins: [{ name: "Havana, Cuba", lat: 23.11, lon: -82.37 }, { name: "Jakarta, Indonesia", lat: -6.21, lon: 106.85 }],
      mc: { q: "Which strait separates Spain from Morocco?", options: ["Bosporus", "Strait of Malacca", "Strait of Hormuz", "Strait of Gibraltar"], a: 3 } },
    { pins: [{ name: "Madrid, Spain", lat: 40.42, lon: -3.7 }, { name: "Auckland, New Zealand", lat: -36.85, lon: 174.76 }],
      mc: { q: "Which is the largest ocean?", options: ["Pacific", "Indian", "Atlantic", "Arctic"], a: 0 } },
    { pins: [{ name: "Dubai, UAE", lat: 25.2, lon: 55.27 }, { name: "Rio de Janeiro, Brazil", lat: -22.91, lon: -43.17 }],
      mc: { q: "What is the capital of New Zealand?", options: ["Auckland", "Queenstown", "Christchurch", "Wellington"], a: 3 } },
    { pins: [{ name: "Athens, Greece", lat: 37.98, lon: 23.73 }, { name: "Singapore", lat: 1.35, lon: 103.82 }],
      mc: { q: "The Atacama Desert lies mostly in which country?", options: ["Chile", "Peru", "Argentina", "Bolivia"], a: 0 } },
    { pins: [{ name: "Stockholm, Sweden", lat: 59.33, lon: 18.07 }, { name: "Bogotá, Colombia", lat: 4.71, lon: -74.07 }],
      mc: { q: "Angel Falls, the world's tallest uninterrupted waterfall, is in which country?", options: ["Brazil", "Colombia", "Guyana", "Venezuela"], a: 3 } },
    { pins: [{ name: "Addis Ababa, Ethiopia", lat: 9.03, lon: 38.74 }, { name: "Chicago, USA", lat: 41.88, lon: -87.63 }],
      mc: { q: "What is the seat of Switzerland's federal government?", options: ["Bern", "Geneva", "Zurich", "Basel"], a: 0 } },
    { pins: [{ name: "Beijing, China", lat: 39.9, lon: 116.41 }, { name: "Dublin, Ireland", lat: 53.35, lon: -6.26 }],
      mc: { q: "Lake Titicaca sits on the border of Peru and which country?", options: ["Chile", "Ecuador", "Bolivia", "Brazil"], a: 2 } },
    { pins: [{ name: "Manila, Philippines", lat: 14.6, lon: 120.98 }, { name: "Marrakesh, Morocco", lat: 31.63, lon: -7.99 }],
      mc: { q: "Which country's flag is this?", img: "flag-japan", options: ["South Korea", "Bangladesh", "Palau", "Japan"], a: 3 } },
    { pins: [{ name: "Kathmandu, Nepal", lat: 27.72, lon: 85.32 }, { name: "Montreal, Canada", lat: 45.5, lon: -73.57 }],
      mc: { q: "The Danube River empties into which sea?", options: ["Black Sea", "Baltic Sea", "Adriatic Sea", "Caspian Sea"], a: 0 } },
    { pins: [{ name: "Helsinki, Finland", lat: 60.17, lon: 24.94 }, { name: "Hanoi, Vietnam", lat: 21.03, lon: 105.85 }],
      mc: { q: "Which is the largest US state by area?", options: ["Texas", "Alaska", "California", "Montana"], a: 1 } },
    { pins: [{ name: "Paris, France", lat: 48.86, lon: 2.35 }, { name: "Sydney, Australia", lat: -33.87, lon: 151.21 }],
      mc: { q: "What is the capital of Brazil?", options: ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador"], a: 2 } },
    { pins: [{ name: "London, UK", lat: 51.51, lon: -0.13 }, { name: "Kinshasa, DR Congo", lat: -4.32, lon: 15.31 }],
      mc: { q: "Lake Baikal, the world's deepest lake, is in which country?", options: ["Mongolia", "Russia", "Kazakhstan", "China"], a: 1 } },
    { pins: [{ name: "Berlin, Germany", lat: 52.52, lon: 13.4 }, { name: "Karachi, Pakistan", lat: 24.86, lon: 67.01 }],
      mc: { q: "What is the smallest country in the world by area?", options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"], a: 1 } },
    { pins: [{ name: "Toronto, Canada", lat: 43.65, lon: -79.38 }, { name: "Accra, Ghana", lat: 5.6, lon: -0.19 }],
      mc: { q: "What is the largest hot desert in the world?", options: ["Kalahari", "Gobi", "Sahara", "Arabian"], a: 2 } },
    { pins: [{ name: "Los Angeles, USA", lat: 34.05, lon: -118.24 }, { name: "Ho Chi Minh City, Vietnam", lat: 10.78, lon: 106.7 }],
      mc: { q: "Which country's flag is this?", img: "flag-canada", options: ["Canada", "Peru", "Austria", "Lebanon"], a: 0 } },
    { pins: [{ name: "Warsaw, Poland", lat: 52.23, lon: 21.01 }, { name: "Caracas, Venezuela", lat: 10.48, lon: -66.9 }],
      mc: { q: "What is the longest river in Europe?", options: ["Danube", "Rhine", "Volga", "Dnieper"], a: 2 } },
    { pins: [{ name: "New Delhi, India", lat: 28.61, lon: 77.21 }, { name: "Edinburgh, Scotland", lat: 55.95, lon: -3.19 }],
      mc: { q: "What is the capital of Morocco?", options: ["Casablanca", "Marrakesh", "Rabat", "Fez"], a: 2 } },
    { pins: [{ name: "Riyadh, Saudi Arabia", lat: 24.71, lon: 46.68 }, { name: "Prague, Czechia", lat: 50.08, lon: 14.44 }],
      mc: { q: "The Galápagos Islands belong to which country?", options: ["Peru", "Ecuador", "Chile", "Colombia"], a: 1 } },
    { pins: [{ name: "Tehran, Iran", lat: 35.69, lon: 51.39 }, { name: "San Francisco, USA", lat: 37.77, lon: -122.42 }],
      mc: { q: "Uluru is in which Australian state or territory?", options: ["Queensland", "Western Australia", "Northern Territory", "South Australia"], a: 2 } },
    { pins: [{ name: "Kyiv, Ukraine", lat: 50.45, lon: 30.52 }, { name: "Dhaka, Bangladesh", lat: 23.81, lon: 90.41 }],
      mc: { q: "Victoria Falls lies on the border of Zambia and which country?", options: ["Botswana", "Zimbabwe", "Mozambique", "Namibia"], a: 1 } },
    { pins: [{ name: "Amsterdam, Netherlands", lat: 52.37, lon: 4.9 }, { name: "Ulaanbaatar, Mongolia", lat: 47.92, lon: 106.92 }],
      mc: { q: "Which sea lies between Italy and Croatia?", options: ["Aegean Sea", "Adriatic Sea", "Tyrrhenian Sea", "Ionian Sea"], a: 1 } },
    // ---- APPENDED World week 2 (month-01/world-week2.js); world week 1 already live as [0]-[6] (staged 2026-10-28) ----
    {"pins":[{"name":"Vilnius, Lithuania","lat":54.69,"lon":25.28},{"name":"Quito, Ecuador","lat":-0.22,"lon":-78.51}],"mc":{"q":"The ancient rock-cut city of Petra is in which country?","options":["Jordan","Egypt","Syria","Lebanon"],"a":0}},
    {"pins":[{"name":"Tallinn, Estonia","lat":59.44,"lon":24.75},{"name":"Maputo, Mozambique","lat":-25.97,"lon":32.57}],"mc":{"q":"The Maya city of Chichén Itzá is in which country?","options":["Guatemala","Belize","Mexico","Honduras"],"a":2}},
    {"pins":[{"name":"Bishkek, Kyrgyzstan","lat":42.87,"lon":74.61},{"name":"Suva, Fiji","lat":-18.14,"lon":178.44}],"mc":{"q":"Easter Island (Rapa Nui) belongs to which country?","options":["Peru","Chile","New Zealand","Ecuador"],"a":1}},
    {"pins":[{"name":"Las Vegas, Nevada, USA","lat":36.17,"lon":-115.14},{"name":"Vientiane, Laos","lat":17.98,"lon":102.63}],"mc":{"q":"The Golden Gate Bridge is in which US city?","options":["San Francisco","Seattle","Los Angeles","San Diego"],"a":0}},
    {"pins":[{"name":"Yerevan, Armenia","lat":40.18,"lon":44.51},{"name":"Seattle, Washington, USA","lat":47.61,"lon":-122.33}],"mc":{"q":"Which country is shaped like a boot?","options":["Spain","Greece","Italy","Portugal"],"a":2}},
    {"pins":[{"name":"Skopje, North Macedonia","lat":42,"lon":21.43},{"name":"La Paz, Bolivia","lat":-16.5,"lon":-68.13}],"mc":{"q":"The Matterhorn straddles the border of Switzerland and which country?","options":["Austria","France","Italy","Germany"],"a":2}},
    {"pins":[{"name":"Tirana, Albania","lat":41.33,"lon":19.82},{"name":"Honolulu, Hawaii, USA","lat":21.3069,"lon":-157.8583}],"mc":{"q":"The Pyramids of Giza are in which country?","options":["Egypt","Mexico","Greece","India"],"a":0}},
    {"pins":[{"name":"Vienna, Austria","lat":48.21,"lon":16.37},{"name":"Melbourne, Australia","lat":-37.81,"lon":144.96}],"mc":{"q":"Which is the largest island in the world?","options":["Madagascar","Borneo","Greenland","New Guinea"],"a":2}},
    {"pins":[{"name":"Lisbon, Portugal","lat":38.73,"lon":-9.15},{"name":"Hong Kong","lat":22.3,"lon":114.2}],"mc":{"q":"The prehistoric stone circle Stonehenge is in which country?","options":["Ireland","England","France","Scotland"],"a":1}},
    {"pins":[{"name":"New York City, USA","lat":40.71,"lon":-74.01},{"name":"Kuala Lumpur, Malaysia","lat":3.15,"lon":101.7}],"mc":{"q":"Which is the largest country in South America by area?","options":["Argentina","Peru","Colombia","Brazil"],"a":3}},
    {"pins":[{"name":"Budapest, Hungary","lat":47.49,"lon":19.05},{"name":"Shanghai, China","lat":31.23,"lon":121.47}],"mc":{"q":"Which country has the most people in the world?","options":["China","United States","India","Indonesia"],"a":2}},
    {"pins":[{"name":"Copenhagen, Denmark","lat":55.68,"lon":12.57},{"name":"Miami, USA","lat":25.77,"lon":-80.19}],"mc":{"q":"The Great Barrier Reef lies off the coast of which country?","options":["Indonesia","Philippines","Australia","New Zealand"],"a":2}},
    {"pins":[{"name":"Venice, Italy","lat":45.44,"lon":12.34},{"name":"Kyoto, Japan","lat":35.01,"lon":135.77}],"mc":{"q":"Mont Blanc, the highest peak in the Alps, sits on the border of Italy and which country?","options":["Switzerland","France","Austria","Germany"],"a":1}},
    {"pins":[{"name":"Barcelona, Spain","lat":41.38,"lon":2.18},{"name":"Washington, D.C., USA","lat":38.9,"lon":-77.02}],"mc":{"q":"Which continent has the most countries?","options":["Asia","Europe","Africa","South America"],"a":2}}
  ,
    {
      "pins": [
        {
          "name": "Machu Picchu, Peru",
          "lat": -13.16,
          "lon": -72.55
        },
        {
          "name": "Jerusalem",
          "lat": 31.78,
          "lon": 35.22
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which is bigger by area?",
          "es": "¿Cuál tiene mayor superficie?"
        },
        "rounds": [
          {
            "left": {
              "en": "Alaska",
              "es": "Alaska"
            },
            "right": {
              "en": "Texas",
              "es": "Texas"
            },
            "correct": "left",
            "note": {
              "en": "Alaska 1.72 million km2 vs Texas 0.70 million km2.",
              "es": "Alaska: 1,72 millones de km². Texas: 0,70 millones de km²."
            }
          },
          {
            "left": {
              "en": "India",
              "es": "India"
            },
            "right": {
              "en": "Canada",
              "es": "Canadá"
            },
            "correct": "right",
            "note": {
              "en": "Canada 9.98 million km2 vs India 3.29 million km2.",
              "es": "Canadá: 9,98 millones de km². India: 3,29 millones de km²."
            }
          },
          {
            "left": {
              "en": "California",
              "es": "California"
            },
            "right": {
              "en": "Texas",
              "es": "Texas"
            },
            "correct": "right",
            "note": {
              "en": "Texas 695,660 km2 vs California 423,970 km2.",
              "es": "Texas: 695.660 km². California: 423.970 km²."
            }
          },
          {
            "left": {
              "en": "Greenland",
              "es": "Groenlandia"
            },
            "right": {
              "en": "Mexico",
              "es": "México"
            },
            "correct": "left",
            "note": {
              "en": "Greenland 2.17 million km2 vs Mexico 1.97 million km2.",
              "es": "Groenlandia: 2,17 millones de km². México: 1,97 millones de km²."
            }
          },
          {
            "left": {
              "en": "Australia",
              "es": "Australia"
            },
            "right": {
              "en": "The Sahara Desert",
              "es": "El desierto del Sahara"
            },
            "correct": "right",
            "note": {
              "en": "Sahara 9.2 million km2 vs Australia 7.69 million km2.",
              "es": "El Sahara: 9,2 millones de km². Australia: 7,69 millones de km²."
            }
          }
        ],
        "explain": "Areas from Wikipedia: Alaska 1,717,856; Texas 695,660; Canada 9,984,670; India 3,287,263; California 423,970; Greenland 2,166,086; Mexico 1,972,550; Sahara 9,200,000; Australia 7,688,287 (all km2)."
      }
    }
,
    {
      "pins": [
        {
          "name": "Key West, Florida, USA",
          "lat": 24.56,
          "lon": -81.78
        },
        {
          "name": "New Orleans, Louisiana, USA",
          "lat": 29.95,
          "lon": -90.07
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which is farther NORTH?",
          "es": "¿Cuál está más al NORTE?"
        },
        "rounds": [
          {
            "left": {
              "en": "Jacksonville",
              "es": "Jacksonville"
            },
            "right": {
              "en": "Winnipeg",
              "es": "Winnipeg"
            },
            "correct": "right",
            "note": {
              "en": "Winnipeg 49.9°N vs Jacksonville 30.3°N.",
              "es": "Winnipeg: 49,9°N. Jacksonville: 30,3°N."
            }
          },
          {
            "left": {
              "en": "Bangkok",
              "es": "Bangkok"
            },
            "right": {
              "en": "Brisbane",
              "es": "Brisbane"
            },
            "correct": "left",
            "note": {
              "en": "Bangkok 13.8°N vs Brisbane 27.5°S (south of the equator).",
              "es": "Bangkok: 13,8°N. Brisbane: 27,5°S (al sur del ecuador)."
            }
          },
          {
            "left": {
              "en": "Taipei",
              "es": "Taipéi"
            },
            "right": {
              "en": "Tel Aviv",
              "es": "Tel Aviv"
            },
            "correct": "right",
            "note": {
              "en": "Tel Aviv 32.1°N vs Taipei 25.0°N.",
              "es": "Tel Aviv: 32,1°N. Taipéi: 25,0°N."
            }
          },
          {
            "left": {
              "en": "Halifax",
              "es": "Halifax"
            },
            "right": {
              "en": "Milwaukee",
              "es": "Milwaukee"
            },
            "correct": "left",
            "note": {
              "en": "Halifax 44.6°N vs Milwaukee 43.1°N.",
              "es": "Halifax: 44,6°N. Milwaukee: 43,1°N."
            }
          },
          {
            "left": {
              "en": "Baghdad",
              "es": "Bagdad"
            },
            "right": {
              "en": "Albuquerque",
              "es": "Albuquerque"
            },
            "correct": "right",
            "note": {
              "en": "Albuquerque 35.1°N vs Baghdad 33.3°N.",
              "es": "Albuquerque: 35,1°N. Bagdad: 33,3°N."
            }
          }
        ],
        "explain": "Latitudes from Wikipedia city pages. Surprise: Albuquerque is farther north than Baghdad, and Halifax is farther north than Milwaukee."
      }
    },
    {
      "pins": [
        {
          "name": "Banff National Park, Alberta, Canada",
          "lat": 51.5,
          "lon": -116.0,
          "explain": "Banff National Park, founded in 1885, is Canada's first national park (about 6,641 km²), in the Rocky Mountains of Alberta."
        },
        {
          "name": "Istanbul, Türkiye",
          "lat": 41.01,
          "lon": 28.96
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which is larger by area?",
          "es": "¿Cuál es más grande por superficie?"
        },
        "rounds": [
          {
            "left": {
              "en": "Canada",
              "es": "Canadá"
            },
            "right": {
              "en": "Italy",
              "es": "Italia"
            },
            "correct": "left",
            "note": {
              "en": "Canada: about 9.98 million km². Italy: about 0.30 million km².",
              "es": "Canadá: unos 9,98 millones de km². Italia: unos 0,30 millones de km²."
            }
          },
          {
            "left": {
              "en": "Germany",
              "es": "Alemania"
            },
            "right": {
              "en": "Mexico",
              "es": "México"
            },
            "correct": "right",
            "note": {
              "en": "Mexico: about 1.96 million km². Germany: about 0.36 million km².",
              "es": "México: unos 1,96 millones de km². Alemania: unos 0,36 millones de km²."
            }
          },
          {
            "left": {
              "en": "India",
              "es": "India"
            },
            "right": {
              "en": "Egypt",
              "es": "Egipto"
            },
            "correct": "left",
            "note": {
              "en": "India: about 3.29 million km². Egypt: about 1.00 million km².",
              "es": "India: unos 3,29 millones de km². Egipto: unos 1,00 millones de km²."
            }
          },
          {
            "left": {
              "en": "Spain",
              "es": "España"
            },
            "right": {
              "en": "Argentina",
              "es": "Argentina"
            },
            "correct": "right",
            "note": {
              "en": "Argentina: about 2.78 million km². Spain: about 0.51 million km².",
              "es": "Argentina: unos 2,78 millones de km². España: unos 0,51 millones de km²."
            }
          },
          {
            "left": {
              "en": "Australia",
              "es": "Australia"
            },
            "right": {
              "en": "Saudi Arabia",
              "es": "Arabia Saudita"
            },
            "correct": "left",
            "note": {
              "en": "Australia: about 7.69 million km². Saudi Arabia: about 2.15 million km².",
              "es": "Australia: unos 7,69 millones de km². Arabia Saudita: unos 2,15 millones de km²."
            }
          }
        ],
        "explain": "Total area of countries (Wikipedia, List of countries and dependencies by area). Every pair differs by at least 3x, so it can be reasoned out from common knowledge."
      }
    },
    {
      "pins": [
        {
          "name": "Angkor Wat, Cambodia",
          "lat": 13.41,
          "lon": 103.87
        },
        {
          "name": "Nairobi, Kenya",
          "lat": -1.29,
          "lon": 36.82
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which has more people?",
          "es": "¿Cuál tiene más habitantes?"
        },
        "rounds": [
          {
            "left": {
              "en": "India",
              "es": "India"
            },
            "right": {
              "en": "The United States",
              "es": "Estados Unidos"
            },
            "correct": "left",
            "note": {
              "en": "India: about 1.4 billion. US: about 342 million (2025 estimate).",
              "es": "India: unos 1.400 millones. EE. UU.: unos 342 millones (estimación de 2025)."
            }
          },
          {
            "left": {
              "en": "Mexico",
              "es": "México"
            },
            "right": {
              "en": "Brazil",
              "es": "Brasil"
            },
            "correct": "right",
            "note": {
              "en": "Brazil: over 214 million. Mexico: about 131 million (2025).",
              "es": "Brasil: más de 214 millones. México: unos 131 millones (2025)."
            }
          },
          {
            "left": {
              "en": "Australia",
              "es": "Australia"
            },
            "right": {
              "en": "Canada",
              "es": "Canadá"
            },
            "correct": "right",
            "note": {
              "en": "Canada: over 41 million. Australia: about 29 million.",
              "es": "Canadá: más de 41 millones. Australia: unos 29 millones."
            }
          },
          {
            "left": {
              "en": "Japan",
              "es": "Japón"
            },
            "right": {
              "en": "Germany",
              "es": "Alemania"
            },
            "correct": "left",
            "note": {
              "en": "Japan: about 123 million. Germany: over 83 million.",
              "es": "Japón: unos 123 millones. Alemania: más de 83 millones."
            }
          },
          {
            "left": {
              "en": "The United Kingdom",
              "es": "Reino Unido"
            },
            "right": {
              "en": "Ethiopia",
              "es": "Etiopía"
            },
            "correct": "right",
            "note": {
              "en": "Ethiopia: about 138 million. UK: about 69 million.",
              "es": "Etiopía: unos 138 millones. Reino Unido: unos 69 millones."
            }
          }
        ],
        "explain": "Latest Wikipedia country figures (2025-2026 estimates; India per UN estimates)."
      }
    },
    {
      "pins": [
        {
          "name": "Crater Lake, Oregon, USA",
          "lat": 42.95,
          "lon": -122.1
        },
        {
          "name": "Neuschwanstein Castle, Germany",
          "lat": 47.56,
          "lon": 10.75
        }
      ],
      "mc": {
        "q": "This is just a fragment of one country's flag. Which country's flag is it?",
        "options": [
          "India",
          "Niger",
          "Bangladesh",
          "Sri Lanka"
        ],
        "a": 0,
        "difficulty": "medium",
        "explain": "The blue 24-spoke wheel (Ashoka Chakra) sits in the center of India's white band.",
        "img": "flag-fragment-n17"
      }
    },
    {
      "pins": [
        {
          "name": "Cappadocia, Türkiye",
          "lat": 38.64,
          "lon": 34.83
        },
        {
          "name": "Alexandria, Egypt",
          "lat": 31.2,
          "lon": 29.89
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Over or Under? Pick the true side.",
          "es": "¿Más de o menos de? Elige la verdadera."
        },
        "rounds": [
          {
            "left": {
              "en": "Lake Superior covers OVER 30,000 square miles",
              "es": "El lago Superior abarca MÁS DE 30,000 millas cuadradas"
            },
            "right": {
              "en": "Lake Superior covers UNDER 30,000 square miles",
              "es": "El lago Superior abarca MENOS DE 30,000 millas cuadradas"
            },
            "correct": "left",
            "note": "Lake Superior covers about 31,700 square miles (82,000 km²)."
          },
          {
            "left": {
              "en": "The Mississippi River is OVER 3,000 miles long",
              "es": "El río Misisipi mide MÁS DE 3,000 millas de largo"
            },
            "right": {
              "en": "The Mississippi River is UNDER 3,000 miles long",
              "es": "El río Misisipi mide MENOS DE 3,000 millas de largo"
            },
            "correct": "right",
            "note": "The Mississippi is about 2,340 miles (3,770 km) long."
          },
          {
            "left": {
              "en": "Lake Michigan covers OVER 20,000 square miles",
              "es": "El lago Míchigan abarca MÁS DE 20,000 millas cuadradas"
            },
            "right": {
              "en": "Lake Michigan covers UNDER 20,000 square miles",
              "es": "El lago Míchigan abarca MENOS DE 20,000 millas cuadradas"
            },
            "correct": "left",
            "note": "Lake Michigan covers about 22,300 square miles (57,757 km²)."
          },
          {
            "left": {
              "en": "France's Loire (Joan of Arc's river) is OVER 600 miles long",
              "es": "El río Loira (el de Juana de Arco) mide MÁS DE 600 millas de largo"
            },
            "right": {
              "en": "France's Loire (Joan of Arc's river) is UNDER 600 miles long",
              "es": "El río Loira (el de Juana de Arco) mide MENOS DE 600 millas de largo"
            },
            "correct": "left",
            "note": "The Loire is 1,006 km (625 mi) long."
          },
          {
            "left": {
              "en": "The Seine is OVER 500 miles long",
              "es": "El río Sena mide MÁS DE 500 millas de largo"
            },
            "right": {
              "en": "The Seine is UNDER 500 miles long",
              "es": "El río Sena mide MENOS DE 500 millas de largo"
            },
            "correct": "right",
            "note": "The Seine is 777 km (483 mi) long."
          }
        ],
        "explain": "All numbers from Wikipedia: Lake Superior 31,700 sq mi; Mississippi 2,340 mi; Lake Michigan 22,300 sq mi; Loire 1,006 km (625 mi); Seine 777 km (483 mi). Famous rivers and lakes."
      }
    },
    {
      "pins": [
        {
          "name": "Puerto Rico (main island), Caribbean",
          "lat": 18.22,
          "lon": -66.5
        },
        {
          "name": "Jeju Island, South Korea",
          "lat": 33.38,
          "lon": 126.53
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which has more people?",
          "es": "¿Cuál tiene más habitantes?"
        },
        "rounds": [
          {
            "left": {
              "en": "New York City (city proper)",
              "es": "Nueva York (solo la ciudad)"
            },
            "right": {
              "en": "Los Angeles (city proper)",
              "es": "Los Ángeles (solo la ciudad)"
            },
            "correct": "left",
            "note": "NYC: about 8.6 million (2026 est.). LA: 3.9 million (2020 census)."
          },
          {
            "left": {
              "en": "Texas",
              "es": "Texas"
            },
            "right": {
              "en": "California",
              "es": "California"
            },
            "correct": "right",
            "note": "California: 39.5 million vs Texas: 29.1 million (2020 census)."
          },
          {
            "left": {
              "en": "Pennsylvania",
              "es": "Pensilvania"
            },
            "right": {
              "en": "Florida",
              "es": "Florida"
            },
            "correct": "right",
            "note": "Florida: 21.5 million vs Pennsylvania: 13.0 million (2020 census)."
          },
          {
            "left": {
              "en": "Chicago (city proper)",
              "es": "Chicago (solo la ciudad)"
            },
            "right": {
              "en": "Philadelphia (city proper)",
              "es": "Filadelfia (solo la ciudad)"
            },
            "correct": "left",
            "note": "Chicago: 2.74 million vs Philadelphia: 1.60 million (2020 census)."
          },
          {
            "left": {
              "en": "Madrid (city proper)",
              "es": "Madrid (solo la ciudad)"
            },
            "right": {
              "en": "Berlin (city proper)",
              "es": "Berlín (solo la ciudad)"
            },
            "correct": "right",
            "note": "Berlin about 3.7 million (official, end of 2025). Madrid about 3.5 million (city proper, January 2026)."
          }
        ],
        "explain": "2020 census figures and latest Wikipedia city estimates.",
        "overlapNote": "Madrid also appears in the 11/14 World pair (London vs Madrid, latitude). Different angle (population vs latitude), so kept."
      }
    },
    {
      "pins": [
        {
          "name": "Torres del Paine, Chile",
          "lat": -50.94,
          "lon": -73.41
        },
        {
          "name": "Redwood National Park, California, USA",
          "lat": 41.3,
          "lon": -124.0
        }
      ],
      "mc": {
        "type": "mc",
        "q": "Which country's flag is this?",
        "options": [
          "Greece",
          "Finland",
          "Israel",
          "Uruguay"
        ],
        "a": 0,
        "explain": "Greece's flag has nine blue and white stripes and a white cross on a blue canton.",
        "img": "flag-n20"
      }
    },
    {
      "pins": [
        {
          "name": "Tahiti, French Polynesia",
          "lat": -17.65,
          "lon": -149.45
        },
        {
          "name": "Cancún, Mexico",
          "lat": 21.16,
          "lon": -86.85
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which is taller?",
          "es": "¿Cuál es más alto?"
        },
        "rounds": [
          {
            "left": {
              "en": "An African elephant",
              "es": "Un elefante africano"
            },
            "right": {
              "en": "A giraffe",
              "es": "Una jirafa"
            },
            "correct": "right",
            "note": "The giraffe is the tallest living land animal; an elephant's shoulder height is about 3 to 3.4 m."
          },
          {
            "left": {
              "en": "A basketball hoop (rim)",
              "es": "Un aro de baloncesto"
            },
            "right": {
              "en": "A men's volleyball net (top)",
              "es": "La red de voleibol masculino (borde superior)"
            },
            "correct": "left",
            "note": "A basketball rim is 10 feet (3.05 m) above the court. The top of a men's volleyball net is 2.43 m."
          },
          {
            "left": {
              "en": "Mount Ararat",
              "es": "El monte Ararat"
            },
            "right": {
              "en": "Mount Rainier",
              "es": "El monte Rainier"
            },
            "correct": "left",
            "note": "Ararat 5,137 m vs Rainier 4,392 m."
          },
          {
            "left": {
              "en": "Mount Whitney",
              "es": "El monte Whitney"
            },
            "right": {
              "en": "Denali",
              "es": "Denali"
            },
            "correct": "right",
            "note": "Denali 6,190 m vs Mount Whitney 4,421 m."
          },
          {
            "left": {
              "en": "Tokyo Skytree",
              "es": "La Tokyo Skytree"
            },
            "right": {
              "en": "The CN Tower",
              "es": "La Torre CN"
            },
            "correct": "left",
            "note": "Tokyo Skytree 634 m vs CN Tower 553 m."
          }
        ],
        "explain": "Heights from Wikipedia. Mountains are compared by height above sea level."
      }
    },
    {
      "pins": [
        {
          "name": "Okavango Delta, Botswana",
          "lat": -19.4,
          "lon": 22.9
        },
        {
          "name": "Seychelles (Mahé), Indian Ocean",
          "lat": -4.68,
          "lon": 55.48
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which was finished or opened first?",
          "es": "¿Cuál se terminó o abrió primero?"
        },
        "rounds": [
          {
            "left": {
              "en": "The London Underground",
              "es": "El metro de Londres"
            },
            "right": {
              "en": "The Paris Métro",
              "es": "El metro de París"
            },
            "correct": "left",
            "note": "London Underground: Jan 1863. Paris Métro: July 1900."
          },
          {
            "left": {
              "en": "Sacré-Cœur Basilica (Paris)",
              "es": "La basílica del Sagrado Corazón (París)"
            },
            "right": {
              "en": "Tower Bridge (London)",
              "es": "El Tower Bridge (Londres)"
            },
            "correct": "right",
            "note": "Tower Bridge opened in 1894. Sacré-Cœur was completed in 1914."
          },
          {
            "left": {
              "en": "The Arc de Triomphe (Paris)",
              "es": "El Arco del Triunfo (París)"
            },
            "right": {
              "en": "Nelson's Column (London)",
              "es": "La Columna de Nelson (Londres)"
            },
            "correct": "left",
            "note": "The Arc de Triomphe was finished in 1836. Nelson's Column was finished in 1843."
          },
          {
            "left": {
              "en": "The Palais Garnier opera house (Paris)",
              "es": "La ópera Palais Garnier (París)"
            },
            "right": {
              "en": "The Royal Albert Hall (London)",
              "es": "El Royal Albert Hall (Londres)"
            },
            "correct": "right",
            "note": "The Royal Albert Hall opened in 1871. The Palais Garnier opened in 1875."
          },
          {
            "left": {
              "en": "St Paul's Cathedral (London)",
              "es": "La catedral de San Pablo (Londres)"
            },
            "right": {
              "en": "The Panthéon (Paris)",
              "es": "El Panteón (París)"
            },
            "correct": "left",
            "note": "St Paul's: completed 1710. Panthéon: completed 1790."
          }
        ],
        "explain": "Dates from Wikipedia: London Underground 1863; Paris Métro 1900; Tower Bridge 1894; Sacré-Cœur 1914; Arc de Triomphe 1836; Nelson's Column 1843; Royal Albert Hall 1871; Palais Garnier 1875; St Paul's 1710; Panthéon 1790."
      }
    },
    {
      "pins": [
        {
          "name": "Zion National Park, Utah, USA",
          "lat": 37.3,
          "lon": -113.0
        },
        {
          "name": "Glacier National Park, Montana, USA",
          "lat": 48.76,
          "lon": -113.79
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which is HIGHER above sea level?",
          "es": "¿Cuál está a MAYOR altitud?"
        },
        "rounds": [
          {
            "left": {
              "en": "Santa Fe, New Mexico (highest US state capital)",
              "es": "Santa Fe, Nuevo México (la capital estatal más alta de EE. UU.)"
            },
            "right": {
              "en": "Cusco, Peru",
              "es": "Cusco, Perú"
            },
            "correct": "right",
            "note": "Cusco is about 3,400 m above sea level. Santa Fe is about 2,133 m."
          },
          {
            "left": {
              "en": "Pikes Peak (Colorado)",
              "es": "Pikes Peak (Colorado)"
            },
            "right": {
              "en": "Mount Hood (Oregon)",
              "es": "El monte Hood (Oregón)"
            },
            "correct": "left",
            "note": "Pikes Peak 4,302 m vs Mount Hood 3,429 m."
          },
          {
            "left": {
              "en": "Mount Olympus (Greece)",
              "es": "El monte Olimpo (Grecia)"
            },
            "right": {
              "en": "Aconcagua (Argentina)",
              "es": "El Aconcagua (Argentina)"
            },
            "correct": "right",
            "note": "Aconcagua 6,961 m (highest peak outside Asia) vs Mount Olympus 2,918 m."
          },
          {
            "left": {
              "en": "Badwater Basin, Death Valley",
              "es": "Badwater Basin, Valle de la Muerte"
            },
            "right": {
              "en": "The shore of the Dead Sea",
              "es": "La orilla del Mar Muerto"
            },
            "correct": "left",
            "note": "Badwater Basin is 86 m below sea level. The Dead Sea shore is about 440 m below."
          },
          {
            "left": {
              "en": "Ben Nevis (Scotland)",
              "es": "Ben Nevis (Escocia)"
            },
            "right": {
              "en": "Mount Washington (New Hampshire)",
              "es": "El monte Washington (Nuevo Hampshire)"
            },
            "correct": "right",
            "note": "Mount Washington 1,917 m vs Ben Nevis 1,345 m."
          }
        ],
        "explain": "Elevations from Wikipedia."
      }
    },
    {
      "pins": [
        {
          "name": "Plymouth Rock, Massachusetts, USA",
          "lat": 41.96,
          "lon": -70.66
        },
        {
          "name": "Naples, Italy",
          "lat": 40.84,
          "lon": 14.25
        }
      ],
      "mc": {
        "type": "mc",
        "q": "Which of these Thanksgiving table foods is native to North America?",
        "options": [
          "Wheat",
          "Cranberries",
          "Peas",
          "Carrots"
        ],
        "a": 1,
        "explain": "Cranberries are native to eastern North America. Wheat comes from Southwest Asia, peas from the Mediterranean region and southwest Asia, and carrots from Europe and Southwestern Asia."
      }
    },
    {
      "pins": [
        {
          "name": "Land's End, England",
          "lat": 50.07,
          "lon": -5.71
        },
        {
          "name": "Cancún, Mexico",
          "lat": 21.16,
          "lon": -86.85
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which is taller?",
          "es": "¿Cuál es más alto?"
        },
        "rounds": [
          {
            "left": {
              "en": "An African elephant",
              "es": "Un elefante africano"
            },
            "right": {
              "en": "A giraffe",
              "es": "Una jirafa"
            },
            "correct": "right",
            "note": "The giraffe is the tallest living land animal; an elephant's shoulder height is about 3 to 3.4 m."
          },
          {
            "left": {
              "en": "A basketball hoop (rim)",
              "es": "Un aro de baloncesto"
            },
            "right": {
              "en": "A men's volleyball net (top)",
              "es": "La red de voleibol masculino (borde superior)"
            },
            "correct": "left",
            "note": "A basketball rim is 10 feet (3.05 m) above the court. The top of a men's volleyball net is 2.43 m."
          },
          {
            "left": {
              "en": "One World Trade Center",
              "es": "El One World Trade Center"
            },
            "right": {
              "en": "The Christ the Redeemer statue",
              "es": "La estatua del Cristo Redentor"
            },
            "correct": "left",
            "note": "One World Trade Center: 541 m (1,776 ft). Christ the Redeemer: a 30 m statue on an 8 m pedestal."
          },
          {
            "left": {
              "en": "Mount Whitney",
              "es": "El monte Whitney"
            },
            "right": {
              "en": "Denali",
              "es": "Denali"
            },
            "correct": "right",
            "note": "Denali 6,190 m vs Mount Whitney 4,421 m."
          },
          {
            "left": {
              "en": "Tokyo Skytree",
              "es": "La Tokyo Skytree"
            },
            "right": {
              "en": "The CN Tower",
              "es": "La Torre CN"
            },
            "correct": "left",
            "note": "Tokyo Skytree 634 m vs CN Tower 553 m."
          }
        ],
        "explain": "Heights from Wikipedia. Mountains are compared by height above sea level."
      }
    },
    // 2026-11-22 Cape Canaveral pins + flag, then 2026-11-23 elevation pair.
    {
      "pins": [
        {
          "name": "Cape Canaveral, Florida (the Space Coast rocket launch site)",
          "lat": 28.46,
          "lon": -80.53
        },
        {
          "name": "Okavango Delta, Botswana",
          "lat": -19.4,
          "lon": 22.9
        }
      ],
      "mc": {
        "type": "mc",
        "q": "Which country's flag is this?",
        "options": [
          "Nicaragua",
          "El Salvador",
          "Haiti",
          "Costa Rica"
        ],
        "a": 3,
        "explain": "Costa Rica's flag has blue, white, red, white and blue stripes, with the red stripe in the middle twice as wide.",
        "img": "flag-n22"
      }
    },
    {
      "pins": [
        {
          "name": "Zion National Park, Utah, USA",
          "lat": 37.3,
          "lon": -113
        },
        {
          "name": "Glacier National Park, Montana, USA",
          "lat": 48.76,
          "lon": -113.79
        }
      ],
      "pair": {
        "type": "pair",
        "prompt": {
          "en": "Which is HIGHER above sea level?",
          "es": "¿Cuál está a MAYOR altitud?"
        },
        "rounds": [
          {
            "left": {
              "en": "Aspen, Colorado (mountain ski town)",
              "es": "Aspen, Colorado (pueblo de esquí en la montaña)"
            },
            "right": {
              "en": "Houston, Texas",
              "es": "Houston, Texas"
            },
            "correct": "left",
            "note": "Aspen sits just below 8,000 ft (about 2,400 m). Houston is only about 50 ft (15 m) above sea level."
          },
          {
            "left": {
              "en": "Tibet",
              "es": "El Tíbet"
            },
            "right": {
              "en": "The Bahamas",
              "es": "Las Bahamas"
            },
            "correct": "left",
            "note": "Tibet averages about 4,380 m, the highest region on Earth. The Bahamas' HIGHEST point is just 64 m."
          },
          {
            "left": {
              "en": "Lake Tahoe (California-Nevada)",
              "es": "El lago Tahoe (California-Nevada)"
            },
            "right": {
              "en": "The beaches of Acapulco (Mexico)",
              "es": "Las playas de Acapulco (México)"
            },
            "correct": "left",
            "note": "Lake Tahoe lies at 1,897 m in the Sierra Nevada. Acapulco's beaches are at sea level."
          },
          {
            "left": {
              "en": "Dallas, Texas",
              "es": "Dallas, Texas"
            },
            "right": {
              "en": "Mount Sinai (Egypt)",
              "es": "El monte Sinaí (Egipto)"
            },
            "correct": "right",
            "note": {
              "en": "Mount Sinai, traditionally said to be where Moses received the Ten Commandments, is 2,285 m. Dallas is about 130–170 m.",
              "es": "El monte Sinaí, donde según la tradición Moisés recibió los Diez Mandamientos, mide 2,285 m. Dallas está a unos 130–170 m."
            }
          },
          {
            "left": {
              "en": "Malibu, California (beach city)",
              "es": "Malibú, California (ciudad de playa)"
            },
            "right": {
              "en": "K2 (world's 2nd-highest mountain)",
              "es": "El K2 (la 2.ª montaña más alta del mundo)"
            },
            "correct": "right",
            "note": "K2 is 8,611 m, second only to Everest. Malibu's beaches are at sea level."
          }
        ],
        "explain": "Elevations from Wikipedia: Aspen ~2,400 m; Houston ~15 m; Tibet average 4,380 m; Bahamas highest point 64 m; Lake Tahoe 1,897 m; Acapulco beaches 0 m; Mount Sinai 2,285 m; Dallas about 130–170 m; K2 8,611 m; Malibu beaches 0 m."
      }
    },
    // 2026-11-25 approved: 2 pins only (Hudson Bay, Mont-Saint-Michel).
    {
      "pins": [
        {
          "name": "Hudson Bay, Canada",
          "lat": 60,
          "lon": -85
        },
        {
          "name": "Mont-Saint-Michel, France",
          "lat": 48.64,
          "lon": -1.51
        }
      ]
    },
    // 2026-11-26 approved: 2 pins only (Mount Rushmore, Cliffs of Moher).
    {
      "pins": [
        {
          "name": "Mount Rushmore, South Dakota, USA",
          "lat": 43.88,
          "lon": -103.46
        },
        {
          "name": "Cliffs of Moher, Ireland",
          "lat": 52.97,
          "lon": -9.43
        }
      ]
    },
    // 2026-11-27 approved: 2 pins only (Niagara Falls, Phuket).
    {
      "pins": [
        {
          "name": "Niagara Falls, USA/Canada",
          "lat": 43.08,
          "lon": -79.07
        },
        {
          "name": "Phuket, Thailand",
          "lat": 7.88,
          "lon": 98.39
        }
      ]
    },
    // 2026-11-28 approved: 2 pins only (Baja California Peninsula, Big Sur).
    {
      "pins": [
        {
          "name": "Baja California Peninsula, Mexico",
          "lat": 28.0,
          "lon": -113.5
        },
        {
          "name": "Big Sur, California, USA",
          "lat": 36.27,
          "lon": -121.81
        }
      ]
    },
    // 2026-11-29 approved: 2 pins only (Nova Scotia, Valley of the Kings).
    {
          "pins": [
            {
              "name": "Nova Scotia, Canada",
              "lat": 45.0,
              "lon": -63.0
            },
            {
              "name": "Valley of the Kings, Egypt",
              "lat": 25.74,
              "lon": 32.6
            }
          ]
        },
    // 2026-11-30 approved: 2 pins only (Outer Banks, Isle of Skye).
    {
      "pins": [
        {
          "name": "Outer Banks, North Carolina, USA",
          "lat": 35.23,
          "lon": -75.53
        },
        {
          "name": "Isle of Skye, Scotland",
          "lat": 57.3,
          "lon": -6.2
        }
      ]
    },



    // 2026-12-01 approved: 2 pins only (Yosemite National Park, Santorini).
    {
      "pins": [
        {
          "name": "Yosemite National Park, California, USA",
          "lat": 37.743,
          "lon": -119.576
        },
        {
          "name": "Santorini, Greece",
          "lat": 36.42,
          "lon": 25.432
        }
      ]
    },

    // 2026-12-02 approved: 2 pins only (Chichen Itza, Table Mountain).
    {
      "pins": [
        {
          "name": "Chichen Itza, Mexico",
          "lat": 20.683,
          "lon": -88.569
        },
        {
          "name": "Table Mountain, Cape Town, South Africa",
          "lat": -33.967,
          "lon": 18.426
        }
      ]
    },

    // 2026-12-03 approved: 2 pins only (Sahara Desert, Minneapolis).
    {
      "pins": [
        {
          "name": "Sahara Desert, Africa",
          "lat": 23.4,
          "lon": 12.9
        },
        {
          "name": "Minneapolis, Minnesota",
          "lat": 44.978,
          "lon": -93.265
        }
      ]
    },

    // 2026-12-04 approved: 2 pins only (Sydney, Auburn).
    {
      "pins": [
        {
          "name": "Sydney, Australia",
          "lat": -33.869,
          "lon": 151.209
        },
        {
          "name": "Auburn, Alabama",
          "lat": 32.61,
          "lon": -85.481
        }
      ]
    },

    // 2026-12-05 approved: 2 pins only (Florence, Arches).
    {
      "pins": [
        {
          "name": "Florence, Italy",
          "lat": 43.773,
          "lon": 11.257
        },
        {
          "name": "Arches National Park, Utah, USA",
          "lat": 38.744,
          "lon": -109.499
        }
      ]
    },

    // 2026-12-06 approved: 2 pins only (Porto, Acadia).
    {
      "pins": [
        {
          "name": "Porto, Portugal",
          "lat": 41.141,
          "lon": -8.611
        },
        {
          "name": "Acadia National Park, Maine, USA",
          "lat": 44.351,
          "lon": -68.226
        }
      ]
    },

    // 2026-12-07: 2 pins only (Bruges, Monument Valley).
    {
      "pins": [
        {
          "name": "Bruges, Belgium",
          "lat": 51.209,
          "lon": 3.224
        },
        {
          "name": "Monument Valley, Arizona, USA",
          "lat": 36.989,
          "lon": -110.084
        }
      ]
    },

    // 2026-12-08: 2 pins only (Hallstatt medium-hard, Nashville easy).
    {
      "pins": [
        {
          "name": "Hallstatt, Austria",
          "lat": 47.562,
          "lon": 13.649
        },
        {
          "name": "Nashville, Tennessee, USA",
          "lat": 36.166,
          "lon": -86.784
        }
      ]
    },

    // 2026-12-09: 2 pins only (Mumbai easy, Moscow medium-hard).
    {
      "pins": [
        {
          "name": "Mumbai, India",
          "lat": 19.076,
          "lon": 72.878
        },
        {
          "name": "Moscow, Russia",
          "lat": 55.7539,
          "lon": 37.6208
        }
      ]
    },

    // 2026-12-10: 2 pins (Munich easy; Sagrada Família medium-hard, Luke's landmark pin: admin feedback #207 asked for a known landmark people enjoy; replaced Buckingham Palace).
    {
      "pins": [
        {
          "name": "Munich, Germany",
          "lat": 48.1374,
          "lon": 11.5755
        },
        {
          "name": "Sagrada Família, Barcelona, Spain",
          "lat": 41.4037,
          "lon": 2.1743
        }
      ]
    },

    // 2026-12-11: 2 pins (Patagonia, Argentina easy [Luke chose it over Buenos Aires, Dec 10]; Mount Fuji medium-hard, a natural landmark people love).
    // Patagonia is a huge region, so the pin sits at the middle of Argentine Patagonia (Chubut, near Sarmiento / Lago Musters), not at one glacier or city:
    // scoring is straight distance (500 x (1 - km / 4000)), there is no per-pin radius, so a central pin keeps every part of the region within ~1,200 km.
    {
      "pins": [
        {
          "name": "Patagonia, Argentina",
          "lat": -44.0,
          "lon": -69.5
        },
        {
          "name": "Mount Fuji, Japan",
          "lat": 35.3606,
          "lon": 138.7274
        }
      ]
    },

    // 2026-12-12: 2 pins (Taj Mahal, India easy; Dubrovnik, Croatia medium-hard). Two famous places people enjoy, no capitals.
    {
      "pins": [
        {
          "name": "Taj Mahal, India",
          "lat": 27.1751,
          "lon": 78.0421
        },
        {
          "name": "Dubrovnik, Croatia",
          "lat": 42.6408,
          "lon": 18.1100
        }
      ]
    },

    // 2026-12-13: 2 pins (Great Wall of China at Badaling, China easy; Milford Sound, New Zealand medium-hard). Two famous places people enjoy, no capitals.
    {
      "pins": [
        {
          "name": "Great Wall of China (Badaling), China",
          "lat": 40.3542,
          "lon": 116.0069
        },
        {
          "name": "Milford Sound, New Zealand",
          "lat": -44.6481,
          "lon": 167.9056
        }
      ]
    },

    // 2026-12-14: 2 pins (Bali, Indonesia easy; Salar de Uyuni, Bolivia medium-hard). Famous places people enjoy, no capitals, different continents.
    {
      "pins": [
        {
          "name": "Bali, Indonesia",
          "lat": -8.409,
          "lon": 115.189
        },
        {
          "name": "Salar de Uyuni, Bolivia",
          "lat": -20.1338,
          "lon": -67.4891
        }
      ]
    },

    // 2026-12-15 approved by Luke Dec 14: 2 pins (Great Barrier Reef, Australia easy; Lucerne, Switzerland medium-hard; Luke, Dec 14: Lucerne replaces Victoria Falls). Famous places people enjoy, no capitals, different continents.
    {
      "pins": [
        {
          "name": "Great Barrier Reef, Australia",
          "lat": -16.756,
          "lon": 145.972
        },
        {
          "name": "Lucerne, Switzerland",
          "lat": 47.0502,
          "lon": 8.3093
        }
      ]
    },

    // 2026-12-16 approved by Luke Dec 15: 2 pins chosen by Luke on Dec 15 (Louisville, Kentucky easy; Plitvice Lakes National Park, Croatia medium-hard; Dubrovnik was already used on Dec 12, Yellowstone already used). Neither pin repeats a used pin. The 300 km spacing is for back-to-back days only (Luke, Dec 15): both pins are 300+ km from the Dec 15 pins (Great Barrier Reef, Lucerne) and from the fallback Dec 17 pins; older pins only need to be a different place.
    {
      "pins": [
        {
          "name": "Louisville, Kentucky, USA (home of the Kentucky Derby)",
          "lat": 38.2561,
          "lon": -85.7514
        },
        {
          "name": "Plitvice Lakes National Park, Croatia",
          "lat": 44.8806,
          "lon": 15.6161
        }
      ]
    },


    // 2026-12-17 DRAFT (not yet approved by Luke): 2 pins (Grand Canyon, Arizona easy; Stonehenge, England medium-hard). Neither repeats a used pin. Both are 300+ km from the Dec 16 pins (Louisville, Plitvice Lakes): Grand Canyon about 2,340 km from Louisville, Stonehenge about 1,470 km from Plitvice.
{
      "pins": [
        {
          "name": "Grand Canyon, Arizona, USA",
          "lat": 36.0544,
          "lon": -112.1401
        },
        {
          "name": "Stonehenge, England",
          "lat": 51.1789,
          "lon": -1.8262
        }
      ]
    },


    // 2026-12-18 DRAFT (not yet approved by Luke): 2 pins (Pyramids of Giza, Egypt easy; Mount Everest, Nepal/China medium-hard). Neither repeats a used pin. Both are 300+ km from the Dec 17 pins (Grand Canyon, Stonehenge).
{
     "pins": [
      {
       "name": "Pyramids of Giza, Egypt",
       "lat": 29.9792,
       "lon": 31.1342
      },
      {
       "name": "Mount Everest, Nepal/China",
       "lat": 27.9881,
       "lon": 86.925
      }
     ]
    },

    // 2026-12-19 approved by Luke (Dec 19): Panama Canal / Miraflores Locks, Panama (easy); Victoria Falls, Zambia/Zimbabwe (medium-hard; Luke, Dec 19: replaces the Terracotta Army).
{
     "pins": [
      {
       "name": "Panama Canal (Miraflores Locks), Panama",
       "lat": 8.9971,
       "lon": -79.5919
      },
      {
       "name": "Victoria Falls, Zambia/Zimbabwe",
       "lat": -17.9243,
       "lon": 25.8572
      }
     ]
    },

    // 2026-12-20 locked by Luke (Dec 19, 6:41 PM: time warp, geography, spotlight and word nerd locked in): Galápagos Islands, Ecuador; Rock-hewn churches of Lalibela, Ethiopia.
{
     "pins": [
      {
       "name": "Galápagos Islands, Ecuador",
       "lat": -0.6255,
       "lon": -90.3679
      },
      {
       "name": "Rock-hewn churches of Lalibela, Ethiopia",
       "lat": 12.0317,
       "lon": 39.0411
      }
     ]
    }
,

    // 2026-12-21 locked by Luke: Grand Palace, Bangkok, Thailand; Oslo, Norway.
{
 "pins": [
  {
   "name": "Grand Palace, Bangkok, Thailand",
   "lat": 13.7501,
   "lon": 100.492
  },
  {
   "name": "Oslo, Norway",
   "lat": 59.91,
   "lon": 10.75
  }
 ]
}
,

    // 2026-12-22 locked by Luke: The Alamo, San Antonio, Texas, USA; Kingston, Jamaica.
{
 "pins": [
  {
   "name": "The Alamo, San Antonio, Texas, USA",
   "lat": 29.4258,
   "lon": -98.4861
  },
  {
   "name": "Kingston, Jamaica",
   "lat": 17.9970,
   "lon": -76.7936
  }
 ]
}
,

    // 2026-12-23 locked by Luke: The Alhambra, Granada, Spain; Ha Long Bay, Vietnam.
{
 "pins": [
  {
   "name": "The Alhambra, Granada, Spain",
   "lat": 37.177,
   "lon": -3.59
  },
  {
   "name": "Ha Long Bay, Vietnam",
   "lat": 20.9101,
   "lon": 107.1839
  }
 ]
}
,

    // 2026-12-24 locked by Luke: Leaning Tower of Pisa, Pisa, Italy; Petra, Jordan.
{
 "pins": [
  {
   "name": "Leaning Tower of Pisa, Pisa, Italy",
   "lat": 43.7230,
   "lon": 10.3966
  },
  {
   "name": "Petra, Jordan",
   "lat": 30.3285,
   "lon": 35.4444
  }
 ]
}
,

    // 2026-12-25 locked by Luke: Aberdeen, Scotland; Alexandria, Egypt. Luke chose Alexandria even though it was used on Nov 18.
{
 "pins": [
  {
   "name": "Aberdeen, Scotland",
   "lat": 57.1497,
   "lon": -2.0943
  },
  {
   "name": "Alexandria, Egypt",
   "lat": 31.2001,
   "lon": 29.9187
  }
 ]
}
,

    // 2026-12-26 locked by Luke: Mount Kilimanjaro, Tanzania; Giant's Causeway, Northern Ireland.
{
 "pins": [
  {
   "name": "Mount Kilimanjaro, Tanzania",
   "lat": -3.0674,
   "lon": 37.3556
  },
  {
   "name": "Giant's Causeway, Northern Ireland",
   "lat": 55.2408,
   "lon": -6.5116
  }
 ]
}
,

    // 2026-12-27 locked by Luke: Gateway Arch, St. Louis, USA; Blue Lagoon, Grindavik, Iceland.
    // Mont Saint-Michel was within 25 km of the 2026-11-25 pin, so Pin 2 is Blue Lagoon.
{
 "pins": [
  {
   "name": "Gateway Arch, St. Louis, USA",
   "lat": 38.6247,
   "lon": -90.1848
  },
  {
   "name": "Blue Lagoon, Grindavik, Iceland",
   "lat": 63.8804,
   "lon": -22.4495
  }
 ]
}
,

    // 2026-12-28 draft for Luke: Graceland, Memphis, Tennessee, USA; Great Blue Hole, Belize.
{
 "pins": [
  {
   "name": "Graceland, Memphis, Tennessee, USA",
   "lat": 35.0459,
   "lon": -90.0229
  },
  {
   "name": "Great Blue Hole, Belize",
   "lat": 17.31528,
   "lon": -87.53444
  }
 ]
}
,

    // 2026-12-29 locked by Luke: the Liberty Bell, Philadelphia, Pennsylvania, USA; Bran Castle, Transylvania, Romania.
{
 "pins": [
  {
   "name": "the Liberty Bell, Philadelphia, Pennsylvania, USA",
   "lat": 39.94944,
   "lon": -75.15028
  },
  {
   "name": "Bran Castle, Transylvania, Romania",
   "lat": 45.515,
   "lon": 25.36722
  }
 ]
}
,

    // 2026-12-30 locked by Luke: Lake Como, Lombardy, Italy; Tikal, the ancient Maya city in Guatemala.
{
 "pins": [
  {
   "name": "Lake Como, Lombardy, Italy",
   "lat": 46,
   "lon": 9.26667
  },
  {
   "name": "Tikal, the ancient Maya city in Guatemala",
   "lat": 17.22194,
   "lon": -89.62361
  }
 ]
}
,

    // 2026-12-31 draft for Luke: Napa Valley, California, USA; Ephesus, Turkey.
{
 "pins": [
  {
   "name": "Napa Valley, California, USA",
   "lat": 38.4012,
   "lon": -122.33018
  },
  {
   "name": "Ephesus, Turkey",
   "lat": 37.94111,
   "lon": 27.34194
  }
 ]
}

,

    // 2027-01-01 draft for Luke: Walt Disney World, Florida, USA; Meteora, Greece.
{
 "pins": [
  {
   "name": "Walt Disney World, Florida, USA",
   "lat": 28.41767,
   "lon": -81.58124
  },
  {
   "name": "Meteora, Greece",
   "lat": 39.71667,
   "lon": 21.63333
  }
 ]
}
,

    // 2027-01-02 draft for Luke: San Diego, USA; Krakow, Poland.
{
 "pins": [
  {
   "name": "San Diego, USA",
   "lat": 32.7157,
   "lon": -117.1647
  },
  {
   "name": "Krakow, Poland",
   "lat": 50.0617,
   "lon": 19.9372
  }
 ]
}
  ],
  // ---------- 2. HISTORY TIMELINE ----------
  // Each event: ["emoji", "Event name", year, "image id"] (image id optional; emoji is the fallback)
  history: [
    { r1: { theme: "Modern inventions", events: [["📞", "Telephone patented", 1876, "hist-d1-r1-e1"], ["💡", "Edison's light bulb", 1879, "hist-d1-r1-e2"], ["✈️", "Wright brothers' first flight", 1903, "hist-d1-r1-e3"], ["📺", "First TV demonstration", 1926, "hist-d1-r1-e4"]] },
      r2: { theme: "World history", events: [["🐀", "Black Death reaches Europe", 1347, "hist-d1-r2-e1"], ["⛵", "Columbus reaches the Americas", 1492, "hist-d1-r2-e2"], ["🇺🇸", "Declaration of Independence", 1776, "hist-d1-r2-e3"], ["🗼", "Eiffel Tower completed", 1889, "hist-d1-r2-e4"], ["🌕", "Apollo 11 Moon landing", 1969, "hist-d1-r2-e5"]] } },
    { r1: { theme: "Brands", events: [["🥤", "Coca-Cola invented", 1886, "hist-d2-r1-e1"], ["🍔", "McDonald brothers open their first restaurant", 1940, "hist-d2-r1-e2"], ["🍎", "Apple founded", 1976, "hist-d2-r1-e3"], ["🔎", "Google founded", 1998, "hist-d2-r1-e4"]] },
      r2: { theme: "Wars & revolutions", events: [["⚔️", "Battle of Hastings", 1066, "hist-d2-r2-e1"], ["📜", "Magna Carta signed", 1215, "hist-d2-r2-e2"], ["🔫", "American Revolution begins", 1775, "hist-d2-r2-e3"], ["🥖", "Storming of the Bastille", 1789, "hist-d2-r2-e4"], ["🎖️", "World War I begins", 1914, "hist-d2-r2-e5"]] } },
    { r1: { theme: "Technology", events: [["🖨️", "Gutenberg printing press", 1440, "hist-d3-r1-e1"], ["🚂", "First steam locomotive", 1804, "hist-d3-r1-e2"], ["📻", "Marconi's first wireless transmissions", 1895, "hist-d3-r1-e3"], ["💻", "World Wide Web invented", 1989, "hist-d3-r1-e4"]] },
      r2: { theme: "Great discoveries", events: [["🔭", "Galileo's telescope", 1609, "hist-d3-r2-e1"], ["🍏", "Newton's Principia", 1687, "hist-d3-r2-e2"], ["🧬", "Darwin's Origin of Species", 1859, "hist-d3-r2-e3"], ["☢️", "Curie discovers radium", 1898, "hist-d3-r2-e4"], ["🧪", "Penicillin discovered", 1928, "hist-d3-r2-e5"]] } },
    { r1: { theme: "Sports history", events: [["🏛️", "First modern Olympics", 1896, "hist-d4-r1-e1"], ["⚽", "First FIFA World Cup", 1930, "hist-d4-r1-e2"], ["🏈", "First Super Bowl", 1967, "hist-d4-r1-e3"], ["🏀", "Michael Jordan's first title", 1991, "hist-d4-r1-e4"]] },
      r2: { theme: "Ancient & medieval", events: [["🔺", "Great Pyramid of Giza built", -2560, "hist-d4-r2-e1"], ["🏛️", "Founding of Rome (legend)", -753, "hist-d4-r2-e2"], ["🗡️", "Julius Caesar assassinated", -44, "hist-d4-r2-e3"], ["🏰", "Fall of Western Rome", 476, "hist-d4-r2-e4"], ["🧭", "Marco Polo reaches China", 1275, "hist-d4-r2-e5"]] } },
    { r1: { theme: "Entertainment", events: [["🎬", "First Academy Awards ceremony (May 1929)", 1929, "hist-d5-r1-e1"], ["🐭", "Mickey Mouse debuts", 1928, "hist-d5-r1-e2"], ["🎸", "The Beatles' first album", 1963, "hist-d5-r1-e3"], ["🎮", "Nintendo Entertainment System (US)", 1985, "hist-d5-r1-e4"]] },
      r2: { theme: "Modern history", events: [["🚢", "Titanic sinks", 1912, "hist-d5-r2-e1"], ["💥", "Pearl Harbor attack", 1941, "hist-d5-r2-e2"], ["🧱", "Berlin Wall built", 1961, "hist-d5-r2-e3"], ["🔨", "Berlin Wall falls", 1989, "hist-d5-r2-e4"], ["📱", "First iPhone released", 2007, "hist-d5-r2-e5"]] } },
    { r1: { theme: "Space race", events: [["🛰️", "Sputnik 1 launched", 1957, "hist-d6-r1-e1"], ["👨‍🚀", "Yuri Gagarin orbits Earth", 1961, "hist-d6-r1-e2"], ["🚀", "First Space Shuttle flight", 1981, "hist-d6-r1-e3"], ["🔭", "Hubble Space Telescope launched", 1990, "hist-d6-r1-e4"]] },
      r2: { theme: "US history", events: [["⚓", "Jamestown founded", 1607, "hist-d6-r2-e1"], ["🗺️", "Louisiana Purchase", 1803, "hist-d6-r2-e2"], ["⚔️", "US Civil War begins", 1861, "hist-d6-r2-e3"], ["🗳️", "19th Amendment ratified", 1920, "hist-d6-r2-e4"], ["✊", "Civil Rights Act signed", 1964, "hist-d6-r2-e5"]] } },
    { r1: { theme: "Music", events: [["🎙️", "Edison invents the phonograph", 1877, "hist-d7-r1-e1"], ["🕺", "Elvis releases \"Heartbreak Hotel\"", 1956, "hist-d7-r1-e2"], ["🌼", "Woodstock festival", 1969, "hist-d7-r1-e3"], ["📺", "MTV launches", 1981, "hist-d7-r1-e4"]] },
      r2: { theme: "Exploration", events: [["🌊", "Magellan's expedition sets sail", 1519, "hist-d7-r2-e1"], ["🦘", "Cook reaches Australia's east coast", 1770, "hist-d7-r2-e2"], ["🛶", "Lewis and Clark set out", 1804, "hist-d7-r2-e3"], ["🐧", "Amundsen reaches the South Pole", 1911, "hist-d7-r2-e4"], ["🏔️", "First ascent of Everest", 1953, "hist-d7-r2-e5"]] } },
    { r1: { theme: "Transport", events: [["🚗", "Ford Model T introduced", 1908, "hist-d8-r1-e1"], ["🌉", "Golden Gate Bridge opens", 1937, "hist-d8-r1-e2"], ["🛫", "Concorde enters passenger service", 1976, "hist-d8-r1-e3"], ["🚆", "Channel Tunnel opens", 1994, "hist-d8-r1-e4"]] },
      r2: { theme: "Greece & Rome", events: [["🏅", "First recorded ancient Olympic Games", -776, "hist-d8-r2-e1"], ["🐎", "Alexander the Great dies", -323, "hist-d8-r2-e2"], ["👑", "Augustus becomes first Roman emperor", -27, "hist-d8-r2-e3"], ["🌋", "Vesuvius buries Pompeii", 79, "hist-d8-r2-e4"], ["⛪", "Hagia Sophia completed", 537, "hist-d8-r2-e5"]] } },
    { r1: { theme: "Computing", events: [["🧮", "ENIAC unveiled", 1946, "hist-d9-r1-e1"], ["🖥️", "IBM PC released", 1981, "hist-d9-r1-e2"], ["🪟", "Windows 95 released", 1995, "hist-d9-r1-e3"], ["👍", "Facebook launched", 2004, "hist-d9-r1-e4"]] },
      r2: { theme: "Medicine", events: [["💉", "Jenner's smallpox vaccine", 1796, "hist-d9-r2-e1"], ["🧼", "Lister introduces antiseptic surgery", 1867, "hist-d9-r2-e2"], ["🦴", "X-rays discovered", 1895, "hist-d9-r2-e3"], ["🩸", "Insulin first given to a patient", 1922, "hist-d9-r2-e4"], ["🦠", "Salk polio vaccine declared safe", 1955, "hist-d9-r2-e5"]] } },
    { r1: { theme: "Toys & games", events: [["🎩", "Parker Brothers release Monopoly", 1935, "hist-d10-r1-e1"], ["🧱", "LEGO brick patent filed", 1958, "hist-d10-r1-e2"], ["👱‍♀️", "Barbie debuts", 1959, "hist-d10-r1-e3"], ["🧊", "Rubik's Cube invented", 1974, "hist-d10-r1-e4"]] },
      r2: { theme: "Empires & battles", events: [["👑", "Charlemagne crowned emperor", 800, "hist-d10-r2-e1"], ["🏹", "Genghis Khan proclaimed khan", 1206, "hist-d10-r2-e2"], ["🏰", "Fall of Constantinople", 1453, "hist-d10-r2-e3"], ["⛵", "Spanish Armada defeated", 1588, "hist-d10-r2-e4"], ["🎖️", "Battle of Waterloo", 1815, "hist-d10-r2-e5"]] } },
    { r1: { theme: "The internet", events: [["📧", "First network email sent", 1971, "hist-d11-r1-e1"], ["📦", "Amazon founded", 1994, "hist-d11-r1-e2"], ["📚", "Wikipedia launched", 2001, "hist-d11-r1-e3"], ["▶️", "YouTube launched", 2005, "hist-d11-r1-e4"]] },
      r2: { theme: "20th century", events: [["🚩", "Russian Revolution", 1917, "hist-d11-r2-e1"], ["📉", "Wall Street Crash", 1929, "hist-d11-r2-e2"], ["🪖", "D-Day landings", 1944, "hist-d11-r2-e3"], ["🚀", "Cuban Missile Crisis", 1962, "hist-d11-r2-e4"], ["☢️", "Chernobyl disaster", 1986, "hist-d11-r2-e5"]] } },
    { r1: { theme: "Movies", events: [["🎤", "The Jazz Singer (first talkie)", 1927, "hist-d12-r1-e1"], ["🍎", "Disney's Snow White released", 1937, "hist-d12-r1-e2"], ["🌌", "Star Wars released", 1977, "hist-d12-r1-e3"], ["🤠", "Toy Story released", 1995, "hist-d12-r1-e4"]] },
      r2: { theme: "Theories that changed science", events: [["☀️", "Copernicus publishes heliocentric theory", 1543, "hist-d12-r2-e1"], ["🪁", "Franklin's kite experiment", 1752, "hist-d12-r2-e2"], ["⚗️", "Mendeleev's periodic table", 1869, "hist-d12-r2-e3"], ["⏱️", "Einstein's special relativity", 1905, "hist-d12-r2-e4"], ["🧬", "DNA double helix described", 1953, "hist-d12-r2-e5"]] } },
    { r1: { theme: "Landmarks", events: [["🕌", "Taj Mahal construction begins", 1632, "hist-d13-r1-e1"], ["🗽", "Statue of Liberty dedicated", 1886, "hist-d13-r1-e2"], ["🏙️", "Empire State Building opens", 1931, "hist-d13-r1-e3"], ["🎭", "Sydney Opera House opens", 1973, "hist-d13-r1-e4"]] },
      r2: { theme: "Africa & Asia", events: [["🏯", "Ming dynasty founded", 1368, "hist-d13-r2-e1"], ["🚢", "Suez Canal opens", 1869, "hist-d13-r2-e2"], ["🇮🇳", "India gains independence", 1947, "hist-d13-r2-e3"], ["🇨🇳", "People's Republic of China proclaimed", 1949, "hist-d13-r2-e4"], ["🇿🇦", "Nelson Mandela elected president", 1994, "hist-d13-r2-e5"]] } },
    { r1: { theme: "Companies", events: [["🚙", "Ford Motor Company founded", 1903, "hist-d14-r1-e1"], ["🏰", "Disney founded", 1923, "hist-d14-r1-e2"], ["🪟", "Microsoft founded", 1975, "hist-d14-r1-e3"], ["🎞️", "Netflix founded", 1997, "hist-d14-r1-e4"]] },
      r2: { theme: "Revolutions", events: [["⚔️", "English Civil War begins", 1642, "hist-d14-r2-e1"], ["👑", "Glorious Revolution", 1688, "hist-d14-r2-e2"], ["🇭🇹", "Haitian Revolution begins", 1791, "hist-d14-r2-e3"], ["🇲🇽", "Mexican War of Independence begins", 1810, "hist-d14-r2-e4"], ["🔥", "Revolutions of 1848 begin", 1848, "hist-d14-r2-e5"]] } },
    { r1: { theme: "Disasters", events: [["🔥", "Great Fire of London", 1666, "hist-d15-r1-e1"], ["🌋", "Krakatoa erupts", 1883, "hist-d15-r1-e2"], ["🏚️", "San Francisco earthquake", 1906, "hist-d15-r1-e3"], ["🎈", "Hindenburg disaster", 1937, "hist-d15-r1-e4"]] },
      r2: { theme: "Women's history", events: [["📜", "Seneca Falls Convention", 1848, "hist-d15-r2-e1"], ["🗳️", "New Zealand grants women the vote", 1893, "hist-d15-r2-e2"], ["✈️", "Amelia Earhart flies solo across the Atlantic", 1932, "hist-d15-r2-e3"], ["🚀", "Valentina Tereshkova goes to space", 1963, "hist-d15-r2-e4"], ["🇬🇧", "Margaret Thatcher becomes UK PM", 1979, "hist-d15-r2-e5"]] } },
    { r1: { theme: "Communication", events: [["📟", "Morse sends \"What hath God wrought\"", 1844, "hist-d16-r1-e1"], ["🔌", "First transatlantic telegraph cable", 1858, "hist-d16-r1-e2"], ["📡", "Marconi's transatlantic radio signal", 1901, "hist-d16-r1-e3"], ["📱", "First handheld mobile phone call", 1973, "hist-d16-r1-e4"]] },
      r2: { theme: "Medieval", events: [["🛡️", "Viking raid on Lindisfarne", 793, "hist-d16-r2-e1"], ["✝️", "First Crusade begins", 1096, "hist-d16-r2-e2"], ["🏹", "Hundred Years' War begins", 1337, "hist-d16-r2-e3"], ["🔥", "Joan of Arc executed", 1431, "hist-d16-r2-e4"], ["🗺️", "Treaty of Tordesillas", 1494, "hist-d16-r2-e5"]] } },
    { r1: { theme: "Sports moments", events: [["⚾", "Babe Ruth hits 60 home runs", 1927, "hist-d17-r1-e1"], ["🥇", "Jesse Owens wins 4 golds in Berlin", 1936, "hist-d17-r1-e2"], ["🧢", "Jackie Robinson's MLB debut", 1947, "hist-d17-r1-e3"], ["⏱️", "Bannister's four-minute mile", 1954, "hist-d17-r1-e4"]] },
      r2: { theme: "Cold War", events: [["🤝", "NATO founded", 1949, "hist-d17-r2-e1"], ["🇰🇷", "Korean War begins", 1950, "hist-d17-r2-e2"], ["🏖️", "Bay of Pigs invasion", 1961, "hist-d17-r2-e3"], ["🇨🇳", "Nixon visits China", 1972, "hist-d17-r2-e4"], ["🚩", "Soviet Union dissolves", 1991, "hist-d17-r2-e5"]] } },
    { r1: { theme: "Video games", events: [["🏓", "Pong released", 1972, "hist-d18-r1-e1"], ["🟡", "Pac-Man released", 1980, "hist-d18-r1-e2"], ["🎮", "Game Boy released", 1989, "hist-d18-r1-e3"], ["🕹️", "PlayStation released (Japan)", 1994, "hist-d18-r1-e4"]] },
      r2: { theme: "Renaissance & Reformation", events: [["🎨", "Sistine Chapel ceiling completed", 1512, "hist-d18-r2-e1"], ["📜", "Luther's 95 Theses", 1517, "hist-d18-r2-e2"], ["🎭", "Shakespeare born", 1564, "hist-d18-r2-e3"], ["📖", "King James Bible published", 1611, "hist-d18-r2-e4"], ["⛵", "Mayflower reaches America", 1620, "hist-d18-r2-e5"]] } },
    { r1: { theme: "19th-century inventions", events: [["🧵", "Cotton gin patented", 1794, "hist-d19-r1-e1"], ["📷", "Daguerreotype announced", 1839, "hist-d19-r1-e2"], ["🧨", "Dynamite patented", 1867, "hist-d19-r1-e3"], ["🎞️", "Kodak camera launched", 1888, "hist-d19-r1-e4"]] },
      r2: { theme: "Recent history", events: [["🛢️", "Iraq invades Kuwait", 1990, "hist-d19-r2-e1"], ["🇭🇰", "Hong Kong handed to China", 1997, "hist-d19-r2-e2"], ["💶", "Euro notes and coins enter circulation", 2002, "hist-d19-r2-e3"], ["🇺🇸", "Barack Obama inaugurated", 2009, "hist-d19-r2-e4"], ["🇪🇺", "UK Brexit referendum", 2016, "hist-d19-r2-e5"]] } },
    { r1: { theme: "Aviation", events: [["🎈", "First crewed hot-air balloon flight", 1783, "hist-d20-r1-e1"], ["🛩️", "Lindbergh flies solo across the Atlantic", 1927, "hist-d20-r1-e2"], ["💨", "Chuck Yeager breaks the sound barrier", 1947, "hist-d20-r1-e3"], ["🛫", "Boeing 747 enters service", 1970, "hist-d20-r1-e4"]] },
      r2: { theme: "Ancient Mediterranean & China", events: [["🏃", "Battle of Marathon", -490, "hist-d20-r2-e1"], ["🍷", "Death of Socrates", -399, "hist-d20-r2-e2"], ["🐉", "Qin unifies China", -221, "hist-d20-r2-e3"], ["⛓️", "Spartacus's slave revolt begins", -73, "hist-d20-r2-e4"], ["🧱", "Hadrian's Wall begun", 122, "hist-d20-r2-e5"]] } },
    { r1: { theme: "Novels", events: [["🐴", "Don Quixote published", 1605, "hist-d21-r1-e1"], ["💍", "Pride and Prejudice published", 1813, "hist-d21-r1-e2"], ["🐋", "Moby-Dick published", 1851, "hist-d21-r1-e3"], ["⚡", "First Harry Potter book published", 1997, "hist-d21-r1-e4"]] },
      r2: { theme: "Asia", events: [["⛵", "Vasco da Gama reaches India", 1498, "hist-d21-r2-e1"], ["🏯", "Tokugawa shogunate established", 1603, "hist-d21-r2-e2"], ["📦", "First Opium War begins", 1839, "hist-d21-r2-e3"], ["🎌", "Meiji Restoration", 1868, "hist-d21-r2-e4"], ["⚓", "Russo-Japanese War begins", 1904, "hist-d21-r2-e5"]] } },
    { r1: { theme: "Music milestones", events: [["🎼", "Beethoven's Ninth Symphony premieres", 1824, "hist-d22-r1-e1"], ["🎤", "Live Aid concerts", 1985, "hist-d22-r1-e2"], ["🎧", "Apple iPod launched", 2001, "hist-d22-r1-e3"], ["🟢", "Spotify launches", 2008, "hist-d22-r1-e4"]] },
      r2: { theme: "Pioneers of science", events: [["❤️", "Harvey describes blood circulation", 1628, "hist-d22-r2-e1"], ["🔬", "Hooke's Micrographia names the 'cell'", 1665, "hist-d22-r2-e2"], ["🧲", "Faraday discovers electromagnetic induction", 1831, "hist-d22-r2-e3"], ["🌱", "Mendel publishes pea-plant genetics", 1866, "hist-d22-r2-e4"], ["⚛️", "Rutherford proposes the atomic nucleus", 1911, "hist-d22-r2-e5"]] } },
    { r1: { theme: "Snacks & social media", events: [["🥤", "Pepsi-Cola gets its name", 1898, "hist-d23-r1-e1"], ["🍫", "Hershey's milk chocolate bar debuts", 1900, "hist-d23-r1-e2"], ["☕", "Starbucks founded", 1971, "hist-d23-r1-e3"], ["🐦", "Twitter launched", 2006, "hist-d23-r1-e4"]] },
      r2: { theme: "Early America", events: [["🫖", "Boston Tea Party", 1773, "hist-d23-r2-e1"], ["✍️", "US Constitution signed", 1787, "hist-d23-r2-e2"], ["⚔️", "War of 1812 begins", 1812, "hist-d23-r2-e3"], ["⛏️", "Gold found at Sutter's Mill", 1848, "hist-d23-r2-e4"], ["📜", "Emancipation Proclamation", 1863, "hist-d23-r2-e5"]] } },
    { r1: { theme: "Space exploration", events: [["🛰️", "Skylab launched", 1973, "hist-d24-r1-e1"], ["🌌", "Voyager 1 launched", 1977, "hist-d24-r1-e2"], ["🔴", "Mars Pathfinder lands", 1997, "hist-d24-r1-e3"], ["🐉", "SpaceX Dragon reaches the ISS", 2012, "hist-d24-r1-e4"]] },
      r2: { theme: "Medieval Europe", events: [["🗡️", "Battle of Tours", 732, "hist-d24-r2-e1"], ["📜", "Treaty of Verdun", 843, "hist-d24-r2-e2"], ["⛪", "East–West Schism", 1054, "hist-d24-r2-e3"], ["🏴", "Battle of Bannockburn", 1314, "hist-d24-r2-e4"], ["🏹", "Battle of Agincourt", 1415, "hist-d24-r2-e5"]] } },
    { r1: { theme: "TV shows", events: [["📺", "I Love Lucy premieres", 1951, "hist-d25-r1-e1"], ["🐸", "Sesame Street premieres", 1969, "hist-d25-r1-e2"], ["🍩", "The Simpsons series premieres", 1989, "hist-d25-r1-e3"], ["🛋️", "Friends premieres", 1994, "hist-d25-r1-e4"]] },
      r2: { theme: "Africa", events: [["🛡️", "Battle of Isandlwana", 1879, "hist-d25-r2-e1"], ["🗺️", "Berlin Conference opens", 1884, "hist-d25-r2-e2"], ["🇪🇹", "Battle of Adwa", 1896, "hist-d25-r2-e3"], ["🇬🇭", "Ghana gains independence", 1957, "hist-d25-r2-e4"], ["🕯️", "Rwandan genocide", 1994, "hist-d25-r2-e5"]] } },
    { r1: { theme: "Industrial & medical inventions", events: [["⚙️", "Watt patents his steam-engine condenser", 1769, "hist-d26-r1-e1"], ["🩺", "Stethoscope invented", 1816, "hist-d26-r1-e2"], ["⠃", "Braille system published", 1829, "hist-d26-r1-e3"], ["🔌", "Transistor invented", 1947, "hist-d26-r1-e4"]] },
      r2: { theme: "Latin America", events: [["🦅", "Tenochtitlan founded", 1325, "hist-d26-r2-e1"], ["🏛️", "Fall of Tenochtitlan", 1521, "hist-d26-r2-e2"], ["🇧🇷", "Brazil declares independence", 1822, "hist-d26-r2-e3"], ["🌵", "Mexican Revolution begins", 1910, "hist-d26-r2-e4"], ["🇨🇺", "Cuban Revolution triumphs", 1959, "hist-d26-r2-e5"]] } },
    { r1: { theme: "Engineering", events: [["🌉", "Brooklyn Bridge opens", 1883, "hist-d27-r1-e1"], ["🚢", "Panama Canal opens", 1914, "hist-d27-r1-e2"], ["💧", "Hoover Dam dedicated", 1935, "hist-d27-r1-e3"], ["🏙️", "Burj Khalifa opens", 2010, "hist-d27-r1-e4"]] },
      r2: { theme: "Classical world", events: [["🦁", "Cyrus the Great captures Babylon", -539, "hist-d27-r2-e1"], ["🏺", "Peloponnesian War begins", -431, "hist-d27-r2-e2"], ["⚓", "Battle of Actium", -31, "hist-d27-r2-e3"], ["✝️", "Edict of Milan", 313, "hist-d27-r2-e4"], ["🐪", "Muhammad's Hijra to Medina", 622, "hist-d27-r2-e5"]] } },
    { r1: { theme: "Gadgets & apps", events: [["📼", "Sony Walkman launched", 1979, "hist-d28-r1-e1"], ["🖥️", "Apple Macintosh launched", 1984, "hist-d28-r1-e2"], ["💬", "First SMS text message sent", 1992, "hist-d28-r1-e3"], ["📸", "Instagram launched", 2010, "hist-d28-r1-e4"]] },
      r2: { theme: "Archaeology", events: [["🪨", "Rosetta Stone found", 1799, "hist-d28-r2-e1"], ["🏔️", "Bingham brings Machu Picchu to world attention", 1911, "hist-d28-r2-e2"], ["⚱️", "Tutankhamun's tomb discovered", 1922, "hist-d28-r2-e3"], ["🐂", "Lascaux cave paintings found", 1940, "hist-d28-r2-e4"], ["🗿", "Terracotta Army discovered", 1974, "hist-d28-r2-e5"]] } },
    { r1: { theme: "Sporting firsts", events: [["🏈", "Heisman Trophy first awarded", 1935, "hist-d29-r1-e1"], ["🌹", "First Rose Bowl game", 1902, "hist-d29-r1-e2"], ["⛳", "First Ryder Cup", 1927, "hist-d29-r1-e3"], ["🏁", "First Daytona 500", 1959, "hist-d29-r1-e4"]] },
      r2: { theme: "Between the wars & after", events: [["✒️", "Treaty of Versailles signed", 1919, "hist-d29-r2-e1"], ["🏛️", "Hitler becomes German chancellor", 1933, "hist-d29-r2-e2"], ["🇪🇸", "Spanish Civil War begins", 1936, "hist-d29-r2-e3"], ["🇮🇱", "State of Israel declared", 1948, "hist-d29-r2-e4"], ["🛳️", "Suez Crisis", 1956, "hist-d29-r2-e5"]] } },
    { r1: { theme: "Blockbusters", events: [["🎞️", "Lumière brothers' first public film screening", 1895, "hist-d30-r1-e1"], ["✈️", "Casablanca released", 1942, "hist-d30-r1-e2"], ["🦈", "Jaws released", 1975, "hist-d30-r1-e3"], ["🦖", "Jurassic Park released", 1993, "hist-d30-r1-e4"]] },
      r2: { theme: "Modern science", events: [["🫀", "First human heart transplant", 1967, "hist-d30-r2-e1"], ["🐑", "Dolly the sheep born", 1996, "hist-d30-r2-e2"], ["🧬", "Human Genome Project completed", 2003, "hist-d30-r2-e3"], ["⚛️", "Higgs boson discovered", 2012, "hist-d30-r2-e4"], ["🕳️", "First image of a black hole released", 2019, "hist-d30-r2-e5"]] } },
    { r1: { theme: "Classic toys", events: [["🧸", "Teddy bear created", 1902, "hist-d31-r1-e1"], ["🖍️", "Crayola crayons introduced", 1903, "hist-d31-r1-e2"], ["🌀", "Slinky debuts at Gimbels", 1945, "hist-d31-r1-e3"], ["⭕", "Wham-O hula hoop craze sweeps the US", 1958, "hist-d31-r1-e4"]] },
      r2: { theme: "Asia in the 20th century", events: [["🧂", "Gandhi's Salt March", 1930, "hist-d31-r2-e1"], ["☢️", "Atomic bombing of Hiroshima", 1945, "hist-d31-r2-e2"], ["🚁", "Fall of Saigon", 1975, "hist-d31-r2-e3"], ["🪧", "Tiananmen Square protests", 1989, "hist-d31-r2-e4"], ["🌊", "Indian Ocean tsunami", 2004, "hist-d31-r2-e5"]] } },
    { r1: { theme: "Tech companies", events: [["🃏", "Nintendo founded", 1889, "hist-d32-r1-e1"], ["⭐", "Samsung founded", 1938, "hist-d32-r1-e2"], ["📻", "Sony founded", 1946, "hist-d32-r1-e3"], ["🛒", "eBay founded", 1995, "hist-d32-r1-e4"]] },
      r2: { theme: "Early modern Europe", events: [["⚓", "Battle of Lepanto", 1571, "hist-d32-r2-e1"], ["⚔️", "Thirty Years' War begins", 1618, "hist-d32-r2-e2"], ["🕊️", "Peace of Westphalia", 1648, "hist-d32-r2-e3"], ["🏰", "Battle of Vienna", 1683, "hist-d32-r2-e4"], ["🌍", "Seven Years' War begins", 1756, "hist-d32-r2-e5"]] } },
    // ---- APPENDED History EASIER rewrite weeks 1-2 (month-01); image ids dropped (art dropped) -> emoji fallback (staged 2026-10-28) ----
    {"r1":{"theme":"Classic novels","events":[["🧟","Frankenstein published",1818],["🐇","Alice's Adventures in Wonderland published",1865],["🧛","Dracula published",1897],["🥂","The Great Gatsby published",1925]]},"r2":{"theme":"Renaissance to pirates","events":[["🗿","Michelangelo's David completed",1504],["👑","Anne Boleyn beheaded",1536],["🎭","Shakespeare's Globe Theatre opens",1599],["🧙","Salem witch trials begin",1692],["🏴‍☠️","Blackbeard killed in battle",1718]]}},
    {"r1":{"theme":"Movie classics","events":[["🌈","The Wizard of Oz released",1939],["🚿","Psycho released",1960],["🌹","The Godfather released",1972],["⏰","Back to the Future released",1985]]},"r2":{"theme":"Growing America","events":[["🏚️","Battle of the Alamo",1836],["🚂","First transcontinental railroad completed",1869],["🏜️","Grand Canyon becomes a national park",1919],["🗿","Mount Rushmore completed",1941],["🌺","Hawaii becomes a state",1959]]}},
    {"r1":{"theme":"Pop music","events":[["🎶","Aretha Franklin releases \"Respect\"",1967],["🕺","Michael Jackson's Thriller released",1982],["🎤","Spice Girls release \"Wannabe\"",1996],["🎵","Taylor Swift releases her debut album",2006]]},"r2":{"theme":"Crowns","events":[["👑","Henry VIII becomes king",1509],["💎","Elizabeth I crowned",1559],["🪓","King Charles I executed",1649],["🦅","Napoleon crowned Emperor",1804],["🌸","Queen Victoria crowned",1838]]}},
    {"r1":{"theme":"Space age","events":[["🚀","Apollo 13's \"Houston, we've had a problem\"",1970],["☄️","Challenger disaster",1986],["🛰️","First crew moves into the ISS",2000],["🔴","Curiosity rover lands on Mars",2012]]},"r2":{"theme":"Shots that shook the world","events":[["🎩","Abraham Lincoln assassinated",1865],["🔫","Archduke Franz Ferdinand assassinated",1914],["🇺🇸","John F. Kennedy assassinated",1963],["🎶","John Lennon killed in New York",1980],["🕊️","Yitzhak Rabin assassinated",1995]]}},
    {"r1":{"theme":"Disney movies","events":[["👠","Disney's Cinderella released",1950],["☂️","Mary Poppins released",1964],["🧞","Disney's Aladdin released",1992],["❄️","Frozen released",2013]]},"r2":{"theme":"Art moments","events":[["🍞","Leonardo finishes The Last Supper",1498],["🌙","Rembrandt paints The Night Watch",1642],["👨‍🌾","Grant Wood paints American Gothic",1930],["🥫","Warhol shows his Campbell's Soup Cans",1962],["🖌️","Bob Ross's The Joy of Painting premieres",1983]]}},
    {"r1":{"theme":"Modern America","events":[["🚫","Prohibition begins",1920],["🚌","Rosa Parks arrested in Montgomery",1955],["✋","Nixon resigns the presidency",1974],["🏙️","September 11 attacks",2001]]},"r2":{"theme":"War and peace","events":[["🕊️","American Civil War ends",1865],["🎖️","World War I ends",1918],["⚔️","World War II begins in Europe",1939],["🇫🇰","Falklands War",1982],["🏜️","Iraq War begins",2003]]}},
    {"r1":{"theme":"Landmarks","events":[["🕰️","Big Ben's clock tower completed",1859],["🎬","Hollywood Sign put up",1923],["🗼","Seattle's Space Needle opens",1962],["🎡","London Eye opens",2000]]},"r2":{"theme":"Tech milestones","events":[["🖊️","Bíró patents the ballpoint pen",1938],["📷","First Polaroid instant camera sold",1948],["🏷️","First barcode scanned at a checkout",1974],["🪙","Bitcoin launched",2009],["🤖","ChatGPT released",2022]]}},
    {"r1":{"theme":"TV landmarks","events":[["🖖","Star Trek premieres",1966],["🚁","M*A*S*H finale airs",1983],["🍝","The Sopranos premieres",1999],["🐉","Game of Thrones premieres",2011]]},"r2":{"theme":"Famous books","events":[["🏝️","Robinson Crusoe published",1719],["👻","A Christmas Carol published",1843],["🔍","First Sherlock Holmes story published",1887],["🧙","The Hobbit published",1937],["🐦","To Kill a Mockingbird published",1960]]}},
    {"r1":{"theme":"Explorers & discoveries","events":[["🧭","Marco Polo leaves medieval Venice on his journey to Asia",1271],["⛵","The expedition begun by Magellan completes the first voyage around the world",1522],["🐢","Charles Darwin sets sail on HMS Beagle, before publishing his theory of evolution",1831],["🤖","Sojourner, NASA’s first Mars rover, explores the Red Planet",1997]]},"r2":{"theme":"Famous battles","events":[["🎖️","Bunker Hill: colonial militia face British troops near Boston early in the American Revolution.",1775],["🇺🇸","Yorktown: British surrender in the American Revolutionary War",1781],["⚔️","Gettysburg: Union and Confederate armies clash in the U.S. Civil War",1863],["🪖","The Somme: a major battle of World War I",1916],["✈️","Midway: a major U.S.–Japan naval battle in World War II",1942]]}},
    {"r1":{"theme":"Blockbusters","events":[["🦍","King Kong released",1933],["👽","E.T. released",1982],["🦁","The Lion King released",1994],["🔵","Avatar released",2009]]},"r2":{"theme":"Women who made history","events":[["🩺","Florence Nightingale opens her nursing school",1860],["🙏","Mother Teresa founds the Missionaries of Charity",1950],["🇮🇳","Indira Gandhi becomes PM of India",1966],["🚀","Sally Ride becomes the first American woman in space",1983],["🏛️","Kamala Harris becomes US Vice President",2021]]}},
    {"r1":{"theme":"Pop-culture debuts","events":[["🦸","Superman debuts in Action Comics #1",1938],["🐶","Peanuts comic strip debuts",1950],["⚡","First Pokémon games released",1996],["🎮","Fortnite released",2017]]},"r2":{"theme":"Animated movie milestones","events":[["🤥","Disney’s original animated Pinocchio is released",1940],["🧜","Disney’s original animated The Little Mermaid is released",1989],["🐠","Finding Nemo is released",2003],["🌕","The first Despicable Me film is released",2010],["🦋","Encanto is released",2021]]}},
    {"r1":{"theme":"Americana","events":[["🦬","Yellowstone becomes the first national park",1872],["🛣️","Route 66 established",1926],["🏰","Disneyland opens",1955],["🌉","St. Louis Gateway Arch completed",1965]]},"r2":{"theme":"New nations","events":[["🍁","Canada becomes a country (Confederation)",1867],["🦘","Australia federates",1901],["☘️","Irish Free State founded",1922],["🇯🇲","Jamaica gains independence",1962],["🇸🇸","South Sudan gains independence",2011]]}},
    {"r1":{"theme":"Sky discoveries","events":[["🔭","Uranus discovered",1781],["🪐","Neptune discovered",1846],["❄️","Pluto discovered",1930],["📉","Pluto reclassified as a dwarf planet",2006]]},"r2":{"theme":"Books that changed minds","events":[["💰","Adam Smith's The Wealth of Nations",1776],["📕","The Communist Manifesto",1848],["📔","The Diary of Anne Frank published",1947],["🐦","Rachel Carson's Silent Spring",1962],["🌌","Hawking's A Brief History of Time",1988]]}},
    {"r1":{"theme":"Superhero & cartoon debuts","events":[["🦇","Batman debuts",1939],["🕷️","Spider-Man debuts",1962],["🐢","Teenage Mutant Ninja Turtles debut",1984],["🟢","Shrek released",2001]]},"r2":{"theme":"Great buildings","events":[["🏛️","Parthenon construction begins",-447],["🏟️","Colosseum inaugurated",80],["⛪","Notre-Dame de Paris construction begins",1163],["🗼","Leaning Tower of Pisa construction begins",1173],["⛪","St. Peter's Basilica completed",1626]]}}
  ,
    {
      "r1": {
        "theme": "American events",
        "events": [
          [
            "🚣",
            "The Erie Canal opens",
            1825
          ],
          [
            "❄️",
            "The US buys Alaska from Russia",
            1867
          ],
          [
            "🌋",
            "Mount St. Helens erupts",
            1980
          ],
          [
            "🌀",
            "Hurricane Katrina hits the Gulf Coast",
            2005
          ]
        ]
      },
      "r2": {
        "theme": "Great journeys",
        "events": [
          [
            "🐘",
            "Hannibal crosses the Alps with his army",
            -218
          ],
          [
            "🚢",
            "Zheng He sets sail on his first treasure voyage",
            1405
          ],
          [
            "🌍",
            "Magellan's expedition completes the first trip around the world",
            1522
          ],
          [
            "📰",
            "Nellie Bly finishes her race around the world in 72 days",
            1890
          ],
          [
            "🛶",
            "The Kon-Tiki raft sets sail across the Pacific",
            1947
          ]
        ]
      }
    }
,
    {
      "r1": {
        "theme": "Fun favorites",
        "events": [
          [
            "🚗",
            "Ford introduces the Mustang",
            1964
          ],
          [
            "📺",
            "The sports network ESPN launches",
            1979
          ],
          [
            "🎤",
            "The Fresh Prince of Bel-Air premieres on NBC",
            1990
          ],
          [
            "🪖",
            "The Mandalorian premieres",
            2019
          ]
        ]
      },
      "r2": {
        "theme": "Famous firsts and big moments",
        "events": [
          [
            "🦸",
            "Wonder Woman debuts in All Star Comics",
            1941
          ],
          [
            "🛒",
            "Sam Walton opens the first Walmart in Rogers, Arkansas",
            1962
          ],
          [
            "🐸",
            "The Muppet Show premieres",
            1976
          ],
          [
            "📡",
            "Cartoon Network launches",
            1992
          ],
          [
            "🏈",
            "The Patriots beat the Falcons in Super Bowl LI after the biggest comeback in Super Bowl history",
            2017
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Brands and fun favorites",
        "events": [
          [
            "🧃",
            "Edwin Perkins creates Kool-Aid",
            1927
          ],
          [
            "🥡",
            "Earl Tupper introduces Tupperware",
            1946
          ],
          [
            "❓",
            "Jeopardy! premieres on NBC",
            1964
          ],
          [
            "🐦",
            "Angry Birds is released",
            2009
          ]
        ]
      },
      "r2": {
        "theme": "Fun firsts and crazes",
        "events": [
          [
            "🎢",
            "The Switchback Railway, Coney Island's first roller coaster, opens",
            1884
          ],
          [
            "🧚",
            "Peter Pan premieres on stage in London",
            1904
          ],
          [
            "🟠",
            "Gatorade is developed at the University of Florida",
            1965
          ],
          [
            "🔤",
            "Wheel of Fortune premieres on NBC",
            1975
          ],
          [
            "👻",
            "Snapchat launches",
            2011
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "American milestones",
        "events": [
          [
            "🌭",
            "Nathan's Famous opens as a hot dog stand on Coney Island",
            1916
          ],
          [
            "🏫",
            "The Little Rock Nine enroll at Central High School",
            1957
          ],
          [
            "📼",
            "The first Blockbuster Video store opens in Dallas",
            1985
          ],
          [
            "📱",
            "Apple introduces the first iPad",
            2010
          ]
        ]
      },
      "r2": {
        "theme": "American snapshots",
        "events": [
          [
            "📖",
            "Mark Twain publishes The Adventures of Tom Sawyer",
            1876
          ],
          [
            "⛏️",
            "Gold is discovered in the Klondike",
            1896
          ],
          [
            "🤧",
            "Kleenex is first sold, as a cold-cream remover",
            1924
          ],
          [
            "⚖️",
            "Supreme Court rules segregated public schools unconstitutional",
            1954
          ],
          [
            "🧸",
            "Tickle Me Elmo becomes the must-have holiday toy",
            1996
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "American history",
        "events": [
          [
            "👖",
            "Levi Strauss and Jacob Davis receive a patent for blue jeans",
            1873
          ],
          [
            "🇺🇸",
            "The Pledge of Allegiance is first recited by schoolchildren",
            1892
          ],
          [
            "🕊️",
            "World War II ends",
            1945
          ],
          [
            "🌎",
            "The first Earth Day is held",
            1970
          ]
        ]
      },
      "r2": {
        "theme": "Turning points",
        "events": [
          [
            "💥",
            "The Gunpowder Plot against Parliament",
            1605
          ],
          [
            "☠️",
            "The Great Plague of London begins",
            1665
          ],
          [
            "📜",
            "Treaty of Paris ends the American Revolutionary War",
            1783
          ],
          [
            "🌋",
            "Mount Tambora erupts",
            1815
          ],
          [
            "👑",
            "The German Empire is proclaimed",
            1871
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Women who made history",
        "events": [
          [
            "💧",
            "Helen Keller learns the word \"water\" with her teacher Anne Sullivan",
            1887
          ],
          [
            "⚛️",
            "Marie Curie becomes the first woman to win a Nobel Prize",
            1903
          ],
          [
            "📺",
            "The Oprah Winfrey Show goes national",
            1986
          ],
          [
            "🗳️",
            "Hillary Clinton becomes the first woman nominated for president by a major party",
            2016
          ]
        ]
      },
      "r2": {
        "theme": "Trailblazers through the ages",
        "events": [
          [
            "👑",
            "Cleopatra, the last queen of Egypt, dies",
            -30
          ],
          [
            "👸",
            "Catherine the Great takes the Russian throne",
            1762
          ],
          [
            "🚂",
            "Harriet Tubman escapes slavery",
            1849
          ],
          [
            "🏃",
            "Wilma Rudolph wins three Olympic gold medals in Rome",
            1960
          ],
          [
            "📚",
            "Malala Yousafzai wins the Nobel Peace Prize",
            2014
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Movies and TV",
        "events": [
          [
            "🦴",
            "The Flintstones premieres as the first prime-time animated series",
            1960
          ],
          [
            "🍫",
            "Willy Wonka & the Chocolate Factory is released",
            1971
          ],
          [
            "🏠",
            "Home Alone is released",
            1990
          ],
          [
            "🏹",
            "The Hunger Games hits theaters",
            2012
          ]
        ]
      },
      "r2": {
        "theme": "Screen history",
        "events": [
          [
            "🔥",
            "Gone with the Wind is released",
            1939
          ],
          [
            "🐶",
            "Scooby-Doo, Where Are You! premieres",
            1969
          ],
          [
            "👻",
            "Ghostbusters is released",
            1984
          ],
          [
            "🧽",
            "SpongeBob SquarePants debuts on Nickelodeon",
            1999
          ],
          [
            "🐆",
            "Black Panther is released",
            2018
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Snacks and sips",
        "events": [
          [
            "🍪",
            "Oreo cookies are introduced",
            1912
          ],
          [
            "🍰",
            "Twinkies are introduced",
            1930
          ],
          [
            "🍔",
            "The Big Mac is introduced",
            1967
          ],
          [
            "🎃",
            "Starbucks starts selling the Pumpkin Spice Latte",
            2003
          ]
        ]
      },
      "r2": {
        "theme": "Famous openings",
        "events": [
          [
            "🏡",
            "John Adams becomes the first president to live in the White House",
            1800
          ],
          [
            "🗼",
            "The capstone is placed atop the Washington Monument",
            1884
          ],
          [
            "🏛️",
            "The Lincoln Memorial is dedicated",
            1922
          ],
          [
            "🌉",
            "The Sydney Harbour Bridge opens",
            1932
          ],
          [
            "🏞️",
            "The Three Gorges Dam wall is completed",
            2006
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Stages and sounds",
        "events": [
          [
            "🎻",
            "Carnegie Hall opens in New York City",
            1891
          ],
          [
            "🩰",
            "Radio City Music Hall opens in New York City",
            1932
          ],
          [
            "🎶",
            "Berry Gordy founds Tamla Records, which becomes Motown",
            1959
          ],
          [
            "🎸",
            "The Rock and Roll Hall of Fame museum is dedicated in Cleveland",
            1995
          ]
        ]
      },
      "r2": {
        "theme": "Toys and gadgets",
        "events": [
          [
            "🥔",
            "Mr. Potato Head goes on sale",
            1952
          ],
          [
            "🏎️",
            "Mattel introduces Hot Wheels",
            1968
          ],
          [
            "🎎",
            "Coleco produces the first Cabbage Patch Kids dolls",
            1982
          ],
          [
            "🦉",
            "Furby is released",
            1998
          ],
          [
            "🕹️",
            "Nintendo Switch is released",
            2017
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Rivals and showdowns",
        "events": [
          [
            "🐎",
            "Seabiscuit beats War Admiral in their match race",
            1938
          ],
          [
            "🐦",
            "The Road Runner and Wile E. Coyote first chase each other in a Looney Tunes cartoon",
            1949
          ],
          [
            "🥤",
            "Coca-Cola launches New Coke to fight Pepsi's gains",
            1985
          ],
          [
            "💻",
            "Apple's \"Get a Mac\" ads pit a Mac against a PC",
            2006
          ]
        ]
      },
      "r2": {
        "theme": "Pop-culture favorites",
        "events": [
          [
            "🐱",
            "Tom and Jerry first appear on screen",
            1940
          ],
          [
            "🎨",
            "Play-Doh goes on sale as a toy",
            1956
          ],
          [
            "🍟",
            "The Happy Meal goes national in the U.S.",
            1979
          ],
          [
            "📺",
            "The Teletubbies arrive on TV",
            1997
          ],
          [
            "🕺",
            "The \"Gangnam Style\" dance craze takes off",
            2012
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Games and sports",
        "events": [
          [
            "🏀",
            "James Naismith invents basketball",
            1891
          ],
          [
            "🤹",
            "The team that becomes the Harlem Globetrotters starts playing in Chicago",
            1926
          ],
          [
            "🏟️",
            "The NBA is born as the Basketball Association of America",
            1946
          ],
          [
            "🛹",
            "ESPN holds the first X Games, then called the Extreme Games",
            1995
          ]
        ]
      },
      "r2": {
        "theme": "History's big moments",
        "events": [
          [
            "🏰",
            "Peter the Great founds St. Petersburg",
            1703
          ],
          [
            "👑",
            "King Louis XVI is executed by guillotine in Paris",
            1793
          ],
          [
            "🏛️",
            "The Great Exhibition opens in London's Crystal Palace",
            1851
          ],
          [
            "✈️",
            "The Battle of Britain is fought",
            1940
          ],
          [
            "🇩🇪",
            "Germany reunifies",
            1990
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Thanksgiving roots",
        "events": [
          [
            "🌽",
            "The Pilgrims' harvest feast at Plymouth",
            1621
          ],
          [
            "📜",
            "President George Washington issues the first Thanksgiving proclamation under the Constitution",
            1789
          ],
          [
            "🎩",
            "Abraham Lincoln proclaims a national day of Thanksgiving",
            1863
          ],
          [
            "🎈",
            "Macy's holds its first Thanksgiving Day Parade",
            1924
          ]
        ]
      },
      "r2": {
        "theme": "Thanksgiving, modern times",
        "events": [
          [
            "📅",
            "Thanksgiving is fixed on the fourth Thursday of November",
            1941
          ],
          [
            "📺",
            "Swanson sells the first TV dinner, a Thanksgiving turkey meal",
            1953
          ],
          [
            "🐦",
            "A Charlie Brown Thanksgiving airs for the first time",
            1973
          ],
          [
            "🦃",
            "The first formal presidential turkey pardon",
            1989
          ],
          [
            "🐕",
            "NBC begins airing the National Dog Show on Thanksgiving Day",
            2002
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Time capsule",
        "events": [
          [
            "🥤",
            "The soft drink Dr Pepper is first sold",
            1885
          ],
          [
            "🍪",
            "Ruth Wakefield's Toll House cookie recipe appears in her cookbook",
            1938
          ],
          [
            "📼",
            "VHS video recorders go on sale in the United States",
            1977
          ],
          [
            "🟩",
            "The word game Wordle is released and goes viral",
            2021
          ]
        ]
      },
      "r2": {
        "theme": "Toys and gadgets",
        "events": [
          [
            "🥔",
            "Mr. Potato Head goes on sale",
            1952
          ],
          [
            "🏎️",
            "Mattel introduces Hot Wheels",
            1968
          ],
          [
            "🎎",
            "Coleco produces the first Cabbage Patch Kids dolls",
            1982
          ],
          [
            "🦉",
            "Furby is released",
            1998
          ],
          [
            "🕹️",
            "Nintendo Switch is released",
            2017
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Rivals and showdowns",
        "events": [
          [
            "🐎",
            "Seabiscuit beats War Admiral in their match race",
            1938
          ],
          [
            "🦸",
            "Marvel launches the Fantastic Four to compete with DC's Justice League",
            1961
          ],
          [
            "🥤",
            "Coca-Cola launches New Coke to fight Pepsi's gains",
            1985
          ],
          [
            "💻",
            "Apple's \"Get a Mac\" ads pit a Mac against a PC",
            2006
          ]
        ]
      },
      "r2": {
        "theme": "Pop-culture favorites",
        "events": [
          [
            "💪",
            "Popeye the Sailor Man first appears in a newspaper comic strip",
            1929
          ],
          [
            "🎨",
            "Play-Doh goes on sale as a toy",
            1956
          ],
          [
            "🍟",
            "The Happy Meal goes national in the U.S.",
            1979
          ],
          [
            "📺",
            "The Teletubbies arrive on TV",
            1997
          ],
          [
            "🕺",
            "The \"Gangnam Style\" dance craze takes off",
            2012
          ]
        ]
      }
    },
    // 2026-11-23 and 2026-11-24 Time Warp round 2 replacements. Round 1 is unchanged.
    {
      "r1": {
        "theme": "Games and sports",
        "events": [
          [
            "🏀",
            "James Naismith invents basketball",
            1891
          ],
          [
            "🤹",
            "The team that becomes the Harlem Globetrotters starts playing in Chicago",
            1926
          ],
          [
            "🏟️",
            "The NBA is born as the Basketball Association of America",
            1946
          ],
          [
            "🛹",
            "ESPN holds the first X Games, then called the Extreme Games",
            1995
          ]
        ]
      },
      "r2": {
        "theme": "History's big moments",
        "events": [
          [
            "🏇",
            "Paul Revere makes his famous midnight ride",
            1775
          ],
          [
            "🎩",
            "Charlie Chaplin's 'Little Tramp' first appears on movie screens",
            1914
          ],
          [
            "🕊️",
            "The United Nations is founded",
            1945
          ],
          [
            "🇩🇪",
            "Germany reunifies",
            1990
          ],
          [
            "⛪",
            "Pope Francis becomes the first pope from the Americas",
            2013
          ]
        ]
      }
    },
    {
      "r1": {
        "theme": "Thanksgiving roots",
        "events": [
          [
            "🌽",
            "The Pilgrims' harvest feast at Plymouth",
            1621
          ],
          [
            "📜",
            "President George Washington issues the first Thanksgiving proclamation under the Constitution",
            1789
          ],
          [
            "🎩",
            "Abraham Lincoln proclaims a national day of Thanksgiving",
            1863
          ],
          [
            "🎈",
            "Macy's holds its first Thanksgiving Day Parade",
            1924
          ]
        ]
      },
      "r2": {
        "theme": "Kitchen helpers",
        "events": [
          [
            "🍽️",
            "Josephine Cochrane patents the first successful dishwasher",
            1886
          ],
          [
            "🥣",
            "KitchenAid introduces its first stand mixer",
            1919
          ],
          [
            "🍳",
            "The first nonstick Teflon frying pans are made",
            1954
          ],
          [
            "🥕",
            "Cuisinart food processors are introduced",
            1973
          ],
          [
            "🍟",
            "Philips launches the Airfryer, popularizing air fryers",
            2010
          ]
        ]
      }
    },
    // 2026-11-25 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "Hits everyone remembers",
      "events": [
        [
          "🎒",
          "High School Musical premieres on TV",
          2006
        ],
        [
          "⚽",
          "Shakira's \"Waka Waka\" becomes the official World Cup song",
          2010
        ],
        [
          "🕺",
          "The \"Harlem Shake\" dance video craze goes viral",
          2013
        ],
        [
          "🎶",
          "Luis Fonsi and Daddy Yankee release \"Despacito\"",
          2017
        ],
        [
          "🦑",
          "Squid Game premieres and becomes a worldwide hit",
          2021
        ]
      ],
      "explain": "High School Musical aired Jan 20, 2006; \"Waka Waka\" was released May 7, 2010 for the 2010 World Cup; the Harlem Shake went viral in Feb 2013; \"Despacito\" came out Jan 13, 2017; Squid Game premiered Sept 17, 2021."
    },
    // 2026-11-26 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "Games, movies and a mega hit",
      "events": [
        [
          "🎸",
          "The first Guitar Hero video game comes out",
          2005
        ],
        [
          "🐼",
          "Kung Fu Panda hits movie theaters",
          2008
        ],
        [
          "🍬",
          "Candy Crush Saga is released",
          2012
        ],
        [
          "🚛",
          "Mad Max: Fury Road hits theaters",
          2015
        ],
        [
          "🤠",
          "\"Old Town Road\" breaks the US chart record for most weeks at No. 1",
          2019
        ]
      ],
      "explain": "Guitar Hero came out Nov 2005; Kung Fu Panda opened June 2008; Candy Crush Saga launched April 12, 2012; Mad Max: Fury Road opened in the United States on May 15, 2015; \"Old Town Road\" spent a then-record 19 weeks at No. 1 on the Billboard Hot 100 in 2019."
    },
    // 2026-11-27 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "Viral videos to chart-toppers",
      "events": [
        [
          "👶",
          "The \"Charlie Bit My Finger\" video is posted online",
          2007
        ],
        [
          "💜",
          "Justin Bieber releases \"Baby\"",
          2010
        ],
        [
          "🐤",
          "Flappy Bird is pulled from app stores at the height of its popularity",
          2014
        ],
        [
          "🌀",
          "Fidget spinners become the must-have toy craze",
          2017
        ],
        [
          "🚗",
          "Olivia Rodrigo releases \"drivers license\"",
          2021
        ]
      ],
      "explain": "\"Charlie Bit My Finger\" was posted in 2007; \"Baby\" came out Jan 18, 2010; Flappy Bird was removed Feb 10, 2014; fidget spinners took off in spring 2017; \"drivers license\" was released Jan 8, 2021."
    },
    // 2026-11-28 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "Apps, memes and a gaming craze",
      "events": [
        [
          "🎤",
          "Hannah Montana premieres on TV",
          2006
        ],
        [
          "💬",
          "WhatsApp launches",
          2009
        ],
        [
          "😾",
          "Grumpy Cat becomes an internet star",
          2012
        ],
        [
          "👗",
          "\"The Dress\" splits the internet: blue and black, or white and gold?",
          2015
        ],
        [
          "🏝️",
          "Animal Crossing: New Horizons comes out",
          2020
        ]
      ],
      "explain": "Hannah Montana premiered March 2006; WhatsApp launched May 2009; Grumpy Cat went viral in 2012; \"The Dress\" went viral Feb 2015; Animal Crossing: New Horizons came out March 2020."
    },
    // 2026-11-29 approved: one 5-event timeline.
    {
          "type": "timeline",
          "theme": "Songs, swipes and superstars",
          "events": [
            [
              "☂️",
              "Rihanna releases \"Umbrella\"",
              2007
            ],
            [
              "🍉",
              "Fruit Ninja is released for phones",
              2010
            ],
            [
              "🎺",
              "Mark Ronson and Bruno Mars release \"Uptown Funk\"",
              2014
            ],
            [
              "💃",
              "Ed Sheeran releases \"Shape of You\"",
              2017
            ],
            [
              "🗡️",
              "KPop Demon Hunters becomes a worldwide hit",
              2025
            ]
          ],
          "explain": "\"Umbrella\" came out March 29, 2007; Fruit Ninja was released April 20, 2010; \"Uptown Funk\" came out Nov 10, 2014; \"Shape of You\" came out Jan 6, 2017; KPop Demon Hunters premiered in June 2025."
        },
    // 2026-11-30 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "From Pokémon to a royal wedding",
      "events": [
        [
          "⚡",
          "Pokémon arrives in the US",
          1998
        ],
        [
          "🤖",
          "Pixar's WALL-E hits theaters",
          2008
        ],
        [
          "🏃",
          "Temple Run comes out on phones",
          2011
        ],
        [
          "⌚",
          "The first Apple Watch goes on sale",
          2015
        ],
        [
          "👰",
          "Prince Harry marries Meghan Markle",
          2018
        ]
      ],
      "explain": "Pokémon Red and Blue were released in the US on Sept 28, 1998; WALL-E opened June 2008; Temple Run came out Aug 2011; the Apple Watch went on sale April 2015; Harry and Meghan married May 19, 2018."
    },



    // 2026-12-01 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "From a rock opera to a streaming smash",
      "events": [
        [
          "🎤",
          "Queen's \"Bohemian Rhapsody\" is released",
          1975
        ],
        [
          "📺",
          "Seinfeld premieres",
          1989
        ],
        [
          "🕶️",
          "The Matrix hits theaters",
          1999
        ],
        [
          "🧪",
          "Breaking Bad premieres",
          2008
        ],
        [
          "🚲",
          "Stranger Things premieres on Netflix",
          2016
        ]
      ],
      "explain": "Queen released \"Bohemian Rhapsody\" as a single on Oct 31, 1975 (Official Charts; Billboard). Seinfeld's pilot aired on NBC on July 5, 1989 (Paley Center; Library of Congress). The Matrix opened in the US on March 31, 1999 (AFI Catalog; HISTORY.com). Breaking Bad premiered on AMC on Jan 20, 2008 (AMC). Stranger Things premiered on Netflix on July 15, 2016 (Netflix Tudum; Entertainment Weekly)."
    },

    // 2026-12-02 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "From an underdog boxer to a Top Gun reunion",
      "events": [
        [
          "🥊",
          "Rocky hits theaters",
          1976
        ],
        [
          "💣",
          "Die Hard hits theaters",
          1988
        ],
        [
          "⚔️",
          "Gladiator hits theaters",
          2000
        ],
        [
          "🌀",
          "Inception hits theaters",
          2010
        ],
        [
          "✈️",
          "Top Gun: Maverick hits theaters",
          2022
        ]
      ],
      "explain": "Rocky premiered in the US on Nov 21, 1976, and went into general release on Dec 3, 1976 (HISTORY.com; AFI Catalog). Die Hard opened in the US on July 15, 1988 (AFI Catalog; Box Office Mojo). Gladiator opened in the US on May 5, 2000 (AFI Catalog; Box Office Mojo). Inception opened in the US on July 16, 2010 (Warner Bros.; IMDb). Top Gun: Maverick opened in the US on May 27, 2022 (Box Office Mojo; The Numbers)."
    },

    // 2026-12-03 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "Holiday screen favorites",
      "events": [
        [
          "🔔",
          "It's a Wonderful Life hits theaters",
          1946
        ],
        [
          "🧣",
          "A Christmas Story hits theaters",
          1983
        ],
        [
          "🎁",
          "Mariah Carey releases \"All I Want for Christmas Is You\"",
          1994
        ],
        [
          "💚",
          "How the Grinch Stole Christmas hits theaters",
          2000
        ],
        [
          "🧝",
          "Elf hits theaters",
          2003
        ]
      ],
      "explain": "It's a Wonderful Life premiered in New York on Dec 20, 1946 (AFI Catalog; Library of Congress). A Christmas Story opened in the US on Nov 18, 1983 (Warner Bros.; AFI Catalog). Mariah Carey released \"All I Want for Christmas Is You\" as a single on Oct 29, 1994, from the album Merry Christmas (Grammy.com). How the Grinch Stole Christmas, starring Jim Carrey, opened in the US on Nov 17, 2000 (Box Office Mojo). Elf, starring Will Ferrell, opened in the US on Nov 7, 2003 (Warner Bros.; AFI Catalog)."
    },

    // 2026-12-04 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "From a falling-block classic to a building craze",
      "events": [
        [
          "🧱",
          "Tetris is created",
          1984
        ],
        [
          "💨",
          "Sonic the Hedgehog is released",
          1991
        ],
        [
          "🪖",
          "Halo: Combat Evolved is released",
          2001
        ],
        [
          "🎾",
          "The Nintendo Wii is released in the US",
          2006
        ],
        [
          "⛏️",
          "Minecraft 1.0 is officially released",
          2011
        ]
      ],
      "explain": "Alexey Pajitnov completed the first playable version of Tetris on June 6, 1984, in Moscow (WIRED; Reuters; Tetris.com). Sonic the Hedgehog was released for Sega's 16-bit console in 1991 (North America and Europe on June 23, 1991; Japan on July 26, 1991; Sega official history; Famitsu). Halo: Combat Evolved was released for Xbox in the US on Nov 15, 2001 (Microsoft; MobyGames). The Nintendo Wii launched in the US on Nov 19, 2006 (Nintendo official launch details; BBC). Minecraft Java Edition 1.0.0 was officially released on Nov 18, 2011, at MineCon (Minecraft Wiki; Xbox Wire)."
    },

    // 2026-12-05 approved: one 5-event timeline.
    {
      "type": "timeline",
      "theme": "From a material-world smash to a whistled hit",
      "events": [
        [
          "👗",
          "Madonna releases \"Like a Virgin\"",
          1984
        ],
        [
          "🎸",
          "Nirvana releases Nevermind",
          1991
        ],
        [
          "🎀",
          "Britney Spears releases the single \"...Baby One More Time\"",
          1998
        ],
        [
          "🎤",
          "American Idol premieres on Fox",
          2002
        ],
        [
          "😄",
          "Pharrell Williams releases \"Happy\"",
          2013
        ]
      ],
      "explain": "Madonna released the single \"Like a Virgin\" on Oct 31, 1984; the album of the same name followed on Nov 12, 1984 (Madonna official discography archives; Wikipedia). Nirvana's Nevermind was released on Sept 24, 1991 (Sub Pop; Grammy.com; Billboard). Britney Spears released \"...Baby One More Time\" as a single on Sept 29, 1998 (Grammy.com; Legacy Recordings). American Idol premiered on Fox on June 11, 2002 (Grammy.com; Variety). Pharrell Williams's \"Happy,\" from the Despicable Me 2 soundtrack, was released as a single in 2013 (widely cited official single date Nov 21, 2013)."
    },

    // 2026-12-06 approved: closer-years movie timeline (Jurassic Park, Titanic, Fellowship, Finding Nemo, The Dark Knight).
    {
      "type": "timeline",
      "theme": "From a dinosaur blockbuster to a Dark Knight",
      "events": [
        [
          "🦖",
          "Jurassic Park hits theaters",
          1993
        ],
        [
          "🚢",
          "Titanic hits theaters",
          1997
        ],
        [
          "💍",
          "The Lord of the Rings: The Fellowship of the Ring hits theaters",
          2001
        ],
        [
          "🐠",
          "Finding Nemo hits theaters",
          2003
        ],
        [
          "🦇",
          "The Dark Knight hits theaters",
          2008
        ]
      ],
      "explain": "Jurassic Park opened in the US on June 11, 1993 (AFI Catalog; Box Office Mojo). Titanic opened in the US on Dec 19, 1997 (AFI Catalog; Box Office Mojo; The Numbers). The Lord of the Rings: The Fellowship of the Ring opened in the US on Dec 19, 2001 (Warner Bros.; AFI Catalog; Box Office Mojo). Finding Nemo opened in the US on May 30, 2003 (AFI Catalog; Box Office Mojo). The Dark Knight opened in the US on July 18, 2008 (Warner Bros.; AFI Catalog)."
    },

    // 2026-12-07: one 5-event timeline (Back to the Future, Forrest Gump, The Office, The Avengers, Oppenheimer).
    {
      "type": "timeline",
      "theme": "From a time-traveling DeLorean to a Hollywood biopic",
      "events": [
        [
          "⏰",
          "Back to the Future hits theaters",
          1985
        ],
        [
          "🍫",
          "Forrest Gump hits theaters",
          1994
        ],
        [
          "📎",
          "The Office premieres on NBC",
          2005
        ],
        [
          "🛡️",
          "The Avengers hits theaters",
          2012
        ],
        [
          "☢️",
          "Oppenheimer hits theaters",
          2023
        ]
      ],
      "explain": "Back to the Future opened in the US on July 3, 1985 (official site; AFI Catalog; Box Office Mojo). Forrest Gump opened in the US on July 6, 1994 (AFI Catalog; The Numbers). The US version of The Office aired a preview on NBC on March 24, 2005, with the regular-series premiere on March 29, 2005 (NBC / TheFutonCritic; TVWeek). The Avengers opened in the US on May 4, 2012 (Marvel.com; Box Office Mojo). Oppenheimer opened in the US on July 21, 2023 (Universal / Box Office Mojo; The Numbers)."
    },

    // 2026-12-08: one 5-event timeline (Mulan, Mean Girls, Shark Tank, Crazy Rich Asians, The Super Mario Bros. Movie). Mean Girls, Shark Tank and Crazy Rich Asians are from Question Writer.
    {
      "type": "timeline",
      "theme": "From a warrior heroine to a plumber's big-screen jump",
      "events": [
        [
          "⚔️",
          "Disney's Mulan hits theaters",
          1998
        ],
        [
          "📒",
          "Mean Girls hits theaters",
          2004
        ],
        [
          "💼",
          "Shark Tank premieres on ABC",
          2009
        ],
        [
          "🥂",
          "Crazy Rich Asians hits theaters",
          2018
        ],
        [
          "🍄",
          "The Super Mario Bros. Movie hits theaters",
          2023
        ]
      ],
      "explain": "Mulan opened in the US on June 19, 1998 (Box Office Mojo). Mean Girls opened in the US on April 30, 2004 (Paramount; The Numbers). Shark Tank premiered on ABC on Aug 9, 2009 (ABC / TheFutonCritic). Crazy Rich Asians opened in the US on Aug 15, 2018 (Warner Bros.). The Super Mario Bros. Movie opened in the US on April 5, 2023 (Universal; The Numbers)."
    },

    // 2026-12-09: one 5-event timeline (Napster, iTunes Music Store, first Android phone, Disney+, Threads). No movies or TV shows.
    {
      "type": "timeline",
      "theme": "From a music-sharing shock to a new social app",
      "events": [
        [
          "🎵",
          "Napster launches",
          1999
        ],
        [
          "🎶",
          "Apple opens the iTunes Music Store",
          2003
        ],
        [
          "📱",
          "First Android phone goes on sale",
          2008
        ],
        [
          "🏰",
          "Disney+ launches in the US",
          2019
        ],
        [
          "💬",
          "Threads launches",
          2023
        ]
      ],
      "explain": "Napster launched on June 1, 1999 (Computing History; BBC; Los Angeles Times). Apple opened the iTunes Music Store on April 28, 2003, selling songs for 99 cents each (Apple Newsroom; MacRumors). The T-Mobile G1, the first Android phone, went on sale in the US on Oct 22, 2008 (T-Mobile Newsroom; TechCrunch). Disney+ launched in the US on Nov 12, 2019 (The Walt Disney Company). Threads, Meta's text app built by Instagram, launched on July 5, 2023 (Instagram; Reuters)."
    },

    // 2026-12-10: one 5-event timeline, world headlines everyone remembers (Dolly the sheep 1996, France World Cup 1998, millennium 2000, bin Laden 2011, COVID-19 pandemic 2020).
    // Luke admin feedback #208: the daring-feats set was "Too niche. Not familiar."
    {
      "type": "timeline",
      "theme": "Headlines the whole world remembers",
      "events": [
        [
          "🐑",
          "Dolly the sheep is born, the first mammal cloned from an adult cell",
          1996
        ],
        [
          "⚽",
          "France wins the World Cup on home soil, beating Brazil 3-0 in the final",
          1998
        ],
        [
          "🎆",
          "The world celebrates the start of the new millennium",
          2000
        ],
        [
          "🎯",
          "U.S. forces kill Osama bin Laden in Pakistan",
          2011
        ],
        [
          "🦠",
          "The WHO declares COVID-19 a pandemic",
          2020
        ]
      ],
      "explain": "Born July 5, 1996, at Scotland's Roslin Institute, Dolly was the first mammal cloned from an adult cell, and her birth was announced in February 1997. France beat Brazil 3-0 in the World Cup final at the Stade de France on July 12, 1998, with two goals from Zinedine Zidane (FIFA). Countries around the world welcomed the year 2000 with huge celebrations as midnight struck on Jan 1, 2000 (BBC). President Obama announced that U.S. forces had killed Osama bin Laden in Abbottabad, Pakistan, on May 1, 2011 U.S. time (The White House; BBC). On March 11, 2020, the WHO Director-General said COVID-19 could be characterized as a pandemic (WHO)."
    },

    // 2026-12-11: one 5-event timeline, unforgettable sports moments (Dream Team 1992, U.S. women's World Cup 1999, Phelps 2008, Cubs 2016, Tiger Woods 2019).
    {
      "type": "timeline",
      "theme": "Unforgettable sports moments",
      "events": [
        [
          "🏀",
          "The U.S. \"Dream Team\" of NBA stars wins Olympic basketball gold in Barcelona",
          1992
        ],
        [
          "⚽",
          "The U.S. women win the World Cup on penalty kicks, sealed by Brandi Chastain's famous shot",
          1999
        ],
        [
          "🏊",
          "Michael Phelps wins a record eight gold medals at one Olympics",
          2008
        ],
        [
          "⚾",
          "The Chicago Cubs win the World Series, ending a 108-year drought",
          2016
        ],
        [
          "⛳",
          "Tiger Woods wins the Masters, his first major title in 11 years",
          2019
        ]
      ],
      "explain": "The U.S. \"Dream Team,\" the first Olympic team to feature NBA stars, beat Croatia 117-85 for gold in Barcelona on Aug 8, 1992 (Olympics.com; Basketball Hall of Fame). The U.S. women's team beat China 5-4 on penalty kicks in the 1999 World Cup final at the Rose Bowl on July 10, 1999, and Brandi Chastain scored the winning kick (FIFA). Michael Phelps won eight gold medals at the 2008 Beijing Olympics, passing Mark Spitz's record of seven from 1972 (Olympics.com). The Chicago Cubs beat the Cleveland Indians 8-7 in 10 innings in Game 7 on Nov 2, 2016, their first championship since 1908 (MLB.com). Tiger Woods won the Masters on April 14, 2019, his 15th major and his first since the 2008 U.S. Open (Masters.com; PGA Tour)."
    },

    // 2026-12-12: one 5-event timeline, modern space milestones (first ISS crew 2000, Pluto reclassified 2006, Curiosity 2012, first black hole image 2019, Webb deep field 2022).
    {
      "type": "timeline",
      "theme": "Modern space milestones",
      "events": [
        [
          "🛰️",
          "The International Space Station welcomes its first crew",
          2000
        ],
        [
          "🪐",
          "Pluto is reclassified as a dwarf planet",
          2006
        ],
        [
          "🚙",
          "NASA's Curiosity rover lands on Mars",
          2012
        ],
        [
          "🕳️",
          "The first image of a black hole is released",
          2019
        ],
        [
          "🔭",
          "The James Webb Space Telescope releases its first deep-field image",
          2022
        ]
      ],
      "explain": "The first resident crew, Expedition 1, arrived at the International Space Station on Nov 2, 2000 (NASA). The International Astronomical Union voted on Aug 24, 2006 to reclassify Pluto as a dwarf planet (IAU). NASA's Curiosity rover landed on Mars on Aug 6, 2012 (Aug 5 in U.S. Pacific time) (NASA JPL). The Event Horizon Telescope team released the first image of a black hole, in the galaxy M87, on April 10, 2019 (NSF; EHT). The James Webb Space Telescope's first full-color images, including its deep field of galaxy cluster SMACS 0723, were released on July 11-12, 2022 (NASA)."
    },

    // 2026-12-13: one 5-event timeline, toy crazes (Bratz 2001, Webkinz 2005, Zhu Zhu Pets 2009, Hatchimals 2016, Bitzee 2023). No movies or TV.
    {
      "type": "timeline",
      "theme": "Toy crazes",
      "events": [
        [
          "💄",
          "Bratz dolls hit stores",
          2001
        ],
        [
          "🐾",
          "Webkinz plush pets launch",
          2005
        ],
        [
          "🐹",
          "Zhu Zhu Pets robotic hamsters launch",
          2009
        ],
        [
          "🥚",
          "Hatchimals sell out for the holidays",
          2016
        ],
        [
          "👾",
          "Bitzee digital pets launch",
          2023
        ]
      ],
      "explain": "Bratz dolls reached stores in May 2001 (MGA Entertainment; Wikipedia). Webkinz launched on April 15, 2005, pairing a plush pet with an online world (Ganz; Wikipedia). Zhu Zhu Pets, Cepia's plush robotic hamsters, were the hot toy of the 2009 holiday season (The New York Times, Nov 21, 2009). Hatchimals sold out during the 2016 holiday season (The New York Times, Dec 5, 2016; The Wall Street Journal). Spin Master's Bitzee digital pets rolled out to North American retailers on Aug 1, 2023 (Kidscreen; Spin Master)."
    },

    // 2026-12-14: one 5-event timeline, news stories the world followed (Clinton impeached 1998, Saddam Hussein captured 2003, Michael Jackson dies 2009, Japan earthquake and tsunami 2011, Donald Trump elected 2016). No movies, TV, toys, space or memes.
    {
      "type": "timeline",
      "theme": "News stories the world followed",
      "events": [
        [
          "🏛️",
          "President Bill Clinton is impeached by the House of Representatives",
          1998
        ],
        [
          "🪖",
          "Saddam Hussein is captured by US forces",
          2003
        ],
        [
          "🕺",
          "Michael Jackson dies",
          2009
        ],
        [
          "🌊",
          "A huge earthquake and tsunami strike Japan",
          2011
        ],
        [
          "🗳️",
          "Donald Trump is elected US president for the first time",
          2016
        ]
      ],
      "explain": "The House of Representatives impeached President Bill Clinton on December 19, 1998 (U.S. House of Representatives). U.S. forces captured Saddam Hussein near Tikrit on December 13, 2003 (Wikipedia). Michael Jackson died on June 25, 2009 (Wikipedia). The Tohoku earthquake and tsunami struck Japan on March 11, 2011 (Wikipedia). Donald Trump was elected president of the United States for the first time on November 8, 2016 (Wikipedia)."
    },

    // 2026-12-15 approved by Luke Dec 14: one 5-event timeline, moments the world watched (Bush v. Gore 2000, Beijing Olympics open 2008, Chilean miners rescued 2010, US total solar eclipse 2017, Brady's seventh Super Bowl 2021).
    {
      "type": "timeline",
      "theme": "Moments the world watched",
      "events": [
        [
          "🗳️",
          "The Supreme Court ends the Florida recount, settling the Bush-Gore presidential election",
          2000
        ],
        [
          "🏮",
          "The Beijing Summer Olympics open with a spectacular ceremony",
          2008
        ],
        [
          "⛏️",
          "All 33 trapped Chilean miners are rescued after 69 days underground",
          2010
        ],
        [
          "🌑",
          "A total solar eclipse sweeps across the United States from Oregon to South Carolina",
          2017
        ],
        [
          "🏈",
          "Tom Brady wins a record seventh Super Bowl",
          2021
        ]
      ],
      "explain": "The Supreme Court ended the Florida recount in Bush v. Gore on December 12, 2000 (Wikipedia). The Beijing Summer Olympics opened on August 8, 2008 (Olympics.com). The last of the 33 Chilean miners trapped since August 5 was rescued on October 13, 2010, after 69 days underground (Wikipedia). A total solar eclipse swept across the United States from Oregon to South Carolina on August 21, 2017 (NASA). Tom Brady won his seventh Super Bowl, with the Tampa Bay Buccaneers, on February 7, 2021 (NFL)."
    },

    // 2026-12-16 approved by Luke Dec 15: one 5-event timeline, stories that took over the headlines (euro cash arrives 2002, Deepwater Horizon 2010, Superstorm Sandy 2012, ALS Ice Bucket Challenge 2014, Biden elected 2020). Replaces the gadgets and apps timeline, already used on a live day.
    {
      "type": "timeline",
      "theme": "Stories that took over the headlines",
      "events": [
        [
          "💶",
          "Euro cash goes into circulation in 12 European countries",
          2002
        ],
        [
          "🛢️",
          "The Deepwater Horizon rig explodes, causing the BP oil spill in the Gulf of Mexico",
          2010
        ],
        [
          "🌀",
          "Superstorm Sandy slams into the U.S. East Coast",
          2012
        ],
        [
          "🧊",
          "The ALS Ice Bucket Challenge takes over social media",
          2014
        ],
        [
          "🗳️",
          "Joe Biden is elected U.S. president",
          2020
        ]
      ],
      "explain": "Euro banknotes and coins entered circulation in 12 European countries on January 1, 2002 (European Central Bank). The Deepwater Horizon rig exploded in the Gulf of Mexico on April 20, 2010, and the BP well was not capped until July 15, 2010 (NOAA). Superstorm Sandy made landfall near Atlantic City, New Jersey, on October 29, 2012 (National Weather Service). The ALS Ice Bucket Challenge took off in July and August 2014, after Pete Frates posted his challenge video on July 31, 2014 (ALS Association). Networks projected Joe Biden the winner of the U.S. presidential election on November 7, 2020, four days after Election Day (Associated Press)."
    },


    // 2026-12-17 DRAFT (not yet approved by Luke): one 5-event timeline, premieres, champions and big-screen finales (Survivor premieres 2000, Spider-Man hits theaters 2002, London Olympics open 2012, Avengers: Endgame 2019, Argentina wins the World Cup 2022). None used before.
{
      "type": "timeline",
      "theme": "Premieres, champions and big-screen finales",
      "events": [
        [
          "🏝️",
          "Survivor premieres on CBS and kicks off the reality TV boom",
          2000
        ],
        [
          "🕷️",
          "Spider-Man hits theaters, starring Tobey Maguire as the web-slinging superhero",
          2002
        ],
        [
          "🏟️",
          "The London Summer Olympics open with a spectacular ceremony",
          2012
        ],
        [
          "🦸",
          "Avengers: Endgame hits theaters and breaks the opening weekend record",
          2019
        ],
        [
          "🏆",
          "Argentina beats France on penalties to win the World Cup, and Lionel Messi lifts the trophy",
          2022
        ]
      ],
      "explain": "Survivor premiered on CBS on May 31, 2000 (CBS; Wikipedia). Spider-Man, starring Tobey Maguire, opened in US theaters on May 3, 2002 (Sony Pictures; Box Office Mojo; Wikipedia). The London 2012 Summer Olympics opened with the opening ceremony at the Olympic Stadium on July 27, 2012 (London 2012; Wikipedia). Avengers: Endgame opened in the US on April 26, 2019 and set a global opening weekend record of about $1.2 billion (Marvel Studios; Box Office Mojo). Argentina beat France 4-2 on penalties after a 3-3 draw in the World Cup final in Lusail on December 18, 2022, and Lionel Messi lifted the trophy (FIFA; Wikipedia)."
    },


    // 2026-12-18 DRAFT (not yet approved by Luke): one 5-event timeline, premieres, disasters and farewells (The Phantom Menace 1999, Columbia disaster 2003, Haiti earthquake 2010, MH370 vanishes 2014, Kobe Bryant dies 2020). None used before; one sports-related event (Kobe).
{
     "type": "timeline",
     "theme": "Premieres, disasters and farewells",
     "events": [
      [
       "⭐",
       "Star Wars: Episode I – The Phantom Menace hits theaters, bringing Star Wars back after 16 years",
       1999
      ],
      [
       "🚀",
       "The space shuttle Columbia breaks apart during reentry, and all seven astronauts aboard are lost",
       2003
      ],
      [
       "⛰️",
       "A devastating earthquake strikes Haiti, killing more than 200,000 people",
       2010
      ],
      [
       "✈️",
       "Malaysia Airlines Flight MH370 vanishes on a flight from Kuala Lumpur to Beijing",
       2014
      ],
      [
       "🚁",
       "Basketball legend Kobe Bryant dies in a helicopter crash with his daughter Gianna and seven others",
       2020
      ]
     ],
     "explain": "Star Wars: Episode I – The Phantom Menace opened in US theaters on May 19, 1999, the first Star Wars film since Return of the Jedi in 1983 (Lucasfilm; Box Office Mojo; Wikipedia). The space shuttle Columbia broke apart over Texas during reentry on February 1, 2003, and all seven crew members died (NASA). The magnitude 7.0 earthquake struck Haiti on January 12, 2010; the Haitian government estimated about 230,000 deaths (USGS; United Nations). Malaysia Airlines Flight MH370 disappeared on March 8, 2014, while flying from Kuala Lumpur to Beijing with 239 people aboard, and the main wreckage has never been found (Malaysian Ministry of Transport; Wikipedia). Kobe Bryant, his 13-year-old daughter Gianna and seven others died when their helicopter crashed in Calabasas, California, on January 26, 2020 (NTSB; Wikipedia)."
    },

    // 2026-12-19 approved by Luke (Dec 19: "Time warp lock in"): Time Warp, theme "TV moments everyone talked about" (Millionaire 1999, Oprah cars 2004, Betty White SNL 2010, Ellen Oscars selfie 2014, The Last Dance 2020).
{
     "type": "timeline",
     "theme": "TV moments everyone talked about",
     "events": [
      [
       "💰",
       "Who Wants to Be a Millionaire premieres on ABC and becomes a prime-time hit",
       1999
      ],
      [
       "🚗",
       "Oprah Winfrey gives a new car to every person in her studio audience",
       2004
      ],
      [
       "🎭",
       "Betty White hosts Saturday Night Live at age 88",
       2010
      ],
      [
       "🤳",
       "Ellen DeGeneres snaps a star-packed Oscars selfie that breaks the record for most retweets",
       2014
      ],
      [
       "🏀",
       "The Last Dance, a documentary series about Michael Jordan's Chicago Bulls, premieres on ESPN",
       2020
      ]
     ],
     "explain": "Who Wants to Be a Millionaire premiered on ABC on August 16, 1999 (ABC; Wikipedia). On September 13, 2004, Oprah Winfrey gave a new Pontiac G6 to each of the 276 people in her studio audience (The Oprah Winfrey Show; Autoweek). Betty White hosted Saturday Night Live on May 8, 2010, at age 88 (NBC; Wikipedia). Ellen DeGeneres took her Oscars selfie on March 2, 2014, and it became the most retweeted post on Twitter at the time (ABC; Wikipedia). The Last Dance premiered on ESPN on April 19, 2020 (ESPN; Wikipedia)."
    },

    // 2026-12-20 locked by Luke (Dec 19, 6:41 PM): Time Warp, theme "Moments everyone talked about". Hudson landing 2009, Instagram 2010, TikTok/Musical.ly 2018 (locked 6:37 PM), Oscars slap 2022, Barbie/Oppenheimer 2023. Note: 2009/2010 and 2022/2023 are only one year apart.
{
     "type": "timeline",
     "theme": "Moments everyone talked about",
     "events": [
      [
       "✈️",
       "Captain Chesley \"Sully\" Sullenberger lands US Airways Flight 1549 on the Hudson River",
       2009
      ],
      [
       "📸",
       "Instagram launches",
       2010
      ],
      [
       "🎵",
       "TikTok merges with Musical.ly and takes off in the U.S.",
       2018
      ],
      [
       "🏆",
       "Will Smith slaps Chris Rock onstage at the Oscars",
       2022
      ],
      [
       "🎬",
       "Barbie opens in theaters on the same day as Oppenheimer",
       2023
      ]
     ],
     "explain": "US Airways Flight 1549 landed on the Hudson River on January 15, 2009, and all 155 people on board survived (NTSB; Wikipedia). Instagram launched on October 6, 2010 (Instagram; TechCrunch). On August 2, 2018, Musical.ly merged into TikTok, and the combined app took off in the United States (TikTok Newsroom; TechCrunch; Reuters). Will Smith slapped Chris Rock onstage at the Oscars on March 27, 2022 (Academy of Motion Picture Arts and Sciences; Wikipedia). Barbie and Oppenheimer both opened in theaters on July 21, 2023 (Warner Bros.; Universal Pictures; Box Office Mojo)."
    }
,

    // 2026-12-21 locked by Luke: Time Warp, theme "Wars from Korea to Ukraine".
{
 "type": "timeline",
 "theme": "Wars from Korea to Ukraine",
 "events": [
  [
   "🕊️",
   "An armistice is signed, ending active fighting in the Korean War",
   1953
  ],
  [
   "🎖️",
   "The Tet Offensive begins during the Vietnam War",
   1968
  ],
  [
   "🏜️",
   "Operation Desert Storm begins in the Gulf War",
   1991
  ],
  [
   "🏔️",
   "U.S.-led forces invade Afghanistan after the September 11 attacks",
   2001
  ],
  [
   "🛡️",
   "Russia launches a full-scale invasion of Ukraine",
   2022
  ]
 ],
 "explain": "The Korean War armistice was signed at Panmunjom on July 27, 1953, ending active fighting (U.S. Department of Defense, Defense Casualty Analysis System; U.S. Army Center of Military History). The Tet Offensive began on January 30, 1968, during the Vietnam War (U.S. Army Center of Military History; Wikipedia). Operation Desert Storm began on January 17, 1991, with the air campaign of the Gulf War (U.S. Department of Defense; U.S. Army Center of Military History). U.S.-led forces invaded Afghanistan on October 7, 2001, after the September 11 attacks (U.S. Department of Defense; Congressional Research Service via Wikipedia). Russia launched a full-scale invasion of Ukraine on February 24, 2022 (Wikipedia timeline of the invasion; contemporary reports)."
}
,

    // 2026-12-22 locked by Luke: Time Warp, theme "Video game consoles take off". North America launches.
{
 "type": "timeline",
 "theme": "Video game consoles take off",
 "events": [
  [
   "🎮",
   "The Sega Genesis launches in North America",
   1989
  ],
  [
   "🕹️",
   "The Nintendo 64 launches in North America",
   1996
  ],
  [
   "💿",
   "The PlayStation 2 launches in North America",
   2000
  ],
  [
   "🟢",
   "The Xbox 360 launches in North America",
   2005
  ],
  [
   "🎾",
   "The Nintendo Wii launches in North America",
   2006
  ]
 ],
 "explain": "The Sega Genesis launched in North America on August 14, 1989 (Sega; GamesBeat). The Nintendo 64 launched in North America on September 29, 1996 (Nintendo; Wikipedia). The PlayStation 2 launched in North America on October 26, 2000 (Sony; Wikipedia). The Xbox 360 launched in North America on November 22, 2005 (Microsoft; Wikipedia). The Nintendo Wii launched in North America on November 19, 2006 (Nintendo; Wikipedia)."
}
,

    // 2026-12-23 locked by Luke: Time Warp, theme "Summer blockbusters hit theaters".
{
 "type": "timeline",
 "theme": "Summer blockbusters hit theaters",
 "events": [
  [
   "👽",
   "Independence Day hits theaters",
   1996
  ],
  [
   "🤖",
   "Transformers hits theaters",
   2007
  ],
  [
   "🚀",
   "Guardians of the Galaxy hits theaters",
   2014
  ],
  [
   "🛡️",
   "Wonder Woman hits theaters",
   2017
  ],
  [
   "🥋",
   "Shang-Chi and the Legend of the Ten Rings hits theaters",
   2021
  ]
 ],
 "explain": "Independence Day opened in the US on July 3, 1996 (20th Century Fox; Box Office Mojo). Transformers opened in the US on July 3, 2007 (Paramount; Wikipedia). Guardians of the Galaxy opened in the US on August 1, 2014 (Marvel Studios; Box Office Mojo). Wonder Woman opened in the US on June 2, 2017 (Warner Bros.). Shang-Chi and the Legend of the Ten Rings opened in the US on September 3, 2021 (Marvel Studios; Box Office Mojo)."
}
,

    // 2026-12-24 locked by Luke: Time Warp, theme "Famous snacks and drinks go on sale".
{
 "type": "timeline",
 "theme": "Famous snacks and drinks go on sale",
 "events": [
  ["🥜", "Reese's Peanut Butter Cups go on sale", 1928],
  ["🍫", "Snickers bars go on sale", 1930],
  ["🍬", "M&M's candies go on sale", 1941],
  ["🥔", "Pringles go on sale in the United States", 1968],
  ["🥤", "Red Bull goes on sale in Austria", 1987]
 ],
 "explain": "Reese's Peanut Butter Cups were introduced on November 15, 1928 (Hershey; Wikipedia). Mars launched Snickers in 1930 (Mars; Snickers; Wikipedia). M&M's went on sale on March 3, 1941 (Mars). Pringles were first marketed in the United States in 1968 (Wikipedia). Red Bull Energy Drink launched in Austria on April 1, 1987 (Red Bull)."
}
,

    // 2026-12-25 locked by Luke: Time Warp, theme "Christmas favorites arrive".
{
 "type": "timeline",
 "theme": "Christmas favorites arrive",
 "events": [
  [
   "🎄",
   "Rockefeller Center lights its first Christmas tree",
   1931
  ],
  [
   "🦌",
   "Gene Autry releases \"Rudolph the Red-Nosed Reindeer\"",
   1949
  ],
  [
   "📺",
   "A Charlie Brown Christmas premieres on TV",
   1965
  ],
  [
   "🎅",
   "National Lampoon's Christmas Vacation hits theaters",
   1989
  ],
  [
   "🚂",
   "The Polar Express hits theaters",
   2004
  ]
 ],
 "explain": "Rockefeller Center lit its first Christmas tree in December 1931 (Rockefeller Center; Wikipedia). Gene Autry released \"Rudolph the Red-Nosed Reindeer\" in 1949 (Billboard; Wikipedia). A Charlie Brown Christmas premiered on CBS on December 9, 1965 (CBS; Wikipedia). National Lampoon's Christmas Vacation opened in the US on December 1, 1989 (Warner Bros.; Box Office Mojo). The Polar Express opened in the US on November 10, 2004 (Warner Bros.; Box Office Mojo)."
}
,

    // 2026-12-26 locked by Luke: Time Warp, theme "Landmark albums hit record stores".
{
 "type": "timeline",
 "theme": "Landmark albums hit record stores",
 "events": [
  [
   "🎸",
   "The Beatles release Abbey Road",
   1969
  ],
  [
   "🕊️",
   "Fleetwood Mac release Rumours",
   1977
  ],
  [
   "💜",
   "Prince releases Purple Rain",
   1984
  ],
  [
   "🎤",
   "Eminem releases The Marshall Mathers LP",
   2000
  ],
  [
   "🎤",
   "Adele releases 21",
   2011
  ]
 ],
 "explain": "The Beatles released Abbey Road in the UK on September 26, 1969 (The Beatles official site; Wikipedia). Fleetwood Mac released Rumours on February 4, 1977 (Warner Bros.; Wikipedia). Prince released Purple Rain on June 25, 1984 (Warner Bros.; Wikipedia). Eminem released The Marshall Mathers LP on May 23, 2000 (Aftermath; Wikipedia). Adele released 21 on January 24, 2011 (XL Recordings; Wikipedia). Britney Spears' \"...Baby One More Time\" was already a Dec 5 Time Warp event, so The Marshall Mathers LP is the album in that slot."
}
,

    // 2026-12-27 draft for Luke: Time Warp, theme "Iconic food chains open their first store".
{
 "type": "timeline",
 "theme": "Iconic food chains open their first store",
 "events": [
  [
   "🍔",
   "In-N-Out Burger opens in Baldwin Park, California",
   1948
  ],
  [
   "🍩",
   "Dunkin' Donuts opens in Quincy, Massachusetts",
   1950
  ],
  [
   "🌮",
   "Taco Bell opens in Downey, California",
   1962
  ],
  [
   "🍔",
   "Wendy's opens in Columbus, Ohio",
   1969
  ],
  [
   "🌯",
   "Chipotle opens in Denver, Colorado",
   1993
  ]
 ],
 "explain": "Harry and Esther Snyder opened the first In-N-Out Burger in Baldwin Park, California, in 1948 (In-N-Out; Wikipedia). William Rosenberg opened Dunkin' Donuts in Quincy, Massachusetts, in 1950, after the shop's earlier Open Kettle name (Dunkin'; Wikipedia). Glen Bell opened the first Taco Bell in Downey, California, in 1962 (Taco Bell; Wikipedia). Dave Thomas opened the first Wendy's in Columbus, Ohio, in 1969 (Wendy's; Wikipedia). Steve Ells opened the first Chipotle Mexican Grill in Denver, Colorado, in 1993 (Chipotle; Wikipedia). McDonald's 1940 San Bernardino opening and Starbucks' 1971 founding were already Time Warp events, so In-N-Out and Wendy's take those slots."
}
,

    // 2026-12-28 draft for Luke: Time Warp, theme "Social media giants launch".
{
 "type": "timeline",
 "theme": "Social media giants launch",
 "events": [
  [
   "👥",
   "Myspace launches",
   2003
  ],
  [
   "👍",
   "Facebook launches",
   2004
  ],
  [
   "🐦",
   "Twitter launches",
   2006
  ],
  [
   "📸",
   "Instagram launches",
   2010
  ],
  [
   "👻",
   "Snapchat launches",
   2011
  ]
 ],
 "explain": "Myspace launched in August 2003 (Wikipedia). Facebook launched as TheFacebook for Harvard students on February 4, 2004 (Meta; Wikipedia). Twitter was founded in March 2006 and launched to the public in July 2006 (HISTORY; Wikipedia). Instagram launched on the App Store on October 6, 2010 (Instagram; Wikipedia). Snapchat launched as Picaboo in July 2011 and took the Snapchat name in September 2011 (Snap Inc.; Wikipedia)."
}
,

    // 2026-12-29 locked by Luke: Time Warp, theme "Landmark moments in politics".
{
 "type": "timeline",
 "theme": "Landmark moments in politics",
 "events": [
  [
   "⛓️",
   "The 13th Amendment is ratified, abolishing slavery in the United States",
   1865
  ],
  [
   "🤝",
   "Leaders of the United States, Britain, and the Soviet Union meet at the Yalta Conference",
   1945
  ],
  [
   "🗳️",
   "The Voting Rights Act is signed into law in the United States",
   1965
  ],
  [
   "📦",
   "NAFTA takes effect between the United States, Canada, and Mexico",
   1994
  ],
  [
   "🌍",
   "Countries adopt the Paris Agreement on climate change",
   2015
  ]
 ],
 "explain": "The 13th Amendment, abolishing slavery in the United States, was ratified on December 6, 1865 (National Archives; U.S. Senate). The Yalta Conference brought together Franklin Roosevelt, Winston Churchill, and Joseph Stalin from February 4 to 11, 1945 (U.S. Office of the Historian; Wikipedia). President Lyndon Johnson signed the Voting Rights Act on August 6, 1965 (National Archives; U.S. Department of Justice). NAFTA took effect on January 1, 1994 (Office of the United States Trade Representative; Wikipedia). The Paris Agreement was adopted on December 12, 2015, at COP21 (UNFCCC; Wikipedia)."
}
,

    // 2026-12-30 locked by Luke: Time Warp, theme "Famous books". Display order is pinned: The Secret Garden, The Da Vinci Code, Curious George, Treasure Island, Green Eggs and Ham.
{
 "type": "timeline",
 "theme": "Famous books",
 "show": [1, 4, 2, 0, 3],
 "events": [
  [
   "🏝️",
   "Robert Louis Stevenson's Treasure Island is first published as a book",
   1883
  ],
  [
   "🌿",
   "Frances Hodgson Burnett's The Secret Garden is first published as a book",
   1911
  ],
  [
   "🐵",
   "The first Curious George book, by H. A. Rey and Margret Rey, is published",
   1941
  ],
  [
   "🍳",
   "Dr. Seuss's Green Eggs and Ham is published",
   1960
  ],
  [
   "🔐",
   "Dan Brown's The Da Vinci Code is published",
   2003
  ]
 ],
 "explain": "Treasure Island was first published as a book in 1883, after appearing as a serial (Wikipedia). The Secret Garden was first published as a book in 1911 (Wikipedia). The first Curious George book, by H. A. Rey and Margret Rey, was published in 1941 (Wikipedia). Green Eggs and Ham was published in 1960 (Wikipedia). The Da Vinci Code was published in 2003 (Wikipedia)."
}
,

    // 2026-12-31 draft for Luke: Time Warp, theme "Party songs that filled the dance floor". Display order is pinned: Party Rock Anthem, The Twist, APT., Macarena, Y.M.C.A.
{
 "type": "timeline",
 "theme": "Party songs that filled the dance floor",
 "show": [
  3,
  0,
  4,
  2,
  1
 ],
 "events": [
  [
   "🕺",
   "Chubby Checker's version of \"The Twist\" becomes a number-one hit",
   1960
  ],
  [
   "🎉",
   "Village People release \"Y.M.C.A.\"",
   1978
  ],
  [
   "💃",
   "Los del Río release \"Macarena\" as a single in Spain",
   1993
  ],
  [
   "🎧",
   "LMFAO release \"Party Rock Anthem\"",
   2011
  ],
  [
   "🎤",
   "Rosé and Bruno Mars release \"APT.\"",
   2024
  ]
 ],
 "explain": "Chubby Checker's \"The Twist\" reached number one in 1960. Village People released \"Y.M.C.A.\" in 1978, and Los del Río released \"Macarena\" in 1993. LMFAO released \"Party Rock Anthem\" in 2011, and Rosé and Bruno Mars released \"APT.\" in 2024."
}
,

    // 2027-01-01 draft for Luke: Time Warp, theme "Famous New Year's moments". Display order is pinned: Rockin' Eve, Emancipation Proclamation, euro coins and notes, Ellis Island, Times Square ball drop.
{
 "type": "timeline",
 "theme": "Famous New Year's moments",
 "show": [
  3,
  0,
  4,
  1,
  2
 ],
 "events": [
  [
   "📜",
   "The Emancipation Proclamation takes effect on New Year's Day",
   1863
  ],
  [
   "🏝️",
   "Ellis Island opens on New Year's Day",
   1892
  ],
  [
   "🎉",
   "The first ball drops in Times Square",
   1907
  ],
  [
   "📺",
   "Dick Clark's New Year's Rockin' Eve premieres",
   1972
  ],
  [
   "💶",
   "Euro coins and notes go into circulation on New Year's Day",
   2002
  ]
 ],
 "explain": "The Emancipation Proclamation took effect on New Year's Day, January 1, 1863 (National Archives; Wikipedia). Ellis Island opened as a federal immigration station on January 1, 1892 (National Park Service; Wikipedia). The first Times Square ball dropped on December 31, 1907 (One Times Square; Wikipedia). Dick Clark's New Year's Rockin' Eve premiered on December 31, 1972 (Wikipedia). Euro coins and notes went into circulation on New Year's Day, January 1, 2002 (European Central Bank)."
}
,

    // 2027-01-02 draft for Luke: Time Warp, theme "Famous paintings". Display order is pinned: Girl with Balloon, Mona Lisa, Soup Cans, Sistine Chapel ceiling, Starry Night.
{
 "type": "timeline",
 "theme": "Famous paintings",
 "show": [4, 1, 3, 0, 2],
 "events": [
  ["🎨", "Michelangelo finishes painting the Sistine Chapel ceiling", 1512],
  ["🖼️", "Leonardo da Vinci finishes the Mona Lisa", 1517],
  ["🌙", "Vincent van Gogh finishes The Starry Night", 1889],
  ["🥫", "Andy Warhol finishes Campbell's Soup Cans", 1962],
  ["🎈", "Banksy paints Girl with Balloon on a London wall", 2002]
 ],
 "explain": "Michelangelo finished painting the Sistine Chapel ceiling in 1512 (Vatican Museums). Leonardo da Vinci finished the Mona Lisa around 1517, after working on it for years; the Louvre dates the painting c. 1503–1519, and Britannica dates it 1503–1519. Vincent van Gogh finished The Starry Night in June 1889 (MoMA). Andy Warhol finished Campbell's Soup Cans in 1962 (MoMA). Banksy painted Girl with Balloon on a London wall in 2002 (Christie's)."
}
  ],
  // ---------- 3. SPORTS IQ ----------
  // img = optional image id; visual (emoji) is the fallback
  sports: [
    [ { type: "mc", visual: "🏈", img: "sports-d1-q1", q: "Which team won Super Bowl LVIII (Feb 2024)?", options: ["San Francisco 49ers", "Kansas City Chiefs", "Philadelphia Eagles", "Buffalo Bills"], a: 1 },
      { type: "text", visual: "🏀👤", img: "sports-d1-q2", q: "Silhouette clue: NBA forward, 6'9\", taken No. 1 overall in the 2003 draft straight out of high school in Akron, Ohio. Who is it?", answers: ["lebron","lebron james","james"] },
      { type: "text", visual: "⚾", img: "sports-d1-q3", q: "Who holds MLB's career home run record (762)?", answers: ["barry bonds", "bonds"], wrong: ["bobby bonds"] } ],
    [ { type: "mc", visual: "⚽", img: "sports-d2-q1", q: "Which country won the 2022 FIFA World Cup?", options: ["France", "Brazil", "Argentina", "Croatia"], a: 2 },
      { type: "text", visual: "🛡️❓", img: "sports-d2-q2", q: "Logo clue: NFL team, star on the helmet, plays in Arlington, TX.", answers: ["dallas cowboys", "cowboys"], aliases: ["dallas"] },
      { type: "text", visual: "🎾", img: "sports-d2-q3", q: "Which man has won the most Grand Slam singles titles (24)?", answers: ["novak djokovic", "djokovic"] } ],
    [ { type: "mc", visual: "🏒", img: "sports-d3-q1", q: "How many players does each NHL team have on the ice (incl. goalie) at even strength?", options: ["5", "6", "7", "11"], a: 1 },
      { type: "text", visual: "⛳👤", img: "sports-d3-q2", q: "Silhouette clue: golfer famous for the red Sunday shirt, 15 majors.", answers: ["tiger woods", "tiger", "woods"], aliases: ["eldrick woods"] },
      { type: "text", visual: "🏀", img: "sports-d3-q3", q: "Fill in the blank: Wilt Chamberlain scored ___ points in a single NBA game in 1962.", answers: ["100", "one hundred"] } ],
    [ { type: "mc", visual: "🏀", img: "sports-d4-q1", q: "Which franchise has Michael Jordan's six NBA titles?", options: ["Lakers", "Celtics", "Bulls", "Pistons"], a: 2 },
      { type: "text", visual: "🛡️❓", img: "sports-d4-q2", q: "Logo clue: MLB team with interlocking 'NY', 27 World Series titles.", answers: ["new york yankees", "yankees"], aliases: ["ny yankees", "yanks", "new york"] },
      { type: "text", visual: "🏈", img: "sports-d4-q3", q: "Which QB has the most Super Bowl wins (7)?", answers: ["tom brady", "brady"] } ],
    [ { type: "mc", visual: "🏃", img: "sports-d5-q1", q: "Who holds the men's 100m world record (9.58s)?", options: ["Carl Lewis", "Usain Bolt", "Tyson Gay", "Yohan Blake"], a: 1 },
      { type: "text", visual: "⚽👤", img: "sports-d5-q2", q: "Silhouette clue: Portuguese forward, 'SIUUU' celebration, played for Man United, Real Madrid, Juventus.", answers: ["cristiano ronaldo", "ronaldo", "cristiano", "cr7"] },
      { type: "text", visual: "🏊", img: "sports-d5-q3", q: "Which swimmer has won the most Olympic gold medals (23)?", answers: ["michael phelps", "phelps"] } ],
    [ { type: "mc", visual: "🏈", img: "sports-d6-q1", q: "How many points is an NFL touchdown worth (before the extra point)?", options: ["3", "6", "7", "8"], a: 1 },
      { type: "text", visual: "🛡️❓", img: "sports-d6-q2", q: "Logo clue: NBA team with a shamrock/leprechaun logo, plays in Boston.", answers: ["boston celtics", "celtics"] },
      { type: "text", visual: "⛷️", img: "sports-d6-q3", q: "The first Winter Olympics (1924) were held in which country?", answers: ["france"] } ],
    [ { type: "mc", visual: "⛳", img: "sports-d7-q1", q: "How many holes are in a standard round of golf?", options: ["9", "12", "18", "24"], a: 2 },
      { type: "text", visual: "🥊👤", img: "sports-d7-q2", q: "Silhouette clue: boxer who said \"Float like a butterfly, sting like a bee.\"", answers: ["muhammad ali", "ali", "cassius clay"], wrong: ["laila ali"] },
      { type: "text", visual: "🏉", img: "sports-d7-q3", q: "Which nation won the first Rugby World Cup in 1987?", answers: ["new zealand", "nz", "all blacks"] } ],
    [{"type":"mc","visual":"🏀","img":"sports-d8-q1","q":"How many minutes long is a regulation NBA game?","options":["40","48","60","90"],"a":1},{"type":"text","visual":"🏒👤","img":"sports-d8-q2","q":"Silhouette clue: Canadian hockey star, #99, nicknamed \"The Great One\".","answers":["wayne gretzky","gretzky"]},{"type":"text","visual":"🎾","img":"sports-d8-q3","q":"Who won the first Wimbledon men's singles title, in 1877?","answers":["spencer gore","gore"],"wrong":["al gore"]}],
    [{"type":"mc","visual":"⚽","img":"sports-d9-q1","q":"How many players does each team have on the field in soccer?","options":["9","10","11","12"],"a":2},{"type":"text","visual":"🛡️❓","img":"sports-d9-q2","q":"Logo clue: NBA team in purple and gold, plays in Los Angeles, once led by Magic and Kobe.","answers":["los angeles lakers","lakers","la lakers"]},{"type":"text","visual":"🤸","img":"sports-d9-q3","q":"Who scored the first perfect 10 in Olympic gymnastics, in 1976?","answers":["nadia comaneci","comaneci","nadia"]}],
    [{"type":"mc","visual":"🎾","img":"sports-d10-q1","q":"In tennis, what is a score of zero called?","options":["Nil","Duck","Zero","Love"],"a":3},{"type":"text","visual":"🛡️❓","img":"sports-d10-q2","q":"Logo clue: NHL Original Six team with a 'CH' logo, plays in Montreal.","answers":["montreal canadiens","canadiens","habs"],"aliases":["les canadiens"]},{"type":"text","visual":"🏏","img":"sports-d10-q3","q":"Which team won the first men's Cricket World Cup in 1975?","answers":["west indies","windies","indies"]}],
    [{"type":"mc","visual":"⚾","img":"sports-d11-q1","q":"How many strikes make a strikeout in baseball?","options":["2","3","4","5"],"a":1},{"type":"text","visual":"⚽👤","img":"sports-d11-q2","q":"Silhouette clue: Brazilian forward who won the World Cup in 1958, 1962 and 1970.","answers":["pele","pelé","edson arantes do nascimento"]},{"type":"text","visual":"🏟️","img":"sports-d11-q3","q":"Which city hosted the 1964 Summer Olympics, the first held in Asia?","answers":["tokyo"]}],
    [{"type":"mc","visual":"🏸","img":"sports-d12-q1","q":"Which sport uses a shuttlecock?","options":["Badminton","Squash","Table tennis","Tennis"],"a":0},{"type":"text","visual":"⛳","img":"sports-d12-q2","q":"Which golf major is played every year at Augusta National?","answers":["the masters","masters","masters tournament"],"noSurname":true},{"type":"text","visual":"🚴","img":"sports-d12-q3","q":"Who won the first Tour de France in 1903?","answers":["maurice garin","garin"]}],
    [{"type":"mc","visual":"🎾","img":"sports-d13-q1","q":"Wimbledon is played on which surface?","options":["Clay","Carpet","Hard court","Grass"],"a":3},{"type":"text","visual":"🏒","img":"sports-d13-q2","q":"Fill in the blank: In the 1980 \"Miracle on Ice\", the US hockey team beat the ___.","answers":["soviet union","ussr","soviets"],"noSurname":true,"aliases":["union of soviet socialist republics","cccp"]},{"type":"text","visual":"🐎","img":"sports-d13-q3","q":"Which horse won the Triple Crown in 1973?","answers":["secretariat"]}],
    [{"type":"mc","visual":"🏅","img":"sports-d14-q1","q":"How many rings are on the Olympic flag?","options":["4","5","6","7"],"a":1},{"type":"text","visual":"🛡️❓","img":"sports-d14-q2","q":"Logo clue: NFL team with three four-pointed star shapes (hypocycloids) on one side of the helmet, plays in Pittsburgh.","answers":["pittsburgh steelers","steelers"]},{"type":"text","visual":"🦘","img":"sports-d14-q3","q":"Bob Beamon's famous 1968 Olympic long jump happened in which city?","answers":["mexico city"],"noSurname":true,"aliases":["ciudad de mexico","cdmx"]}],
    [{"type":"mc","visual":"🏀","img":"sports-d15-q1","q":"In the NBA, a made shot from beyond the arc is worth how many points?","options":["1","2","3","4"],"a":2},{"type":"text","visual":"🏀👤","img":"sports-d15-q2","q":"Silhouette clue: Lakers/Bucks center famous for the \"skyhook\", born Lew Alcindor.","answers":["kareem abdul-jabbar","kareem abdul jabbar","kareem","abdul-jabbar"],"aliases":["lew alcindor"]},{"type":"text","visual":"⚽","img":"sports-d15-q3","q":"Which country won the first FIFA Women's World Cup in 1991?","answers":["united states","usa","us","united states of america"],"aliases":["america","uswnt"]}],
    [{"type":"mc","visual":"🏆","img":"sports-d16-q1","q":"The Stanley Cup is awarded in which sport?","options":["Ice hockey","Basketball","Baseball","American football"],"a":0},{"type":"text","visual":"⚾","img":"sports-d16-q2","q":"Fill in the blank: Lou Gehrig's nickname was \"The Iron ___\".","answers":["horse"],"wrong":["house"]},{"type":"text","visual":"🎾","img":"sports-d16-q3","q":"Which player won the \"Golden Slam\" (all four majors plus Olympic gold) in 1988?","answers":["steffi graf","graf"]}],
    [{"type":"mc","visual":"🏃","img":"sports-d17-q1","q":"How long is a marathon?","options":["13.1 miles","26.2 miles","30 miles","42.2 miles"],"a":1},{"type":"text","visual":"🛡️❓","img":"sports-d17-q2","q":"Logo clue: MLB team with a pair of socks in its logo, plays at Fenway Park.","answers":["boston red sox","red sox"],"aliases":["red socks","boston red socks","redsocks","boston"]},{"type":"text","visual":"🏀","img":"sports-d17-q3","q":"Who won the first-ever NBA MVP award (1955–56 season)?","answers":["bob pettit","pettit"]}],
    [{"type":"mc","visual":"🤼","img":"sports-d18-q1","q":"Sumo wrestling originated in which country?","options":["China","Korea","Mongolia","Japan"],"a":3},{"type":"text","visual":"🏈","img":"sports-d18-q2","q":"Which team won Super Bowl I?","answers":["green bay packers","packers"],"aliases":["green bay"]},{"type":"text","visual":"🎾","img":"sports-d18-q3","q":"In what year did Roger Federer win his first Wimbledon singles title?","answers":["2003"]}],
    [{"type":"mc","visual":"🚴","img":"sports-d19-q1","q":"What color jersey does the overall leader of the Tour de France wear?","options":["Yellow","Green","Polka dot","White"],"a":0},{"type":"text","visual":"⚾","img":"sports-d19-q2","q":"Which MLB team plays its home games at Wrigley Field?","answers":["chicago cubs","cubs"],"aliases":["cubbies"]},{"type":"text","visual":"⚽","img":"sports-d19-q3","q":"Which country won the first FIFA World Cup in 1930?","answers":["uruguay"]}],
    [{"type":"mc","visual":"🎳","img":"sports-d20-q1","q":"In bowling, what are three strikes in a row called?","options":["Eagle","Turkey","Hat trick","Triple"],"a":1},{"type":"text","visual":"🏎️👤","img":"sports-d20-q2","q":"Silhouette clue: German Formula One driver, five straight world titles with Ferrari (2000–2004).","answers":["michael schumacher","schumacher"],"wrong":["ralf schumacher","mick schumacher"]},{"type":"text","visual":"🏅","img":"sports-d20-q3","q":"The 'Fosbury flop' is a technique used in which track and field event?","answers":["high jump","the high jump"],"noSurname":true}],
    [{"type":"mc","visual":"🏒","img":"sports-d21-q1","q":"How many periods are in a regulation NHL game?","options":["2","3","4","5"],"a":1},{"type":"text","visual":"🛡️❓","img":"sports-d21-q2","q":"Logo clue: MLB team with an interlocking 'LA' cap logo, plays in Chavez Ravine.","answers":["los angeles dodgers","la dodgers","dodgers"]},{"type":"text","visual":"⚾","img":"sports-d21-q3","q":"Fill in the blank: Cal Ripken Jr.'s consecutive-games-played streak ended at ___ games.","answers":["2632","2,632"]}],
    [{"type":"mc","visual":"🏀","img":"sports-d22-q1","q":"How many players does each basketball team have on the court at once?","options":["4","5","6","7"],"a":1},{"type":"text","visual":"🛡️❓","img":"sports-d22-q2","q":"Logo clue: NFL team with a horseshoe logo, plays in Indianapolis.","answers":["indianapolis colts","colts"],"aliases":["indy colts"]},{"type":"text","visual":"⚽","img":"sports-d22-q3","q":"Which country hosted AND won the 1966 FIFA World Cup?","answers":["england"]}],
    [{"type":"mc","visual":"🏁","img":"sports-d23-q1","q":"The 24 Hours of Le Mans is what kind of race?","options":["Cycling","Sailing","Motor racing","Running"],"a":2},{"type":"text","visual":"⚽👤","img":"sports-d23-q2","q":"Silhouette clue: Dutch star of 'Total Football', Ajax and Barcelona, has a dribbling 'turn' named after him.","answers":["johan cruyff","cruyff","cruijff"],"aliases":["hendrik johannes cruijff"]},{"type":"text","visual":"🏊","img":"sports-d23-q3","q":"How many gold medals did Mark Spitz win at the 1972 Olympics?","answers":["7","seven"]}],
    [{"type":"mc","visual":"🎯","img":"sports-d24-q1","q":"In darts, what is the highest possible score with three darts?","options":["150","170","180","200"],"a":2},{"type":"text","visual":"🛡️❓","img":"sports-d24-q2","q":"Logo clue: NFL team with a lightning bolt on the side of the helmet.","answers":["los angeles chargers","chargers","la chargers","san diego chargers"]},{"type":"text","visual":"⚾","img":"sports-d24-q3","q":"Which Yankees pitcher threw the only perfect game in World Series history, in 1956?","answers":["don larsen","larsen"]}],
    [{"type":"mc","visual":"🏏","img":"sports-d25-q1","q":"Cricket originated in which country?","options":["Australia","India","England","South Africa"],"a":2},{"type":"text","visual":"⚽","img":"sports-d25-q2","q":"Fill in the blank: Maradona's 1986 handball goal against England is called the \"Hand of ___\".","answers":["god"]},{"type":"text","visual":"🏟️","img":"sports-d25-q3","q":"Which country hosted the first British Empire (now Commonwealth) Games in 1930?","answers":["canada"]}],
    [{"type":"mc","visual":"⛳","img":"sports-d26-q1","q":"What is one stroke under par on a golf hole called?","options":["Eagle","Birdie","Bogey","Albatross"],"a":1},{"type":"text","visual":"🏀👤","img":"sports-d26-q2","q":"Silhouette clue: 76ers guard nicknamed \"The Answer\", 2001 NBA MVP.","answers":["allen iverson","iverson"]},{"type":"text","visual":"🚧","img":"sports-d26-q3","q":"How many hurdles does a runner clear in the men's 110 metres hurdles?","answers":["10","ten"]}],
    [{"type":"mc","visual":"🏐","img":"sports-d27-q1","q":"How many players per team are on a volleyball court?","options":["5","6","7","9"],"a":1},{"type":"text","visual":"🛡️❓","img":"sports-d27-q2","q":"Logo clue: NFL team with a skull-and-crossed-swords pirate flag logo.","answers":["tampa bay buccaneers","buccaneers","bucs"],"aliases":["tampa bay bucs","tampa bay","tampa"]},{"type":"text","visual":"♿","img":"sports-d27-q3","q":"In which city were the first Paralympic Games held, in 1960?","answers":["rome"]}],
    [{"type":"mc","visual":"🎱","img":"sports-d28-q1","q":"In which sport do you use a cue?","options":["Golf","Billiards","Croquet","Polo"],"a":1},{"type":"text","visual":"⛳","img":"sports-d28-q2","q":"Fill in the blank: Golfer Jack Nicklaus was nicknamed \"The Golden ___\".","answers":["bear"]},{"type":"text","visual":"⛷️","img":"sports-d28-q3","q":"Which city hosted the 1972 Winter Olympics, the first Winter Games in Asia?","answers":["sapporo"]}],
    [{"type":"mc","visual":"🏈","img":"sports-d29-q1","q":"How many points is a field goal worth in American football?","options":["1","2","3","6"],"a":2},{"type":"text","visual":"🤸👤","img":"sports-d29-q2","q":"Silhouette clue: Ukrainian pole vaulter, first person to clear 6 metres.","answers":["sergey bubka","sergei bubka","bubka"]},{"type":"text","visual":"🏁","img":"sports-d29-q3","q":"Who won the first Indianapolis 500, in 1911?","answers":["ray harroun","harroun"]}],
    [{"type":"mc","visual":"🏎️","img":"sports-d30-q1","q":"The Formula One street race through Monte Carlo is which country's Grand Prix?","options":["France","Italy","Monaco","Spain"],"a":2},{"type":"text","visual":"🛡️❓","img":"sports-d30-q2","q":"Logo clue: NFL team with purple helmets and a horn on the side, plays in Minneapolis.","answers":["minnesota vikings","vikings"],"aliases":["minnesota","minessota"]},{"type":"text","visual":"🎱","img":"sports-d30-q3","q":"In snooker, how many points is the black ball worth?","answers":["7","seven"]}],
    [{"type":"mc","visual":"🏊","img":"sports-d31-q1","q":"How long is an Olympic-size swimming pool?","options":["25 m","50 m","75 m","100 m"],"a":1},{"type":"text","visual":"🏈👤","img":"sports-d31-q2","q":"Silhouette clue: Chicago Bears running back nicknamed \"Sweetness\".","answers":["walter payton","payton"],"wrong":["gary payton","sean payton"]},{"type":"text","visual":"🏟️","img":"sports-d31-q3","q":"Which city hosted the first Pan American Games, in 1951?","answers":["buenos aires"],"noSurname":true}],
    [{"type":"mc","visual":"🏉","img":"sports-d32-q1","q":"Which sport has positions called \"prop\" and \"hooker\"?","options":["Rugby","Lacrosse","Water polo","Cricket"],"a":0},{"type":"text","visual":"🛡️❓","img":"sports-d32-q2","q":"Logo clue: MLB team with an Old English 'D' logo.","answers":["detroit tigers","tigers"],"aliases":["detroit"]},{"type":"text","visual":"🤾","img":"sports-d32-q3","q":"Which country won the first men's handball World Championship, in 1938?","answers":["germany"]}],
    // ---- APPENDED Sports EASIER rewrite weeks 1-2 (month-01) (staged 2026-10-28) ----
    [{"type":"text","kind":"fill","q":"The NFL's championship trophy, awarded to the Super Bowl winner, is named after which coach?","answers":["vince lombardi","lombardi"],"aliases":["vince lombardi trophy","lombardi trophy"],"wrong":["trophy","the trophy","super bowl","nfl"],"explain":"The Vince Lombardi Trophy."},{"type":"text","kind":"stat-chart","visual":true,"img":"sports-m01-d1-q2","q":"This bar shows the NFL's all-time career rushing record: 18,355 yards, by a Dallas Cowboys running back who broke Walter Payton's record. Who?","answers":["emmitt smith","smith"],"aliases":["emmit smith","emmitt"],"wrong":["walter payton","payton"],"explain":"Emmitt Smith rushed for 18,355 yards, breaking Walter Payton's record."},{"type":"bracket","kind":"bracket","round":"Super Bowl III (January 1969)","q":"Joe Namath's Jets were 18-point underdogs. Who won Super Bowl III?","matchup":["Jets","Colts"],"a":0,"explain":"The New York Jets beat the Baltimore Colts 16–7 in one of sport's great upsets."}],
    [{"type":"guess","kind":"year-guess","q":"In what year did the Chicago Cubs win the World Series, ending a 108-year drought?","answer":2016,"unit":"year","exactYear":true,"explain":"The Cubs beat Cleveland in the 2016 World Series."},{"type":"text","kind":"moment","visual":true,"img":"sports-m01-d2-q2","q":"Diagram: Atlanta Olympics, women's team gymnastics — a U.S. gymnast lands her vault on an injured ankle to clinch team gold. Who?","answers":["kerri strug","strug"],"aliases":["kerry strug","keri strug"],"wrong":["kerri"],"explain":"Kerri Strug's vault on an injured ankle clinched gold for the U.S. team."},{"type":"match","kind":"match-records","q":"Match each legend to their famous record.","left":["Joe DiMaggio","Serena Williams","Peyton Manning","Rocky Marciano"],"right":["Only heavyweight champ to retire undefeated","56-game hitting streak","Five NFL MVP awards","23 Grand Slam singles titles"],"pairs":[1,3,2,0],"explain":"DiMaggio's 56-game streak (1941); Serena's 23 major singles titles; Manning's record five MVPs; Marciano retired unbeaten."}],
    [{"type":"mc","kind":"true-false","q":"Exactly one statement is false. Which?","options":["Bill Russell won 11 NBA championships as a player","Bill Russell won all his titles with the Los Angeles Lakers"],"a":1,"explain":"Russell won 11 titles — all with the Boston Celtics."},{"type":"text","kind":"color-swatch","visual":true,"img":"sports-m01-d3-q2","q":"Red and white: an Original Six NHL team from Detroit. Name the team.","answers":["red wings","detroit red wings"],"aliases":["redwings"],"wrong":["detroit","pistons","tigers","lions"],"explain":"The Detroit Red Wings."},{"type":"order","kind":"team-path","q":"Put Charles Barkley's NBA teams in order, first to last.","items":["76ers","Suns","Rockets"],"explain":"Drafted by the Philadelphia 76ers, then the Phoenix Suns, then the Houston Rockets."}],
    [{"type":"mc","kind":"which-first","q":"Which happened first?","options":["Monday Night Football debuts on TV","Derek Jeter plays his final game"],"a":0,"explain":"Monday Night Football began on ABC in 1970; Jeter retired in 2014."},{"type":"text","kind":"jersey-number","visual":true,"img":"sports-m01-d4-q2","q":"No. 7 — Denver Broncos quarterback famous for \"The Drive\" against Cleveland. Who?","answers":["john elway","elway"],"aliases":["jon elway"],"wrong":["john","broncos","denver"],"explain":"John Elway; Denver retired his No. 7 in 1999."},{"type":"mc","kind":"higher-lower","q":"Who won more NBA championships as a player?","options":["Magic Johnson","Larry Bird"],"a":0,"explain":"Magic won five with the Lakers; Bird won three with the Celtics."}],
    [{"type":"text","kind":"fill","q":"In ten-pin bowling, what is a perfect game score?","answers":["300","three hundred"],"aliases":["300 points","300 pins"],"wrong":["200","100","250","1000"],"explain":"Twelve strikes in a row = 300."},{"type":"text","kind":"stat-chart","visual":true,"img":"sports-m01-d5-q2","q":"This bar shows 714 career home runs, the MLB record until 1974, set by the Red Sox-turned-Yankees slugger. Who?","answers":["babe ruth","ruth"],"aliases":["george herman ruth","the babe","babe"],"wrong":["hank aaron","aaron","barry bonds"],"explain":"Babe Ruth hit 714 home runs (1914–1935); Hank Aaron passed him in 1974."},{"type":"bracket","kind":"bracket","round":"Super Bowl XXV (January 1991)","q":"A last-second field goal went wide right. Who won Super Bowl XXV?","matchup":["Bills","Giants"],"a":1,"explain":"The New York Giants beat the Buffalo Bills 20–19."}],
    [{"type":"guess","kind":"year-guess","q":"In what year did Atlanta host the Summer Olympics?","answer":1996,"unit":"year","exactYear":true,"explain":"Atlanta 1996, the Centennial Olympic Games."},{"type":"text","kind":"moment","visual":true,"img":"sports-m01-d6-q2","q":"Diagram: 1988 World Series Game 1, bottom of the 9th — a limping Dodgers pinch-hitter's ball arcs over the right-field wall. Who hit it?","answers":["kirk gibson","gibson"],"aliases":["kurt gibson"],"wrong":["kirk"],"explain":"Kirk Gibson's walk-off homer in Game 1 (October 15, 1988)."},{"type":"match","kind":"match-records","q":"Match each legend to their record.","left":["Jerry Rice","Martina Navratilova","Ted Williams","Kobe Bryant"],"right":["81 points in one game","Nine Wimbledon singles titles",".406 batting average in 1941","Most career receiving yards"],"pairs":[3,1,2,0],"explain":"Rice 22,895 receiving yards; Navratilova nine Wimbledon singles titles; Williams .406 (1941); Kobe 81 points (2006)."}],
    [{"type":"mc","q":"In tennis, what is a 40–40 score called?","options":["Love","Deuce","Advantage","Match point"],"a":1,"explain":"A 40–40 score is called deuce."},{"type":"text","kind":"color-swatch","visual":true,"img":"sports-m01-d7-q2","q":"Blue and orange: the NHL team from Alberta's capital. Name the team.","answers":["oilers","edmonton oilers"],"aliases":["oiler"],"wrong":["edmonton","flames","calgary flames"],"explain":"The Edmonton Oilers."},{"type":"text","kind":"common-teammate","person":true,"q":"Name the one player who was a teammate (same team, same season) of all five of these players.","clues":["Kobe Bryant","Dwyane Wade","Steve Nash","LeBron James","Kevin Garnett"],"answers":["shaquille o'neal","shaq","shaquille oneal","o'neal","oneal","shaquille","shaquille o neal"],"wrong":["neal"],"explain":"Bryant—Lakers; Wade—Heat; Nash—Suns; James—Cavaliers; Garnett—Celtics."}],
    [{"type":"mc","kind":"which-first","q":"Which happened first?","options":["Serena Williams wins her first US Open singles title","Lionel Messi wins the men’s World Cup with Argentina"],"a":0,"explain":"Serena Williams won her first US Open singles title in 1999; Lionel Messi won the men’s World Cup with Argentina in 2022."},{"type":"text","kind":"jersey-number","visual":true,"img":"sports-m01-d8-q2","q":"No. 4 — Green Bay Packers quarterback, the only player to win three straight NFL MVP awards. Who?","answers":["brett favre","favre"],"aliases":["bret favre","brett farve","farve"],"given":["brett","bret"],"wrong":["packers","green bay"],"explain":"Brett Favre won three consecutive AP MVP awards with Green Bay."},{"type":"text","q":"In an ordinary singles tennis rally (not wheelchair tennis), your opponent’s shot bounces twice on your side before you return it. Who wins the point?","answers":["your opponent","opponent"],"wrong":["you"],"explain":"Your opponent wins the point. USTA permits one bounce in ordinary tennis; wheelchair tennis differs."}],
    [{"type":"mc","q":"Which player beat Dominique Wilkins in the 1988 NBA Slam Dunk Contest, sealing the win with a free-throw-line dunk?","options":["Vince Carter","Michael Jordan","Julius Erving","Kobe Bryant"],"a":1,"explain":"Michael Jordan won the 1988 contest in Chicago."},{"type":"text","q":"Houston Rockets legend Hakeem ___ was nicknamed “The Dream” and dazzled defenders with his “Dream Shake”. Fill in his surname.","answers":["olajuwon","hakeem olajuwon"],"aliases":["akeem olajuwon","olajuwan","hakeem olajuwan"],"wrong":["hakeem","akeem","dream","dream shake"],"explain":"Hakeem Olajuwon."},{"type":"text","q":"Which two-sport star played baseball for the Kansas City Royals and football for the Los Angeles Raiders?","answers":["bo jackson"],"aliases":["bo","vincent jackson","vincent bo jackson"],"wrong":["jackson","deion sanders"],"explain":"Bo Jackson played for both teams."}],
    [{"type":"mc","q":"In what year did the Boston Red Sox win the World Series and end the “Curse of the Bambino”?","options":["1998","2001","2004","2007"],"a":2,"explain":"2004: Boston’s first World Series title since 1918."},{"type":"text","q":"In 1999, Brandi ___ scored the USA’s winning Women’s World Cup penalty against China. Fill in her surname.","answers":["chastain","brandi chastain"],"aliases":["brandy chastain"],"wrong":["brandi","brandy","mia hamm","hamm"],"explain":"Brandi Chastain scored the decisive shootout penalty."},{"type":"text","q":"After the Knicks and Seattle SuperSonics, Patrick Ewing finished his NBA playing career with which Orlando team?","answers":["magic","orlando magic"],"wrong":["orlando","knicks","supersonics"],"explain":"Orlando Magic, in the 2001–02 season."}],
    [{"type":"mc","kind":"true-false","q":"Exactly one statement is false. Which?","options":["David Beckham began his pro career at Manchester United","David Beckham played his whole career at Manchester United"],"a":1,"explain":"Beckham started at Manchester United but also played in Spain, the U.S. and France."},{"type":"text","kind":"color-swatch","visual":true,"img":"sports-m01-d11-q2","q":"Blue and white: an Original Six NHL team from Toronto. Name the team.","answers":["maple leafs","toronto maple leafs"],"aliases":["leafs","mapleleafs"],"wrong":["toronto","raptors","blue jays"],"explain":"The Toronto Maple Leafs."},{"type":"text","q":"Which NBA legend nicknamed “The Mailman” finished with more career regular-season points than Dirk Nowitzki?","answers":["karl malone","malone"],"aliases":["carl malone"],"wrong":["moses malone","karl","dirk nowitzki"],"explain":"Karl Malone: 36,928 points; Dirk Nowitzki: 31,560."}],
    [{"type":"mc","kind":"which-first","q":"Which happened first?","options":["The first WrestleMania","Tony Hawk lands skateboarding's first \"900\""],"a":0,"explain":"WrestleMania I was in 1985; Hawk's 900 was in 1999."},{"type":"text","kind":"jersey-number","visual":true,"img":"sports-m01-d12-q2","q":"No. 13 — Miami Dolphins quarterback with the lightning-quick release. Who?","answers":["dan marino","marino"],"aliases":["danny marino"],"wrong":["dan","dolphins","miami"],"explain":"Dan Marino; the Dolphins retired his No. 13."},{"type":"bracket","kind":"bracket","round":"Super Bowl VII (January 1973)","q":"This game capped the NFL's only perfect season. Who won Super Bowl VII?","matchup":["Redskins","Dolphins"],"a":1,"explain":"Miami beat Washington 14–7 to finish 17–0."}],
    [{"type":"text","kind":"fill","q":"A \"hole in one\" happens in which sport?","answers":["golf"],"aliases":["mini golf","minigolf"],"wrong":["hole","one","billiards","pool"],"explain":"A hole in one is a golf shot that goes straight into the cup from the tee."},{"type":"text","kind":"stat-chart","visual":true,"img":"sports-m01-d13-q2","q":"This bar shows 755 career home runs — the MLB record for 33 years, set by the Braves slugger who passed Babe Ruth. Who?","answers":["hank aaron","aaron"],"aliases":["henry aaron","hammerin hank"],"wrong":["babe ruth","ruth","hank"],"explain":"Hank Aaron's 755 stood as the record until 2007."},{"type":"match","kind":"match-records","q":"Match each Olympian to their feat.","left":["Florence Griffith Joyner","Michael Johnson","Jackie Joyner-Kersee","Greg Louganis"],"right":["Hit his head on the board, still won gold (1988)","Won the 200 m and 400 m at one Olympics","Heptathlon and long jump golds at Seoul 1988","100 m in 10.49 seconds"],"pairs":[3,1,2,0],"explain":"Flo-Jo ran 10.49 (1988); Johnson won the 200/400 double in Atlanta 1996; Joyner-Kersee won heptathlon and long jump gold in 1988; Louganis struck his head in Seoul and still won."}],
    [{"type":"guess","kind":"year-guess","q":"In what year did the United States host the men's FIFA World Cup?","answer":1994,"unit":"year","exactYear":true,"explain":"USA '94: June 17 – July 17, 1994."},{"type":"text","kind":"moment","visual":true,"img":"sports-m01-d14-q2","q":"Diagram: January 1982 NFC Championship, 49ers vs Cowboys — a quarterback rolls right and lofts a pass to Dwight Clark leaping in the back of the end zone (\"The Catch\"). Who threw it?","answers":["joe montana","montana"],"aliases":["joey montana"],"wrong":["joe","dwight clark","clark"],"explain":"Joe Montana's 6-yard TD pass to Dwight Clark beat Dallas 28–27."},{"type":"order","kind":"team-path","q":"Put Dennis Rodman's NBA teams in order, first to last.","items":["Pistons","Spurs","Bulls","Lakers","Mavericks"],"explain":"Detroit Pistons → San Antonio Spurs → Chicago Bulls → Los Angeles Lakers → Dallas Mavericks."}]
  ,
    [
      {
        "type": "pair",
        "visual": "🏈",
        "prompt": {
          "en": "Over or Under? Pick the true side.",
          "es": "¿Más de o menos de? Elige la verdadera."
        },
        "rounds": [
          {
            "left": {
              "en": "Tom Brady won OVER 5 Super Bowls",
              "es": "Tom Brady ganó MÁS DE 5 Super Bowls"
            },
            "right": {
              "en": "Tom Brady won UNDER 5 Super Bowls",
              "es": "Tom Brady ganó MENOS DE 5 Super Bowls"
            },
            "correct": "left",
            "note": {
              "en": "Brady won 7 Super Bowls.",
              "es": "Brady ganó 7 Super Bowls."
            }
          },
          {
            "left": {
              "en": "Joe Montana won OVER 5 Super Bowls",
              "es": "Joe Montana ganó MÁS DE 5 Super Bowls"
            },
            "right": {
              "en": "Joe Montana won UNDER 5 Super Bowls",
              "es": "Joe Montana ganó MENOS DE 5 Super Bowls"
            },
            "correct": "right",
            "note": {
              "en": "Montana won 4 Super Bowls, all with the 49ers.",
              "es": "Montana ganó 4 Super Bowls, todos con los 49ers."
            }
          },
          {
            "left": {
              "en": "Emmitt Smith ran for OVER 17,000 career yards",
              "es": "Emmitt Smith corrió para MÁS DE 17,000 yardas en su carrera"
            },
            "right": {
              "en": "Emmitt Smith ran for UNDER 17,000 career yards",
              "es": "Emmitt Smith corrió para MENOS DE 17,000 yardas en su carrera"
            },
            "correct": "left",
            "note": {
              "en": "Smith retired with 18,355 rushing yards.",
              "es": "Smith se retiró con 18.355 yardas por tierra."
            }
          },
          {
            "left": {
              "en": "Barry Sanders ran for OVER 16,000 career yards",
              "es": "Barry Sanders corrió para MÁS DE 16,000 yardas en su carrera"
            },
            "right": {
              "en": "Barry Sanders ran for UNDER 16,000 career yards",
              "es": "Barry Sanders corrió para MENOS DE 16,000 yardas en su carrera"
            },
            "correct": "right",
            "note": {
              "en": "Sanders retired after 10 seasons with 15,269 yards.",
              "es": "Sanders se retiró tras 10 temporadas con 15.269 yardas."
            }
          },
          {
            "left": {
              "en": "Dan Marino threw for OVER 5,000 yards in 1984",
              "es": "Dan Marino lanzó para MÁS DE 5,000 yardas en 1984"
            },
            "right": {
              "en": "Dan Marino threw for UNDER 5,000 yards in 1984",
              "es": "Dan Marino lanzó para MENOS DE 5,000 yardas en 1984"
            },
            "correct": "left",
            "note": {
              "en": "Marino threw for 5,084 yards in 1984.",
              "es": "Marino lanzó para 5.084 yardas en 1984."
            }
          }
        ],
        "explain": "All figures are career or single-season totals for retired players."
      },
      {
        "type": "text",
        "kind": "fill",
        "visual": "🏈",
        "q": "Which NFL team's rowdy end-zone fans are known as the \"Dawg Pound\"?",
        "answers": [
          "cleveland browns",
          "browns",
          "the browns",
          "cleveland"
        ],
        "aliases": [
          "cleveland brown",
          "cleavland",
          "cleavland browns",
          "browns cleveland"
        ],
        "wrong": [
          "dogs",
          "bengals"
        ],
        "noSurname": true,
        "explain": "The Dawg Pound is the end-zone bleacher section where Cleveland Browns fans gather."
      },
      {
        "type": "match",
        "kind": "match-records",
        "visual": "🏈",
        "q": "Match each NFL legend to the team he is best known for.",
        "left": [
          "Dan Marino",
          "Barry Sanders",
          "Joe Namath",
          "Terry Bradshaw"
        ],
        "right": [
          "New York Jets",
          "Detroit Lions",
          "Pittsburgh Steelers",
          "Miami Dolphins"
        ],
        "pairs": [
          3,
          1,
          0,
          2
        ],
        "hint": {
          "en": "Tap a legend, then the team he is best known for, to pair them.",
          "es": "Toca a una leyenda y luego el equipo con el que más se le identifica para emparejarlos."
        },
        "explain": "Marino: Dolphins. Sanders: Lions. Namath: Jets. Bradshaw: Steelers."
      }
    ]
,
    [
      {
        "type": "mc",
        "visual": "🏈",
        "q": "Which NFL star co-hosts the hit podcast \"New Heights\" with his older brother, Jason?",
        "options": [
          "Aaron Rodgers",
          "Travis Kelce",
          "Josh Allen",
          "Joe Burrow"
        ],
        "a": 1,
        "explain": "Travis Kelce, an NFL tight end, hosts New Heights with his older brother Jason, a former NFL center. The brothers grew up in Cleveland Heights, Ohio, which gave the show its name."
      },
      {
        "type": "reveal",
        "visual": "🥊",
        "prompt": "Name this boxing legend.",
        "clues": [
          "At 18 he won Olympic gold in the light heavyweight division at the 1960 Rome Games.",
          "In 1974 he beat George Foreman in the \"Rumble in the Jungle\" to win back the heavyweight title.",
          "Louisville, Kentucky's three-time heavyweight champion, famous for \"float like a butterfly, sting like a bee.\""
        ],
        "answer": "Muhammad Ali",
        "accept": [
          "Muhammad Ali",
          "Ali",
          "Cassius Clay",
          "Clay",
          "Mohammed Ali",
          "Mohamed Ali",
          "Muhammed Ali",
          "Cassius Marcellus Clay",
          "Cassius Marcellus Clay Jr.",
          "Muhammad",
          "Cassius",
          "The Greatest"
        ],
        "exactOnly": [
          "Muhammad",
          "Cassius"
        ],
        "explain": "Ali (born Cassius Clay) won 1960 Olympic gold, beat George Foreman in 1974 and won the heavyweight title three times."
      },
      {
        "type": "match",
        "kind": "match-records",
        "visual": "🏅",
        "q": "Match each sports star to his famous nickname.",
        "left": [
          "Shaun White",
          "Rafael Nadal",
          "Giannis Antetokounmpo",
          "Dale Earnhardt Sr."
        ],
        "right": [
          "The Greek Freak",
          "The Intimidator",
          "The Flying Tomato",
          "The King of Clay"
        ],
        "pairs": [
          2,
          3,
          0,
          1
        ],
        "hint": {
          "en": "Tap a legend, then his famous nickname, to pair them.",
          "es": "Toca a una leyenda y luego su famoso apodo para emparejarlos."
        },
        "explain": "White: The Flying Tomato (snowboarding). Nadal: The King of Clay (tennis). Antetokounmpo: The Greek Freak (basketball). Earnhardt Sr.: The Intimidator (NASCAR)."
      }
    ],
    [
      {
        "type": "mc",
        "visual": "🏀",
        "q": "Which team selected French star Victor Wembanyama with the No. 1 pick in the 2023 NBA Draft?",
        "options": [
          "San Antonio Spurs",
          "Charlotte Hornets",
          "Houston Rockets",
          "Detroit Pistons"
        ],
        "a": 0,
        "explain": "The San Antonio Spurs took Victor Wembanyama first overall in the 2023 NBA Draft (June 22, 2023). The Hornets picked second, the Rockets fourth and the Pistons fifth."
      },
      {
        "type": "reveal",
        "visual": "🏈",
        "prompt": "Name this football star.",
        "clues": [
          "He was the 10th overall pick in the 2017 NFL draft out of Texas Tech, where he led the nation in passing yards as a junior.",
          "He was named Super Bowl MVP after winning Super Bowl LIV, becoming the youngest quarterback to earn that honor.",
          "A Kansas City Chiefs quarterback who also won Super Bowls in February 2023 and February 2024."
        ],
        "answer": "Patrick Mahomes",
        "accept": [
          "Patrick Mahomes",
          "Mahomes",
          "Patrick",
          "Patrick Mahomes II",
          "Patrick Mahome",
          "Patrick Mahommes",
          "Patrick Mahomez",
          "Patrik Mahomes",
          "Mahommes",
          "Mahomes Patrick"
        ],
        "exactOnly": [
          "Patrick"
        ],
        "hint": {
          "en": "Hint: the Kansas City Chiefs quarterback.",
          "es": "Pista: el mariscal de campo de los Kansas City Chiefs."
        },
        "explain": "Mahomes was picked 10th overall in 2017 (Texas Tech, Sammy Baugh Trophy as a junior), won Super Bowl LIV and its MVP award, and led the Chiefs to Super Bowl wins in Feb 2023 and Feb 2024."
      },
      {
        "type": "order",
        "kind": "team-path",
        "visual": "🏅",
        "q": "Put these Summer Olympics host cities in order, earliest Games first.",
        "items": [
          "Los Angeles",
          "Barcelona",
          "Sydney",
          "Beijing",
          "Rio"
        ],
        "hint": {
          "en": "Drag the host cities into order, earliest Games at the top.",
          "es": "Arrastra las ciudades anfitrionas en orden, los Juegos más antiguos arriba."
        },
        "explain": "Los Angeles (1984), Barcelona (1992), Sydney (2000), Beijing (2008), Rio (2016)."
      }
    ],
    [
      {
        "visual": "🏒",
        "type": "pair",
        "prompt": {
          "en": "Over or Under? Pick the true side.",
          "es": "¿Más de o menos de? Elige la verdadera."
        },
        "rounds": [
          {
            "left": {
              "en": "The Montreal Canadiens have won OVER 20 Stanley Cups",
              "es": "Los Montreal Canadiens han ganado MÁS DE 20 Copas Stanley"
            },
            "right": {
              "en": "The Montreal Canadiens have won UNDER 20 Stanley Cups",
              "es": "Los Montreal Canadiens han ganado MENOS DE 20 Copas Stanley"
            },
            "correct": "left",
            "note": {
              "en": "Montreal has won 24 Cups, the most of any franchise.",
              "es": "Montreal ha ganado 24 Copas, más que cualquier otra franquicia."
            }
          },
          {
            "left": {
              "en": "Wayne Gretzky scored OVER 800 career NHL goals",
              "es": "Wayne Gretzky anotó MÁS DE 800 goles en su carrera en la NHL"
            },
            "right": {
              "en": "Wayne Gretzky scored UNDER 800 career NHL goals",
              "es": "Wayne Gretzky anotó MENOS DE 800 goles en su carrera en la NHL"
            },
            "correct": "left",
            "note": {
              "en": "Gretzky scored 894 goals.",
              "es": "Gretzky anotó 894 goles."
            }
          },
          {
            "left": {
              "en": "The Detroit Red Wings have won OVER 12 Stanley Cups",
              "es": "Los Detroit Red Wings han ganado MÁS DE 12 Copas Stanley"
            },
            "right": {
              "en": "The Detroit Red Wings have won UNDER 12 Stanley Cups",
              "es": "Los Detroit Red Wings han ganado MENOS DE 12 Copas Stanley"
            },
            "correct": "right",
            "note": {
              "en": "Detroit has won 11 Cups.",
              "es": "Detroit ha ganado 11 Copas."
            }
          },
          {
            "left": {
              "en": "Mario Lemieux scored OVER 700 career NHL goals",
              "es": "Mario Lemieux anotó MÁS DE 700 goles en su carrera en la NHL"
            },
            "right": {
              "en": "Mario Lemieux scored UNDER 700 career NHL goals",
              "es": "Mario Lemieux anotó MENOS DE 700 goles en su carrera en la NHL"
            },
            "correct": "right",
            "note": {
              "en": "Lemieux retired with 690 goals.",
              "es": "Lemieux se retiró con 690 goles."
            }
          },
          {
            "left": {
              "en": "Wayne Gretzky had OVER 200 points in 1985-86",
              "es": "Wayne Gretzky tuvo MÁS DE 200 puntos en 1985-86"
            },
            "right": {
              "en": "Wayne Gretzky had UNDER 200 points in 1985-86",
              "es": "Wayne Gretzky tuvo MENOS DE 200 puntos en 1985-86"
            },
            "correct": "left",
            "note": {
              "en": "Gretzky set the single-season record with 215 points.",
              "es": "Gretzky impuso el récord de una temporada con 215 puntos."
            }
          }
        ],
        "explain": "All figures for retired players or franchise history; Red Wings count verified at source."
      },
      {
        "type": "reveal",
        "visual": "🏒",
        "prompt": "Name this hockey star.",
        "clues": [
          "Born in Moscow, he was the first overall pick in the 2004 NHL Draft.",
          "He won the Stanley Cup and the Conn Smythe Trophy with the Washington Capitals in 2018.",
          "In April 2025 he passed Wayne Gretzky's all-time NHL career record of 894 goals."
        ],
        "answer": "Alex Ovechkin",
        "accept": [
          "Alex Ovechkin",
          "Alexander Ovechkin",
          "Ovechkin",
          "Alex",
          "Alexander",
          "Ovi",
          "Alex Ovechkine",
          "Alexander Ovechkine",
          "Alex Ovetchkin",
          "Alex Ovechkn",
          "Alex Ovechkinn",
          "Aleksandr Ovechkin",
          "Ovechkin Alex"
        ],
        "exactOnly": [
          "Alex",
          "Alexander",
          "Ovi"
        ],
        "hint": {
          "en": "Hint: the Washington Capitals' goal-scoring star.",
          "es": "Pista: la estrella goleadora de los Washington Capitals."
        },
        "explain": "Alex Ovechkin was the first overall pick in 2004, won the 2018 Stanley Cup and Conn Smythe Trophy with the Capitals, and passed Wayne Gretzky's career goals record in April 2025."
      },
      {
        "type": "mc",
        "visual": "🏒",
        "q": "What is the name of the machine that resurfaces the ice between periods?",
        "options": [
          "Zamboni",
          "Snowcat",
          "Iceliner",
          "Glidemaster"
        ],
        "a": 0,
        "hint": {
          "en": "Hint: it is named after the man who invented it in 1949.",
          "es": "Pista: lleva el nombre del hombre que la inventó en 1949."
        },
        "explain": "The Zamboni, invented by Frank Zamboni in 1949, is the machine that cleans and resurfaces the ice at rinks. Snowcat is a snow-grooming vehicle, and Iceliner and Glidemaster are invented names, not ice-resurfacer brands."
      }
    ],
    [
      {
        "type": "mc",
        "q": "Which sweet treat, served with cream, is a famous tradition at the Wimbledon tennis tournament?",
        "options": [
          "Strawberries",
          "Raspberries",
          "Blueberries",
          "Cherries"
        ],
        "a": 0,
        "difficulty": "easy",
        "hint": {
          "en": "Hint: it is red, sweet, and fans eat it with cream while watching on the grass courts.",
          "es": "Pista: es roja, dulce y los aficionados la comen con crema mientras ven los partidos en las canchas de césped."
        },
        "explain": "Strawberries and cream is the classic Wimbledon snack; fans eat tens of thousands of portions each year."
      },
      {
        "type": "mc",
        "q": "Which tennis star won the 2022 US Open at age 19 and became the youngest man ever ranked world No. 1?",
        "options": [
          "Daniil Medvedev",
          "Stefanos Tsitsipas",
          "Carlos Alcaraz",
          "Alexander Zverev"
        ],
        "a": 2,
        "difficulty": "easy",
        "explain": "Carlos Alcaraz of Spain won the 2022 US Open at 19 and became the youngest man ever to be ranked world No. 1 (September 2022).",
        "es": {
          "q": "¿Qué estrella del tenis ganó el US Open de 2022 a los 19 años y se convirtió en el hombre más joven en ser número 1 del mundo?",
          "options": [
            "Daniil Medvedev",
            "Stefanos Tsitsipas",
            "Carlos Alcaraz",
            "Alexander Zverev"
          ],
          "explain": "Carlos Alcaraz, de España, ganó el US Open de 2022 a los 19 años y se convirtió en el hombre más joven en llegar al número 1 del mundo (septiembre de 2022)."
        }
      },
      {
        "type": "match",
        "kind": "match-records",
        "q": "Match each tennis star to the country they play or played for.",
        "left": [
          "Maria Sharapova",
          "Andy Murray",
          "Jannik Sinner",
          "Ash Barty"
        ],
        "right": [
          "Italy",
          "Russia",
          "Australia",
          "Great Britain"
        ],
        "pairs": [
          1,
          3,
          0,
          2
        ],
        "difficulty": "medium",
        "explain": "Sharapova: Russia. Murray: Great Britain. Sinner: Italy. Barty: Australia.",
        "hint": {
          "en": "Tap a tennis star, then the country she or he plays or played for, to pair them.",
          "es": "Toca a una estrella del tenis y luego el país al que representa o representó para emparejarlos."
        }
      }
    ],
    [
      {
        "type": "pair",
        "prompt": {
          "en": "Which came first?",
          "es": "¿Cuál ocurrió primero?"
        },
        "rounds": [
          {
            "left": {
              "en": "Kathrine Switzer runs the Boston Marathon as an official entrant",
              "es": "Kathrine Switzer corre el Maratón de Boston como participante oficial"
            },
            "right": {
              "en": "Title IX becomes law",
              "es": "El Título IX se convierte en ley"
            },
            "correct": "left",
            "note": "Switzer: 1967. Title IX: 1972."
          },
          {
            "left": {
              "en": "Women's soccer is first played at the Olympics",
              "es": "El fútbol femenino se juega por primera vez en los Juegos Olímpicos"
            },
            "right": {
              "en": "The women's marathon is first run at the Olympics",
              "es": "El maratón femenino se corre por primera vez en los Juegos Olímpicos"
            },
            "correct": "right",
            "note": "Women's Olympic marathon: 1984. Women's Olympic soccer: 1996."
          },
          {
            "left": {
              "en": "The WNBA plays its first season",
              "es": "La WNBA juega su primera temporada"
            },
            "right": {
              "en": "The NWSL plays its first season",
              "es": "La NWSL juega su primera temporada"
            },
            "correct": "left",
            "note": "WNBA: 1997. NWSL: 2013."
          },
          {
            "left": {
              "en": "Women's boxing debuts at the Summer Olympics",
              "es": "El boxeo femenino debuta en los Juegos Olímpicos de Verano"
            },
            "right": {
              "en": "Women's ice hockey debuts at the Winter Olympics",
              "es": "El hockey sobre hielo femenino debuta en los Juegos Olímpicos de Invierno"
            },
            "correct": "right",
            "note": "Women's Olympic hockey: 1998. Women's Olympic boxing: 2012."
          },
          {
            "left": {
              "en": "Women's pole vault debuts at the Olympics",
              "es": "El salto con pértiga femenino debuta en los Juegos Olímpicos"
            },
            "right": {
              "en": "Women's ski jumping debuts at the Olympics",
              "es": "El salto de esquí femenino debuta en los Juegos Olímpicos"
            },
            "correct": "left",
            "note": "Women's Olympic pole vault: 2000. Women's Olympic ski jumping: 2014."
          }
        ],
        "explain": "Women's-sports milestones, one year each."
      },
      {
        "type": "reveal",
        "prompt": "Name this racing driver.",
        "clues": [
          "In 2005 she became the first woman to lead laps at the Indianapolis 500 and finished fourth as a rookie.",
          "In 2008 she won the Indy Japan 300, the first woman to win an IndyCar Series race.",
          "In 2013 she became the first woman to win the pole for the NASCAR Cup Series' Daytona 500."
        ],
        "answer": "Danica Patrick",
        "accept": [
          "Danica Patrick",
          "Patrick",
          "Danica",
          "Danika Patrick",
          "Danica Patrik",
          "Danika Patrik",
          "Danica Sue Patrick"
        ],
        "explain": "Patrick led laps and finished 4th at the 2005 Indy 500, won the 2008 Indy Japan 300, and won the pole for the 2013 Daytona 500.",
        "exactOnly": [
          "Danica"
        ]
      },
      {
        "type": "order",
        "kind": "team-path",
        "q": "Put these athletes in order of when each won her first Olympic gold medal, earliest first.",
        "items": [
          "Mary Lou Retton",
          "Katie Ledecky",
          "Mikaela Shiffrin",
          "Simone Biles"
        ],
        "explain": "Retton 1984 (Los Angeles, all-around), Ledecky 2012 (London, 800 m freestyle), Shiffrin 2014 (Sochi, slalom), Biles 2016 (Rio).",
        "hint": {
          "en": "Drag the athletes into order by each one's first Olympic gold medal, earliest at the top.",
          "es": "Arrastra a las atletas en orden según su primera medalla de oro olímpica, la más antigua arriba."
        }
      }
    ],
    [
      {
        "type": "mc",
        "q": "In casual golf, what is a \"mulligan\"?",
        "options": [
          "A free do-over of a bad shot",
          "A hole in one on a par 3",
          "A shot played out of a sand trap",
          "A tie after 18 holes"
        ],
        "a": 0,
        "explain": "A mulligan is an informal second chance to replay a stroke; it is not allowed under the formal rules of golf."
      },
      {
        "type": "reveal",
        "prompt": "Name this football star.",
        "clues": [
          "He played linebacker at the University of Miami before the Ravens picked him in the first round of the 1996 NFL draft.",
          "He spent all 17 NFL seasons with the Ravens, made 13 Pro Bowls, and was 2000 Defensive Player of the Year and Super Bowl XXXV MVP.",
          "Widely considered the greatest middle linebacker in NFL history, he entered the Pro Football Hall of Fame in 2018."
        ],
        "answer": "Ray Lewis",
        "accept": [
          "Ray Lewis",
          "Ray",
          "Lewis",
          "Raymond Lewis",
          "Ray Louis",
          "Ray Lewiss",
          "Ray Luis",
          "Rey Lewis",
          "Ray Lewes"
        ],
        "explain": "Ray Lewis played all 17 NFL seasons for the Ravens, was Defensive Player of the Year and Super Bowl XXXV MVP in the 2000 season, won a second Super Bowl in his final game (2013), and was voted into the Pro Football Hall of Fame in 2018.",
        "exactOnly": [
          "Ray",
          "Lewis"
        ],
        "es": {
          "prompt": "Identifica a esta estrella del fútbol americano.",
          "clues": [
            "Jugó de linebacker en la Universidad de Miami antes de que los Ravens lo eligieran en la primera ronda del draft de la NFL de 1996.",
            "Pasó sus 17 temporadas en la NFL con los Ravens, fue 13 veces al Pro Bowl y en 2000 fue Jugador Defensivo del Año y MVP del Super Bowl XXXV.",
            "Considerado el mejor linebacker central en la historia de la NFL, entró al Salón de la Fama del Fútbol Americano Profesional en 2018."
          ],
          "explain": "Ray Lewis jugó las 17 temporadas de su carrera en la NFL con los Ravens, fue Jugador Defensivo del Año y MVP del Super Bowl XXXV en la temporada 2000, ganó un segundo Super Bowl en su último partido (2013) y fue elegido para el Salón de la Fama del Fútbol Americano Profesional en 2018."
        }
      },
      {
        "type": "order",
        "kind": "team-path",
        "q": "Put these quarterbacks in order of when each first won a Super Bowl, earliest first.",
        "items": [
          "Troy Aikman",
          "Kurt Warner",
          "Drew Brees",
          "Russell Wilson"
        ],
        "explain": "Aikman: Super Bowl XXVII (Jan 1993, Cowboys). Warner: Super Bowl XXXIV (Jan 2000, Rams). Brees: Super Bowl XLIV (Feb 2010, Saints). Wilson: Super Bowl XLVIII (Feb 2014, Seahawks).",
        "hint": {
          "en": "Drag the quarterbacks into order by their first Super Bowl win, earliest at the top.",
          "es": "Arrastra a los mariscales de campo en orden según su primer Super Bowl ganado, el más antiguo arriba."
        }
      }
    ],
    [
      {
        "type": "pair",
        "prompt": {
          "en": "Which came first?",
          "es": "¿Cuál ocurrió primero?"
        },
        "rounds": [
          {
            "left": {
              "en": "Snowboarding debuts at the Winter Olympics",
              "es": "El snowboard debuta en los Juegos Olímpicos de Invierno"
            },
            "right": {
              "en": "Skateboarding debuts at the Summer Olympics",
              "es": "El skateboarding debuta en los Juegos Olímpicos de Verano"
            },
            "correct": "left",
            "note": "Snowboarding: 1998 (Nagano). Skateboarding: the 2020 Games (Tokyo, held in 2021)."
          },
          {
            "left": {
              "en": "Triathlon debuts at the Summer Olympics",
              "es": "El triatlón debuta en los Juegos Olímpicos de Verano"
            },
            "right": {
              "en": "Beach volleyball becomes an official Olympic sport",
              "es": "El voleibol de playa se convierte en deporte olímpico oficial"
            },
            "correct": "right",
            "note": "Beach volleyball: 1996. Triathlon: 2000."
          },
          {
            "left": {
              "en": "Breaking (breakdancing) debuts at the Olympics",
              "es": "El breaking (breakdance) debuta en los Juegos Olímpicos"
            },
            "right": {
              "en": "Surfing debuts at the Olympics",
              "es": "El surf debuta en los Juegos Olímpicos"
            },
            "correct": "right",
            "note": "Surfing: the 2020 Games (held in 2021). Breaking: 2024."
          },
          {
            "left": {
              "en": "Eddie the Eagle ski jumps at the Calgary Winter Olympics",
              "es": "Eddie the Eagle salta en esquí en los Juegos Olímpicos de Invierno de Calgary"
            },
            "right": {
              "en": "The Dream Team plays its first Olympics",
              "es": "El Dream Team juega sus primeros Juegos Olímpicos"
            },
            "correct": "left",
            "note": "Eddie the Eagle: 1988. Dream Team: 1992."
          },
          {
            "left": {
              "en": "Golf returns to the Olympics after 112 years",
              "es": "El golf regresa a los Juegos Olímpicos después de 112 años"
            },
            "right": {
              "en": "Tennis returns to the Olympics as a full medal sport",
              "es": "El tenis regresa a los Juegos Olímpicos como deporte con medallas"
            },
            "correct": "right",
            "note": "Tennis returned in 1988. Golf returned in 2016."
          }
        ],
        "explain": "Olympic firsts and comebacks, one year each."
      },
      {
        "type": "mc",
        "q": "Which city hosted the 2012 Summer Olympics, where the opening ceremony featured James Bond escorting the Queen?",
        "options": [
          "Glasgow",
          "London",
          "Munich",
          "Liverpool"
        ],
        "a": 1,
        "explain": "London hosted the 2012 Summer Olympics. The opening ceremony included a film sketch of Daniel Craig as James Bond escorting Queen Elizabeth II.",
        "es": {
          "q": "¿Qué ciudad fue sede de los Juegos Olímpicos de Verano de 2012, en cuya ceremonia de apertura James Bond escoltó a la Reina?",
          "options": [
            "Glasgow",
            "Londres",
            "Múnich",
            "Liverpool"
          ],
          "explain": "Londres fue sede de los Juegos Olímpicos de Verano de 2012. La ceremonia de apertura incluyó un sketch en video con Daniel Craig como James Bond escoltando a la reina Isabel II."
        }
      },
      {
        "type": "match",
        "kind": "match-records",
        "q": "Match each Olympic great to her or his sport.",
        "left": [
          "Lindsey Vonn",
          "Apolo Ohno",
          "Kristi Yamaguchi",
          "Allyson Felix"
        ],
        "right": [
          "Track and field",
          "Figure skating",
          "Alpine skiing",
          "Speed skating"
        ],
        "pairs": [
          2,
          3,
          1,
          0
        ],
        "explain": "Vonn: alpine skiing (2010 downhill gold). Ohno: short-track speed skating (eight medals). Yamaguchi: figure skating (1992 gold). Felix: track and field (sprints).",
        "hint": {
          "en": "Tap an Olympic great, then the sport, to pair them.",
          "es": "Toca a una leyenda olímpica y luego el deporte para emparejarlos."
        }
      }
    ],
    [
      {
        "type": "mc",
        "q": "In the hit TV show \"Ted Lasso,\" an American football coach is hired to coach which sport in England?",
        "options": [
          "Soccer",
          "Rugby",
          "Cricket",
          "Ice hockey"
        ],
        "a": 0,
        "explain": "Ted Lasso coaches A.F.C. Richmond, an English soccer (football) club."
      },
      {
        "type": "reveal",
        "prompt": "Name this NBA star.",
        "clues": [
          "He was the second overall pick in the 2007 NBA draft after one season at Texas.",
          "He won NBA Finals MVP in both 2017 and 2018 with the Golden State Warriors.",
          "He won the 2014 NBA MVP award and has four Olympic gold medals with Team USA."
        ],
        "answer": "Kevin Durant",
        "accept": [
          "Kevin Durant",
          "Durant",
          "Kevin",
          "Kevin Wayne Durant",
          "Kevin Durrant",
          "Kevin Durent",
          "Durrant",
          "KD"
        ],
        "explain": "Durant went No. 2 in 2007, won Finals MVP in 2017 and 2018 with Golden State, won the 2014 MVP award, and has four Olympic golds (2012, 2016, 2020, 2024).",
        "exactOnly": [
          "Kevin",
          "KD"
        ]
      },
      {
        "type": "order",
        "kind": "team-path",
        "q": "Put the three Triple Crown horse races in the order they are run each spring.",
        "items": [
          "Kentucky Derby",
          "Preakness Stakes",
          "Belmont Stakes"
        ],
        "explain": "The Kentucky Derby is run first, then the Preakness Stakes, then the Belmont Stakes.",
        "hint": {
          "en": "Drag the races into the order they are run, first race at the top.",
          "es": "Arrastra las carreras en el orden en que se corren, la primera arriba."
        }
      }
    ],
    [
      {
        "type": "text",
        "q": "Which former NFL tight end won four Super Bowls, three with the Patriots and one with the Buccaneers?",
        "answers": [
          "rob gronkowski",
          "gronkowski",
          "gronk"
        ],
        "explain": "Rob \"Gronk\" Gronkowski won Super Bowls XLIX, LI and LIII with the New England Patriots and Super Bowl LV with the Tampa Bay Buccaneers.",
        "aliases": [
          "robert gronkowski",
          "rob gronkowsky",
          "gronkowsky",
          "rob gronkowsi",
          "rob gronkoski",
          "gronkowski rob"
        ],
        "wrong": [
          "tony gonzalez",
          "jason witten"
        ],
        "given": [
          "rob"
        ],
        "givenNote": "exact-match only (PR61 `given`): first name, no typo tolerance"
      },
      {
        "type": "reveal",
        "prompt": "Name this football star.",
        "clues": [
          "He spent all 15 seasons of his NFL career with one New York team and won a Super Bowl in his final season.",
          "He was inducted into the Pro Football Hall of Fame in 2014 as one of the great pass rushers.",
          "After football he became a TV star, co-hosting ABC's Good Morning America."
        ],
        "answer": "Michael Strahan",
        "accept": [
          "Michael Strahan",
          "Strahan",
          "Michael",
          "Mike Strahan",
          "Mike",
          "Michael Strahn",
          "Michael Strahaan",
          "Strahn",
          "Micheal Strahan"
        ],
        "explain": "Michael Strahan played 15 NFL seasons for the New York Giants, won Super Bowl XLII in February 2008, entered the Pro Football Hall of Fame in 2014, and later co-hosted Good Morning America and Live! with Kelly and Michael.",
        "exactOnly": [
          "Michael",
          "Mike"
        ],
        "es": {
          "prompt": "Identifica a esta estrella del fútbol americano.",
          "clues": [
            "Pasó las 15 temporadas de su carrera en la NFL con un equipo de Nueva York y ganó un Super Bowl en su última temporada.",
            "Fue incluido en el Salón de la Fama del Fútbol Americano Profesional en 2014 como uno de los grandes especialistas en presionar al mariscal de campo.",
            "Después de retirarse se convirtió en estrella de la televisión y copresentó Good Morning America, de ABC."
          ],
          "explain": "Michael Strahan jugó 15 temporadas en la NFL con los New York Giants, ganó el Super Bowl XLII en febrero de 2008, entró al Salón de la Fama del Fútbol Americano Profesional en 2014 y más tarde copresentó Good Morning America y Live! with Kelly and Michael."
        }
      },
      {
        "type": "bracket",
        "round": "2014 FIFA World Cup semifinal (July 8, 2014)",
        "q": "Host Brazil faced Germany. Which team won, 7-1?",
        "matchup": [
          "Germany",
          "Brazil"
        ],
        "a": 0,
        "explain": "Germany beat host Brazil 7-1 in the 2014 World Cup semifinal in Belo Horizonte, then won the final 1-0 over Argentina."
      }
    ],
    [
      {
        "type": "pair",
        "prompt": {
          "en": "Over or Under? Pick the true side.",
          "es": "¿Más de o menos de? Elige la verdadera."
        },
        "rounds": [
          {
            "left": {
              "en": "Nick Saban won OVER 6 national titles as a head coach",
              "es": "Nick Saban ganó MÁS DE 6 campeonatos nacionales como entrenador en jefe"
            },
            "right": {
              "en": "Nick Saban won UNDER 6 national titles as a head coach",
              "es": "Nick Saban ganó MENOS DE 6 campeonatos nacionales como entrenador en jefe"
            },
            "correct": "left",
            "note": "Saban won seven claimed national titles (one at LSU, six at Alabama)."
          },
          {
            "left": {
              "en": "Michigan Stadium holds OVER 120,000 fans",
              "es": "El Michigan Stadium tiene capacidad para MÁS DE 120,000 aficionados"
            },
            "right": {
              "en": "Michigan Stadium holds UNDER 120,000 fans",
              "es": "El Michigan Stadium tiene capacidad para MENOS DE 120,000 aficionados"
            },
            "correct": "right",
            "note": "Official capacity is 107,601."
          },
          {
            "left": {
              "en": "Archie Griffin won OVER 1 Heisman Trophy",
              "es": "Archie Griffin ganó MÁS DE 1 Trofeo Heisman"
            },
            "right": {
              "en": "Archie Griffin won exactly 1 Heisman Trophy",
              "es": "Archie Griffin ganó exactamente 1 Trofeo Heisman"
            },
            "correct": "left",
            "note": "Griffin won two (1974, 1975), the only player to win it twice."
          },
          {
            "left": {
              "en": "Bear Bryant won OVER 6 national titles at Alabama",
              "es": "Bear Bryant ganó MÁS DE 6 campeonatos nacionales con Alabama"
            },
            "right": {
              "en": "Bear Bryant won 6 or fewer national titles at Alabama",
              "es": "Bear Bryant ganó 6 o menos campeonatos nacionales con Alabama"
            },
            "correct": "right",
            "note": "Bryant won six national championships."
          },
          {
            "left": {
              "en": "The Army-Navy Game has been played OVER 120 times",
              "es": "El juego Army-Navy se ha jugado MÁS DE 120 veces"
            },
            "right": {
              "en": "The Army-Navy Game has been played UNDER 120 times",
              "es": "El juego Army-Navy se ha jugado MENOS DE 120 veces"
            },
            "correct": "left",
            "note": "Through the 2025 meeting the series stood 64-55-7 (126 games)."
          }
        ],
        "explain": "Retired coaches and players, venue capacity."
      },
      {
        "type": "reveal",
        "prompt": "Name this college football legend.",
        "clues": [
          "A home-schooled Florida quarterback, he was a first-round pick (25th overall) of the Denver Broncos in the 2010 NFL draft.",
          "He won two national titles at Florida (2006 and 2008).",
          "In 2007 he became the first underclassman to win the Heisman Trophy."
        ],
        "answer": "Tim Tebow",
        "accept": [
          "Tim Tebow",
          "Tebow",
          "Tim",
          "Timothy Tebow",
          "Timmy Tebow",
          "Tim Tebo",
          "Tebo"
        ],
        "explain": "Tebow won the 2007 Heisman Trophy (first underclassman to do so), two BCS titles at Florida (2006, 2008), and was the 25th overall pick of the 2010 NFL draft by the Denver Broncos.",
        "exactOnly": [
          "Tim"
        ]
      },
      {
        "type": "order",
        "kind": "team-path",
        "q": "Put these Heisman Trophy winners in order, earliest first.",
        "items": [
          "Cam Newton",
          "Johnny Manziel",
          "Derrick Henry",
          "Lamar Jackson"
        ],
        "explain": "Newton 2010 (Auburn), Manziel 2012 (Texas A&M), Henry 2015 (Alabama), Jackson 2016 (Louisville).",
        "hint": {
          "en": "Drag the Heisman winners into order, earliest win at the top.",
          "es": "Arrastra a los ganadores del Heisman en orden, el primero arriba."
        }
      }
    ],
    [
      {
        "type": "mc",
        "q": "What is the popular name for the foot races that many towns hold on Thanksgiving morning?",
        "options": [
          "Turkey Trot",
          "Jingle Bell Run",
          "Firecracker 5K",
          "Valentine's Dash"
        ],
        "a": 0,
        "explain": "Turkey trots are footraces, usually long-distance, held on or around Thanksgiving Day in the United States."
      },
      {
        "type": "reveal",
        "prompt": "Name this football icon.",
        "clues": [
          "He won Super Bowl XI as head coach of the Oakland Raiders.",
          "On Thanksgiving broadcasts he handed out turkey drumsticks to winners and drew plays with a telestrator.",
          "The long-running EA football video game series carries his name."
        ],
        "answer": "John Madden",
        "accept": [
          "John Madden",
          "Madden",
          "John",
          "John Earl Madden",
          "Jon Madden",
          "Maden"
        ],
        "explain": "Madden won Super Bowl XI with the Raiders, became a legendary broadcaster, and lent his name to the Madden NFL video games.",
        "exactOnly": [
          "John"
        ]
      },
      {
        "type": "order",
        "kind": "team-path",
        "q": "Put these sports stars in order of birth year, oldest first.",
        "items": [
          "Scottie Pippen",
          "Floyd Mayweather",
          "Alex Morgan",
          "Kylian Mbappé"
        ],
        "explain": "Pippen was born in 1965, Mayweather in 1977, Morgan in 1989 and Mbappé in 1998.",
        "hint": {
          "en": "Drag the stars into order by birth year, oldest at the top.",
          "es": "Arrastra a las estrellas en orden por año de nacimiento, la más veterana arriba."
        },
        "es": {
          "q": "Ordena a estas estrellas del deporte por año de nacimiento, de la más veterana a la más joven.",
          "items": [
            "Scottie Pippen",
            "Floyd Mayweather",
            "Alex Morgan",
            "Kylian Mbappé"
          ],
          "explain": "Pippen nació en 1965, Mayweather en 1977, Morgan en 1989 y Mbappé en 1998."
        }
      }
    ],
    [
      {
        "type": "pair",
        "prompt": {
          "en": "Which came first?",
          "es": "¿Cuál ocurrió primero?"
        },
        "rounds": [
          {
            "left": {
              "en": "Evel Knievel tries to jump a canyon on a rocket-powered motorcycle",
              "es": "Evel Knievel intenta saltar un cañón en una motocicleta impulsada por cohete"
            },
            "right": {
              "en": "Luka Dončić is traded in a shock NBA blockbuster deal",
              "es": "Luka Dončić es traspasado en un sorpresivo cambio bomba de la NBA"
            },
            "correct": "left",
            "note": "Knievel's Snake River Canyon jump: 1974. Dončić trade: 2025."
          },
          {
            "left": {
              "en": "Ronda Rousey becomes the UFC's first women's champion",
              "es": "Ronda Rousey se convierte en la primera campeona femenina de la UFC"
            },
            "right": {
              "en": "Doug Flutie throws his famous last-second 'Hail Mary' touchdown pass",
              "es": "Doug Flutie lanza su famoso pase de touchdown 'Hail Mary' en el último segundo"
            },
            "correct": "right",
            "note": "Flutie's Hail Mary: 1984. Rousey: 2012."
          },
          {
            "left": {
              "en": "Ronaldinho wins the Ballon d'Or",
              "es": "Ronaldinho gana el Balón de Oro"
            },
            "right": {
              "en": "Erling Haaland breaks the Premier League single-season scoring record",
              "es": "Erling Haaland rompe el récord de goles en una sola temporada de la Premier League"
            },
            "correct": "left",
            "note": {
              "en": "Ronaldinho: 2005. Haaland: record broken May 2023.",
              "es": "Ronaldinho: 2005. Haaland: récord roto en mayo de 2023."
            }
          },
          {
            "left": {
              "en": "Neymar makes his world-record €222 million transfer",
              "es": "Neymar protagoniza su fichaje récord mundial de 222 millones de euros"
            },
            "right": {
              "en": "Sugar Ray Leonard upsets 'Marvelous' Marvin Hagler",
              "es": "Sugar Ray Leonard vence por sorpresa a 'Marvelous' Marvin Hagler"
            },
            "correct": "right",
            "note": "Leonard vs. Hagler: 1987. Neymar: 2017."
          },
          {
            "left": {
              "en": "Jeremy Lin's 'Linsanity' takes over the NBA",
              "es": "La 'Linsanity' de Jeremy Lin se apodera de la NBA"
            },
            "right": {
              "en": "Max Verstappen wins his first F1 world title",
              "es": "Max Verstappen gana su primer campeonato mundial de F1"
            },
            "correct": "left",
            "note": "Linsanity: February 2012. Verstappen: 2021."
          }
        ],
        "explain": "Big sports moments, one year each: Knievel's canyon jump 1974, Flutie's Hail Mary 1984, Leonard over Hagler 1987, Ronaldinho's Ballon d'Or 2005, Linsanity 2012, Rousey 2012, Neymar 2017, Verstappen 2021, Haaland 2023, Dončić trade 2025."
      },
      {
        "type": "mc",
        "q": "Which fast-growing paddle sport is played with a hollow plastic ball full of holes, hit over a low net?",
        "options": [
          "Racquetball",
          "Pickleball",
          "Cornhole",
          "Wiffle ball"
        ],
        "a": 1,
        "explain": "Pickleball. Players use solid paddles and a perforated plastic ball over a net about 34 inches (86 cm) high. It was invented in 1965.",
        "es": {
          "q": "¿Qué deporte de paleta, cada vez más popular, se juega con una pelota de plástico hueca llena de agujeros que se golpea por encima de una red baja?",
          "options": [
            "Ráquetbol",
            "Pickleball",
            "Cornhole",
            "Wiffle ball"
          ],
          "explain": "El pickleball. Se juega con paletas sólidas y una pelota de plástico perforada sobre una red de unos 86 cm de alto. Se inventó en 1965."
        }
      },
      {
        "type": "match",
        "kind": "match-records",
        "q": "Match each star to her or his sport.",
        "left": [
          "Megan Rapinoe",
          "Jeff Gordon",
          "Andy Roddick",
          "Manny Pacquiao"
        ],
        "right": [
          "Boxing",
          "Soccer",
          "Tennis",
          "Auto racing"
        ],
        "pairs": [
          1,
          3,
          2,
          0
        ],
        "explain": "Rapinoe: soccer (2019 Women's World Cup Golden Ball and Golden Boot). Gordon: NASCAR auto racing (four Cup Series titles). Roddick: tennis (2003 US Open champion). Pacquiao: boxing (world titles in eight weight divisions).",
        "hint": {
          "en": "Tap a star, then the sport, to pair them.",
          "es": "Toca a una estrella y luego el deporte para emparejarlos."
        }
      }
    ],
    // 2026-11-23 Notre Dame typed question. Questions 2 and 3 are unchanged.
    [
      {
        "type": "text",
        "q": "Which college football program's teams are nicknamed the 'Fighting Irish'?",
        "answers": [
          "notre dame",
          "notre-dame",
          "university of notre dame"
        ],
        "aliases": [
          "notre dame fighting irish",
          "the university of notre dame",
          "notredame",
          "notre dam",
          "notre damn",
          "notre damme",
          "norte dame",
          "notre dame university",
          "u of notre dame",
          "universidad de notre dame",
          "nd"
        ],
        "exactOnly": [
          "nd"
        ],
        "wrong": [
          "boston college",
          "penn state",
          "michigan state",
          "irish",
          "notre",
          "fighting irish",
          "the fighting irish"
        ],
        "explain": "Notre Dame. The school officially claims 11 national championships, and NBC has televised their home games since 1991."
      },
      {
        "type": "reveal",
        "prompt": "Name this college football legend.",
        "clues": [
          "A home-schooled Florida quarterback, he was a first-round pick (25th overall) of the Denver Broncos in the 2010 NFL draft.",
          "He won two national titles at Florida (2006 and 2008).",
          "In 2007 he became the first underclassman to win the Heisman Trophy."
        ],
        "answer": "Tim Tebow",
        "accept": [
          "Tim Tebow",
          "Tebow",
          "Tim",
          "Timothy Tebow",
          "Timmy Tebow",
          "Tim Tebo",
          "Tebo"
        ],
        "explain": "Tebow won the 2007 Heisman Trophy (first underclassman to do so), two BCS titles at Florida (2006, 2008), and was the 25th overall pick of the 2010 NFL draft by the Denver Broncos.",
        "exactOnly": [
          "Tim"
        ]
      },
      {
        "type": "order",
        "kind": "team-path",
        "q": "Put these Heisman Trophy winners in order, earliest first.",
        "items": [
          "Cam Newton",
          "Johnny Manziel",
          "Derrick Henry",
          "Lamar Jackson"
        ],
        "explain": "Newton 2010 (Auburn), Manziel 2012 (Texas A&M), Henry 2015 (Alabama), Jackson 2016 (Louisville).",
        "hint": {
          "en": "Drag the Heisman winners into order, earliest win at the top.",
          "es": "Arrastra a los ganadores del Heisman en orden, el primero arriba."
        }
      }
    ],
    // 2026-11-25 approved: celebrity / sports MVP (Beyoncé, Curry, Canelo).
    [
      {
        "type": "mc",
        "q": "Which superstar singer's fans call themselves the \"BeyHive\"?",
        "options": [
          "Adele",
          "Dua Lipa",
          "Beyoncé",
          "Ariana Grande"
        ],
        "a": 2,
        "explain": "Beyoncé's fan base is known as the BeyHive."
      },
      {
        "type": "text",
        "q": "Which NBA star holds the record for the most three-pointers made in a career?",
        "answers": [
          "stephen curry",
          "steph curry",
          "curry"
        ],
        "aliases": [
          "stephan curry",
          "stefan curry",
          "steven curry",
          "stephen currie",
          "steph currie",
          "stef curry",
          "steph cury",
          "stephen cury",
          "wardell stephen curry",
          "chef curry"
        ],
        "wrong": [
          "ray allen",
          "reggie miller",
          "klay thompson",
          "seth curry",
          "dell curry"
        ],
        "explain": "Stephen Curry passed Ray Allen in December 2021 to become the NBA's all-time leader in three-pointers made."
      },
      {
        "type": "reveal",
        "prompt": "Name this boxing superstar.",
        "clues": [
          "Born in Mexico in 1990, he has won world titles in four weight classes.",
          "In 2021 he became the first undisputed super middleweight champion in boxing history.",
          "His nickname comes from the Spanish for cinnamon, a nod to his red hair."
        ],
        "answer": "Canelo Álvarez",
        "accept": [
          "Canelo Álvarez",
          "Canelo Alvarez",
          "Canelo",
          "Saúl Álvarez",
          "Saul Alvarez",
          "Saúl Canelo Álvarez",
          "Saul Canelo Alvarez",
          "Alvarez",
          "Álvarez",
          "Canelo Alvares",
          "Canello Alvarez",
          "Canelo Alvarz",
          "Saul Alvares"
        ],
        "explain": "Saúl \"Canelo\" Álvarez has held world titles in four weight classes and in 2021 became the first undisputed super middleweight champion."
      }
    ],
    // 2026-11-26 approved: celebrity / sports MVP (Harden, Ramsay, Cena).
    [
      {
        "type": "mc",
        "q": "Which NBA star is famous for his huge beard and the nickname \"The Beard\"?",
        "options": [
          "James Harden",
          "Kyrie Irving",
          "Chris Paul",
          "Russell Westbrook"
        ],
        "a": 0,
        "explain": "James Harden started growing his trademark beard in 2009, and it became so famous that \"The Beard\" became his nickname."
      },
      {
        "type": "text",
        "q": "Which fiery British chef hosts Hell's Kitchen and is famous for yelling at contestants?",
        "answers": [
          "gordon ramsay",
          "ramsay"
        ],
        "aliases": [
          "gordon ramsey",
          "ramsey",
          "gordan ramsay",
          "gordon ramsy",
          "gordon ramzay",
          "chef ramsay",
          "chef gordon ramsay",
          "gordon james ramsay"
        ],
        "wrong": [
          "jamie oliver",
          "wolfgang puck",
          "bobby flay",
          "guy fieri"
        ],
        "explain": "Gordon Ramsay has hosted Hell's Kitchen and MasterChef and is known for his fiery temper in the kitchen."
      },
      {
        "type": "reveal",
        "prompt": "Name this wrestling and movie star.",
        "clues": [
          "He became one of WWE's biggest stars in the 2000s and 2010s.",
          "He has granted more Make-A-Wish wishes than any other celebrity.",
          "His catchphrase is \"You can't see me!\", and he played Peacemaker on TV."
        ],
        "answer": "John Cena",
        "accept": [
          "John Cena",
          "Cena",
          "John Felix Anthony Cena",
          "Jon Cena",
          "John Sena",
          "John Cenna",
          "Jhon Cena"
        ],
        "explain": "John Cena is a WWE legend, the record holder for Make-A-Wish wishes granted, and the star of the TV series Peacemaker."
      }
    ],
    // 2026-11-27 approved: celebrity / sports MVP (Lady Gaga, Caitlin Clark, McGregor).
    [
      {
        "type": "mc",
        "q": "Which pop star calls her fans her \"Little Monsters\"?",
        "options": [
          "Billie Eilish",
          "Lady Gaga",
          "Selena Gomez",
          "Harry Styles"
        ],
        "a": 1,
        "explain": "Lady Gaga calls her fans \"Little Monsters\", and they call her \"Mother Monster\"."
      },
      {
        "type": "text",
        "q": "Which Iowa star became NCAA Division I basketball's all-time leading scorer in 2024?",
        "answers": [
          "caitlin clark",
          "clark"
        ],
        "aliases": [
          "caitlyn clark",
          "katelyn clark",
          "kaitlin clark",
          "kaitlyn clark",
          "caitlin clarke",
          "caitlyn clarke",
          "catlin clark",
          "caitlin clerk",
          "katie clark",
          "kaitlin clarke",
          "caitlin elizabeth clark",
          "clarke"
        ],
        "wrong": [
          "angel reese",
          "paige bueckers",
          "aja wilson",
          "sabrina ionescu"
        ],
        "noFirstName": true,
        "explain": "Caitlin Clark passed Pete Maravich in March 2024 to become NCAA Division I's all-time leading scorer."
      },
      {
        "type": "reveal",
        "prompt": "Name this combat-sports superstar.",
        "clues": [
          "He is an Irish mixed-martial-arts star who became one of the world's biggest combat-sports celebrities.",
          "He held titles in two weight classes at the same time and became the biggest pay-per-view star in MMA history.",
          "His nickname is \"The Notorious.\""
        ],
        "answer": "Conor McGregor",
        "accept": [
          "Conor McGregor",
          "Connor McGregor",
          "Conor MacGregor",
          "Connor MacGregor",
          "McGregor",
          "MacGregor",
          "Conor McGreggor",
          "Connor McGreggor",
          "Conor McGregar",
          "Conner McGregor",
          "Conor McGregory"
        ],
        "noFirstName": true,
        "explain": "Conor McGregor, nicknamed \"The Notorious,\" held titles in two weight classes at the same time and became the biggest pay-per-view star in MMA history."
      }
    ],
    // 2026-11-28 approved: celebrity / sports MVP (Naomi Osaka, Kim Kardashian, Tyreek Hill).
    [
      {
        "type": "mc",
        "q": "Which tennis star, born in Japan, has won four Grand Slam singles titles and lit the Olympic cauldron at the Tokyo Games?",
        "options": [
          "Naomi Osaka",
          "Emma Raducanu",
          "Iga Świątek",
          "Bianca Andreescu"
        ],
        "a": 0,
        "explain": "Naomi Osaka won the US Open in 2018 and 2020 and the Australian Open in 2019 and 2021, and lit the Olympic cauldron at the Tokyo 2020 Games, held in 2021."
      },
      {
        "type": "text",
        "kind": "reality",
        "q": "Which reality TV star, famous from Keeping Up with the Kardashians, co-founded the clothing brand SKIMS?",
        "answers": [
          "kim kardashian",
          "kim kardashian west"
        ],
        "aliases": [
          "kim kardashain",
          "kim kardasian",
          "kim kardashan",
          "kim kardashien",
          "kim kardashion",
          "kimberly kardashian",
          "kim k",
          "kim"
        ],
        "exactOnly": [
          "kim k",
          "kim"
        ],
        "wrong": [
          "khloe kardashian",
          "kourtney kardashian",
          "kylie jenner",
          "kendall jenner",
          "paris hilton",
          "kardashian"
        ],
        "explain": "Kim Kardashian rose to fame on Keeping Up with the Kardashians (2007-2021) and co-founded SKIMS."
      },
      {
        "type": "reveal",
        "prompt": "Name this football star.",
        "clues": [
          "He is an American professional football wide receiver, known for rare straight-line speed.",
          "He has been named a first-team All-Pro more than once.",
          "His nickname is \"The Cheetah.\""
        ],
        "answer": "Tyreek Hill",
        "accept": [
          "Tyreek Hill",
          "Tyreek",
          "Hill",
          "Tyreek Hil",
          "Tyreek Hills",
          "Tyree Hill",
          "Tyreik Hill",
          "Tyrreek Hill",
          "Tyeek Hill",
          "Tyrek Hill",
          "Tireek Hill",
          "Tyreeck Hill",
          "Tyreek Hll",
          "Hill Tyreek",
          "Tyreek Hilll"
        ],
        "exactOnly": [
          "Tyreek",
          "Hill"
        ],
        "wrong": [
          "grant hill",
          "faith hill",
          "jonah hill",
          "tyreke evans",
          "tyreke",
          "taysom hill",
          "justice hill"
        ],
        "explain": "Tyreek Hill is an American professional football wide receiver, nicknamed \"The Cheetah\" for his speed. He has been named a first-team All-Pro more than once."
      }
    ],
    // 2026-11-29 approved: celebrity / sports MVP (Tom Cruise, the Undertaker, Jake Paul).
    [
          {
            "type": "mc",
            "q": "Which actor plays secret agent Ethan Hunt in the Mission: Impossible movies?",
            "options": [
              "Keanu Reeves",
              "Brad Pitt",
              "Tom Cruise",
              "Tom Hanks"
            ],
            "a": 2,
            "explain": "Tom Cruise has played Ethan Hunt in the Mission: Impossible series since 1996, often doing his own stunts."
          },
          {
            "type": "text",
            "q": "Which spooky WWE legend, known as \"The Deadman\", wrestled for the company from 1990 until he retired in 2020?",
            "answers": [
              "the undertaker",
              "undertaker"
            ],
            "aliases": [
              "undertaker the deadman",
              "the undertacker",
              "undertacker",
              "the under taker",
              "under taker",
              "taker",
              "the deadman undertaker",
              "mark calaway"
            ],
            "wrong": [
              "kane",
              "hulk hogan",
              "stone cold steve austin",
              "triple h",
              "deadman"
            ],
            "explain": "Mark Calaway joined WWE (then the WWF) as the Undertaker in 1990 and retired in 2020 after three decades as \"The Deadman\"."
          },
          {
            "type": "reveal",
            "kind": "celebrity",
            "prompt": "Name this internet star turned boxer.",
            "clues": [
              "He first got famous making short comedy videos on Vine.",
              "He turned pro as a boxer in 2020.",
              "His older brother Logan is also a famous YouTuber."
            ],
            "answer": "Jake Paul",
            "accept": [
              "Jake Paul",
              "Jake Joseph Paul",
              "Jake Pual",
              "Jake Pall",
              "Jake Paull",
              "Jacob Paul"
            ],
            "explain": "Jake Paul built his fame on Vine and YouTube before becoming a pro boxer in 2020; his brother is Logan Paul."
          }
        ],
    // 2026-11-30 approved: celebrity / sports MVP (Bad Bunny, Leonardo DiCaprio, Marshawn Lynch).
    [
      {
        "type": "mc",
        "q": "Which singer released the 2022 smash album \"Un Verano Sin Ti\"?",
        "options": [
          "J Balvin",
          "Karol G",
          "Peso Pluma",
          "Bad Bunny"
        ],
        "a": 3,
        "explain": "Bad Bunny's \"Un Verano Sin Ti\" was the most successful album in the world in 2022."
      },
      {
        "type": "text",
        "q": "Which actor starred as Jack in Titanic and later won a Best Actor Oscar for The Revenant?",
        "answers": [
          "leonardo dicaprio",
          "leo dicaprio",
          "leonardo di caprio",
          "leo di caprio",
          "dicaprio"
        ],
        "aliases": [
          "leonardo de caprio",
          "leo de caprio",
          "leonardo decaprio",
          "leo decaprio",
          "leonardo di-caprio",
          "leonardo di'caprio",
          "leonard dicaprio",
          "leonado dicaprio",
          "leonardo dicapri",
          "leonardo dicaprioo",
          "leonardo di capri",
          "leonardo",
          "leo"
        ],
        "exactOnly": [
          "leonardo",
          "leo"
        ],
        "wrong": [
          "leonardo da vinci",
          "da vinci",
          "davinci",
          "kate winslet",
          "jack dawson",
          "jack",
          "brad pitt",
          "tom hanks",
          "tom cruise",
          "johnny depp",
          "matt damon",
          "titanic"
        ],
        "explain": "Leonardo DiCaprio starred as Jack Dawson in Titanic (1997) and won the Academy Award for Best Actor for The Revenant (2015)."
      },
      {
        "type": "reveal",
        "prompt": "Name this football star.",
        "clues": [
          "He is an American professional football running back, famous for running over tacklers.",
          "He became famous for snacking on Skittles during games.",
          "His nickname is \"Beast Mode.\""
        ],
        "answer": "Marshawn Lynch",
        "accept": [
          "Marshawn Lynch",
          "Marshawn",
          "Beast Mode",
          "Beastmode",
          "Beast-Mode",
          "Marshawn Lynch Beast Mode",
          "Marshawnn Lynch",
          "Marshawn Linch",
          "Marshawn Lunch",
          "Marshaun Lynch",
          "Marsawn Lynch"
        ],
        "wrong": [
          "adrian peterson",
          "ezekiel elliott",
          "frank gore",
          "marshall faulk",
          "david lynch",
          "lynch"
        ],
        "explain": "Marshawn Lynch, nicknamed \"Beast Mode,\" is an American professional football running back known for his powerful running style and for snacking on Skittles during games."
      }
    ],



    // 2026-12-01 approved: celebrity / sports MVP (Shohei Ohtani, Adele, Denzel Washington).
    [
      {
        "type": "mc",
        "q": "Which baseball star won American League MVP in 2023 and National League MVP in 2024, and is famous as a two-way pitcher and hitter?",
        "options": [
          "Shohei Ohtani",
          "Mike Trout",
          "Aaron Judge",
          "Mookie Betts"
        ],
        "a": 0,
        "explain": "Shohei Ohtani won the AL MVP in 2023 with the Angels and the NL MVP in 2024 with the Dodgers, both unanimously (BBWAA; MLB.com). He is famous as a two-way pitcher and hitter."
      },
      {
        "type": "text",
        "q": "Which British singer released the 2011 smash album \"21,\" with the hits \"Rolling in the Deep\" and \"Someone Like You\"?",
        "answers": [
          "adele",
          "adele adkins"
        ],
        "aliases": [
          "adele laurie blue adkins",
          "adele addkins",
          "adel"
        ],
        "exactOnly": [
          "adele"
        ],
        "wrong": [
          "dua lipa",
          "beyonce",
          "beyoncé",
          "lady gaga",
          "rihanna",
          "taylor swift",
          "amy winehouse",
          "sade",
          "21"
        ],
        "explain": "Adele's album \"21\" was released on Jan 24, 2011 and includes \"Rolling in the Deep\" and \"Someone Like You\" (Official Charts; XL Recordings)."
      },
      {
        "type": "reveal",
        "prompt": "Name this actor.",
        "clues": [
          "He is an American actor who has won two Academy Awards, including Best Actor for playing a crooked LAPD detective.",
          "He starred in Malcolm X, Remember the Titans, and The Equalizer.",
          "His first name is Denzel."
        ],
        "answer": "Denzel Washington",
        "accept": [
          "Denzel Washington",
          "Denzel",
          "Denzell Washington",
          "Denzel Wasington",
          "Denzil Washington",
          "Denzel Washinton"
        ],
        "wrong": [
          "will smith",
          "morgan freeman",
          "samuel l jackson",
          "samuel l. jackson",
          "denzel ward",
          "washington",
          "george washington",
          "training day",
          "the equalizer",
          "malcolm x",
          "idris elba"
        ],
        "explain": "Denzel Washington won the Academy Award for Best Actor for Training Day (2002 Oscars) and also starred in Malcolm X, Remember the Titans, and The Equalizer (Academy of Motion Picture Arts and Sciences)."
      }
    ],

    // 2026-12-02 approved: celebrity / sports MVP (Lewis Hamilton, Whitney Houston, Robert Downey Jr.).
    [
      {
        "type": "mc",
        "q": "Which British Formula One driver won his first world title in 2008 with McLaren and later tied Michael Schumacher with seven world championships?",
        "options": [
          "Lewis Hamilton",
          "Max Verstappen",
          "Fernando Alonso",
          "Sebastian Vettel"
        ],
        "a": 0,
        "explain": "Lewis Hamilton won his first Formula One world title in 2008 with McLaren and later won six more with Mercedes, tying Michael Schumacher with seven championships (Formula1.com; Guinness World Records). He drives for Ferrari as of 2026."
      },
      {
        "type": "reveal",
        "kind": "singer",
        "prompt": "Name this singer.",
        "clues": [
          "This American pop and R&B superstar made her feature-film debut in 1992, starring opposite Kevin Costner.",
          "For that film's soundtrack she recorded a cover of a Dolly Parton song that spent 14 weeks at No. 1 on the Billboard Hot 100.",
          "The film is The Bodyguard, and the song is \"I Will Always Love You.\""
        ],
        "answer": "Whitney Houston",
        "accept": [
          "Whitney Houston",
          "Whitney",
          "Whitny Houston",
          "Whitney Houstan",
          "Whitney Huston",
          "Whitnee Houston",
          "Witney Houston"
        ],
        "exactOnly": [
          "Whitney"
        ],
        "wrong": [
          "houston",
          "dolly parton",
          "dolly",
          "mariah carey",
          "the bodyguard",
          "i will always love you",
          "celine dion",
          "celine",
          "kevin costner",
          "costner"
        ],
        "explain": "Whitney Houston starred in The Bodyguard, which opened in the US on Nov 25, 1992 (Warner Bros.; WhitneyHouston.com; AFI Catalog). Her recording of Dolly Parton's \"I Will Always Love You\" spent 14 consecutive weeks at No. 1 on the Billboard Hot 100, from the Nov 28, 1992 chart through Feb 27, 1993 (Billboard; Guinness World Records)."
      },
      {
        "type": "reveal",
        "kind": "actor",
        "prompt": "Name this actor.",
        "clues": [
          "The Avengers",
          "Iron Man",
          "Sherlock Holmes",
          "Tropic Thunder",
          "Oppenheimer"
        ],
        "answer": "Robert Downey Jr.",
        "accept": [
          "Robert Downey Jr.",
          "Robert Downey Junior",
          "Robert Downey Jr",
          "Robert Downey",
          "RDJ",
          "R.D.J.",
          "Downey Jr.",
          "Downey Jr",
          "Robert Downey Junior"
        ],
        "exactOnly": [
          "RDJ",
          "R.D.J."
        ],
        "wrong": [
          "robert",
          "downey",
          "iron man",
          "tony stark",
          "chris evans",
          "chris hemsworth",
          "chris pratt",
          "opppenheimer",
          "oppenheimer",
          "sherlock holmes",
          "the avengers"
        ],
        "explain": "Robert Downey Jr. starred as Tony Stark / Iron Man in The Avengers (2012) and Iron Man (2008), played the title role in Sherlock Holmes (2009), starred in Tropic Thunder (2008), and won Best Supporting Actor for Oppenheimer at the 96th Academy Awards in 2024 (Marvel; IMDb; Academy of Motion Picture Arts and Sciences)."
      }
    ],

    // 2026-12-03 approved: celebrity / sports MVP (Pedro Pascal, Nikola Jokic, Elton John clue reveal).
    [
      {
        "type": "mc",
        "q": "Which actor plays the armored bounty hunter in The Mandalorian and Joel in The Last of Us?",
        "options": [
          "Pedro Pascal",
          "Oscar Isaac",
          "Diego Luna",
          "Gael García Bernal"
        ],
        "a": 0,
        "explain": "Pedro Pascal stars as Din Djarin in The Mandalorian and as Joel Miller in The Last of Us (Lucasfilm/Disney; HBO)."
      },
      {
        "type": "text",
        "q": "Which Denver Nuggets center was named NBA Finals MVP when the team won its first championship in 2023?",
        "answers": [
          "nikola jokic",
          "jokic"
        ],
        "aliases": [
          "nikola jokić",
          "nicola jokic",
          "nikolas jokic",
          "nikola jokic",
          "jokić"
        ],
        "wrong": [
          "nikola",
          "joel embiid",
          "embiid",
          "luka doncic",
          "doncic",
          "jamal murray",
          "denver",
          "nuggets"
        ],
        "explain": "Nikola Jokić led the Denver Nuggets to their first NBA title in 2023 and won the Bill Russell NBA Finals MVP Award (NBA.com). His regular-season MVP awards came in 2020-21, 2021-22, and 2023-24, not in 2022-23, when Joel Embiid won (NBA.com)."
      },
      {
        "type": "reveal",
        "prompt": "Name this musician.",
        "clues": [
          "He is a British singer and pianist famous for hits like \"Rocket Man\" and \"Tiny Dancer.\"",
          "He was knighted in 1998, and his remake of \"Candle in the Wind\" was performed at Princess Diana's funeral.",
          "His first name is Elton."
        ],
        "answer": "Elton John",
        "accept": [
          "Elton John",
          "Elton",
          "Sir Elton John",
          "Sir Elton",
          "Eltonjon"
        ],
        "wrong": [
          "john",
          "elton james",
          "billy joel",
          "rod stewart",
          "rocket man",
          "reginald dwight"
        ],
        "explain": "Elton John, born Reginald Dwight, is the British singer-pianist behind \"Rocket Man\" and \"Tiny Dancer.\" He was knighted on Feb 24, 1998, and performed \"Candle in the Wind 1997\" at Princess Diana's funeral (BBC; Kennedy Center)."
      }
    ],

    // 2026-12-04 approved: MVP (Mike Tyson, Julia Roberts, Sidney Crosby clue reveal; Luke exception 3:01 PM ET to the one-sport/film/music mix).
    [
      {
        "type": "mc",
        "q": "Which boxer became the youngest heavyweight champion in history in 1986, at age 20?",
        "options": [
          "Mike Tyson",
          "Muhammad Ali",
          "George Foreman",
          "Evander Holyfield"
        ],
        "a": 0,
        "answers": [
          "mike tyson"
        ],
        "aliases": [
          "michael tyson",
          "michael gerard tyson",
          "iron mike",
          "iron mike tyson",
          "michael tisen",
          "mike tysen",
          "tyson"
        ],
        "wrong": [
          "mike",
          "neil tyson",
          "neil degrasse tyson",
          "muhammad ali",
          "ali",
          "george foreman",
          "foreman",
          "evander holyfield",
          "holyfield",
          "tyson gay"
        ],
        "explain": "Mike Tyson won the WBC heavyweight title on Nov 22, 1986, in Las Vegas, stopping Trevor Berbick at 20 years old, and remains the youngest world heavyweight champion (Guinness World Records; BoxRec, list updated Sept 11, 2026)."
      },
      {
        "type": "text",
        "q": "Which American actress starred in Pretty Woman and won a Best Actress Oscar for playing Erin Brockovich?",
        "answers": [
          "julia roberts"
        ],
        "aliases": [
          "julie roberts",
          "julia robert",
          "julia robarts",
          "julia roberts",
          "roberts"
        ],
        "wrong": [
          "julia",
          "erin brockovich",
          "pretty woman",
          "sandra bullock",
          "meg ryan",
          "julianne moore",
          "julia louis dreyfus"
        ],
        "explain": "Julia Roberts starred in Pretty Woman (1990) and won the Academy Award for Best Actress for Erin Brockovich at the 73rd Academy Awards in 2001 (Academy of Motion Picture Arts and Sciences)."
      },
      {
        "type": "reveal",
        "prompt": "Name this hockey star.",
        "clues": [
          "He is a Canadian center and longtime captain of the Pittsburgh Penguins.",
          "He was the first overall pick in 2005 and helped the Penguins win the Stanley Cup in 2009, 2016, and 2017.",
          "He wears No. 87 and is often called \"Sid the Kid.\""
        ],
        "answer": "Sidney Crosby",
        "accept": [
          "Sidney Crosby",
          "Crosby",
          "Sid Crosby",
          "Sidney Patrick Crosby",
          "Sid the Kid",
          "SidtheKid"
        ],
        "wrong": [
          "sidney",
          "evgeni malkin",
          "malkin",
          "penguins",
          "pittsburgh",
          "wayne gretzky",
          "gretzky"
        ],
        "explain": "Sidney Crosby, captain of the Pittsburgh Penguins, was the first overall pick in the 2005 NHL Draft and won the Stanley Cup in 2009, 2016, and 2017 (NHL.com)."
      }
    ],

    // 2026-12-05 approved: MVP (Simone Biles, Eminem, Robin Williams clue reveal).
    [
      {
        "type": "mc",
        "q": "Which gymnast has won the most Olympic and World Championship medals combined?",
        "options": [
          "Gabby Douglas",
          "Simone Biles",
          "Nadia Comăneci",
          "Mary Lou Retton"
        ],
        "a": 1,
        "explain": "Simone Biles has 41 medals: 11 Olympic and 30 World Championship, the most in gymnastics history."
      },
      {
        "type": "text",
        "q": "Which Detroit rapper won an Oscar for the song \"Lose Yourself\" from the movie 8 Mile?",
        "answers": [
          "eminem",
          "marshall mathers"
        ],
        "aliases": [
          "slim shady",
          "marshall bruce mathers",
          "marshall bruce mathers iii",
          "m&m"
        ],
        "exactOnly": [
          "eminem"
        ],
        "wrong": [
          "8 mile",
          "lose yourself",
          "dr dre",
          "50 cent",
          "marshall",
          "mathers"
        ],
        "explain": "Eminem, born Marshall Mathers, won the Academy Award for Best Original Song for \"Lose Yourself\" from 8 Mile at the 75th Academy Awards in 2003 (Academy of Motion Picture Arts and Sciences)."
      },
      {
        "type": "reveal",
        "prompt": "Name this actor.",
        "clues": [
          "He starred as the title character in Mrs. Doubtfire.",
          "He voiced the Genie in Aladdin (1992).",
          "His first name is Robin."
        ],
        "answer": "Robin Williams",
        "accept": [
          "Robin Williams",
          "Williams",
          "Robin William",
          "Robin Wiliams",
          "Robyn Williams",
          "Robin Willams"
        ],
        "wrong": [
          "robin",
          "doubtfire",
          "mrs doubtfire",
          "genie",
          "aladdin",
          "tom hanks",
          "jim carrey"
        ],
        "explain": "Robin Williams starred in Mrs. Doubtfire (1993) and voiced the Genie in Disney's Aladdin (1992) (Academy of Motion Picture Arts and Sciences; Disney)."
      }
    ],

    // 2026-12-06 approved: MVP (Ryan Reynolds, David Ortiz, Stevie Wonder clue reveal).
    [
      {
        "type": "mc",
        "q": "Which Canadian actor stars as the wisecracking Marvel antihero Deadpool?",
        "options": [
          "Ryan Reynolds",
          "Ryan Gosling",
          "Chris Pratt",
          "Chris Hemsworth"
        ],
        "a": 0,
        "explain": "Ryan Reynolds stars as Deadpool / Wade Wilson in the Deadpool films (20th Century / Marvel)."
      },
      {
        "type": "text",
        "q": "Which Boston Red Sox slugger, nicknamed \"Big Papi,\" helped end the Curse of the Bambino with a World Series title in 2004?",
        "answers": [
          "david ortiz",
          "ortiz",
          "big papi"
        ],
        "aliases": [
          "david americo ortiz",
          "david américo ortiz",
          "david americo ortiz arias",
          "david américo ortiz arias"
        ],
        "wrong": [
          "david",
          "papi",
          "manny ramirez",
          "ramirez",
          "pedro martinez",
          "pedro",
          "derek jeter",
          "jeter",
          "red sox",
          "boston",
          "bambino"
        ],
        "explain": "David Ortiz, nicknamed Big Papi, was the Boston Red Sox designated hitter who helped the team win the 2004 World Series, Boston's first title since 1918, ending the Curse of the Bambino. He also won in 2007 and 2013 and was elected to the Hall of Fame in 2022 (MLB.com; National Baseball Hall of Fame)."
      },
      {
        "type": "reveal",
        "prompt": "Name this musician.",
        "clues": [
          "He is an American Motown legend, famous for hits like \"Superstition\" and \"Isn't She Lovely.\"",
          "He has been blind since infancy and is also known for his harmonica playing.",
          "His first name is Stevie."
        ],
        "answer": "Stevie Wonder",
        "accept": [
          "Stevie Wonder",
          "Stevland Morris",
          "Stevland Hardaway Morris",
          "Stevie Woner",
          "Stevy Wonder",
          "Steveie Wonder",
          "Stevie Wander"
        ],
        "wrong": [
          "stevie",
          "wonder",
          "stevie nicks",
          "nicks",
          "stevie ray vaughan",
          "motown",
          "superstition"
        ],
        "explain": "Stevie Wonder, the Motown star behind \"Superstition\" and \"Isn't She Lovely,\" has been blind since infancy (Motown biographies; Kennedy Center)."
      }
    ],

    // 2026-12-07: MVP (The Weeknd, Jennifer Lawrence, Chloe Kim clue reveal).
    [
      {
        "type": "mc",
        "q": "Which artist's 2016 album Starboy debuted at No. 1 on the Billboard 200 and included a title-track hit with Daft Punk?",
        "options": [
          "The Weeknd",
          "Drake",
          "Frank Ocean",
          "Childish Gambino"
        ],
        "a": 0,
        "explain": "The Weeknd's album Starboy was released on Nov 25, 2016, and debuted at No. 1 on the Billboard 200 dated Dec 17, 2016. The title track, featuring Daft Punk, reached No. 1 on the Billboard Hot 100 dated Jan 7, 2017 (Billboard)."
      },
      {
        "type": "text",
        "q": "Which American actress played Katniss in The Hunger Games and won a Best Actress Oscar for Silver Linings Playbook?",
        "answers": [
          "jennifer lawrence"
        ],
        "aliases": [
          "jennifer shrader lawrence",
          "jen lawrence",
          "jlaw",
          "j-law",
          "j law",
          "jennifer laurence"
        ],
        "wrong": [
          "jennifer",
          "lawrence",
          "katniss",
          "hunger games",
          "jennifer aniston",
          "jennifer lopez",
          "j lo",
          "silver linings playbook"
        ],
        "explain": "Jennifer Lawrence played Katniss Everdeen in The Hunger Games and won the Academy Award for Best Actress for Silver Linings Playbook at the 85th Academy Awards in 2013 (Academy of Motion Picture Arts and Sciences)."
      },
      {
        "type": "reveal",
        "prompt": "Name this Olympic snowboarder.",
        "clues": [
          "She is an American snowboarder who specializes in the halfpipe.",
          "At the 2018 PyeongChang Olympics she won gold at age 17, and in 2022 she became the first woman to win back-to-back Olympic halfpipe titles.",
          "She won halfpipe silver at the 2026 Milan-Cortina Games, and her first name is Chloe."
        ],
        "answer": "Chloe Kim",
        "accept": [
          "Chloe Kim",
          "Cloe Kim",
          "Chloe Kym",
          "Chloe Kimm",
          "Chloé Kim",
          "Chloe Kimn"
        ],
        "wrong": [
          "chloe",
          "kim",
          "shaun white",
          "white",
          "kelly clark",
          "torah bright",
          "kaitlyn farrington",
          "gaon choi",
          "choi gaon",
          "halfpipe",
          "snowboard",
          "pyeongchang",
          "pyongchang"
        ],
        "explain": "Chloe Kim won Olympic snowboard halfpipe gold at PyeongChang 2018 at age 17, then repeated at Beijing 2022, becoming the first woman to win consecutive Olympic halfpipe titles. She won silver at Milan-Cortina 2026 in Livigno (Team USA; Olympics.com; U.S. Ski & Snowboard; Associated Press)."
      }
    ],

    // 2026-12-08: MVP (Carli Lloyd MC, Miley Cyrus fill-in, Margot Robbie clue reveal).
    [
      {
        "type": "mc",
        "q": "Which U.S. midfielder scored a hat-trick, including a shot from midfield, in the first 16 minutes of the 2015 Women's World Cup final against Japan?",
        "options": [
          "Carli Lloyd",
          "Abby Wambach",
          "Megan Rapinoe",
          "Alex Morgan"
        ],
        "a": 0,
        "explain": "Carli Lloyd scored a hat-trick in the first 16 minutes of the 2015 Women's World Cup final, including a shot from midfield, as the United States beat Japan 5-2 on July 5, 2015, in Vancouver. FIFA still lists her as the only player to score a Women's World Cup final hat-trick (FIFA; CONCACAF)."
      },
      {
        "type": "text",
        "q": "Which singer starred as Disney Channel's Hannah Montana and won her first Grammys in 2024 for the breakup anthem \"Flowers\"?",
        "answers": [
          "miley cyrus"
        ],
        "aliases": [
          "destiny hope cyrus",
          "miley ray cyrus",
          "mylie cyrus",
          "miley cirus",
          "miley syrus",
          "mily cyrus"
        ],
        "wrong": [
          "miley",
          "cyrus",
          "hannah montana",
          "billy ray cyrus",
          "noah cyrus",
          "selena gomez",
          "demi lovato",
          "flowers"
        ],
        "explain": "Miley Cyrus played the title role in Disney Channel's Hannah Montana. \"Flowers\" won Record of the Year and Best Pop Solo Performance at the Grammys on Feb 4, 2024, her first Grammy wins (Recording Academy; Billboard)."
      },
      {
        "type": "reveal",
        "prompt": "Name this actress.",
        "clues": [
          "She is an Australian actress and producer who got her start on the TV soap opera Neighbours.",
          "Her breakout came in 2013 as Leonardo DiCaprio's on-screen wife in The Wolf of Wall Street, and she later played Harley Quinn in Suicide Squad.",
          "She starred in and produced Barbie, the highest-grossing film of 2023 worldwide."
        ],
        "answer": "Margot Robbie",
        "accept": [
          "Margot Robbie",
          "Margo Robbie",
          "Margot Robie",
          "Margot Roby",
          "Margot Robbi",
          "Margot Elise Robbie",
          "Margot Ackerley"
        ],
        "wrong": [
          "margot",
          "robbie",
          "barbie",
          "harley quinn",
          "naomi",
          "ryan gosling",
          "greta gerwig",
          "emma stone",
          "scarlett johansson",
          "nicole kidman",
          "cate blanchett",
          "naomi watts",
          "leonardo dicaprio"
        ],
        "explain": "Margot Robbie played Donna Freedman on Neighbours from 2008, broke out as Naomi in The Wolf of Wall Street (2013), played Harley Quinn in Suicide Squad (2016), and starred in and produced Barbie (2023), the year's top-grossing film worldwide (Variety; Biography.com; Box Office Mojo)."
      }
    ],

    // 2026-12-09: Spotlight/MVP (Batman four-actor match, Alex Rodriguez clue reveal, Drake album order).
    [
      {
        "type": "match",
        "kind": "actor",
        "q": "Match each actor to the film in which he played Batman.",
        "left": [
          "Christian Bale",
          "Robert Pattinson",
          "Michael Keaton",
          "Ben Affleck"
        ],
        "right": [
          "Batman (1989)",
          "Batman v Superman: Dawn of Justice (2016)",
          "The Batman (2022)",
          "Batman Begins (2005)"
        ],
        "pairs": [
          3,
          2,
          0,
          1
        ],
        "explain": "Many actors have played Batman on the big screen. Keaton starred in Tim Burton's Batman (1989) and Batman Returns (1992). Bale played him in Christopher Nolan's trilogy, starting with Batman Begins (2005). Affleck took on the role in Batman v Superman: Dawn of Justice (2016), and Pattinson starred in The Batman (2022) (Wikipedia: List of actors who have played Batman; IMDb)."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "prompt": "Name this baseball star from these clues.",
        "clues": [
          "He has an all-star dating history, with the likes of Jennifer Lopez, Cameron Diaz and Kate Hudson.",
          "After retiring as a player, he became a TV baseball analyst and agreed to buy an NBA team with a business partner.",
          "He was traded to the New York Yankees in 2004 and won his only World Series there in 2009."
        ],
        "answer": "Alex Rodriguez",
        "accept": [
          "Alex Rodriguez",
          "A-Rod",
          "Alexander Rodriguez",
          "Alex Rodrigues",
          "Alex Rodriquez",
          "Alex Rodrigez",
          "Alex Rodriguez Jr"
        ],
        "wrong": [
          "alex",
          "rodriguez",
          "rodrigues",
          "ivan rodriguez",
          "pudge rodriguez",
          "derek jeter",
          "jeter",
          "ken griffey jr",
          "barry bonds",
          "manny ramirez",
          "mark mcgwire",
          "david ortiz",
          "francisco rodriguez",
          "julio rodriguez"
        ],
        "explain": "Alex Rodriguez was the No. 1 pick of the 1993 draft by the Seattle Mariners, signed a 10-year, $252 million deal with the Texas Rangers after the 2000 season (the richest contract in sports at the time), and was traded to the New York Yankees in February 2004. He won his only World Series with the Yankees in 2009. Off the field, he dated actress Kate Hudson in 2009 and actress Cameron Diaz in 2010–2011, and he dated singer and actress Jennifer Lopez from 2017; they were engaged in 2019 and split in 2021. After retiring in 2016, he worked as a TV baseball analyst for Fox and ESPN, and in 2021 he and business partner Marc Lore agreed to buy the NBA's Minnesota Timberwolves (Baseball-Reference; Wikipedia; People; Page Six; ESPN Press Room; NBA.com)."
      },
      {
        "type": "order",
        "kind": "singer",
        "pairScoring": true,
        "q": "Put these Drake albums in order of release, earliest first.",
        "items": [
          "Thank Me Later",
          "Take Care",
          "Nothing Was the Same",
          "Views",
          "Scorpion",
        ],
        "hint": {
          "en": "Drag the albums into order, earliest release at the top.",
          "es": "Arrastra los álbumes en orden, el lanzamiento más antiguo arriba."
        },
        "explain": "Thank Me Later (June 15, 2010), Take Care (Nov 15, 2011), Nothing Was the Same (Sept 24, 2013), Views (April 29, 2016), Scorpion (June 29, 2018) (Drake albums discography, Wikipedia; Billboard)."
      }
    ],

    // 2026-12-10: Spotlight/MVP (holiday-hits singer/song match, Odell Beckham Jr. career-path reveal, Dwayne Johnson movie order with pairScoring).
    [
      {
        "type": "match",
        "kind": "singer",
        "visual": "🎄",
        "q": "Holiday hits: match each singer to the Christmas song they're famous for.",
        "left": [
          "José Feliciano",
          "Bing Crosby",
          "Brenda Lee",
          "Kelly Clarkson"
        ],
        "right": [
          "\"Rockin' Around the Christmas Tree\"",
          "\"Underneath the Tree\"",
          "\"Feliz Navidad\"",
          "\"White Christmas\""
        ],
        "pairs": [
          2,
          3,
          0,
          1
        ],
        "hint": {
          "en": "Tap a singer, then their Christmas song, to pair them.",
          "es": "Toca a un cantante y luego su canción navideña para emparejarlos."
        },
        "explain": "José Feliciano wrote and recorded \"Feliz Navidad\" in 1970. Bing Crosby's \"White Christmas\" (1942) is listed by Guinness World Records as the best-selling physical single of all time, with an estimated 50 million copies sold. Brenda Lee recorded \"Rockin' Around the Christmas Tree\" in 1958 at 13, and it finally hit No. 1 on the Billboard Hot 100 in December 2023. Kelly Clarkson released \"Underneath the Tree\" in 2013 on her album Wrapped in Red."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "visual": "🏈",
        "prompt": "Name this NFL star from his career stops, in order.",
        "clues": [
          "He began his NFL career in 2014 as a first-round pick at wide receiver.",
          "After five seasons with the New York Giants, he was traded to the Cleveland Browns in 2019.",
          "He joined the Los Angeles Rams in 2021 and won a Super Bowl that season."
        ],
        "answer": "Odell Beckham Jr.",
        "accept": [
          "Odell Beckham Jr.",
          "Odell Beckham",
          "Odell Beckham Junior",
          "OBJ",
          "Odell Beckam",
          "Odell Beckum",
          "Odel Beckham",
          "Odell Beckhem",
          "o.b.j.",
          "beckham jr",
          "beckham jr.",
          "odell",
          "odel",
          "odelle"
        ],
        "wrong": [
          "beckham",
          "david beckham",
          "victor cruz",
          "eli manning"
        ],
        "explain": "Odell Beckham Jr. went No. 12 overall to the New York Giants in the 2014 NFL draft out of LSU, was traded to the Cleveland Browns in March 2019, and joined the Los Angeles Rams in November 2021, winning Super Bowl LVI that season (NFL.com; Pro Football Reference)."
      },
      {
        "type": "order",
        "kind": "actor",
        "visual": "🎬",
        "pairScoring": true,
        "q": "Put these Dwayne Johnson movies in order of release, earliest first.",
        "items": [
          "The Scorpion King",
          "Fast Five",
          "San Andreas",
          "Jumanji: Welcome to the Jungle",
          "Black Adam"
        ],
        "hint": {
          "en": "Drag the movies into release order, earliest at the top.",
          "es": "Arrastra las películas en orden de estreno, la más antigua arriba."
        },
        "explain": "The Scorpion King (2002) was his first leading role. Fast Five (2011) was his first Fast & Furious film, as Luke Hobbs. Then came San Andreas (2015), Jumanji: Welcome to the Jungle (2017) and Black Adam (2022) (Wikipedia: Dwayne Johnson filmography; Box Office Mojo)."
      }
    ],

    // 2026-12-11: Spotlight/MVP ("I'll be back" who-said-it, sports four-names match [LeBron/Howard/Pujols/Roethlisberger: two basketball], Justin Timberlake career-path reveal).
    [
      {
        "type": "mc",
        "visual": "🎬",
        "q": "Who said it? \"I'll be back.\" Which action star made this line famous?",
        "options": [
          "Arnold Schwarzenegger",
          "Sylvester Stallone",
          "Harrison Ford",
          "Clint Eastwood"
        ],
        "a": 0,
        "explain": "Arnold Schwarzenegger delivered \"I'll be back\" as the cyborg in The Terminator (1984) and repeated the line in later films."
      },
      {
        "type": "match",
        "kind": "match-records",
        "visual": "🏆",
        "q": "Match each athlete to the feat they're known for.",
        "left": [
          "LeBron James",
          "Dwight Howard",
          "Albert Pujols",
          "Ben Roethlisberger"
        ],
        "right": [
          "Became the fourth player in MLB history to hit 700 home runs",
          "Became the NBA's all-time leading scorer",
          "Became the youngest starting quarterback to win a Super Bowl",
          "Was the No. 1 pick in the 2004 NBA draft, straight out of high school"
        ],
        "pairs": [
          1,
          3,
          0,
          2
        ],
        "hint": {
          "en": "Tap an athlete, then their feat, to pair them.",
          "es": "Toca a un deportista y luego su hazaña para emparejarlos."
        },
        "explain": "James passed Kareem Abdul-Jabbar on Feb. 7, 2023 to become the NBA's all-time leading scorer. Howard went first overall in the 2004 NBA draft out of Southwest Atlanta Christian Academy. Pujols hit his 700th career home run on Sept. 23, 2022. Roethlisberger won Super Bowl XL at 23, the youngest starting quarterback ever to win one (NBA.com; MLB.com; Pro Football Reference)."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "visual": "🎤",
        "prompt": "Name this performer from his career stops, in order.",
        "clues": [
          "He got his start as a child performer on a Disney Channel variety show in the early 1990s.",
          "In the late 1990s he became a boy-band star as a member of *NSYNC.",
          "He went solo with the hit \"Cry Me a River\" and later played Sean Parker in The Social Network."
        ],
        "answer": "Justin Timberlake",
        "accept": [
          "Justin Timberlake",
          "Timberlake",
          "Justin Timberlak",
          "Justin Timberlace",
          "Justin Timerlake",
          "Justin Timberlaik"
        ],
        "wrong": [
          "justin",
          "jc chasez",
          "chasez",
          "nsync",
          "timber"
        ],
        "explain": "Justin Timberlake started on Disney Channel's The Mickey Mouse Club (1993-94), rose to fame with *NSYNC in the late 1990s, went solo with Justified (2002), whose hit singles included \"Cry Me a River,\" and played Sean Parker in The Social Network (2010) (Wikipedia; Rolling Stone)."
      }
    ],

    // 2026-12-12: Spotlight/MVP (hit songs release order with pairScoring, TV-comedy four-names match [Poehler/Fey/Samberg/Parsons], Tony Romo career-path reveal).
    [
      {
        "type": "order",
        "kind": "singer",
        "visual": "🎵",
        "pairScoring": true,
        "q": "Put these hit songs in order of release, earliest first.",
        "items": [
          "\"Livin' on a Prayer\" by Bon Jovi",
          "\"Hey, Soul Sister\" by Train",
          "\"Moves Like Jagger\" by Maroon 5"
        ],
        "hint": {
          "en": "Drag the songs into release order, earliest at the top.",
          "es": "Arrastra las canciones en orden de lanzamiento, la más antigua arriba."
        },
        "explain": "Bon Jovi's \"Livin' on a Prayer\" came out in 1986 (single released in October). Train's \"Hey, Soul Sister\" followed in 2009 and Maroon 5's \"Moves Like Jagger\" in 2011 (Billboard; Wikipedia)."
      },
      {
        "type": "match",
        "kind": "actor",
        "visual": "📺",
        "q": "Match each star to the TV comedy they starred in.",
        "left": [
          "Amy Poehler",
          "Tina Fey",
          "Andy Samberg",
          "Jim Parsons"
        ],
        "right": [
          "30 Rock",
          "The Big Bang Theory",
          "Parks and Recreation",
          "Brooklyn Nine-Nine"
        ],
        "pairs": [
          2,
          0,
          3,
          1
        ],
        "hint": {
          "en": "Tap a star, then their TV comedy, to pair them.",
          "es": "Toca a una estrella y luego su comedia de TV para emparejarlos."
        },
        "explain": "Amy Poehler starred as Leslie Knope in Parks and Recreation, Tina Fey created and starred in 30 Rock, Andy Samberg starred as Jake Peralta in Brooklyn Nine-Nine, and Jim Parsons starred as Sheldon Cooper in The Big Bang Theory (NBC; CBS; Fox; Emmys)."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "visual": "🏈",
        "prompt": "Name this NFL star from his career stops, in order.",
        "clues": [
          "He was an undrafted quarterback from a small college who signed as a free agent in 2003.",
          "He took over as the Dallas Cowboys' starting quarterback in 2006 and went on to make four Pro Bowls.",
          "After retiring in 2017, he became a TV analyst known for predicting plays before they happen."
        ],
        "answer": "Tony Romo",
        "accept": [
          "Tony Romo",
          "Romo",
          "Anthony Romo",
          "Tony Romoe",
          "Tony Ramo",
          "Toni Romo",
          "ony romo",
          "Romoe",
          "Romoo",
          "Rommo"
        ],
        "wrong": [
          "tony",
          "tony stark",
          "troy aikman",
          "romeo",
          "tony romeo"
        ],
        "explain": "Tony Romo went undrafted out of Eastern Illinois and signed with the Dallas Cowboys in 2003, became their starting quarterback in 2006 and made four Pro Bowls, then retired in 2017 and became a lead NFL analyst for CBS, famous for calling plays before they happen (Pro Football Reference; CBS Sports)."
      }
    ],

    // 2026-12-13: Spotlight/MVP (hit songs release order with pairScoring, movie/show four-names match [Holland/Ortega/Chalamet/Sandler], Kawhi Leonard NBA career-path reveal).
    [
      {
        "type": "order",
        "kind": "singer",
        "visual": "🎵",
        "pairScoring": true,
        "q": "Put these hit songs in order of release, earliest first.",
        "items": [
          "\"Before He Cheats\" by Carrie Underwood",
          "\"Firework\" by Katy Perry",
          "\"Sunflower\" by Post Malone and Swae Lee"
        ],
        "hint": {
          "en": "Drag the songs into release order, earliest at the top.",
          "es": "Arrastra las canciones en orden de lanzamiento, la más antigua arriba."
        },
        "explain": "Carrie Underwood's \"Before He Cheats\" was released as a single in 2006 (August). Katy Perry's \"Firework\" followed on Oct 26, 2010, and Post Malone and Swae Lee's \"Sunflower\" on Oct 18, 2018 (Billboard; Wikipedia)."
      },
      {
        "type": "match",
        "kind": "actor",
        "visual": "🎬",
        "q": "Match each star to the movie or show they're famous for.",
        "left": [
          "Tom Holland",
          "Jenna Ortega",
          "Timothée Chalamet",
          "Adam Sandler"
        ],
        "right": [
          "Dune",
          "Happy Gilmore",
          "Spider-Man",
          "Wednesday"
        ],
        "pairs": [
          2,
          3,
          0,
          1
        ],
        "hint": {
          "en": "Tap a star, then their movie or show, to pair them.",
          "es": "Toca a una estrella y luego su película o serie para emparejarlos."
        },
        "explain": "Tom Holland has played Spider-Man in the Marvel movies since 2016, Jenna Ortega stars as Wednesday Addams in Netflix's Wednesday, Timothée Chalamet starred as Paul Atreides in Dune, and Adam Sandler starred in Happy Gilmore (1996) (Marvel; Netflix; Warner Bros.; Universal)."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "visual": "🏀",
        "prompt": "Name this NBA star from his career stops, in order.",
        "clues": [
          "He was picked 15th overall in the 2011 NBA draft by the Indiana Pacers, then traded to the San Antonio Spurs on draft night.",
          "He won NBA Finals MVP with the Spurs in 2014, then was traded to the Toronto Raptors in 2018 and won the title and Finals MVP again in 2019.",
          "In July 2019 he signed with the Los Angeles Clippers as a free agent, back in his native Los Angeles."
        ],
        "answer": "Kawhi Leonard",
        "accept": [
          "Kawhi Leonard",
          "Leonard",
          "the klaw",
          "the claw",
          "claw",
          "Kawai Leonard",
          "Kawhi Lenard",
          "Kawhi"
        ],
        "exactOnly": [
          "Kawhi",
          "claw"
        ],
        "wrong": [
          "paul george",
          "raptors",
          "sugar ray leonard",
          "meyers leonard",
          "kawhi walker",
          "leonard cohen"
        ],
        "explain": "Kawhi Leonard went 15th overall to the Indiana Pacers in the 2011 NBA draft and was traded that night to the San Antonio Spurs, won Finals MVP with the Spurs in 2014, was traded to the Toronto Raptors in 2018 and won the 2019 title and Finals MVP, then signed with the Los Angeles Clippers as a free agent in July 2019 (NBA.com; Wikipedia)."
      }
    ],

    // 2026-12-14: Spotlight: musician Which-came-first (Taylor Swift), film/TV reveal ladder (Zendaya), soccer Career Path (Mohamed Salah).
    [
      {
        "type": "pair",
        "kind": "singer",
        "visual": "🎤",
        "prompt": {
          "en": "Which came first?",
          "es": "¿Cuál ocurrió primero?"
        },
        "rounds": [
          {
            "left": {
              "en": "Taylor Swift releases \"Love Story\"",
              "es": "Taylor Swift lanza \"Love Story\""
            },
            "right": {
              "en": "Taylor Swift releases \"Shake It Off\"",
              "es": "Taylor Swift lanza \"Shake It Off\""
            },
            "correct": "left",
            "note": {
              "en": "\"Love Story\": September 12, 2008. \"Shake It Off\": August 18, 2014.",
              "es": "\"Love Story\": 12 de septiembre de 2008. \"Shake It Off\": 18 de agosto de 2014."
            }
          },
          {
            "left": {
              "en": "Taylor Swift opens the Eras Tour",
              "es": "Taylor Swift comienza The Eras Tour"
            },
            "right": {
              "en": "Taylor Swift wins Album of the Year for Fearless",
              "es": "Taylor Swift gana el Álbum del Año por Fearless"
            },
            "correct": "right",
            "note": {
              "en": "Fearless wins Album of the Year: January 31, 2010. Eras Tour opens: March 17, 2023.",
              "es": "Fearless gana el Álbum del Año: 31 de enero de 2010. Inicio de The Eras Tour: 17 de marzo de 2023."
            }
          },
          {
            "left": {
              "en": "Taylor Swift releases the album Midnights",
              "es": "Taylor Swift lanza el álbum Midnights"
            },
            "right": {
              "en": "Taylor Swift releases the album Folklore",
              "es": "Taylor Swift lanza el álbum Folklore"
            },
            "correct": "right",
            "note": {
              "en": "Folklore: July 24, 2020. Midnights: October 21, 2022.",
              "es": "Folklore: 24 de julio de 2020. Midnights: 21 de octubre de 2022."
            }
          },
          {
            "left": {
              "en": "Taylor Swift releases the album Reputation",
              "es": "Taylor Swift lanza el álbum Reputation"
            },
            "right": {
              "en": "Taylor Swift releases the album Lover",
              "es": "Taylor Swift lanza el álbum Lover"
            },
            "correct": "left",
            "note": {
              "en": "Reputation: November 10, 2017. Lover: August 23, 2019.",
              "es": "Reputation: 10 de noviembre de 2017. Lover: 23 de agosto de 2019."
            }
          },
          {
            "left": {
              "en": "Taylor Swift releases the album The Life of a Showgirl",
              "es": "Taylor Swift lanza el álbum The Life of a Showgirl"
            },
            "right": {
              "en": "Taylor Swift announces her engagement to Travis Kelce",
              "es": "Taylor Swift anuncia su compromiso con Travis Kelce"
            },
            "correct": "right",
            "note": {
              "en": "Engagement announced: August 26, 2025. The Life of a Showgirl album was released on October 3, 2025.",
              "es": "Compromiso anunciado: 26 de agosto de 2025. El álbum The Life of a Showgirl salió el 3 de octubre de 2025."
            }
          }
        ],
        "explain": "\"Love Story\" came out September 12, 2008; Fearless won Album of the Year on January 31, 2010; \"Shake It Off\" came out August 18, 2014; Reputation November 10, 2017; Lover August 23, 2019; Folklore July 24, 2020; Midnights October 21, 2022; the Eras Tour opened March 17, 2023. She announced her engagement on August 26, 2025, and The Life of a Showgirl followed on October 3, 2025."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "visual": "🌟",
        "prompt": "Name this star from her career clues.",
        "clues": [
          "She got her start on Disney Channel sitcoms, including Shake It Up and K.C. Undercover.",
          "She won two Emmys for playing Rue on the HBO drama Euphoria.",
          "She plays MJ in the Spider-Man movies and starred in the tennis drama Challengers."
        ],
        "answer": "Zendaya",
        "accept": [
          "Zendaya",
          "Zendaya Coleman",
          "Zendya",
          "Zendayah"
        ],
        "wrong": [
          "tom holland",
          "rue",
          "mj",
          "coleman",
          "zenday"
        ],
        "explain": "Zendaya got her start on the Disney Channel sitcoms Shake It Up and K.C. Undercover, won two Primetime Emmys for playing Rue Bennett on Euphoria, and plays MJ in the Spider-Man movies. She also starred in Challengers (Television Academy; Wikipedia)."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "visual": "⚽",
        "prompt": "Name this soccer star from his career stops, in order.",
        "clues": [
          "He began his senior career in Egypt, then moved to Basel in Switzerland in 2012 and won two Swiss league titles.",
          "He joined Chelsea in 2014, was loaned to Fiorentina and then Roma, and starred for Roma before moving to Liverpool in 2017.",
          "The Premier League's all-time top foreign scorer, a former Liverpool star who signed with Trabzonspor in August 2026."
        ],
        "answer": "Mohamed Salah",
        "accept": [
          "Mohamed Salah",
          "Salah",
          "Mo Salah",
          "Mohammed Salah",
          "Muhammad Salah"
        ],
        "wrong": [
          "sadio mane",
          "firmino",
          "liverpool",
          "mohamed",
          "mohammed",
          "mo",
          "mohamed ali",
          "salahuddin",
          "cristiano ronaldo"
        ],
        "explain": "Mohamed Salah played for El Mokawloon, Basel, Chelsea, Fiorentina (loan), Roma and Liverpool, and is the Premier League's all-time top foreign scorer. He signed with Trabzonspor on Aug 6, 2026 (Reuters; Guinness World Records; Wikipedia)."
      }
    ],

    // 2026-12-15 approved by Luke Dec 14: Spotlight: Q1 "Tribute to Liv and Dan: congrats to the newlyweds!" (3 rounds, two-card picks, 250 max), musician reveal ladder (Ed Sheeran), Lionel Messi milestones in order (order format, 400 max; Luke, Dec 14: no two clue-style questions).
    [
      {
        "type": "pair",
        "kind": "celebrity",
        "visual": "💍",
        "prompt": {
          "en": "Tribute to Liv and Dan: congrats to the newlyweds!",
          "es": "Homenaje a Liv y Dan: ¡felicidades a los recién casados!"
        },
        "rounds": [
          {
            "q": {
              "en": "Which school did Daniel Kuzemka go to for college first?",
              "es": "¿En qué universidad estudió primero Daniel Kuzemka?"
            },
            "left": {
              "en": "Clemson",
              "es": "Clemson"
            },
            "right": {
              "en": "UNC Charlotte",
              "es": "UNC Charlotte"
            },
            "correct": "left"
          },
          {
            "q": {
              "en": "What bar did Daniel Kuzemka and Olivia Lawrence meet at?",
              "es": "¿En qué bar se conocieron Daniel Kuzemka y Olivia Lawrence?"
            },
            "left": {
              "en": "Sharehouse",
              "es": "Sharehouse"
            },
            "right": {
              "en": "Uptown Social",
              "es": "Uptown Social"
            },
            "correct": "right"
          },
          {
            "q": {
              "en": "What day did Daniel Kuzemka and Olivia Lawrence get married?",
              "es": "¿Qué día se casaron Daniel Kuzemka y Olivia Lawrence?"
            },
            "left": {
              "en": "December 12",
              "es": "12 de diciembre"
            },
            "right": {
              "en": "December 11",
              "es": "11 de diciembre"
            },
            "correct": "left"
          }
        ],
        "explain": "Congratulations to Daniel and Olivia! Daniel went to Clemson first for college, he and Olivia met at Uptown Social, and they got married on December 12."
      },
      {
        "type": "reveal",
        "kind": "singer",
        "visual": "🎤",
        "prompt": "Name this singer from his career clues.",
        "clues": [
          "He had a cameo in Game of Thrones in 2017 and played himself in the 2019 movie Yesterday.",
          "Five of his albums are titled with math symbols: +, ×, ÷, = and −.",
          "He sang \"Shape of You\", \"Thinking Out Loud\" and \"Perfect\"."
        ],
        "answer": "Ed Sheeran",
        "accept": [
          "Ed Sheeran",
          "Sheeran",
          "Edward Sheeran",
          "Ed Sheran",
          "Ed Shearan",
          "Ed Sheerin"
        ],
        "wrong": [
          "taylor swift",
          "justin bieber",
          "harry styles",
          "shawn mendes",
          "bruno mars",
          "ed",
          "edward",
          "george ezra",
          "sam smith"
        ],
        "explain": "Ed Sheeran had a cameo in Game of Thrones in 2017 and played himself in Yesterday (2019). Five of his albums are titled with math symbols: +, ×, ÷, = and −, and his hits include \"Shape of You\", \"Thinking Out Loud\" and \"Perfect\" (Wikipedia; Official Charts Company)."
      },
      {
        "type": "order",
        "kind": "celebrity",
        "visual": "⚽",
        "pairScoring": true,
        "q": "Put these Lionel Messi milestones in order, earliest first.",
        "items": [
          "Makes his Barcelona first-team debut",
          "Wins his first Ballon d'Or",
          "Wins the Copa América with Argentina",
          "Captains Argentina to the World Cup title",
          "Joins Inter Miami"
        ],
        "hint": {
          "en": "Drag the milestones into order, earliest at the top.",
          "es": "Arrastra los hitos en orden, el más antiguo arriba."
        },
        "explain": "Messi made his Barcelona first-team debut on October 16, 2004, and won his first Ballon d'Or in December 2009. He won the Copa América with Argentina on July 10, 2021, captained Argentina to the World Cup title on December 18, 2022, and joined Inter Miami in July 2023 (FC Barcelona; Ballon d'Or; FIFA; Wikipedia)."
      }
    ],

    // 2026-12-16 approved by Luke Dec 15: Spotlight: Q1 match (film/TV: harder actors to characters, 250), Q2 multiple choice (musician: Kendrick Lamar, which album won the 2018 Pulitzer, 350), Q3 career path (NFL: Saquon Barkley, 400). Three different clue styles.
    [
      {
        "type": "match",
        "kind": "actor",
        "visual": "🎬",
        "q": "Match each actor to the character they're famous for playing.",
        "left": [
          "Anya Taylor-Joy",
          "Jeremy Allen White",
          "Austin Butler",
          "Elizabeth Olsen"
        ],
        "right": [
          "Wanda Maximoff",
          "Elvis Presley",
          "Beth Harmon",
          "Carmy Berzatto"
        ],
        "pairs": [
          2,
          3,
          1,
          0
        ],
        "hint": {
          "en": "Tap an actor, then the character they play, to pair them.",
          "es": "Toca a un actor y luego a su personaje para emparejarlos."
        },
        "explain": "Anya Taylor-Joy played chess prodigy Beth Harmon in Netflix's The Queen's Gambit (2020), Jeremy Allen White plays chef Carmen \"Carmy\" Berzatto in FX's The Bear (2022 on), Austin Butler played Elvis Presley in Baz Luhrmann's Elvis (2022), and Elizabeth Olsen plays Wanda Maximoff, the Scarlet Witch, in Marvel's films and in WandaVision (Netflix; FX; Warner Bros.; Marvel Studios; Wikipedia)."
      },
      {
        "type": "mc",
        "visual": "🎤",
        "q": "Which Kendrick Lamar album won the 2018 Pulitzer Prize for Music?",
        "options": [
          "good kid, m.A.A.d city",
          "To Pimp a Butterfly",
          "DAMN.",
          "Black Panther: The Album"
        ],
        "a": 2,
        "explain": "DAMN. won the Pulitzer Prize for Music, announced April 16, 2018, the first time the prize went to a work outside classical and jazz. good kid, m.A.A.d city (2012) and To Pimp a Butterfly (2015) were hugely acclaimed but did not win it, and Black Panther: The Album (2018) was a soundtrack (Pulitzer Prizes; Wikipedia)."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "visual": "🏈",
        "prompt": "Name this NFL star from his career stops, in order.",
        "clues": [
          "He starred at Penn State, then went No. 2 overall in the 2018 NFL draft to the New York Giants and was named Offensive Rookie of the Year.",
          "After six seasons with the Giants, he left as a free agent and signed with the Philadelphia Eagles in March 2024.",
          "In his first season in Philadelphia he ran for more than 2,000 yards, was named Offensive Player of the Year and won Super Bowl LIX."
        ],
        "answer": "Saquon Barkley",
        "accept": [
          "Saquon Barkley",
          "Barkley",
          "Saquon",
          "Saquan Barkley",
          "Saquon Barkly",
          "Saquon Berkley",
          "Sacquon Barkley",
          "Barkly",
          "Barkely",
          "Barkeley",
          "Barklay",
          "Berkley",
          "Barkley Saquon",
          "Saquan",
          "Sacquon",
          "Saqon"
        ],
        "exactOnly": [
          "Saquon",
          "Barkley",
          "Barkly",
          "Barkely",
          "Barkeley",
          "Barklay",
          "Berkley",
          "Saquan",
          "Sacquon",
          "Saqon"
        ],
        "wrong": [
          "charles barkley",
          "derrick henry",
          "christian mccaffrey",
          "jalen hurts",
          "barry sanders",
          "josh jacobs",
          "eagles",
          "giants",
          "saquon williams"
        ],
        "explain": "Saquon Barkley starred at Penn State and went No. 2 overall to the New York Giants in the 2018 NFL draft, winning Offensive Rookie of the Year. After six seasons with the Giants he signed with the Philadelphia Eagles in March 2024, ran for 2,005 yards that season, was named Offensive Player of the Year and won Super Bowl LIX in February 2025 (NFL.com; Pro Football Reference; Wikipedia)."
      }
    ],


    // 2026-12-17 DRAFT (not yet approved by Luke): Spotlight: Q1 multiple choice (sports: Stephen Curry, which college, 250), Q2 reveal ladder (film/TV: Anne Hathaway, 350), Q3 order (music: Billie Eilish albums by release, 400). Three different clue styles; no "Which came first?" (used Dec 14 and Dec 15).
[
      {
        "type": "mc",
        "visual": "🏀",
        "q": "Which college did Stephen Curry play for before the Golden State Warriors drafted him in 2009?",
        "options": [
          "Duke",
          "Davidson",
          "North Carolina",
          "Kentucky"
        ],
        "a": 1,
        "explain": "Stephen Curry played for the Davidson Wildcats from 2006 to 2009, leading them to the Elite Eight of the 2008 NCAA tournament, and the Golden State Warriors picked him seventh overall in the 2009 NBA draft (Davidson College Athletics; NBA.com; Wikipedia)."
      },
      {
        "type": "reveal",
        "kind": "celebrity",
        "visual": "🎬",
        "prompt": "Name this actress from her career clues.",
        "clues": [
          "She played Mia Thermopolis in The Princess Diaries.",
          "She played Andy Sachs in The Devil Wears Prada.",
          "She played Selina Kyle in The Dark Knight Rises and won an Oscar as Fantine in Les Misérables."
        ],
        "answer": "Anne Hathaway",
        "accept": [
          "Anne Hathaway",
          "Hathaway",
          "Anne Hathway",
          "Anne Hathaaway",
          "Anne Hathawey",
          "Hathway",
          "athaway",
          "hatheway",
          "ahathaway"
        ],
        "exactOnly": [
          "Hathaway",
          "Hathway"
        ],
        "wrong": [
          "anne hathaway shakespeare",
          "anne",
          "emily blunt",
          "natalie portman",
          "scarlett johansson",
          "amanda seyfried",
          "meryl streep",
          "anne hathway shakespeare",
          "mia thermopolis",
          "andy sachs",
          "selina kyle",
          "catwoman",
          "fantine",
          "jennifer lawrence"
        ],
        "explain": "Anne Hathaway played Mia Thermopolis in The Princess Diaries (2001) and Andy Sachs in The Devil Wears Prada (2006), played Selina Kyle in The Dark Knight Rises (2012), and won the Oscar for Best Supporting Actress as Fantine in Les Misérables (2012) (Wikipedia; Academy of Motion Picture Arts and Sciences)."
      },
      {
        "type": "order",
        "kind": "singer",
        "visual": "🎤",
        "pairScoring": true,
        "q": "Put these Billie Eilish albums in order of release, earliest first.",
        "items": [
          "When We All Fall Asleep, Where Do We Go?",
          "Happier Than Ever",
          "Hit Me Hard and Soft"
        ],
        "hint": {
          "en": "Drag the albums into release order, earliest at the top.",
          "es": "Arrastra los álbumes en orden de lanzamiento, el más antiguo arriba."
        },
        "explain": "When We All Fall Asleep, Where Do We Go? came out on March 29, 2019, Happier Than Ever on July 30, 2021, and Hit Me Hard and Soft on May 17, 2024 (Billie Eilish discography; Wikipedia; Billboard)."
      }
    ],


    // 2026-12-18 DRAFT (not yet approved by Luke): Spotlight: Q1 reveal ladder (sports: Ja Morant, 250), Q2 match (film/TV: the Roy family of Succession, harder actor-to-character pairs, 350), Q3 multiple choice (music: SZA, the 2022 album SOS, 400). Three different clue styles; no "Which came first?".
[
     {
      "type": "reveal",
      "kind": "celebrity",
      "visual": "🏀",
      "prompt": "Name this NBA star from his career clues.",
      "clues": [
       "He played college basketball at Murray State, where he was named Ohio Valley Conference Player of the Year in 2019.",
       "The Memphis Grizzlies picked him second overall in the 2019 NBA draft, and he won Rookie of the Year in 2020.",
       "This high-flying point guard won Most Improved Player in 2022 and made the All-Star team that year and the next."
      ],
      "answer": "Ja Morant",
      "accept": [
       "Ja Morant",
       "Morant",
       "Ja Morante",
       "Ja Morrant",
       "Ja Morantt",
       "Ja Morent",
       "Ja Morannt",
       "Jah Morant",
       "Jay Morant",
       "Morante",
       "Morrant",
       "Morantt",
       "Ja Morant ",
       "orant",
       "morannt",
       "morent"
      ],
      "exactOnly": [
       "Morant",
       "Morante",
       "Morrant",
       "Morantt"
      ],
      "wrong": [
       "ja",
              "zion williamson",
       "lamelo ball",
       "trae young",
       "anthony edwards",
       "derrick rose",
       "de'aaron fox",
       "kobe bryant",
       "memphis"
      ],
      "explain": "Ja Morant played at Murray State, winning Ohio Valley Conference Player of the Year in 2019, and the Memphis Grizzlies drafted him second overall in 2019. He was named Rookie of the Year in 2020 and Most Improved Player in 2022, and he was an All-Star in 2022 and 2023 (NBA.com; Murray State Athletics; Wikipedia)."
     },
     {
      "type": "match",
      "kind": "actor",
      "visual": "🎬",
      "q": "Big-screen icons: match each actor to the character they play.",
      "left": [
       "Johnny Depp",
       "Jim Carrey",
       "Harrison Ford",
       "George Clooney"
      ],
      "right": [
       "The Grinch",
       "Danny Ocean",
       "Willy Wonka",
       "Han Solo"
      ],
      "pairs": [
       2,
       0,
       3,
       1
      ],
      "hint": {
       "en": "Tap an actor, then the character they play, to pair them.",
       "es": "Toca a un actor y luego a su personaje para emparejarlos."
      },
      "explain": "Johnny Depp played Willy Wonka in Charlie and the Chocolate Factory (2005). Jim Carrey played the Grinch in How the Grinch Stole Christmas (2000). Harrison Ford played Han Solo in the Star Wars films, starting with the original Star Wars in 1977. George Clooney played Danny Ocean in Ocean's Eleven (2001) and its sequels (Warner Bros.; Universal Pictures; Lucasfilm; Wikipedia)."
     },
     {
      "type": "mc",
      "visual": "🎤",
      "q": "Which singer released the 2022 album SOS, featuring the hits \"Kill Bill\" and \"Good Days\"?",
      "options": [
       "Doja Cat",
       "SZA",
       "Summer Walker",
       "H.E.R."
      ],
      "a": 1,
      "explain": "SZA released SOS on December 9, 2022. It debuted at No. 1 on the Billboard 200 and includes \"Kill Bill\" and \"Good Days\" (RCA Records; Billboard; Wikipedia)."
     }
    ],

    // 2026-12-19 approved by Luke (Dec 19: "Spotlight 1 good 2 good 3 good"): Q1 harder actor-to-character match (Eddie Murphy / Donkey, James Woods / Hades, Patrick Warburton / Kronk, Robin Williams / the Genie), Q2 Phil Mickelson major-championship multiple choice, Q3 Bruce Springsteen career clues.
[
     {
      "type": "match",
      "kind": "actor",
      "visual": "🎬",
      "q": "Match each actor to the animated character they voice.",
      "left": [
       "Eddie Murphy",
       "James Woods",
       "Patrick Warburton",
       "Robin Williams"
      ],
      "right": [
       "Hades",
       "the Genie",
       "Donkey",
       "Kronk"
      ],
      "pairs": [
       2,
       0,
       3,
       1
      ],
      "hint": {
       "en": "Tap an actor, then the character they voice, to pair them.",
       "es": "Toca a un actor y luego al personaje al que le da voz para emparejarlos."
      },
      "explain": "Eddie Murphy voices Donkey in the Shrek films. James Woods voices Hades in Hercules (1997). Patrick Warburton voices Kronk in The Emperor's New Groove (2000). Robin Williams voices the Genie in Aladdin (1992) (DreamWorks Animation; Disney; Wikipedia)."
     },
     {
      "type": "mc",
      "kind": "celebrity",
      "visual": "⛳",
      "q": "Which major championship did Phil Mickelson never win?",
      "options": [
       "The Masters",
       "The PGA Championship",
       "The Open Championship",
       "The U.S. Open"
      ],
      "a": 3,
      "explain": "Phil Mickelson won the Masters, the PGA Championship, and the Open Championship, but never the U.S. Open, despite several runner-up finishes (PGA Tour; USGA; Wikipedia)."
     },
     {
      "type": "reveal",
      "kind": "singer",
      "visual": "🎸",
      "prompt": "Name this rock star from his career clues.",
      "clues": [
       "His 1975 album Born to Run made him a star, and his 1984 album Born in the U.S.A. produced a record-tying seven Top 10 singles.",
       "Nicknamed \"The Boss\", he leads the E Street Band and has played a hit solo show on Broadway.",
       "He's a famous New Jersey rock singer, and one of his biggest hits is \"Born in the U.S.A.\""
      ],
      "answer": "Bruce Springsteen",
      "accept": [
       "Bruce Springsteen",
       "Springsteen",
       "Bruce",
       "Bruce Springstein",
       "Bruce Springsteene",
       "Bruce Springsten",
       "Bruce Springstine",
       "Bruce Springsteem"
      ],
      "exactOnly": [
       "Bruce"
      ],
      "wrong": [
       "bruce willis",
       "billy joel",
       "bon jovi",
       "bob dylan",
       "tom petty",
       "neil diamond",
       "john mellencamp",
       "bruce lee"
      ],
      "explain": "Bruce Springsteen's 1975 album Born to Run made him a star, and Born in the U.S.A. (1984) produced a record-tying seven Top 10 singles. He is nicknamed \"The Boss\", leads the E Street Band and has performed Springsteen on Broadway. He is a famous New Jersey rock singer, and \"Born in the U.S.A.\" is one of his biggest hits (Wikipedia; Billboard)."
     }
    ],

    // 2026-12-20 locked by Luke (Dec 19, 6:41 PM): Spotlight. Q1 Fleetwood Mac Rumours multiple choice (locked 6:37 PM). No years in the choices. Q2 Jimmy Butler career clues. Q3 Matthew McConaughey career clues. Both Q2 and Q3 use career clues.
[
     {
      "type": "mc",
      "visual": "🎵",
      "q": "Which Fleetwood Mac album includes the songs \"Dreams,\" \"Go Your Own Way,\" and \"Don't Stop\"?",
      "options": [
       "Rumours",
       "Tusk",
       "Mirage",
       "Tango in the Night"
      ],
      "a": 0,
      "explain": "Rumours, released in 1977, includes \"Dreams,\" \"Go Your Own Way,\" and \"Don't Stop.\" Tusk, Mirage, and Tango in the Night are later Fleetwood Mac albums (Warner Bros.; Wikipedia)."
     },
     {
      "type": "reveal",
      "kind": "celebrity",
      "visual": "🏀",
      "prompt": "Name this NBA star from his career stops, in order.",
      "clues": [
       "He played at Marquette and was the 30th pick of the 2011 NBA Draft, taken by the Chicago Bulls.",
       "He won Most Improved Player in 2015, then played for the Minnesota Timberwolves and the Philadelphia 76ers.",
       "He led the Miami Heat to the NBA Finals in 2020 and 2023, and the Golden State Warriors traded for him in 2025."
      ],
      "answer": "Jimmy Butler",
      "accept": [
       "Jimmy Butler",
       "Butler",
       "Jimmy",
       "Jimmy Buttler",
       "Jimmy Butlar",
       "Jimmy Butler III",
       "Jimmy Buttlers"
      ],
      "exactOnly": [
       "Jimmy"
      ],
      "wrong": [
       "jayson tatum",
       "bam adebayo",
       "devin booker",
       "kyle lowry",
       "dwyane wade",
       "kawhi leonard",
       "paul george",
       "karl-anthony towns"
      ],
      "explain": "Jimmy Butler was the 30th pick of the 2011 NBA Draft out of Marquette (Chicago Bulls), won Most Improved Player in 2015, played for the Timberwolves and the 76ers, led the Heat to the NBA Finals in 2020 and 2023, and was traded to the Golden State Warriors in February 2025 (NBA.com; Wikipedia)."
     },
     {
      "type": "reveal",
      "kind": "actor",
      "visual": "🎬",
      "prompt": "Name this actor from his career clues.",
      "clues": [
       "He first became famous for the line \"Alright, alright, alright\" in the 1993 film Dazed and Confused.",
       "He won the Best Actor Oscar for playing Ron Woodroof in Dallas Buyers Club.",
       "He starred in the space epic Interstellar and in the first season of the HBO series True Detective."
      ],
      "answer": "Matthew McConaughey",
      "accept": [
       "Matthew McConaughey",
       "McConaughey",
       "Matthew McConaughy",
       "Matthew Mcconaughey",
       "Matthew McConnaughey",
       "Matthew McConaghey",
       "Matthew Mcconaughy",
       "Matthew McConnaughy"
      ],
      "wrong": [
       "brad pitt",
       "ryan gosling",
       "christian bale",
       "leonardo dicaprio",
       "matthew perry",
       "woody harrelson",
       "jared leto",
       "owen wilson"
      ],
      "explain": "Matthew McConaughey said \"Alright, alright, alright\" in his first film, Dazed and Confused (1993), won the Oscar for Best Actor for Dallas Buyers Club at the March 2, 2014 ceremony, and starred in Interstellar (2014) and the first season of True Detective (2014) (Academy of Motion Picture Arts and Sciences; HBO; Wikipedia)."
     }
    ]
,

    // 2026-12-21 locked by Luke: Spotlight. Q1 consecutive NBA champions from 2019. Q2 Morgan Freeman. Q3 band and song pairs.
[
 {
  "type": "order",
  "kind": "celebrity",
  "visual": "🏆",
  "pairScoring": true,
  "q": "Starting in 2019, put these consecutive NBA champions in order from earliest to most recent.",
  "items": [
   "Toronto Raptors",
   "Los Angeles Lakers",
   "Milwaukee Bucks",
   "Golden State Warriors",
   "Denver Nuggets"
  ],
  "hint": {
   "en": "Drag the items into order, earliest at the top.",
   "es": "Arrastra los elementos en orden, el más antiguo arriba."
  },
  "explain": "The consecutive NBA champions from 2019 through 2023 are the Toronto Raptors (2019), Los Angeles Lakers (2020), Milwaukee Bucks (2021), Golden State Warriors (2022), and Denver Nuggets (2023) (NBA.com list of champions)."
 },
 {
  "type": "reveal",
  "kind": "actor",
  "visual": "🎬",
  "prompt": "Name this actor from his career clues.",
  "clues": [
   "He played Red, a longtime inmate, in The Shawshank Redemption.",
   "He played Lucius Fox in Christopher Nolan's Batman films.",
   "His famous deep voice is known from narrating March of the Penguins and from his unmistakable voiceover work."
  ],
  "answer": "Morgan Freeman",
  "accept": [
   "Morgan Freeman",
   "Freeman",
   "Morgan",
   "Morgan Freman",
   "Morgan Freemen",
   "Morgan Freemann",
   "Morgen Freeman"
  ],
  "exactOnly": [
   "Morgan"
  ],
  "wrong": [
   "denzel washington",
   "samuel l jackson",
   "samuel jackson",
   "forest whitaker",
   "morgan freeman's son",
   "james earl jones",
   "morgan freeman jr"
  ],
  "explain": "Morgan Freeman played Red in The Shawshank Redemption (1994) and Lucius Fox in Christopher Nolan's Batman films, and his deep voice is famous from narrating March of the Penguins and other voiceover work (Wikipedia)."
 },
 {
  "type": "match",
  "kind": "singer",
  "visual": "🎵",
  "q": "Match each band to their hit song.",
  "left": [
   "Imagine Dragons",
   "Twenty One Pilots",
   "Panic! at the Disco",
   "Blink-182",
   "Green Day"
  ],
  "right": [
   "Boulevard of Broken Dreams",
   "Believer",
   "All the Small Things",
   "High Hopes",
   "Stressed Out"
  ],
  "pairs": [
   1,
   4,
   3,
   2,
   0
  ],
  "hint": {
   "en": "Tap a band, then their song, to pair them.",
   "es": "Toca una banda y luego su canción para emparejarlas."
  },
  "explain": "Imagine Dragons' \"Believer\" came out in 2017, Twenty One Pilots' \"Stressed Out\" in 2015, Panic! at the Disco's \"High Hopes\" in 2018, Blink-182's \"All the Small Things\" in 1999, and Green Day's \"Boulevard of Broken Dreams\" in 2004 (Billboard; Wikipedia)."
 }
]
,

    // 2026-12-22 locked by Luke: Spotlight. Q1 Justin Jefferson multiple choice. Q2 Disney Channel stars. Q3 Usher.
[
 {
  "type": "mc",
  "visual": "🏈",
  "q": "Which wide receiver, famous for spectacular one-handed catches, was drafted by the Minnesota Vikings out of LSU in 2020?",
  "options": [
   "Ja'Marr Chase",
   "Justin Jefferson",
   "CeeDee Lamb",
   "Amon-Ra St. Brown"
  ],
  "a": 1,
  "explain": "Justin Jefferson was drafted by the Minnesota Vikings with the 22nd overall pick in the 2020 NFL Draft out of LSU. He is famous for spectacular one-handed catches, including a 2022 grab against the Buffalo Bills that was named the NFL Play of the Year (Minnesota Vikings; NFL.com; Wikipedia)."
 },
 {
  "type": "match",
  "kind": "actor",
  "visual": "📺",
  "q": "Match each star to their breakout Disney Channel show or movie.",
  "left": [
   "Zac Efron",
   "Selena Gomez",
   "Hilary Duff",
   "Dylan & Cole Sprouse"
  ],
  "right": [
   "Lizzie McGuire",
   "The Suite Life of Zack & Cody",
   "High School Musical",
   "Wizards of Waverly Place"
  ],
  "pairs": [2, 3, 0, 1],
  "hint": {
   "en": "Tap a star, then their Disney Channel show or movie, to pair them.",
   "es": "Toca a una estrella y luego su serie o película de Disney Channel para emparejarlas."
  },
  "explain": "Zac Efron starred in High School Musical (2006), Selena Gomez starred in Wizards of Waverly Place (2007–2012), Hilary Duff starred in Lizzie McGuire (2001–2004), and Dylan and Cole Sprouse starred in The Suite Life of Zack & Cody (2005–2008) (Disney Channel; Wikipedia)."
 },
 {
  "type": "reveal",
  "kind": "singer",
  "visual": "🎤",
  "prompt": "Name this singer from his career clues.",
  "clues": [
   "Broke through in the late 1990s with R&B hits like \"Nice & Slow\" and \"You Make Me Wanna.\"",
   "His 2004 album Confessions produced the No. 1 hits \"Yeah!\", \"Burn,\" and \"Confessions Part II.\"",
   "Headlined the Super Bowl LVIII halftime show in Las Vegas in 2024."
  ],
  "answer": "Usher",
  "accept": [
   "Usher",
   "Usher Raymond",
   "Usher Raymond IV",
   "Usher Raymond 4",
   "Usher IV",
   "Usher Raymond IV",
   "Usher Ramond",
   "Usher Raymund",
   "Usher Raymond Iv"
  ],
  "exactOnly": [],
  "wrong": [
   "justin bieber",
   "chris brown",
   "trey songz",
   "the weeknd",
   "usher's son",
   "usher raymond v",
   "raymond"
  ],
  "explain": "Usher broke through in the late 1990s with R&B hits including \"You Make Me Wanna...\" and \"Nice & Slow.\" His 2004 album Confessions produced the Billboard Hot 100 No. 1 hits \"Yeah!\", \"Burn,\" and \"Confessions Part II.\" He headlined the Super Bowl LVIII halftime show in Las Vegas in 2024 (Billboard; Recording Academy; NFL; Wikipedia)."
 }
]
,

    // 2026-12-23 locked by Luke: Spotlight. Q1 David Beckham career clues. Q2 Reese Witherspoon / Legally Blonde. Q3 singer and song pairs.
[
 {
  "type": "reveal",
  "kind": "celebrity",
  "visual": "⚽",
  "prompt": "Name this soccer star from his career clues.",
  "clues": [
   "He began his club career at Manchester United, won major trophies there, and later played for Real Madrid.",
   "He captained England, became famous for bending free kicks, and later moved to the LA Galaxy.",
   "His wife, Victoria, used to be a Spice Girl (Posh Spice), and he is a co-owner of Inter Miami."
  ],
  "answer": "David Beckham",
  "accept": [
   "David Beckham",
   "Beckham",
   "Dave Beckham",
   "David Beckam",
   "David Bekham",
   "David Beckhamm",
   "Sir David Beckham",
   "David Robert Joseph Beckham"
  ],
  "exactOnly": [
   "Beckham"
  ],
  "wrong": [
   "odell beckham",
   "odell beckham jr",
   "odell beckham junior",
   "victoria beckham",
   "posh spice",
   "cristiano ronaldo",
   "lionel messi",
   "wayne rooney",
   "steven gerrard",
   "frank lampard"
  ],
  "explain": "David Beckham began his senior career at Manchester United, where he won six Premier League titles and the 1999 Champions League, then played for Real Madrid and won La Liga. He captained England, was famous for bending free kicks, and later played for the LA Galaxy. He married Victoria Beckham, formerly Posh Spice, in 1999 and is a co-owner of Inter Miami (Manchester United; Real Madrid; England Football; MLS; Wikipedia)."
 },
 {
  "type": "mc",
  "visual": "🎬",
  "q": "Which actress played Elle Woods, the fashion-loving student who follows her ex to Harvard Law, in Legally Blonde?",
  "options": [
   "Reese Witherspoon",
   "Cameron Diaz",
   "Jennifer Aniston",
   "Kate Hudson"
  ],
  "a": 0,
  "explain": "Reese Witherspoon starred as Elle Woods in Legally Blonde, which opened in the US on July 13, 2001 (MGM; AFI Catalog; Box Office Mojo)."
 },
 {
  "type": "match",
  "kind": "singer",
  "visual": "🎵",
  "q": "Match each singer to their hit song.",
  "left": [
   "Bruno Mars",
   "Dua Lipa",
   "Harry Styles",
   "Lizzo"
  ],
  "right": [
   "About Damn Time",
   "That's What I Like",
   "Levitating",
   "As It Was"
  ],
  "pairs": [
   1,
   2,
   3,
   0
  ],
  "hint": {
   "en": "Tap a singer, then their song, to pair them.",
   "es": "Toca a un cantante y luego su canción para emparejarlos."
  },
  "explain": "Bruno Mars released \"That's What I Like\" in 2017, Dua Lipa's \"Levitating\" came out in 2020, Harry Styles released \"As It Was\" in 2022, and Lizzo released \"About Damn Time\" in 2022 (Billboard; Wikipedia)."
 }
]
,

    // 2026-12-24 locked by Luke: Spotlight. Q1 Lamine Yamal multiple choice. Q2 actor and character match. Q3 Michael Jackson songs, pick all that apply.
[
 {
  "type": "mc",
  "visual": "⚽",
  "q": "Which Spanish teenager was named Young Player of the Tournament at Euro 2024?",
  "options": ["Lamine Yamal", "Pedri", "Gavi", "Nico Williams"],
  "a": 0,
  "explain": "Lamine Yamal of Spain was named Young Player of the Tournament at UEFA Euro 2024. He scored in the semi-final against France, and Spain won the final against England (UEFA; Wikipedia)."
 },
 {
  "type": "match",
  "kind": "actor",
  "visual": "🎬",
  "q": "Match each actor to the character they play.",
  "left": ["Cillian Murphy", "Florence Pugh", "Saoirse Ronan", "Jon Hamm"],
  "right": ["Yelena Belova", "Don Draper", "Thomas Shelby", "Lady Bird"],
  "pairs": [2, 0, 3, 1],
  "hint": {
   "en": "Tap an actor, then the character they play, to pair them.",
   "es": "Toca a un actor y luego a su personaje para emparejarlos."
  },
  "explain": "Cillian Murphy played Thomas Shelby in Peaky Blinders (2013–2022). Florence Pugh played Yelena Belova in Black Widow (2021) and later Marvel projects. Saoirse Ronan played the title role in Lady Bird (2017). Jon Hamm played Don Draper in Mad Men (2007–2015) (BBC; Marvel Studios; A24; AMC; Wikipedia)."
 },
 {
  "type": "multi",
  "kind": "singer",
  "visual": "🎵",
  "q": "Tap all the Michael Jackson songs.",
  "options": ["Billie Jean", "Like a Prayer", "Beat It", "Purple Rain", "Thriller", "Sweet Child O' Mine", "Smooth Criminal"],
  "answers": [0, 2, 4, 6],
  "hint": {
   "en": "Tap every song that fits, then tap Submit.",
   "es": "Toca cada canción que corresponda y luego toca Enviar."
  },
  "explain": "Billie Jean, Beat It, and Thriller are Michael Jackson songs from the album Thriller. Smooth Criminal is from his album Bad. Like a Prayer is by Madonna, Purple Rain is by Prince, and Sweet Child O' Mine is by Guns N' Roses (Michael Jackson official site; Madonna; Prince; Guns N' Roses; Wikipedia)."
 }
]
,

    // 2026-12-25 locked by Luke: Spotlight. Q1 Max Verstappen 19 wins multiple choice. Q2 Emma Stone reveal. Q3 singer and song match.
[
 {
  "type": "mc",
  "q": "Which Formula 1 driver won a record 19 races in a single season in 2023?",
  "options": [
   "Lewis Hamilton",
   "Max Verstappen",
   "Charles Leclerc",
   "Lando Norris"
  ],
  "a": 1,
  "explain": "Max Verstappen won 19 of 22 Grands Prix for Red Bull Racing in 2023, breaking his own single-season F1 record of 15 wins from 2022."
 },
 {
  "type": "reveal",
  "kind": "actor",
  "prompt": "Name this actress from her career clues.",
  "clues": [
   "She won the Academy Award for Best Actress for playing Mia, an aspiring actress, in the musical La La Land.",
   "She also starred in the teen comedy Superbad, her breakout high-school role.",
   "She was the main actress in Easy A, and later starred in Poor Things."
  ],
  "answer": "Emma Stone",
  "accept": [
   "Emma Stone",
   "Emma",
   "Emily Stone",
   "Emma Stonee",
   "Emma Stonne",
   "Emma Ston",
   "Emma Stones",
   "Ema Stone",
   "Emma Stnoe",
   "Emma Stome",
   "Emma Stoen"
  ],
  "exactOnly": [
   "Emma"
  ],
  "wrong": [
   "stone",
   "emma watson",
   "emma roberts",
   "emma thompson",
   "ryan gosling",
   "la la land",
   "poor things",
   "easy a",
   "superbad",
   "poor things",
   "jennifer lawrence",
   "emma stone watson"
  ],
  "explain": "Emma Stone won Best Actress for playing Mia in La La Land at the 89th Academy Awards in 2017. She had a breakout role in Superbad (2007), starred as the lead in Easy A (2010), and later won Best Actress again for Poor Things at the 96th Academy Awards in 2024 (Academy of Motion Picture Arts and Sciences; Wikipedia)."
 },
 {
  "type": "match",
  "kind": "singer",
  "q": "Match each singer to their song.",
  "left": [
   "John Legend",
   "Sam Smith",
   "Lana Del Rey",
   "Shawn Mendes"
  ],
  "right": [
   "Video Games",
   "In My Blood",
   "Ordinary People",
   "Too Good at Goodbyes"
  ],
  "pairs": [
   2,
   3,
   0,
   1
  ],
  "hint": {
   "en": "Tap a singer, then their song, to pair them.",
   "es": "Toca a un cantante y luego su canción para emparejarlos."
  },
  "explain": "John Legend released \"Ordinary People\" in 2004 on Get Lifted. Lana Del Rey released \"Video Games\" in 2011. Sam Smith released \"Too Good at Goodbyes\" in 2017. Shawn Mendes released \"In My Blood\" in 2018 (Billboard; Wikipedia)."
 }
]
,

    // 2026-12-26 locked by Luke: Spotlight. Q1 Peyton Manning multiple choice. Q2 actor and character match. Q3 Rihanna reveal.
[
 {
  "type": "mc",
  "q": "Which NFL quarterback was the first to win a Super Bowl as a starter with two different franchises?",
  "options": [
   "Tom Brady",
   "Peyton Manning",
   "Joe Montana",
   "Brett Favre"
  ],
  "a": 1,
  "explain": "Peyton Manning won Super Bowl XLI with the Indianapolis Colts and Super Bowl 50 with the Denver Broncos, the first starting quarterback to win a Super Bowl with two different franchises. Tom Brady later did it with the Tampa Bay Buccaneers in Super Bowl LV in 2021 (NFL.com; Pro Football Hall of Fame)."
 },
 {
  "type": "match",
  "kind": "actor",
  "q": "Match each actor to the character they play.",
  "left": [
   "Keanu Reeves",
   "Christian Bale",
   "Uma Thurman",
   "Jodie Foster"
  ],
  "right": [
   "Mia Wallace",
   "Clarice Starling",
   "Neo",
   "Patrick Bateman"
  ],
  "pairs": [
   2,
   3,
   0,
   1
  ],
  "hint": {
   "en": "Tap an actor, then the character they play, to pair them.",
   "es": "Toca a un actor y luego a su personaje para emparejarlos."
  },
  "explain": "Keanu Reeves played Neo in The Matrix (1999). Christian Bale played Patrick Bateman in American Psycho (2000). Uma Thurman played Mia Wallace in Pulp Fiction (1994). Jodie Foster played Clarice Starling in The Silence of the Lambs (1991) (Wikipedia)."
 },
 {
  "type": "reveal",
  "kind": "singer",
  "prompt": "Name this singer from her career clues.",
  "clues": [
   "She is a singer from Barbados whose debut album was Music of the Sun.",
   "She broke through with the hit \"Umbrella\" and later released \"Diamonds\" and \"We Found Love.\"",
   "She founded the makeup brand Fenty Beauty."
  ],
  "answer": "Rihanna",
  "accept": [
   "Rihanna",
   "Rihanna Fenty",
   "Robyn Rihanna Fenty",
   "Rihana",
   "Rhianna",
   "Rianna",
   "Rihanna Fenty"
  ],
  "exactOnly": [],
  "wrong": [
   "beyonce",
   "beyoncé",
   "nicki minaj",
   "shakira",
   "alicia keys",
   "fenty",
   "fenty beauty",
   "umbrella"
  ],
  "explain": "Rihanna, born Robyn Rihanna Fenty in Barbados, released Music of the Sun in 2005, broke through with \"Umbrella\" in 2007, and later released \"Diamonds\" and \"We Found Love.\" She founded Fenty Beauty in 2017 (Rihanna official site; Billboard; Wikipedia)."
 }
]
,

    // 2026-12-27 draft for Luke: Spotlight. Q1 Chris Evert multiple choice. Q2 Superman actors, pick all that apply. Q3 Johnny Cash reveal.
[
 {
  "type": "mc",
  "q": "Which tennis player holds the women's record for the most French Open singles titles?",
  "options": [
   "Chris Evert",
   "Justine Henin",
   "Monica Seles",
   "Ashleigh Barty"
  ],
  "a": 0,
  "explain": "Chris Evert won the French Open women's singles title seven times, in 1974, 1975, 1979, 1980, 1983, 1985 and 1986, the most of any woman (Roland-Garros; Guinness World Records; Wikipedia)."
 },
 {
  "type": "multi",
  "kind": "actor",
  "q": "Which of these actors played the title role in a live-action Superman film?",
  "options": [
   "Christopher Reeve",
   "Jack Nicholson",
   "Henry Cavill",
   "Al Pacino",
   "Brandon Routh",
   "Robert De Niro"
  ],
  "answers": [
   0,
   2,
   4
  ],
  "hint": {
   "en": "Tap every actor that fits, then tap Submit.",
   "es": "Toca a cada actor que corresponda y luego toca Enviar."
  },
  "explain": "Christopher Reeve played Superman in Superman (1978) and its sequels. Brandon Routh played Superman in Superman Returns (2006). Henry Cavill played Superman in Man of Steel (2013) and later DC films. Jack Nicholson, Al Pacino and Robert De Niro have not played the title role in a live-action Superman film (Wikipedia)."
 },
 {
  "type": "reveal",
  "kind": "singer",
  "prompt": "Name this singer from his career clues.",
  "clues": [
   "He was a country singer from Arkansas who often performed dressed in black.",
   "He recorded the hits \"I Walk the Line,\" \"Ring of Fire,\" and \"Folsom Prison Blues.\"",
   "He was married to June Carter and was inducted into the Country Music Hall of Fame."
  ],
  "answer": "Johnny Cash",
  "accept": [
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
  "exactOnly": [],
  "wrong": [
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
  "explain": "Johnny Cash, born J. R. Cash in Kingsland, Arkansas, became known as the Man in Black, recorded \"I Walk the Line,\" \"Ring of Fire,\" and \"Folsom Prison Blues,\" married June Carter, and was inducted into the Country Music Hall of Fame in 1980 (Country Music Hall of Fame; Johnny Cash official site; Wikipedia)."
 }
]
,

    // 2026-12-28 draft for Luke: Spotlight. Q1 Tim Duncan swimming multiple choice. Q2 actor and character match. Q3 Freddie Mercury reveal. Text only, no photo.
[
 {
  "type": "mc",
  "q": "Before turning to basketball as a teenager, Tim Duncan hoped to compete in which sport?",
  "options": [
   "Tennis",
   "Swimming",
   "Baseball",
   "Track and field"
  ],
  "a": 1,
  "explain": "Tim Duncan grew up swimming competitively in the U.S. Virgin Islands and hoped to swim in the Olympics. Hurricane Hugo destroyed the island's only Olympic-size pool in 1989, and he turned to basketball as a teenager (NBA.com; ESPN; Wikipedia)."
 },
 {
  "type": "match",
  "kind": "actor",
  "q": "Match each actor to the character they play.",
  "left": [
   "Russell Crowe",
   "Mark Hamill",
   "Nicolas Cage",
   "Anthony Hopkins"
  ],
  "right": [
   "Hannibal Lecter",
   "Benjamin Gates",
   "Maximus Decimus Meridius",
   "Luke Skywalker"
  ],
  "pairs": [
   2,
   3,
   1,
   0
  ],
  "hint": {
   "en": "Tap an actor, then the character they play, to pair them.",
   "es": "Toca a un actor y luego a su personaje para emparejarlos."
  },
  "explain": "Russell Crowe played Maximus Decimus Meridius in Gladiator (2000). Mark Hamill played Luke Skywalker in the Star Wars films, starting with the original Star Wars in 1977. Nicolas Cage played Benjamin Gates in National Treasure (2004) and its sequel. Anthony Hopkins played Hannibal Lecter in The Silence of the Lambs (1991) (DreamWorks; Lucasfilm; Disney; Orion; Wikipedia)."
 },
 {
  "type": "reveal",
  "kind": "singer",
  "prompt": "Name this singer from his career clues.",
  "clues": [
   "Born in Zanzibar in 1946, he learned piano at boarding school in India and later sang \"Bicycle Race.\"",
   "As a young art student in England, he joined a band called Smile and persuaded its members to rename it.",
   "He wrote and sang \"Killer Queen,\" \"Somebody to Love,\" and \"Don't Stop Me Now.\""
  ],
  "answer": "Freddie Mercury",
  "accept": [
   "Freddie Mercury",
   "Freddy Mercury",
   "Fred Mercury",
   "Freddie Mercuri",
   "Freddy Mercuri",
   "Farrokh Bulsara",
   "Freddie Mercuryy",
   "Freddie Mercurry",
   "Freddie Mercery"
  ],
  "exactOnly": [],
  "wrong": [
   "freddie",
   "freddy",
   "brian may",
   "roger taylor",
   "john deacon",
   "david bowie",
   "elton john",
   "bicycle race",
   "killer queen"
  ],
  "explain": "Freddie Mercury, born Farrokh Bulsara in Zanzibar in 1946, learned piano at boarding school in India, joined the band Smile in England and persuaded the others to rename it, and wrote and sang \"Bicycle Race,\" \"Killer Queen,\" \"Somebody to Love,\" and \"Don't Stop Me Now\" (Queen official site; Wikipedia)."
 }
]
,

    // 2026-12-29 locked by Luke: Spotlight. Q1 Phil Jackson multiple choice. Q2 Friends characters, pick all that apply. Q3 song and artist match. Text only, no photo.
[
 {
  "type": "mc",
  "q": "Which coach, nicknamed the 'Zen Master,' won a record 11 NBA championships as head coach of the Chicago Bulls and Los Angeles Lakers?",
  "options": [
   "Gregg Popovich",
   "Phil Jackson",
   "Pat Riley",
   "Steve Kerr"
  ],
  "a": 1,
  "explain": "Phil Jackson, nicknamed the Zen Master, won six NBA championships as head coach of the Chicago Bulls and five more with the Los Angeles Lakers, a record 11 titles as a head coach (NBA.com; Basketball-Reference; Wikipedia)."
 },
 {
  "type": "multi",
  "kind": "celebrity",
  "q": "Which of these characters are main characters on Friends?",
  "options": [
   "Ted Mosby",
   "Phoebe Buffay",
   "George Costanza",
   "Michael Scott",
   "Joey Tribbiani",
   "Elaine Benes",
   "Rachel Green",
   "Cosmo Kramer"
  ],
  "answers": [
   1,
   4,
   6
  ],
  "hint": {
   "en": "Tap every character that fits, then tap Submit.",
   "es": "Toca a cada personaje que corresponda y luego toca Enviar."
  },
  "explain": "Phoebe Buffay, Joey Tribbiani, and Rachel Green are main characters on Friends. Ted Mosby is from How I Met Your Mother, Michael Scott is from The Office, and George Costanza, Elaine Benes, and Cosmo Kramer are from Seinfeld (NBC; Wikipedia)."
 },
 {
  "type": "match",
  "kind": "singer",
  "q": "Match each song to the artist who made it famous.",
  "left": [
   "Purple Haze",
   "Girls Just Want to Have Fun",
   "Stairway to Heaven",
   "Sk8er Boi"
  ],
  "right": [
   "Led Zeppelin",
   "Avril Lavigne",
   "Jimi Hendrix",
   "Cyndi Lauper"
  ],
  "pairs": [
   2,
   3,
   0,
   1
  ],
  "hint": {
   "en": "Tap a song, then the artist who made it famous, to pair them.",
   "es": "Toca una canción y luego al artista que la hizo famosa para emparejarlos."
  },
  "explain": "Jimi Hendrix made \"Purple Haze\" famous in 1967. Cyndi Lauper made \"Girls Just Want to Have Fun\" famous in 1983. Led Zeppelin made \"Stairway to Heaven\" famous in 1971. Avril Lavigne made \"Sk8er Boi\" famous in 2002 (official artist catalogs; Wikipedia)."
 }
]
,

    // 2026-12-30 locked by Luke: Spotlight. Q1 March Madness typed answer. Q2 Knives Out actors, pick all that apply. Q3 Ray Charles clue reveal. Text only, no photo.
[
 {
  "type": "text",
  "q": "What two-word nickname is given to the NCAA's annual college basketball tournament, when fans fill out brackets?",
  "answers": [
   "march madness",
   "marchmadness",
   "the march madness"
  ],
  "aliases": [
   "march madnes",
   "march madess",
   "march madnes s",
   "march madnness",
   "marc madness",
   "march madnss"
  ],
  "wrong": [
   "final four",
   "sweet sixteen",
   "ncaa tournament",
   "the big dance",
   "elite eight"
  ],
  "explain": "March Madness is the nickname for the NCAA Division I men's college basketball tournament, when fans fill out brackets. The women's tournament is also often called March Madness (NCAA; Wikipedia)."
 },
 {
  "type": "multi",
  "kind": "celebrity",
  "q": "Which of these actors appeared in the 2019 movie Knives Out?",
  "options": [
   "Chris Evans",
   "Ryan Reynolds",
   "Jamie Lee Curtis",
   "Channing Tatum",
   "Ana de Armas",
   "Anna Kendrick"
  ],
  "answers": [
   0,
   2,
   4
  ],
  "hint": {
   "en": "You can select more than one. Tap every actor that fits, then tap Submit.",
   "es": "Puedes elegir más de uno. Toca a cada actor que corresponda y luego toca Enviar."
  },
  "explain": "Chris Evans played Ransom Drysdale, Jamie Lee Curtis played Linda Drysdale, and Ana de Armas played Marta Cabrera in Knives Out (2019). Ryan Reynolds, Channing Tatum, and Anna Kendrick did not appear in that film (Lionsgate; Wikipedia)."
 },
 {
  "type": "reveal",
  "kind": "singer",
  "prompt": "Name this musician from his career clues.",
  "clues": [
   "He helped pioneer soul music by combining gospel, blues, and jazz.",
   "He lost his sight as a child and became known for wearing dark sunglasses.",
   "His hits include \"Hit the Road Jack\" and \"Georgia on My Mind.\""
  ],
  "answer": "Ray Charles",
  "accept": [
   "Ray Charles",
   "Ray Charles Robinson",
   "Ray",
   "Charles",
   "Ray Charlse",
   "Ray Charle",
   "Ray Charls"
  ],
  "exactOnly": [
   "Ray",
   "Charles"
  ],
  "wrong": [
   "ray charles jr",
   "stevie wonder",
   "sam cooke",
   "james brown",
   "aretha franklin",
   "hit the road jack",
   "georgia on my mind"
  ],
  "explain": "Ray Charles, born Ray Charles Robinson, lost his sight as a child, became known for wearing dark sunglasses, and helped pioneer soul music by combining gospel, blues, and jazz. His hits include \"Hit the Road Jack\" and \"Georgia on My Mind\" (Ray Charles official site; Billboard; Wikipedia)."
 }
]
,

    // 2026-12-31 draft for Luke: Spotlight. Q1 Shai Gilgeous-Alexander multiple choice. Q2 The Walking Dead typed answer. Q3 Steve Carell clue reveal. Text only, no photo.
[
 {
  "type": "mc",
  "q": "Which team did Shai Gilgeous-Alexander lead to the 2025 NBA championship?",
  "options": [
   "Portland Trail Blazers",
   "Oklahoma City Thunder",
   "Sacramento Kings",
   "Utah Jazz"
  ],
  "a": 1,
  "explain": "Shai Gilgeous-Alexander was the 2025 NBA Finals MVP when the Oklahoma City Thunder beat the Indiana Pacers."
 },
 {
  "type": "text",
  "q": "Which zombie TV series stars Andrew Lincoln as sheriff's deputy Rick Grimes?",
  "answers": [
   "the walking dead",
   "walking dead",
   "the walking dead tv series"
  ],
  "aliases": [
   "walking dead tv",
   "the walking dead series"
  ],
  "wrong": [
   "the last of us",
   "fear the walking dead",
   "z nation",
   "i am a hero"
  ],
  "explain": "Andrew Lincoln stars as sheriff's deputy Rick Grimes in The Walking Dead."
 },
 {
  "type": "reveal",
  "kind": "actor",
  "prompt": "Name this TV star from his career clues.",
  "clues": [
   "He got his big break as a correspondent on \"The Daily Show.\"",
   "He starred as Andy Stitzer in the comedy \"The 40-Year-Old Virgin.\"",
   "He played Michael Scott, the boss at Dunder Mifflin, on \"The Office.\""
  ],
  "answer": "Steve Carell",
  "accept": [
   "Steve Carell",
   "Carell",
   "Steven Carell",
   "Steve Carrell",
   "Steve Carel"
  ],
  "exactOnly": [],
  "wrong": [
   "michael scott",
   "ricky gervais",
   "will ferrell",
   "john krasinski",
   "rainn wilson"
  ],
  "explain": "Steve Carell got his big break as a correspondent on \"The Daily Show.\" He starred as Andy Stitzer in \"The 40-Year-Old Virgin,\" and he played Michael Scott, the boss at Dunder Mifflin, on \"The Office.\""
 }
]
,

    // 2027-01-01 draft for Luke: Spotlight. Q1 Green Bay Packers multiple choice. Q2 actor and character match. Q3 Elvis Presley songs pick-all. Text only, no photo.
[
 {
  "type": "mc",
  "q": "Which NFL team plays its home games at Lambeau Field?",
  "options": [
   "Chicago Bears",
   "Green Bay Packers",
   "Detroit Lions",
   "Minnesota Vikings"
  ],
  "a": 1,
  "explain": "The Green Bay Packers play their home games at Lambeau Field in Green Bay, Wisconsin (Packers.com; NFL)."
 },
 {
  "type": "match",
  "kind": "actor",
  "q": "Match each actor to the character they play.",
  "left": [
   "Brad Pitt",
   "Samuel L. Jackson",
   "Anne Hathaway",
   "Leonardo DiCaprio"
  ],
  "right": [
   "Benjamin Button",
   "Andy Sachs",
   "Mace Windu",
   "Frank Abagnale Jr."
  ],
  "pairs": [
   0,
   2,
   1,
   3
  ],
  "hint": {
   "en": "Tap an actor, then the character they play, to pair them.",
   "es": "Toca a un actor y luego a su personaje para emparejarlos."
  },
  "explain": "Brad Pitt played Benjamin Button in The Curious Case of Benjamin Button (2008). Samuel L. Jackson played Mace Windu in the Star Wars prequel films, starting with The Phantom Menace (1999). Anne Hathaway played Andy Sachs in The Devil Wears Prada (2006). Leonardo DiCaprio played Frank Abagnale Jr. in Catch Me If You Can (2002) (Paramount; Lucasfilm; 20th Century Fox; DreamWorks; Wikipedia)."
 },
 {
  "type": "multi",
  "kind": "singer",
  "q": "Which of these songs did Elvis Presley record?",
  "options": [
   "Hound Dog",
   "Like a Prayer",
   "Jailhouse Rock",
   "Thriller",
   "Can't Help Falling in Love",
   "Billie Jean"
  ],
  "answers": [
   0,
   2,
   4
  ],
  "hint": {
   "en": "You can select more than one. Tap every song that fits, then tap Submit.",
   "es": "Puedes elegir más de una. Toca cada canción que corresponda y luego toca Enviar."
  },
  "explain": "Elvis Presley recorded \"Hound Dog,\" \"Jailhouse Rock,\" and \"Can't Help Falling in Love.\" \"Like a Prayer\" is by Madonna, and \"Thriller\" and \"Billie Jean\" are by Michael Jackson (Elvis Presley official site; Billboard; Wikipedia)."
 }
]
,

    // 2027-01-02 draft for Luke: Spotlight. Q1 soccer players multiple choice. Q2 Best Picture pick-all. Q3 Bob Marley clue reveal. Text only, no photo.
[
 {
  "type": "mc",
  "q": "Once a player gets a red card in a soccer match, how many field players are left on that team?",
  "options": ["9", "10", "11", "12"],
  "a": 0,
  "explain": "A sent-off player can't be replaced, so the team is left with 9 field players plus the goalkeeper (IFAB Laws of the Game)."
 },
 {
  "type": "multi",
  "kind": "movie",
  "q": "Which of these movies won the Academy Award for Best Picture?",
  "options": ["Get Out", "The Departed", "Birdman", "The Martian", "Slumdog Millionaire", "No Country for Old Men"],
  "answers": [1, 4, 5],
  "hint": {
   "en": "You can select more than one. Tap every movie that fits, then tap Submit.",
   "es": "Puedes elegir más de una. Toca cada película que corresponda y luego toca Enviar."
  },
  "explain": "The Departed won Best Picture at the 2007 Oscars, No Country for Old Men won at the 2008 Oscars, and Slumdog Millionaire won at the 2009 Oscars. Get Out, Birdman, and The Martian were nominated in other years and did not win Best Picture (Academy of Motion Picture Arts and Sciences)."
 },
 {
  "type": "reveal",
  "kind": "singer",
  "prompt": "Name this singer from his career clues.",
  "clues": [
   "Born in Nine Mile, Jamaica, in 1945, he later moved to Kingston and formed a group with childhood friends.",
   "His international breakthrough included the live hit \"No Woman, No Cry.\"",
   "His 1977 album Exodus includes \"Three Little Birds,\" \"Jamming,\" and \"One Love.\""
  ],
  "answer": "Bob Marley",
  "accept": ["Bob Marley", "Bob Marly", "Bob Marleyy", "Robert Marley", "Robert Nesta Marley", "Nesta Marley", "Bob Marley and the Wailers"],
  "exactOnly": [],
  "wrong": ["bob", "marley", "peter tosh", "bunny wailer", "jimmy cliff", "shaggy", "sean paul", "exodus", "three little birds"],
  "explain": "Bob Marley was born Robert Nesta Marley in Nine Mile, Jamaica, in 1945, formed the Wailers, broke through internationally with the live hit \"No Woman, No Cry,\" and released Exodus in 1977, with \"Three Little Birds,\" \"Jamming,\" and \"One Love\" (Bob Marley official site; Wikipedia)."
 }
]
  ],
  // ---------- 4. WORD CHALLENGE (one game per day, rotating) ----------
  // Word Flip hint types: "definition", "synonym", "antonym", "riddle"
  wordFlip: [
    [ ["CASTLE", "definition", "A large fortified building with towers"], ["BRIGHT", "synonym", "Vivid, luminous"], ["SILENT", "antonym", "Opposite of noisy"], ["GARDEN", "riddle", "I have beds but no one sleeps in me"], ["JOURNEY", "definition", "Traveling from one place to another"], ["FORTUNE", "synonym", "Wealth, luck"] ],
    [ ["PLANET", "definition", "A large body orbiting a star"], ["ANCIENT", "antonym", "Opposite of modern"], ["MIRROR", "riddle", "I show you yourself but I'm not alive"], ["HARBOR", "definition", "A sheltered place for ships"], ["GENUINE", "synonym", "Authentic, real"], ["WHISPER", "antonym", "Opposite of shout"] ],
    [ ["TICKET", "definition", "Paper pass that gets you into a show or onto a train"], ["GENTLE", "synonym", "Mild, tender"], ["HIDDEN", "antonym", "Opposite of visible"], ["BUTTON", "riddle", "I have holes, yet I keep your shirt closed"], ["KITCHEN", "definition", "Room where meals are cooked"], ["FREEDOM", "synonym", "Liberty, independence"] ],
    [ ["ISLAND", "definition", "Land surrounded by water"], ["POLITE", "antonym", "Opposite of rude"], ["PILLOW", "riddle", "I hold your head every night but have no arms"], ["FAMOUS", "synonym", "Well-known, celebrated"], ["THIRSTY", "definition", "Needing something to drink"], ["CURIOUS", "synonym", "Inquisitive, eager to know"] ],
    [ ["COMPASS", "definition", "Tool whose needle points north"], ["FRAGILE", "synonym", "Delicate, easily broken"], ["SHALLOW", "antonym", "Opposite of deep"], ["PENCIL", "riddle", "I have a lead role but never act"], ["DESERT", "definition", "Dry, sandy region with little rain"], ["BRAVERY", "synonym", "Courage, valor"] ],
    [ ["PYRAMID", "definition", "Ancient Egyptian tomb with triangular sides"], ["NIMBLE", "synonym", "Agile, quick on your feet"], ["ARRIVE", "antonym", "Opposite of depart"], ["SPONGE", "riddle", "I'm full of holes but still hold water"], ["LANTERN", "definition", "Portable case that holds a light"], ["EXPAND", "antonym", "Opposite of shrink"] ],
    [ ["GLACIER", "definition", "Slow-moving river of ice"], ["VACANT", "synonym", "Empty, unoccupied"], ["MODEST", "antonym", "Opposite of boastful"], ["KETTLE", "riddle", "I whistle when I'm hot, but I'm not a person"], ["PILGRIM", "definition", "A person journeying to a holy place"], ["PUZZLE", "synonym", "Riddle, brainteaser"] ],
    [ ["MAGNET", "definition", "Object that attracts iron"], ["CLUMSY", "synonym", "Awkward, bumbling"], ["ASCEND", "antonym", "Opposite of descend"], ["CARPET", "riddle", "I lie on the floor all day and get walked all over"], ["THUNDER", "definition", "Loud rumble that follows lightning"], ["PLENTY", "synonym", "Abundance, a lot"] ],
    [ ["ORCHARD", "definition", "Field of fruit trees"], ["HOSTILE", "antonym", "Opposite of friendly"], ["CUNNING", "synonym", "Sly, crafty"], ["BOTTLE", "riddle", "I have a neck but no head"], ["BARREN", "antonym", "Opposite of fertile"], ["SUMMIT", "definition", "Highest point of a mountain"] ],
    // ---- APPENDED Word Nerd week 2 (staged 2026-10-28) ----
    [["GALAXY","definition","Huge system of stars, like the Milky Way"],["SIMPLE","antonym","Opposite of complicated"],["TEAPOT","riddle","I'm short and stout, with a handle and a spout"],["WEALTHY","synonym","Rich, affluent"],["BICYCLE","definition","Two-wheeled vehicle you pedal"],["OBVIOUS","synonym","Clear, plain to see"]],
    // ---- APPENDED Word Nerd week 2 EXTRA (staged 2026-10-30, Fact Checker + Tester PASS — clear to merge (TG appending)) ----
    [["PUMPKIN","definition","A harvest favourite with a tough outer shell"],["RAINBOW","definition","A fleeting display with a full spectrum"],["GIRAFFE","definition","A spotted browser with a lofty outlook"],["PICKLE","definition","A tangy guest in a sandwich"],["CACTUS","definition","A slow grower with built-in defences"],["WALRUS","definition","A heavyweight that lounges near icy seas"]]
,
    [
      [
        "LIBRARY",
        "riddle",
        "I hold thousands of stories, and everyone inside whispers"
      ],
      [
        "PRIVATE",
        "antonym",
        "Opposite of public"
      ],
      [
        "MAGAZINE",
        "definition",
        "A glossy publication with articles and photos, issued weekly or monthly"
      ],
      [
        "CALENDAR",
        "riddle",
        "My days are numbered, and I hang on the wall"
      ],
      [
        "AMBULANCE",
        "definition",
        "An emergency vehicle that rushes the injured to the hospital"
      ],
      [
        "LANDSCAPE",
        "definition",
        "A wide view of natural scenery, or a painting of one"
      ]
    ],
    [
      [
        "BUFFALO",
        "definition",
        "A large shaggy grazing animal of the plains"
      ],
      [
        "VINTAGE",
        "synonym",
        "Classic, retro, from a past era"
      ],
      [
        "NECKLACE",
        "definition",
        "Jewelry worn around the throat"
      ],
      [
        "WILDLIFE",
        "definition",
        "Animals living freely in nature"
      ],
      [
        "WAREHOUSE",
        "definition",
        "A big building for storing goods"
      ],
      [
        "ASTRONAUT",
        "riddle",
        "I wear a suit with a bubble helmet and float around outside the Earth"
      ]
    ],

    // 2026-12-03 approved: Unscramble (harder hints).
    [
      [
        "HORIZON",
        "riddle",
        "The more you chase me, the farther I run, though I am always in sight."
      ],
      [
        "CANDLE",
        "definition",
        "The power of this wax light was once the standard unit for measuring brightness."
      ],
      [
        "LOYAL",
        "antonym",
        "Opposite of fickle."
      ],
      [
        "CRYSTAL",
        "definition",
        "A solid whose atoms line up in a repeating lattice, such as quartz or salt."
      ],
      [
        "HARVEST",
        "riddle",
        "A September full moon takes my name, because farmers once worked by its light."
      ],
      [
        "LIGHTHOUSE",
        "definition",
        "The Pharos of Alexandria, one of the Seven Wonders, was the most famous one."
      ]
    ],

    // 2026-12-08 draft: Unscramble (winter set).
    [
      [
        "SLEIGH",
        "riddle",
        "Eight reindeer pull me across the sky on Christmas Eve."
      ],
      [
        "CAUTIOUS",
        "antonym",
        "Opposite of reckless."
      ],
      [
        "TRANQUIL",
        "synonym",
        "Calm, peaceful, serene."
      ],
      [
        "ECLIPSE",
        "definition",
        "What happens when the Moon passes between the Sun and Earth and blocks the Sun's light."
      ],
      [
        "AVALANCHE",
        "riddle",
        "Colorado's NHL team is named for this mountain hazard."
      ],
      [
        "FROSTBITE",
        "definition",
        "Injury to skin, often on fingers and toes, caused by freezing cold."
      ]
    ],
    // 2026-12-18 DRAFT (not yet approved by Luke): Unscramble set 15 (Dec 18 is the Unscramble day of the 5-day cycle). Fresh words, none used before.
[
     [
      "ROCKET",
      "riddle",
      "Leaves a fiery trail on the pad"
     ],
     [
      "HONEST",
      "riddle",
      "Doesn't fudge the numbers"
     ],
     [
      "TIMID",
      "riddle",
      "Hangs back at the edge of the room"
     ],
     [
      "PIANO",
      "riddle",
      "Eighty-eight choices, black and white"
     ],
     [
      "CANYON",
      "riddle",
      "Carved out over millions of years"
     ],
     [
      "RAPID",
      "riddle",
      "Blink and it's gone"
     ]
    ],
    // 2026-12-23 locked by Luke: Unscramble set 16.
[
 [
  "ANCHOR",
  "definition",
  "A heavy hook that keeps a ship from drifting"
 ],
 [
  "VELVET",
  "definition",
  "A soft fabric with a short, thick pile"
 ],
 [
  "FALCON",
  "definition",
  "A fast bird of prey, sometimes trained to hunt"
 ],
 [
  "MOSAIC",
  "definition",
  "A picture made from small pieces of colored tile or glass"
 ],
 [
  "CITADEL",
  "synonym",
  "A fortress; a stronghold"
 ],
 [
  "BLIZZARD",
  "definition",
  "A severe snowstorm with strong wind"
 ]
]
,
    // 2026-12-28 draft for Luke: Unscramble set 17.
[
 [
  "MELODY",
  "synonym",
  "A tune; a succession of musical notes"
 ],
 [
  "FOSSIL",
  "definition",
  "Preserved remains or traces of an organism from a past geological age"
 ],
 [
  "ENCORE",
  "riddle",
  "Applause brings me out after the performers seem to have finished"
 ],
 [
  "TUNDRA",
  "definition",
  "A treeless Arctic region where the ground below the surface stays frozen"
 ],
 [
  "BALCONY",
  "definition",
  "A railed platform projecting from an upper floor of a building"
 ],
 [
  "DINOSAUR",
  "definition",
  "A prehistoric reptile that lived millions of years ago"
 ]
],
    // 2027-01-02 draft for Luke: Unscramble set 18.
[
 ["VOLCANO", "definition", "A mountain that can erupt and pour out lava and ash"],
 ["DOLPHIN", "definition", "A smart sea mammal that breathes air and often leaps beside boats"],
 ["SPHINX", "definition", "A mythical creature with a lion's body and a human head"],
 ["BREAD", "definition", "A baked food made from flour, water and yeast, often sliced for sandwiches."],
 ["TELESCOPE", "definition", "A tube with lenses used to look at distant stars and planets"],
 ["CATHEDRAL", "definition", "A large important church, often the seat of a bishop"]
]
  ],
  wordBridge: [
    [ ["HOT", "HOUSE", "DOG"], ["OVER", "PHONE", "HEAD"], ["SUN", "HOUSE", "LIGHT"], ["LAND", "DOWN", "MARK"], ["FOOT", "POINT", "BALL"], ["TOOTH", "POCKET", "PICK"] ],
    [ ["BIRTH", "LIGHT", "DAY"], ["RAIN", "STRING", "BOW"], ["SNOW", "PARK", "BALL"], ["KEY", "BOOK", "NOTE"], ["DOOR", "HOP", "BELL"], ["HEART", "THROUGH", "BREAK"] ],
    [ ["HILL", "SOIL", "TOP"], ["PASS", "SMITH", "WORD"], ["CAMP", "PLACE", "FIRE"], ["DOOR", "LADDER", "STEP"], ["RAIN", "TAIL", "COAT"], ["HEAD", "STAND", "BAND"] ],
    [ ["BUTTER", "SHAKE", "MILK"], ["HAND", "CASE", "BOOK"], ["BLACK", "WALK", "BOARD"], ["TEA", "CAKE", "CUP"], ["FINGER", "OUT", "PRINT"], ["DAY", "LAND", "DREAM"] ],
    [ ["AIR", "FOLIO", "PORT"], ["EGG", "FISH", "SHELL"], ["SAIL", "HOUSE", "BOAT"], ["SIDE", "REST", "ARM"], ["LIFE", "TABLE", "TIME"], ["TEAR", "LET", "DROP"] ],
    [ ["HOUR", "WARE", "GLASS"], ["MAIN", "LORD", "LAND"], ["RUN", "POINT", "WAY"], ["CAT", "BOWL", "FISH"], ["BED", "MATE", "ROOM"], ["SWEET", "BEAT", "HEART"] ],
    [ ["GUEST", "WORK", "HOUSE"], ["SUN", "POT", "FLOWER"], ["RAIN", "PROOF", "WATER"], ["BATTLE", "YARD", "SHIP"], ["BAG", "LINE", "PIPE"], ["SILVER", "HOUSE", "WARE"] ],
    [ ["POST", "BOARD", "CARD"], ["HORSE", "STRING", "SHOE"], ["GRAPE", "CAKE", "FRUIT"], ["SILK", "HOLE", "WORM"], ["DRAGON", "PAPER", "FLY"], ["HAIR", "STROKE", "BRUSH"] ],
    [ ["HONEY", "STONE", "MOON"], ["POP", "FIELD", "CORN"], ["WATER", "OUT", "FALL"], ["BRAIN", "TROOPER", "STORM"], ["NIGHT", "GUARD", "LIFE"], ["PLAY", "HOG", "GROUND"] ],
    // ---- APPENDED Word Nerd week 2 (staged 2026-10-28) ----
    [["BIRD","TUB","BATH"],["PINE","SAUCE","APPLE"],["SCARE","BAR","CROW"],["TOWN","SCHOOL","HOME"],["SOUND","SUIT","TRACK"],["NECK","BREAKER","TIE"]],
    [["NEWS","CLIP","PAPER"],["RAIN","BOX","CHECK","DROP"],["QUICK","PIT","SAND"],["WING","TOE","TIP"],["BUS","WATCH","STOP"],["SPACE","WRECK","SHIP"]]
,
    [
      [
        "PEA",
        "CRACKER",
        "NUT"
      ],
      [
        "MICRO",
        "LENGTH",
        "WAVE"
      ],
      [
        "EVER",
        "HOUSE",
        "GREEN"
      ],
      [
        "SAFE",
        "RAIL",
        "GUARD"
      ],
      [
        "BULL",
        "TONE",
        "RING"
      ],
      [
        "WEEK",
        "POINT",
        "END"
      ]
    ],
    [
      [
        "KICK",
        "SHORE",
        "OFF"
      ],
      [
        "NICK",
        "SAKE",
        "NAME"
      ],
      [
        "CARE",
        "STYLE",
        "FREE"
      ],
      [
        "SNAKE",
        "TIGHT",
        "SKIN"
      ],
      [
        "COPY",
        "FULLY",
        "RIGHT"
      ],
      [
        "GRAND",
        "PIECE",
        "MASTER"
      ]
    ],
    [
      [
        "WAR",
        "WELL",
        "FARE"
      ],
      [
        "FLOOD",
        "KEEPER",
        "GATE"
      ],
      [
        "WEST",
        "ROBE",
        "WARD"
      ],
      [
        "LIVE",
        "PILE",
        "STOCK"
      ],
      [
        "SHORT",
        "THROAT",
        "CUT"
      ],
      [
        "HIND",
        "SEEING",
        "SIGHT"
      ]
    ],

    // 2026-12-04 Word Bridge (EN). Puzzle 4 is ["SOY","BAG","BEAN"] (Luke, 2:36 PM ET; swapped from JELLY).
    [
      ["ROAD", "BUSTER", "BLOCK"],
      ["MOUSE", "DOOR", "TRAP"],
      ["DUST", "CAKE", "PAN"],
      ["SOY", "BAG", "BEAN"],
      ["BLOOD", "GUN", "SHOT"],
      ["DRIFT", "PECKER", "WOOD"]
    ],

    // 2026-12-09 Word Bridge (EN). Puzzles 5 and 6 are the 200-point ones.
    [
      ["BUMBLE", "HIVE", "BEE"],
      ["CHAIN", "MILL", "SAW"],
      ["WORLD", "SPREAD", "WIDE"],
      ["GIRL", "SHIPS", "FRIEND"],
      ["CROSS", "SHIELD", "WIND"],
      ["GINGER", "WINNER", "BREAD"]
    ],

    // 2026-12-19 Word Bridge, approved by Luke (Dec 19). Stored as [left, right, answer] and shown as LEFT ? RIGHT. The old reserve set was stored in the wrong order and is not used.
    // Luke, Dec 19: replace DEAD ? MAN = LINE with ICE ? SODA = CREAM (ice cream, cream soda). The other five are good.
    [
      ["BACK", "YARD", "BONE"],
      ["SNOW", "HOLE", "MAN"],
      ["GOLD", "FIELD", "MINE"],
      ["TEA", "HOLE", "POT"],
      ["ICE", "SODA", "CREAM"],
      ["RIVER", "ROLL", "BANK"]
    ],

    // 2026-12-24 locked by Luke: Word Bridge. Answers PAPER, BOARD, FISH, DOWN, YARD, BOW.
    // KEY / GAME also accepts WORD (KEYWORD / WORD GAME), same optional 4th-answer slot as Nov 9 CHECK / DROP.
    [
      ["SAND", "WEIGHT", "PAPER"],
      ["KEY", "GAME", "BOARD", "WORD"],
      ["STAR", "BOWL", "FISH"],
      ["COUNT", "TOWN", "DOWN"],
      ["BACK", "STICK", "YARD"],
      ["RAIN", "TIE", "BOW"]
    ]
,

    // 2026-12-29 locked by Luke: Word Bridge. Answers WEB, FRONT, BLIND, WASH, SCREEN, FORTH.
[
 [
  "COB",
  "SITE",
  "WEB"
 ],
 [
  "BEACH",
  "RUNNER",
  "FRONT"
 ],
 [
  "COLOR",
  "FOLD",
  "BLIND"
 ],
 [
  "MOUTH",
  "CLOTH",
  "WASH"
 ],
 [
  "MULTI",
  "SAVER",
  "SCREEN"
 ],
 [
  "HENCE",
  "COMING",
  "FORTH"
 ]
]
  ],
  connections: [
    { groups: [ { name: "Card games", words: ["POKER", "RUMMY", "BRIDGE"], pts: 300 }, { name: "Planets", words: ["JUPITER", "VENUS", "SATURN"], pts: 300 }, { name: "Chocolate bars", words: ["SNICKERS", "TWIX", "MILKY WAY"], pts: 400 } ] },
    { groups: [ { name: "Shades of blue", words: ["NAVY", "TEAL", "COBALT"], pts: 300 }, { name: "Coffee drinks", words: ["LATTE", "MOCHA", "CORTADO"], pts: 300 }, { name: "___ ball", words: ["FOOT", "BASKET", "SNOW"], pts: 400 } ] },
    { groups: [ { name: "Breads", words: ["BAGEL", "BAGUETTE", "BRIOCHE"], pts: 300 }, { name: "Board games", words: ["MONOPOLY", "SCRABBLE", "CLUE"], pts: 300 }, { name: "___ board", words: ["CLIP", "SURF", "DART"], pts: 400 } ] },
    { groups: [ { name: "Dog breeds", words: ["BEAGLE", "POODLE", "BOXER"], pts: 300 }, { name: "Weather", words: ["THUNDER", "HAIL", "FOG"], pts: 300 }, { name: "___ fly", words: ["FIRE", "BUTTER", "DRAGON"], pts: 400 } ] },
    { groups: [ { name: "Musical instruments", words: ["TRUMPET", "HARP", "DRUM"], pts: 300 }, { name: "Pasta shapes", words: ["PENNE", "FUSILLI", "ORZO"], pts: 300 }, { name: "Greek letters", words: ["DELTA", "SIGMA", "OMEGA"], pts: 400 } ] },
    { groups: [ { name: "Body joints", words: ["ELBOW", "ANKLE", "WRIST"], pts: 300 }, { name: "Currencies", words: ["RUPEE", "FRANC", "KRONA"], pts: 300 }, { name: "___ cake", words: ["CUP", "PAN", "CHEESE"], pts: 400 } ] },
    { groups: [ { name: "Sea creatures", words: ["OCTOPUS", "SQUID", "LOBSTER"], pts: 300 }, { name: "Shapes", words: ["HEXAGON", "RHOMBUS", "OVAL"], pts: 300 }, { name: "Fictional detectives", words: ["HOLMES", "POIROT", "MARPLE"], pts: 400 } ] },
    { groups: [ { name: "Kitchen tools", words: ["WHISK", "LADLE", "SPATULA"], pts: 300 }, { name: "Dances", words: ["TANGO", "WALTZ", "SALSA"], pts: 300 }, { name: "Moons in our solar system", words: ["TITAN", "EUROPA", "PHOBOS"], pts: 400 } ] },
    { groups: [ { name: "Breakfast foods", words: ["WAFFLE", "PANCAKE", "OMELET"], pts: 300 }, { name: "Card suits", words: ["HEARTS", "CLUBS", "SPADES"], pts: 300 }, { name: "Things with trunks", words: ["ELEPHANT", "CAR", "TREE"], pts: 400 } ] },
    // ---- APPENDED Word Nerd week 2 (staged 2026-10-28) ----
    {"groups":[{"name":"Ocean animals","words":["SHARK","SEAL","WALRUS"],"pts":300},{"name":"NBA team names","words":["HEAT","MAGIC","JAZZ"],"pts":300},{"name":"___fish","words":["STAR","SWORD","GOLD"],"pts":400}]},
    {"groups":[{"name":"___ bank","words":["RIVER","MEMORY","PIGGY"],"pts":300},{"name":"___ jacket","words":["DUST","LIFE","STRAIT"],"pts":300},{"name":"Things with teeth","words":["COMB","ZIPPER","GEAR"],"pts":400}]}
,
    {
      "groups": [
        {
          "name": "Things with a neck",
          "words": [
            "SHIRT",
            "VASE",
            "FLASK"
          ],
          "pts": 300
        },
        {
          "name": "Things with a face",
          "words": [
            "CLOCK",
            "CLIFF",
            "DICE"
          ],
          "pts": 300
        },
        {
          "name": "Things with a bridge",
          "words": [
            "NOSE",
            "GLASSES",
            "SONG"
          ],
          "pts": 400
        }
      ]
    },
    {
      "groups": [
        {
          "name": "Cartoon chasers",
          "words": [
            "TOM",
            "SYLVESTER",
            "COYOTE"
          ],
          "pts": 300
        },
        {
          "name": "Cartoon chased",
          "words": [
            "JERRY",
            "TWEETY",
            "ROADRUNNER"
          ],
          "pts": 300
        },
        {
          "name": "Famous feuding families",
          "words": [
            "HATFIELDS",
            "MCCOYS",
            "MONTAGUES"
          ],
          "pts": 400
        }
      ]
    },
    {
      "groups": [
        {
          "name": "Cartoon chasers",
          "words": [
            "TOM",
            "SYLVESTER",
            "COYOTE"
          ],
          "pts": 300
        },
        {
          "name": "Their prey",
          "words": [
            "JERRY",
            "TWEETY",
            "ROADRUNNER"
          ],
          "pts": 300
        },
        {
          "name": "Other cartoon birds",
          "words": [
            "DONALD",
            "ZAZU",
            "SCROOGE"
          ],
          "pts": 400
        }
      ]
    },
    // 2026-11-30 approved: Clusters.
    {
      "groups": [
        {
          "name": "Fruits",
          "words": ["CHERRY", "PEACH", "PLUM"],
          "pts": 300
        },
        {
          "name": "Rivers",
          "words": ["NILE", "MISSISSIPPI", "COLORADO"],
          "pts": 300
        },
        {
          "name": "Companies",
          "words": ["APPLE", "AMAZON", "TARGET"],
          "pts": 400
        }
      ]
    },

    // 2026-12-05 Clusters. Presidents group first word is LINCOLN (one-line swap to CARTER if Luke chooses).
    {
      "groups": [
        {
          "name": "U.S. presidents",
          "words": [
            "LINCOLN",
            "GRANT",
            "FORD"
          ],
          "pts": 300
        },
        {
          "name": "U.S. coins",
          "words": [
            "DOLLAR",
            "PENNY",
            "QUARTER"
          ],
          "pts": 300
        },
        {
          "name": "Ford vehicles",
          "words": [
            "MUSTANG",
            "BRONCO",
            "EXPLORER"
          ],
          "pts": 400
        }
      ]
    },

    // 2026-12-10 Clusters (winter set: decorations, winter wear, things that melt).
    {
      "groups": [
        {
          "name": "Christmas decorations",
          "words": [
            "WREATH",
            "GARLAND",
            "ORNAMENT"
          ],
          "pts": 300
        },
        {
          "name": "SNOW ___",
          "words": [
            "FLAKE",
            "CONE",
            "ANGEL"
          ],
          "pts": 300
        },
        {
          "name": "Things that melt",
          "words": [
            "ICE CUBE",
            "SNOW",
            "POPSICLE"
          ],
          "pts": 400
        }
      ]
    },
    // 2026-12-15 approved by Luke Dec 14: harder Clusters set, pinned for 2026-12-15 only (Luke, Dec 14). SUN ___ kept; the other two groups are categories (Luke, Dec 14). Parts of a flower: PETAL, STEM, BUD (FLOWER is bait). Things with a dial: COMPASS, RADIO, SAFE (DIAL is bait).
    {
      "groups": [
        {
          "name": "SUN ___",
          "words": [
            "FLOWER",
            "BURN",
            "DIAL"
          ],
          "pts": 300
        },
        {
          "name": "Parts of a flower",
          "words": [
            "PETAL",
            "STEM",
            "BUD"
          ],
          "pts": 300
        },
        {
          "name": "Things with a dial",
          "words": [
            "COMPASS",
            "RADIO",
            "SAFE"
          ],
          "pts": 400
        }
      ]
    },
    // 2026-12-20 locked by Luke (Dec 19, 6:41 PM): Clusters. Spreads: HUMMUS, JAM, PESTO. In the night sky: COMET, NEBULA, STAR. Add FISH to make a sea creature: CAT, SWORD, JELLY. Spanish uses the same words.
    {
      "groups": [
        {
          "name": "Spreads",
          "words": [
            "HUMMUS",
            "JAM",
            "PESTO"
          ],
          "pts": 300
        },
        {
          "name": "In the night sky",
          "words": [
            "COMET",
            "NEBULA",
            "STAR"
          ],
          "pts": 300
        },
        {
          "name": "Add FISH to make a sea creature",
          "words": [
            "CAT",
            "SWORD",
            "JELLY"
          ],
          "pts": 400
        }
      ]
    }
,
    // 2026-12-25 locked by Luke: Clusters. Slang for money, Types of trees, Winter weather, BLACK ___. 250 points each.
    {
      "groups": [
        {
          "name": "Slang for money",
          "words": [
            "DOUGH",
            "BREAD",
            "BUCKS"
          ],
          "pts": 250
        },
        {
          "name": "Types of trees",
          "words": [
            "PALM",
            "MAPLE",
            "BIRCH"
          ],
          "pts": 250
        },
        {
          "name": "Winter weather",
          "words": [
            "SLEET",
            "BLIZZARD",
            "FROST"
          ],
          "pts": 250
        },
        {
          "name": "BLACK ___",
          "words": [
            "MAIL",
            "BELT",
            "JACK"
          ],
          "pts": 250
        }
      ]
    },
    // 2026-12-30 locked by Luke: Clusters. Add BONE: CHEEK, JAW, WISH. Add WORK: PATCH, FRAME, METAL. Parts of a bicycle: SADDLE, BRAKE, SPOKE. Ways to talk: TALK, CHAT, SPEAK. Spanish keeps the English tiles.
    {
      "order": [
        "SPOKE",
        "WISH",
        "METAL",
        "CHAT",
        "SADDLE",
        "CHEEK",
        "PATCH",
        "SPEAK",
        "BRAKE",
        "JAW",
        "FRAME",
        "TALK"
      ],
      "groups": [
        {
          "name": "Add BONE to the end",
          "words": [
            "CHEEK",
            "JAW",
            "WISH"
          ],
          "pts": 250
        },
        {
          "name": "Add WORK to the end",
          "words": [
            "PATCH",
            "FRAME",
            "METAL"
          ],
          "pts": 250
        },
        {
          "name": "Parts of a bicycle",
          "words": [
            "SADDLE",
            "BRAKE",
            "SPOKE"
          ],
          "pts": 250
        },
        {
          "name": "Ways to talk",
          "words": [
            "TALK",
            "CHAT",
            "SPEAK"
          ],
          "pts": 250
        }
      ]
    }
  ],
  oddOneOut: [
    [ { words: ["Mercury", "Venus", "Pluto", "Mars"], odd: 2, why: "Pluto isn't a planet (others are planets)" },
      { words: ["Violin", "Cello", "Flute", "Viola"], odd: 2, why: "Flute isn't a string instrument" },
      { words: ["Python", "Cobra", "Viper", "Gecko"], odd: 3, why: "Gecko isn't a snake" },
      { words: ["Euro", "Yen", "Peso", "Bitcoin"], odd: 3, why: "Bitcoin is the only one not issued by a central bank" },
      { words: ["Tokyo", "Kyoto", "Seoul", "Osaka"], odd: 2, why: "Seoul isn't in Japan" },
      { words: ["Sapphire", "Ruby", "Emerald", "Pearl"], odd: 3, why: "Pearl isn't a mineral gemstone" },
      { words: ["Hamlet", "Macbeth", "Othello", "Beowulf"], odd: 3, why: "Beowulf isn't by Shakespeare" },
      { words: ["Whale", "Dolphin", "Shark", "Porpoise"], odd: 2, why: "Shark isn't a mammal" } ],
    [ { words: ["Lime", "Lemon", "Grapefruit", "Mango"], odd: 3, why: "Mango isn't a citrus fruit" },
      { words: ["Oxygen", "Hydrogen", "Water", "Helium"], odd: 2, why: "Water isn't an element" },
      { words: ["Rome", "Athens", "Madrid", "Barcelona"], odd: 3, why: "Barcelona isn't a capital" },
      { words: ["Soccer", "Tennis", "Hockey", "Rugby"], odd: 1, why: "Tennis isn't a team sport" },
      { words: ["Bat", "Penguin", "Ostrich", "Emu"], odd: 0, why: "Bat isn't a bird (others are flightless birds)" },
      { words: ["Tomato", "Cucumber", "Carrot", "Pepper"], odd: 2, why: "Carrot is the only true vegetable (others are botanically fruits)" },
      { words: ["Everest", "Kangchenjunga", "Kilimanjaro", "Lhotse"], odd: 2, why: "Kilimanjaro isn't in the Himalayas" },
      { words: ["Mozart", "Beethoven", "Picasso", "Bach"], odd: 2, why: "Picasso isn't a composer" } ],
    [ { words: ["Monday", "Friday", "April", "Sunday"], odd: 2, why: "April is a month (others are days of the week)" },
      { words: ["Saturn", "Jupiter", "Sirius", "Venus"], odd: 2, why: "Sirius is a star (others are planets)" },
      { words: ["Kangaroo", "Koala", "Wombat", "Panda"], odd: 3, why: "Panda isn't a marsupial (others are)" },
      { words: ["Rain", "Snow", "Hail", "Wind"], odd: 3, why: "Wind isn't a form of precipitation" },
      { words: ["France", "Germany", "Italy", "Switzerland"], odd: 3, why: "Switzerland isn't in the European Union" },
      { words: ["Mercury", "Copper", "Gold", "Silver"], odd: 0, why: "Mercury is liquid at room temperature (others are solid)" },
      { words: ["Dalí", "Picasso", "Goya", "Rembrandt"], odd: 3, why: "Rembrandt was Dutch (others were Spanish)" },
      { words: ["Tennis", "Badminton", "Squash", "Golf"], odd: 3, why: "Golf isn't played with a racket" } ],
    [ { words: ["Broccoli", "Radish", "Beet", "Carrot"], odd: 0, why: "Broccoli isn't a root vegetable" },
      { words: ["Paris", "Berlin", "Vienna", "Sydney"], odd: 3, why: "Sydney isn't a European capital" },
      { words: ["Trumpet", "Harp", "Banjo", "Guitar"], odd: 0, why: "Trumpet isn't a string instrument" },
      { words: ["June", "May", "March", "January"], odd: 0, why: "June has 30 days (others have 31)" },
      { words: ["Frog", "Salamander", "Newt", "Lizard"], odd: 3, why: "Lizard is a reptile (others are amphibians)" },
      { words: ["Sodium", "Chlorine", "Fluorine", "Iodine"], odd: 0, why: "Sodium isn't a halogen" },
      { words: ["Odin", "Zeus", "Loki", "Thor"], odd: 1, why: "Zeus is a Greek god (others are Norse)" },
      { words: ["Fifteen", "Nineteen", "Thirteen", "Seventeen"], odd: 0, why: "Fifteen isn't a prime number" } ],
    [ { words: ["Spoon", "Wrench", "Screwdriver", "Hammer"], odd: 0, why: "Spoon isn't a tool (it's cutlery)" },
      { words: ["Rose", "Tulip", "Oak", "Daisy"], odd: 2, why: "Oak is a tree, not a flower" },
      { words: ["Piano", "Organ", "Harpsichord", "Violin"], odd: 3, why: "Violin has no keyboard" },
      { words: ["Arctic", "Indian", "Pacific", "Mediterranean"], odd: 3, why: "Mediterranean is a sea, not an ocean" },
      { words: ["Argon", "Neon", "Oxygen", "Helium"], odd: 2, why: "Oxygen isn't a noble gas" },
      { words: ["HTML", "Java", "Ruby", "Python"], odd: 0, why: "HTML is a markup language (others are programming languages)" },
      { words: ["Femur", "Tibia", "Biceps", "Humerus"], odd: 2, why: "Biceps is a muscle (others are bones)" },
      { words: ["Everest", "Vesuvius", "Kilimanjaro", "Denali"], odd: 1, why: "Vesuvius isn't a continent's highest peak" } ],
    [ { words: ["Chicken", "Goat", "Sheep", "Cow"], odd: 0, why: "Chicken isn't a mammal" },
      { words: ["Baseball", "Rounders", "Softball", "Hockey"], odd: 3, why: "Hockey isn't a bat-and-ball game" },
      { words: ["LEVEL", "RADAR", "CIVIC", "RIVER"], odd: 3, why: "LEVEL, RADAR and CIVIC read the same forwards and backwards; RIVER reverses to REVIR." },
      { words: ["MADE", "PAID", "SAID", "LAID"], odd: 2, prompt: "Say these words aloud. Which has a different vowel sound?", why: "MADE, PAID and LAID rhyme, ending in /eɪd/. SAID is pronounced /sed/." },
      { words: ["Tempo", "Soprano", "Tenor", "Alto"], odd: 0, why: "Tempo isn't a voice type" },
      { words: ["Ganges", "Seine", "Thames", "Rhine"], odd: 0, why: "Ganges isn't a European river" },
      { words: ["Sphinx", "Griffin", "Platypus", "Phoenix"], odd: 2, why: "Platypus is a real animal (others are mythical)" },
      { words: ["Byte", "Bit", "Pixel", "Kilobyte"], odd: 2, why: "Pixel isn't a unit of data" } ],
    [ { words: ["Swan", "Duck", "Goose", "Crow"], odd: 3, why: "Crow isn't a waterfowl" },
      { words: ["Cairo", "Nairobi", "Accra", "Lagos"], odd: 3, why: "Lagos isn't a capital city" },
      { words: ["Saxophone", "Clarinet", "Oboe", "Trombone"], odd: 3, why: "Trombone is brass (others are woodwinds)" },
      { words: ["Inch", "Foot", "Liter", "Yard"], odd: 2, why: "Liter measures volume, not length" },
      { words: ["Tuna", "Ray", "Skate", "Shark"], odd: 0, why: "Tuna has a bony skeleton (others are cartilaginous)" },
      { words: ["Chile", "Brazil", "Argentina", "Peru"], odd: 1, why: "Brazil's main language is Portuguese (others Spanish)" },
      { words: ["Cube", "Octagon", "Pentagon", "Hexagon"], odd: 0, why: "Cube is 3D (others are flat polygons)" },
      { words: ["Pi", "Sigma", "Aleph", "Alpha"], odd: 2, why: "Aleph is Hebrew (others are Greek letters)" } ],
    [ { words: ["Mango", "Apple", "Papaya", "Pineapple"], odd: 1, why: "Apple isn't a tropical fruit" },
      { words: ["Mercury", "Moon", "Saturn", "Mars"], odd: 1, why: "The Moon isn't a planet" },
      { words: ["Shirt", "Jacket", "Sweater", "Boots"], odd: 3, why: "Boots aren't worn on the upper body" },
      { words: ["Texas", "Toronto", "Florida", "Ohio"], odd: 1, why: "Toronto isn't a US state" },
      { words: ["Penguin", "Kiwi", "Ostrich", "Puffin"], odd: 3, why: "Puffins can fly (others are flightless)" },
      { words: ["Rembrandt", "Vermeer", "Monet", "Van Gogh"], odd: 2, why: "Monet was French (others were Dutch)" },
      { words: ["Cochlea", "Retina", "Iris", "Cornea"], odd: 0, why: "Cochlea is in the ear (others are in the eye)" },
      { words: ["Yen", "Rupee", "Yuan", "Won"], odd: 1, why: "Rupee isn't an East Asian currency" } ],
    [ { words: ["Hawk", "Falcon", "Dove", "Owl"], odd: 2, why: "Dove isn't a bird of prey" },
      { words: ["Spoon", "Plate", "Knife", "Fork"], odd: 1, why: "Plate isn't cutlery" },
      { words: ["Ice", "Lava", "Water", "Steam"], odd: 1, why: "Lava isn't a form of H2O" },
      { words: ["Rugby", "Polo", "Lacrosse", "Boxing"], odd: 3, why: "Boxing isn't a team sport" },
      { words: ["Mozart", "Haydn", "Verdi", "Schubert"], odd: 2, why: "Verdi was Italian (others were Austrian)" },
      { words: ["Hurricane", "Tsunami", "Cyclone", "Typhoon"], odd: 1, why: "A tsunami isn't a storm" },
      { words: ["Zeus", "Hermes", "Mercury", "Apollo"], odd: 2, why: "Mercury is a Roman god (others are Greek)" },
      { words: ["Quartz", "Feldspar", "Granite", "Mica"], odd: 2, why: "Granite is a rock (others are minerals)" } ],
    // ---- APPENDED Word Nerd week 2 (staged 2026-10-28) ----
    [{"words":["Robin","Sparrow","Salmon","Finch"],"odd":2,"why":"Salmon is a fish (others are birds)"},{"words":["Mile","Kilogram","Gram","Ounce"],"odd":0,"why":"Mile measures distance (others measure weight)"},{"words":["Pine","Willow","Fir","Spruce"],"odd":1,"why":"Willow isn't a conifer (others are evergreen conifers)"},{"words":["Dollar","Shilling","Dinar","Gallon"],"odd":3,"why":"Gallon is a unit of volume (others are currencies)"},{"words":["Windows","Chrome","Firefox","Safari"],"odd":0,"why":"Windows is an operating system (others are web browsers)"},{"words":["Achilles","Hector","Anubis","Odysseus"],"odd":2,"why":"Anubis is an Egyptian god (others are heroes of the Trojan War)"},{"words":["Gobi","Serengeti","Kalahari","Mojave"],"odd":1,"why":"Serengeti is a grassland plain, not a desert"},{"words":["Cotton","Wool","Linen","Nylon"],"odd":3,"why":"Nylon is synthetic (others are natural fibers)"}],
    // ---- APPENDED Word Nerd week 2 EXTRA (staged 2026-10-30, Fact Checker + Tester PASS — clear to merge (TG appending)) ----
    [{"words":["Lettuce","Walnut","Spinach","Kale"],"odd":1,"why":"Walnut is a nut (others are leafy greens)"},
      {"words":["Montreal","Seattle","Miami","Denver"],"odd":0,"why":"Montreal is in Canada (others are U.S. cities)"},
      {"words":["Yangtze","Rockies","Mekong","Ganges"],"odd":1,"why":"The Rockies are mountains (others are rivers)"},
      {"words":["Spring","Summer","Winter","Monday"],"odd":3,"why":"Monday is a day (others are seasons)"},
      {"words":["Tolkien","Dickens","Mozart","Orwell"],"odd":2,"why":"Mozart was a composer (others are novelists)"},
      {"words":["Brass","Zinc","Nickel","Tin"],"odd":0,"why":"Brass is an alloy (others are chemical elements)"},
      {"words":["Lima","Havana","Quito","Bogotá"],"odd":1,"why":"Havana isn't in South America (others are South American capitals)"},
      {"words":["Waltz","Foxtrot","Rumba","Sonnet"],"odd":3,"why":"Sonnet is a poem (others are dances)"}]
,
    [
      {
        "words": [
          "Poodle",
          "Beagle",
          "Siamese",
          "Husky"
        ],
        "odd": 2,
        "why": "Siamese is a cat breed; the others are dog breeds"
      },
      {
        "words": [
          "Beetle",
          "Spider",
          "Scorpion",
          "Tick"
        ],
        "odd": 0,
        "why": "A beetle has six legs (an insect); the others have eight (arachnids)"
      },
      {
        "words": [
          "Tricycle",
          "Bicycle",
          "Moped",
          "Motorcycle"
        ],
        "odd": 0,
        "why": "A tricycle has three wheels; the others have two",
        "prompt": "Count the wheels. Which one doesn't belong?"
      },
      {
        "words": [
          "Elbow",
          "Rib",
          "Knee",
          "Wrist"
        ],
        "odd": 1,
        "why": "A rib is a bone; the others are joints"
      },
      {
        "words": [
          "Equilateral",
          "Isosceles",
          "Scalene",
          "Parallelogram"
        ],
        "odd": 3,
        "why": "A parallelogram has four sides; the others are types of triangle"
      },
      {
        "words": [
          "Furlong",
          "Watt",
          "Volt",
          "Ohm"
        ],
        "odd": 0,
        "why": "A furlong isn't an SI unit; watt, volt and ohm are all SI units named after scientists"
      },
      {
        "words": [
          "Erie",
          "Superior",
          "Huron",
          "Titicaca"
        ],
        "odd": 3,
        "why": "Lake Titicaca is in South America; the others are Great Lakes"
      },
      {
        "words": [
          "Planck",
          "Newton",
          "Einstein",
          "Bohr"
        ],
        "odd": 1,
        "why": "Newton lived before the Nobel Prizes began (1901); the others won the Nobel Prize in Physics"
      }
    ],
    [
      {
        "words": [
          "Dawn",
          "Equinox",
          "Noon",
          "Dusk"
        ],
        "odd": 1,
        "why": "An equinox is a date in the year; the others are times of day"
      },
      {
        "words": [
          "Velvet",
          "Corduroy",
          "Tweed",
          "Saffron"
        ],
        "odd": 3,
        "why": "Saffron is a spice; the others are fabrics"
      },
      {
        "words": [
          "Spade",
          "Shovel",
          "Rake",
          "Thimble"
        ],
        "odd": 3,
        "why": "A thimble is a sewing tool; the others are garden tools"
      },
      {
        "words": [
          "Marinate",
          "Boil",
          "Blanch",
          "Poach"
        ],
        "odd": 0,
        "why": "Marinate uses no heat; the others cook food in hot liquid"
      },
      {
        "words": [
          "Dictionary",
          "Thesaurus",
          "Encyclopedia",
          "Kaleidoscope"
        ],
        "odd": 3,
        "why": "A kaleidoscope is a toy; the others are reference books"
      },
      {
        "words": [
          "Jefferson",
          "Hamilton",
          "Madison",
          "Monroe"
        ],
        "odd": 1,
        "why": "Alexander Hamilton was never president; the others were"
      },
      {
        "words": [
          "Thermometer",
          "Telescope",
          "Barometer",
          "Anemometer"
        ],
        "odd": 1,
        "why": "A telescope views stars; the others measure the weather"
      },
      {
        "words": [
          "Caterpillar",
          "Maggot",
          "Grub",
          "Butterfly"
        ],
        "odd": 3,
        "why": "A butterfly is an adult insect; the others are larvae"
      }
    ],

    // 2026-12-01 approved: Imposter.
    [
      {
        "words": ["Cheetah", "Hyena", "Leopard", "Jaguar"],
        "odd": 1,
        "why": "A hyena isn't a big cat; the others are all in the cat family"
      },
      {
        "words": ["Latte", "Espresso", "Cappuccino", "Smoothie"],
        "odd": 3,
        "why": "A smoothie isn't a coffee drink"
      },
      {
        "words": ["Atom", "Neutron", "Proton", "Electron"],
        "odd": 0,
        "why": "An atom isn't a subatomic particle; it is made of the other three"
      },
      {
        "words": ["Fedora", "Beret", "Scarf", "Beanie"],
        "odd": 2,
        "why": "A scarf isn't a hat"
      },
      {
        "words": ["Brie", "Sourdough", "Cheddar", "Gouda"],
        "odd": 1,
        "why": "Sourdough is a bread; the others are cheeses"
      },
      {
        "words": ["Square", "Rectangle", "Triangle", "Cube"],
        "odd": 3,
        "why": "A cube is three-dimensional; the others are flat shapes"
      },
      {
        "words": ["Boeing", "Chevrolet", "Ford", "Toyota"],
        "odd": 0,
        "why": "Boeing makes airplanes, not cars"
      },
      {
        "words": ["Poached", "Fried", "Toasted", "Scrambled"],
        "odd": 2,
        "prompt": "Which is not a way to cook eggs?",
        "why": "Toasted isn't a way to cook eggs; the others are"
      }
    ],

    // 2026-12-06 approved: Imposter (8 puzzles).
    [
      {
        "words": ["Up", "Coco", "The Incredibles", "Moana"],
        "odd": 3,
        "why": "Moana is from Walt Disney Animation Studios; the others are Pixar films"
      },
      {
        "words": ["Crocodile", "Camel", "Donkey", "Zebra"],
        "odd": 0,
        "why": "A crocodile is a reptile; the others are hoofed mammals"
      },
      {
        "words": ["The Flash", "Superman", "Spider-Man", "Aquaman"],
        "odd": 2,
        "why": "Spider-Man is a Marvel character; the others are DC heroes"
      },
      {
        "words": ["Skiing", "Surfing", "Snowboarding", "Ice skating"],
        "odd": 1,
        "why": "Surfing isn't a winter sport"
      },
      {
        "words": ["Gryffindor", "Slytherin", "Ravenclaw", "Hogwarts"],
        "odd": 3,
        "why": "Hogwarts is the school; the others are its houses"
      },
      {
        "words": ["Parsley", "Cinnamon", "Nutmeg", "Clove"],
        "odd": 0,
        "why": "Parsley is a fresh herb; the others are dried spices"
      },
      {
        "words": ["Monopoly", "Scrabble", "Clue", "Tetris"],
        "odd": 3,
        "why": "Tetris is a video game; the others are board games"
      },
      {
        "words": ["Wheat", "Peanut", "Rice", "Oats"],
        "odd": 1,
        "why": "A peanut is a legume, not a grain"
      }
    ],

    // 2026-12-11 Imposter (tricky "Which is NOT...?" sets; first 4 medium, last 4 hard).
    [
      {
        "words": ["Penne", "Orzo", "Risotto", "Fusilli"],
        "odd": 2,
        "prompt": "Which is NOT a type of pasta?",
        "why": "Risotto is a rice dish; the others are pasta (orzo is the rice-shaped kind)"
      },
      {
        "words": ["Inception", "Interstellar", "Oppenheimer", "Gravity"],
        "odd": 3,
        "prompt": "Which was NOT directed by Christopher Nolan?",
        "why": "Gravity was directed by Alfonso Cuarón; the others are Christopher Nolan films"
      },
      {
        "words": ["Texas", "Georgia", "Louisiana", "Alabama"],
        "odd": 1,
        "prompt": "Which state does NOT border the Gulf of Mexico?",
        "why": "Georgia's coast is on the Atlantic; Texas, Louisiana and Alabama all border the Gulf of Mexico"
      },
      {
        "words": ["Renaissance", "Folklore", "Evermore", "Midnights"],
        "odd": 0,
        "prompt": "Which is NOT a Taylor Swift album?",
        "why": "Renaissance is a Beyoncé album; the others are Taylor Swift albums"
      },
      {
        "words": ["Triceratops", "Stegosaurus", "Pterodactyl", "Velociraptor"],
        "odd": 2,
        "prompt": "Which is NOT a dinosaur?",
        "why": "A pterodactyl was a flying reptile (a pterosaur), not a dinosaur"
      },
      {
        "words": ["Oliver Twist", "Jane Eyre", "Great Expectations", "A Christmas Carol"],
        "odd": 1,
        "prompt": "Which was NOT written by Charles Dickens?",
        "why": "Jane Eyre was written by Charlotte Brontë; the others are by Charles Dickens"
      },
      {
        "words": ["Sweet", "Umami", "Spicy", "Bitter"],
        "odd": 2,
        "prompt": "Which is NOT one of the basic tastes?",
        "why": "Spicy heat is felt as pain, not taste; the five basic tastes are sweet, sour, salty, bitter and umami"
      },
      {
        "words": ["Banana", "Grape", "Blueberry", "Strawberry"],
        "odd": 3,
        "prompt": "Botanically speaking, which is NOT a berry?",
        "why": "Botanically, bananas, grapes and blueberries are true berries; a strawberry is not"
      }
    ],

    // 2026-12-16 approved by Luke Dec 15: new Imposter set (4 medium x 100 + 4 hard x 150), one valid answer per puzzle, pinned for Dec 16 only. Luke locked in Dec 16 on Dec 15.
    // approved by Luke Dec 15 (9:22 PM, "lock in the seven wonders of the world"): row 3 (New Seven Wonders: Eiffel Tower), the replacement for the bridge row (Hoover Dam) that Luke said was too easy.
    // Row 5 (Beatles: Mick Jagger) and row 7 (Disney princesses: Dorothy), the easier replacements for the Romance-language and Jupiter-moon rows: approved by Luke Dec 15.
    [
      {
        "words": [
          "Femur",
          "Sternum",
          "Cornea",
          "Scapula"
        ],
        "odd": 2,
        "prompt": "Which is NOT a bone in the human body?",
        "why": "The cornea is the clear tissue at the front of the eye; the femur, sternum and scapula are bones"
      },
      {
        "words": [
          "Istanbul",
          "Ottawa",
          "Canberra",
          "Brasília"
        ],
        "odd": 0,
        "prompt": "Which is NOT the capital of its country?",
        "why": "Istanbul is Türkiye's biggest city, but its capital is Ankara; Ottawa, Canberra and Brasília are national capitals"
      },
      { // approved by Luke Dec 15: row 3 (New Seven Wonders), replaces the bridge row (Hoover Dam)
        "words": [
          "Machu Picchu",
          "Petra",
          "Eiffel Tower",
          "Colosseum"
        ],
        "odd": 2,
        "prompt": "Which of these is NOT one of the New Seven Wonders of the World?",
        "why": "The Eiffel Tower is not on the list; Machu Picchu, Petra and the Colosseum were all named New Seven Wonders in 2007, along with the Great Wall, Chichén Itzá, Christ the Redeemer and the Taj Mahal"
      },
      {
        "words": [
          "French Open",
          "Wimbledon",
          "US Open",
          "Indian Wells"
        ],
        "odd": 3,
        "prompt": "Which of these is NOT a Grand Slam tennis tournament?",
        "why": "Indian Wells is a big tournament in California, but it is not a Grand Slam; the French Open, Wimbledon and the US Open are"
      },
      { // approved by Luke Dec 15: easier row 5 (Beatles), replaces the Romance-language row
        "words": [
          "John Lennon",
          "Paul McCartney",
          "Mick Jagger",
          "Ringo Starr"
        ],
        "odd": 2,
        "prompt": "Which of these was NOT a member of the Beatles?",
        "why": "Mick Jagger is the lead singer of the Rolling Stones; John Lennon, Paul McCartney and Ringo Starr were Beatles"
      },
      {
        "words": [
          "Bolivia",
          "Ethiopia",
          "Paraguay",
          "Uruguay"
        ],
        "odd": 3,
        "prompt": "Which of these countries is NOT landlocked?",
        "why": "Uruguay has an Atlantic coastline; Bolivia, Ethiopia and Paraguay have no coast"
      },
      { // approved by Luke Dec 15: easier row 7 (Disney princesses), replaces the Jupiter-moon row
        "words": [
          "Ariel",
          "Belle",
          "Dorothy",
          "Jasmine"
        ],
        "odd": 2,
        "prompt": "Which of these is NOT a Disney princess?",
        "why": "Dorothy is the heroine of The Wizard of Oz; Ariel, Belle and Jasmine are Disney princesses"
      },
      {
        "words": [
          "Nairobi",
          "Lima",
          "Singapore",
          "Jakarta"
        ],
        "odd": 2,
        "prompt": "Which of these cities is NOT in the Southern Hemisphere?",
        "why": "Singapore is about 1.3° north of the equator; Nairobi, Lima and Jakarta are all south of it"
      }
    ]

,

    // 2026-12-21 locked by Luke: Imposter.
[
 {
  "words": [
   "Austria",
   "Liechtenstein",
   "Slovenia",
   "Italy"
  ],
  "odd": 2,
  "prompt": "Which of these countries does NOT border Switzerland?",
  "why": "Slovenia does not border Switzerland; Austria, Liechtenstein and Italy do, along with France and Germany (Swiss Federal Department of Foreign Affairs; swisstopo)"
 },
 {
  "words": [
   "Finland",
   "Sweden",
   "Austria",
   "Norway"
  ],
  "odd": 2,
  "prompt": "Which of these countries is NOT a member of NATO?",
  "why": "Austria is not in NATO; Finland joined in 2023, Sweden in 2024, and Norway was a founding member in 1949 (NATO)"
 },
 {
  "words": [
   "Calliope",
   "Clio",
   "Athena",
   "Terpsichore"
  ],
  "odd": 2,
  "prompt": "Which of these is NOT one of the nine Muses?",
  "why": "Athena is a goddess, not a Muse; Calliope, Clio and Terpsichore are three of the nine Muses"
 },
 {
  "words": [
   "Finland",
   "Portugal",
   "Denmark",
   "Greece"
  ],
  "odd": 2,
  "prompt": "Which of these European Union countries does NOT use the euro?",
  "why": "Denmark kept the krone under a euro opt-out; Finland, Portugal and Greece use the euro (European Commission; European Central Bank)"
 },
 {
  "words": [
   "Optic",
   "Vagus",
   "Sciatic",
   "Trigeminal"
  ],
  "odd": 2,
  "prompt": "Which of these is NOT a cranial nerve?",
  "why": "The sciatic nerve leaves the lower spine; the optic, vagus and trigeminal nerves are cranial nerves"
 },
 {
  "words": [
   "Psycho",
   "Vertigo",
   "Chinatown",
   "North by Northwest"
  ],
  "odd": 2,
  "prompt": "Which of these films was NOT directed by Alfred Hitchcock?",
  "why": "Chinatown was directed by Roman Polanski; Psycho, Vertigo and North by Northwest were directed by Alfred Hitchcock"
 },
 {
  "words": [
   "China",
   "United Kingdom",
   "Germany",
   "France"
  ],
  "odd": 2,
  "prompt": "Which of these countries is NOT a permanent member of the UN Security Council?",
  "why": "Germany is not a permanent member; China, the United Kingdom and France are, along with Russia and the United States (United Nations)"
 },
 {
  "words": [
   "Vitamin A",
   "Vitamin D",
   "Vitamin C",
   "Vitamin E"
  ],
  "odd": 2,
  "prompt": "Which of these is NOT a fat-soluble vitamin?",
  "why": "Vitamin C dissolves in water; vitamins A, D and E are fat-soluble, as is vitamin K (NIH Office of Dietary Supplements)"
 }
]
,

    // 2026-12-26 locked by Luke: Word Nerd Imposter, 8 questions.
[
 {
  "words": [
   "Helium",
   "Neon",
   "Nitrogen",
   "Argon"
  ],
  "odd": 2,
  "prompt": "Which of these is NOT a noble gas?",
  "why": "Nitrogen is not a noble gas; helium, neon and argon are noble gases (IUPAC; Royal Society of Chemistry)"
 },
 {
  "words": [
   "Pacific",
   "Atlantic",
   "Caribbean",
   "Indian"
  ],
  "odd": 2,
  "prompt": "Which of these is NOT one of the five named oceans?",
  "why": "The Caribbean is a sea; the five named oceans are the Pacific, Atlantic, Indian, Southern and Arctic (National Geographic; NOAA)"
 },
 {
  "words": [
   "Red",
   "Green",
   "Yellow",
   "Blue"
  ],
  "odd": 2,
  "prompt": "Which of these is NOT a primary color of light?",
  "why": "The primary colors of light are red, green and blue; yellow is made by mixing red and green light"
 },
 {
  "words": [
   "Hamlet",
   "Macbeth",
   "Twelfth Night",
   "Othello"
  ],
  "odd": 2,
  "prompt": "Which of these Shakespeare plays is NOT a tragedy?",
  "why": "Twelfth Night is a comedy; Hamlet, Macbeth and Othello are tragedies"
 },
 {
  "words": [
   "Superior",
   "Michigan",
   "Winnipeg",
   "Erie"
  ],
  "odd": 2,
  "prompt": "Which of these is NOT a Great Lake?",
  "why": "Lake Winnipeg is in Canada and is not a Great Lake; Superior, Michigan and Erie are Great Lakes, along with Huron and Ontario"
 },
 {
  "words": [
   "Jupiter",
   "Saturn",
   "Mars",
   "Uranus"
  ],
  "odd": 2,
  "prompt": "Which of these planets is NOT a giant planet?",
  "why": "Mars is a rocky planet; Jupiter, Saturn and Uranus are giant planets (NASA)"
 },
 {
  "words": [
   "Viola",
   "Banjo",
   "Oboe",
   "Cello"
  ],
  "odd": 2,
  "prompt": "Which of these is NOT a string instrument?",
  "why": "An oboe is a woodwind instrument; a viola, a banjo and a cello are string instruments"
 },
 {
  "words": [
   "Chile",
   "Peru",
   "Panama",
   "Argentina"
  ],
  "odd": 2,
  "prompt": "Which of these countries is NOT in South America?",
  "why": "Panama is in Central America; Chile, Peru and Argentina are in South America"
 }
]
,

    // 2026-12-31 draft for Luke: Word Nerd Imposter, 8 questions. Choice order is the listed order.
[
     {
      "words": [
       "Cheddar",
       "Brie",
       "Gouda",
       "Gnocchi"
      ],
      "odd": 3,
      "prompt": "Which of these is NOT a type of cheese?",
      "why": "Cheddar, Brie, and Gouda are types of cheese. Gnocchi is a pasta dumpling."
     },
     {
      "words": [
       "Taurus",
       "Libra",
       "Orion",
       "Scorpio"
      ],
      "odd": 2,
      "prompt": "Which of these is NOT a sign of the zodiac?",
      "why": "Orion is a constellation, but it is not one of the twelve zodiac signs. Taurus, Libra, and Scorpio are zodiac signs."
     },
     {
      "words": [
       "Maine",
       "Rhode Island",
       "Connecticut",
       "New Jersey"
      ],
      "odd": 3,
      "prompt": "Which of these is NOT a New England state?",
      "why": "New Jersey is a Mid-Atlantic state. New England consists of Maine, New Hampshire, Vermont, Massachusetts, Rhode Island, and Connecticut."
     },
     {
      "words": [
       "Mercury",
       "Neptune",
       "Saturn",
       "Titan"
      ],
      "odd": 3,
      "prompt": "Which of these is NOT a planet in our solar system?",
      "why": "Mercury, Neptune, and Saturn are planets. Titan is Saturn's largest moon."
     },
     {
      "words": [
       "Fortnight",
       "Fathom",
       "Decade",
       "Millennium"
      ],
      "odd": 1,
      "prompt": "Which of these does NOT measure time?",
      "why": "A fathom measures length, usually the depth of water. A fortnight is two weeks, a decade is ten years, and a millennium is a thousand years."
     },
     {
      "words": [
       "BREW",
       "BLEW",
       "FLEW",
       "GREW"
      ],
      "odd": 0,
      "prompt": "Which of these is NOT the past tense of a verb?",
      "why": "BREW is the present form; its past tense is BREWED. BLEW, FLEW, and GREW are the past tenses of blow, fly, and grow."
     },
     {
      "words": [
       "STOP",
       "LIVE",
       "DRAW",
       "LAMP"
      ],
      "odd": 3,
      "prompt": "Which word does NOT spell a real word backward?",
      "why": "STOP spelled backward is POTS, LIVE is EVIL, and DRAW is WARD. LAMP spelled backward is PMAL, which is not a word."
     },
     {
      "words": [
       "DEBT",
       "CRUST",
       "GNOME",
       "CALF"
      ],
      "odd": 1,
      "prompt": "Which word has NO silent letters?",
      "why": "Every letter in CRUST is pronounced. The B in DEBT, the G in GNOME, and the L in CALF are silent."
     }
    ]
  ],
  // ---------- 5. THINK FAST ----------
  thinkFast: [
    // ---- Week 1, new format (merged Oct 26 from trivia-drafts/thinkfast-week1.js, FINAL; schema in SPEC.md §5) ----

  // Day 1: math trap + guesstimate
  [ { cat: "thinking", kind: "math", q: "It takes 6 minutes to saw a log into 3 pieces. At the same rate, how many minutes does it take to saw a log into 6 pieces?", answers: ["15", "15 minutes"], aliases: ["15 min", "15 mins", "fifteen minutes"], wrong: ["12"], explain: "3 pieces = 2 cuts, so 3 min per cut. 6 pieces = 5 cuts = 15 min" },
    { cat: "fun", type: "guess", kind: "guesstimate", q: "Guesstimate: how many bones are in a typical adult human skeleton?", answer: 206, unit: "bones", explain: "A typical adult has 206 bones; babies start with around 270 that fuse over time (Britannica: britannica.com/science/human-skeleton)" } ],
  // Day 2: sequence + optical illusion
  [ { cat: "thinking", kind: "sequence", q: "What comes next? 1, 2, 5, 14, 41, ___", answers: ["122"], explain: "Each term is 3× the previous minus 1: 41 × 3 − 1 = 122" },
    { cat: "fun", type: "mc", kind: "illusion", img: "illusion-01", q: "Which horizontal line is longer?", options: ["The top line", "The bottom line", "They are exactly the same length"], a: 2, explain: "Both lines are exactly the same length. The arrow ends trick your eye (Müller-Lyer illusion)" } ],
  // Day 3: logic + lateral riddle
  [ { cat: "thinking", kind: "logic", q: "Three boxes are labelled APPLES, ORANGES and MIXED, and every label is wrong. You may take ONE fruit from ONE box, without looking inside, and then you must relabel all three correctly. Which box should you take the fruit from?", answers: ["mixed", "the mixed box", "mixed box", "the one labelled mixed", "box labelled mixed", "the mixed one", "mixed one", "the one labeled mixed", "box labeled mixed", "the mixed", "the box marked mixed", "box marked mixed"], noSurname: true, wrong: ["apples", "oranges"], explain: "The MIXED box must hold only one fruit type. The fruit you draw names it, and the other two labels then follow" },
    { cat: "fun", kind: "riddle", q: "I have a thumb and four fingers, but I'm not alive. What am I?", answers: ["glove", "a glove", "gloves"], aliases: ["a pair of gloves", "rubber glove", "work glove", "baseball glove"], explain: "A glove" } ],
  // Day 4: math trap + guesstimate
  [ { cat: "thinking", kind: "math", q: "You buy a bike for $60, sell it for $70, buy it back for $80 and sell it again for $90. How much profit did you make overall, in dollars?", answers: ["20", "$20", "20 dollars"], wrong: ["10", "$10"], explain: "−60 + 70 − 80 + 90 = +20" },
    { cat: "fun", type: "guess", kind: "guesstimate", q: "Guesstimate: how many minutes are in a (non-leap) year?", answer: 525600, unit: "minutes", explain: "365 × 24 × 60 = 525,600 (yes, like the song from Rent)" } ],
  // Day 5: sequence + optical illusion
  [ { cat: "thinking", kind: "sequence", q: "What letter comes next? O, T, T, F, F, S, S, E, ___", answers: ["n"], aliases: ["nine", "n for nine", "letter n"], textOnly: true, wrong: ["t", "e", "s"], explain: "First letters of One, Two, Three … Eight, then Nine" },
    { cat: "fun", type: "mc", kind: "illusion", img: "illusion-03", q: "Which orange centre circle is bigger?", options: ["The left one", "The right one", "They are exactly the same size"], a: 2, explain: "Both orange circles are identical. The surrounding circles make one look bigger (Ebbinghaus illusion)" } ],
  // Day 6: logic + lateral riddle
  [ { cat: "thinking", kind: "logic", q: "Alex is Blair's brother. Blair is Casey's sister. Casey is Drew's father. How is Alex related to Drew?", answers: ["uncle", "his uncle", "drews uncle", "an uncle"], aliases: ["paternal uncle", "her uncle", "their uncle"], wrong: ["father", "brother", "cousin", "grandfather", "aunt"], noSurname: true, explain: "Alex, Blair and Casey are siblings, and Casey is Drew's father, so Alex (a brother) is Drew's uncle" },
    { cat: "fun", kind: "riddle", q: "What goes up but never comes down?", answers: ["age", "your age", "my age"], aliases: ["ones age", "a persons age", "getting older", "years"], explain: "Your age" } ],
  // Day 7: math trap + guesstimate
  [ { cat: "thinking", kind: "math", q: "Divide 30 by one half, then add 10. What do you get?", answers: ["70", "seventy"], wrong: ["25"], explain: "30 ÷ ½ = 60 (not 15), and 60 + 10 = 70" },
    { cat: "fun", type: "guess", kind: "guesstimate", q: "Guesstimate: how many keys (white + black) are on a standard modern piano?", answer: 88, unit: "keys", explain: "52 white + 36 black = 88 (Steinway: steinway.com)" } ],
    // ---- legacy typed days (unchanged) ----
    [ { q: "What comes next? 2, 6, 12, 20, 30, ___", answers: ["42"], explain: "Differences +4,+6,+8,+10,+12" },
      { q: "A bat and a ball cost $1.10 total. The bat costs $1.00 more than the ball. How many cents does the ball cost?", answers: ["5", "5 cents", "0.05", "$0.05", "five"], explain: "Ball 5¢, bat $1.05" } ],
    // ---- Month 1 Week 1 (from trivia-drafts/month1/week1.js), idx 8-14 = Oct 28-Nov 3 ----
  // [8] Day 1: sequence + illusion
  [ { cat: "thinking", kind: "sequence", q: "What comes next? 2, 6, 7, 21, 22, 66, ___", answers: ["67"], aliases: ["sixty seven", "sixty-seven"], wrong: ["198", "68"], explain: "The steps alternate: ×3, then +1. 66 + 1 = 67" },
    { cat: "fun", type: "mc", kind: "illusion", img: "illusion-05", q: "Which line is longer, A or B?", options: ["Line A", "Line B", "They are exactly the same length"], a: 2, explain: "Both lines are exactly the same length. Upright lines look longer than flat ones (vertical-horizontal illusion)" } ],
  // [9] Day 2: logic + guesstimate
  [ { cat: "thinking", kind: "logic", q: "A man points at a portrait and says: \"Brothers and sisters I have none, but that man's father is my father's son.\" Who is in the portrait?", answers: ["his son", "son", "the mans son", "my son"], aliases: ["the son", "his own son", "a son"], wrong: ["himself", "him", "the man", "his father", "father", "brother"], noSurname: true, explain: "With no brothers, \"my father's son\" is the man himself. So the portrait shows someone whose father is the man: his son" },
    { cat: "fun", type: "guess", kind: "guesstimate", q: "Guesstimate: how many cards are in a standard deck of playing cards, not counting jokers?", answer: 52, unit: "cards", explain: "4 suits × 13 ranks = 52 cards (Britannica, \"playing card\")" } ],
  // [10] Day 3: math trap + riddle
  [ { cat: "thinking", kind: "math", q: "A book's pages are numbered 1 to 100. How many digits are printed in total?", answers: ["192"], aliases: ["192 digits", "one hundred ninety two", "one hundred and ninety two"], wrong: ["100", "200", "190"], explain: "Pages 1–9: 9 digits. Pages 10–99: 90 × 2 = 180. Page 100: 3. Total 9 + 180 + 3 = 192" },
    { cat: "fun", kind: "riddle", q: "What gets wetter the more it dries?", answers: ["towel", "a towel", "towels"], aliases: ["bath towel", "a bath towel", "dish towel", "tea towel", "hand towel", "beach towel"], explain: "A towel" } ],
  // [11] Day 4: sequence + illusion (NEW art)
  [ { cat: "thinking", kind: "sequence", q: "What letter comes next? A, C, F, J, O, ___", answers: ["u"], aliases: ["letter u", "the letter u"], textOnly: true, wrong: ["t", "v", "p"], explain: "The gaps grow by one each time: +2, +3, +4, +5, then +6. O + 6 = U" },
    { cat: "fun", type: "mc", kind: "illusion", img: "tf-w1-d4-fun", q: "Which orange bar is longer?", options: ["The top bar", "The bottom bar", "They are exactly the same length"], a: 1, explain: "The bottom bar really is about 9% longer (98 vs 90 units). The slanted lines make the top bar look longer (Ponzo illusion)" } ],
  // [12] Day 5: logic + guesstimate
  [ { cat: "thinking", kind: "logic", q: "A drawer holds 10 black socks and 10 white socks, all mixed up. In the dark, what is the fewest socks you must take out to be sure of a matching pair?", answers: ["3", "three", "3 socks"], aliases: ["three socks"], wrong: ["2", "11", "21"], explain: "Two socks could be one of each colour, but the third must match one of them" },
    { cat: "fun", type: "guess", kind: "guesstimate", q: "Guesstimate: how many feet are in one mile?", answer: 5280, unit: "feet", explain: "1 mile = 5,280 feet (NIST)" } ],
  // [13] Day 6: math trap + riddle
  [ { cat: "thinking", kind: "math", q: "A hen and a half lays an egg and a half in a day and a half. At that rate, how many eggs does ONE hen lay in 3 days?", answers: ["2", "two", "2 eggs"], aliases: ["two eggs"], wrong: ["3", "1.5", "4"], explain: "1.5 hens make 1.5 eggs in 1.5 days, so 1 hen makes 1 egg in 1.5 days. In 3 days: 2 eggs" },
    { cat: "fun", kind: "riddle", q: "I run but never walk, I have a mouth but never talk, and I have a bed but never sleep. What am I?", answers: ["river", "a river"], aliases: ["rivers", "the river", "stream", "a stream", "creek", "a creek"], explain: "A river" } ],
  // [14] Day 7: sequence + guesstimate
  [ { cat: "thinking", kind: "sequence", q: "What comes next? 10, 8, 11, 7, 12, 6, ___", answers: ["13"], aliases: ["thirteen"], wrong: ["5"], explain: "Two lists take turns: 10, 11, 12, 13 going up and 8, 7, 6 going down. Next is the up list: 13" },
    { cat: "fun", type: "guess", kind: "guesstimate", q: "Guesstimate: add up all the dots on every face of a standard six-sided die. What is the total?", answer: 21, unit: "dots", explain: "1 + 2 + 3 + 4 + 5 + 6 = 21" } ],
    // ---- legacy typed days resume ----
    [ { q: "What comes next? 2, 5, 11, 23, 47, ___", answers: ["95"], explain: "Double and add 1" },
      { q: "A father is 4 times as old as his son. In 20 years he'll be twice as old as his son. How old is the son now?", answers: ["10", "ten"], explain: "4s + 20 = 2(s + 20) → s = 10" } ],
    [ { q: "How many minutes are in one week?", answers: ["10080", "10,080"], explain: "7 × 24 × 60" },
      { q: "What 5-letter word becomes shorter when you add two letters to it?", answers: ["short"], explain: "SHORT + ER = SHORTER" } ],
    [ { q: "What letter comes next? J, F, M, A, M, J, J, ___", answers: ["a"], aliases: ["august", "aug"], explain: "First letters of the months: August" },
      { q: "A snail climbs 3 ft up a 10-ft wall each day and slips back 2 ft each night. On which day does it reach the top?", answers: ["8", "day 8", "eight", "8th"], explain: "After 7 days it's at 7 ft; on day 8 it climbs to 10 ft" } ],
    [ { q: "What comes next? 1, 11, 21, 1211, 111221, ___", answers: ["312211"], explain: "Each term describes the previous one (look-and-say)" },
      { q: "How many times do a clock's hour and minute hands overlap in 24 hours?", answers: ["22", "twenty two", "twenty-two"], explain: "11 times every 12 hours" } ],
    [ { q: "An ice-cream shop has vanilla, chocolate, strawberry and mint. You choose two DIFFERENT flavours. Swapping their order does not make a new pair. How many pairs can you choose?", answers: ["6", "six", "6 pairs", "six pairs"], explain: "vanilla–chocolate, vanilla–strawberry, vanilla–mint, chocolate–strawberry, chocolate–mint, strawberry–mint." },
      { q: "Ava, Ben and Cy finish a race with no ties. Ava isn’t first. Ben finishes ahead of Cy. Who finishes first?", answers: ["ben", "ben finishes first"], wrong: ["ava", "cy"], explain: "Ava cannot be first; Cy cannot be first because Ben is ahead; Ben must be first." } ],
    [ {"q": "You cut ONE corner off a square card with a straight cut joining the two sides next to that corner, without touching any other corner. How many corners does the larger remaining piece have?", "answers": ["5", "five"], "aliases": ["5 corners", "five corners"], "explain": "Three original corners remain, and the cut creates two new ones: five."},
      {"q": "Which five-letter word means a line of waiting people and sounds the same after you remove its last four letters?", "answers": ["queue"], "aliases": ["a queue", "the word queue"], "wrong": ["q", "cue", "line"], "explain": "QUEUE is pronounced like the letter Q; removing UEUE leaves Q."} ],
    [ {"q": "A concert ticket has a two-digit seat number. Its digits add up to 9, and its tens digit is one more than its units digit. What is the seat number?", "answers": ["54", "fifty four"], "aliases": ["fifty-four", "seat 54"], "explain": "5 + 4 = 9, and 5 is one more than 4. The tens digit comes first: 54."},
      {"q": "In how many different orders can 5 different books be arranged side by side on one shelf? Hint: Choose a book for the first position, then the second, and so on. You have 5 choices, then 4, then 3… Multiply the choices.", "answers": ["120", "one hundred twenty", "one hundred and twenty"], "aliases": ["120 orders", "120 ways"], "explain": "5 × 4 × 3 × 2 × 1 = 120. Each book is used once; left-to-right order matters."} ],
    [ {"q": "What common illness has a name that is also the opposite of hot?", "answers": ["cold", "a cold", "the cold"], "aliases": ["common cold", "a common cold", "the common cold"], "wrong": ["flu", "influenza", "hot", "heat"], "explain": "Cold names both a common illness and the opposite of hot."},
      { q: "The day before yesterday was Thursday. What day will it be the day after tomorrow?", answers: ["monday"], explain: "Today is Saturday" } ],
    [ { q: "What is the smallest positive whole number divisible by every number from 1 to 10?", answers: ["2520", "2,520"], explain: "2³ × 3² × 5 × 7" },
      { q: "I have cities but no houses, forests but no trees, and water but no fish. What am I?", answers: ["map", "a map"], explain: "A map" } ],
    [ { q: "A shirt costs $40 after a 20% discount. What was the original price, in dollars?", answers: ["50", "$50", "50 dollars"], explain: "80% of $50 = $40" },
      { q: "Five people each shake hands once with every other person. How many handshakes happen?", answers: ["10", "ten"], explain: "5 × 4 ÷ 2" } ],
    [ { q: "What comes next? 1, 4, 13, 40, 121, ___", answers: ["364"], explain: "Multiply by 3 and add 1" },
      { q: "A train leaves at 9:40 AM and arrives at 1:15 PM the same day. How many minutes is the trip?", answers: ["215", "215 minutes"], explain: "3 hours 35 minutes" } ],
    [ { q: "What is the sum of the interior angles of a hexagon, in degrees?", answers: ["720", "720 degrees"], explain: "(6 − 2) × 180" },
      { q: "A doctor gives you 3 pills and says to take one every half hour, starting now. How many minutes until all are taken?", answers: ["60", "60 minutes", "sixty"], explain: "Pills at 0, 30 and 60 minutes" } ],
    [ { q: "What letter comes next? Z, X, V, T, R, ___", answers: ["p"], explain: "Every other letter, going backward" },
      { q: "What is 15% of 15% of 400?", answers: ["9", "nine"], explain: "15% of 400 = 60; 15% of 60 = 9" } ],
    [ { q: "What comes next? 1, 3, 7, 15, 31, ___", answers: ["63"], explain: "Double and add 1" },
      { q: "Adam is twice as old as Beth was when Adam was Beth's current age. Adam is 24. How old is Beth?", answers: ["18", "eighteen"], explain: "6 years ago Adam was 18 and Beth was 12; 24 = 2 × 12" } ],
    [ { q: "Counting from 1 to 1,000, how many of the numbers contain at least one digit 0?", answers: ["181"], explain: "9 two-digit + 171 three-digit + 1000" },
      { q: "What can travel around the world while staying in a corner?", answers: ["stamp", "a stamp", "postage stamp"], explain: "A stamp on an envelope" } ],
    [ { q: "A rectangle's perimeter is 30 and its length is twice its width. What is its area?", answers: ["50"], explain: "Width 5, length 10" },
      { q: "What comes next? 2, 4, 8, 14, 22, ___", answers: ["32"], explain: "Differences +2, +4, +6, +8, +10" } ],
    [ { q: "How many seconds are in one day?", answers: ["86400", "86,400"], explain: "24 × 60 × 60" },
      { q: "I'm an odd number. Take away one letter and I become even. What number am I?", answers: ["seven", "7"], explain: "SEVEN − S = EVEN" } ],
    [ { q: "Ann, Ben and Cal split a $70 bill. Ann pays twice what Ben pays, and Ben pays twice what Cal pays. How many dollars does Cal pay?", answers: ["10", "$10", "ten"], explain: "c + 2c + 4c = 70" },
      { q: "What comes next? 100, 99, 97, 94, 90, ___", answers: ["85"], explain: "Subtract 1, 2, 3, 4, 5" } ],
    [ { q: "What is the next prime number after 89?", answers: ["97"], explain: "90–96 are all composite" },
      { q: "The more you take, the more you leave behind. What are they?", answers: ["footsteps", "steps", "footprints", "foot steps"], explain: "Footsteps" } ],
    [ { q: "A car drives 60 miles at 30 mph, then 60 miles at 60 mph. What is its average speed for the whole trip, in mph?", answers: ["40", "40 mph"], explain: "120 miles in 3 hours" },
      { q: "What comes next? 3, 6, 18, 72, 360, ___", answers: ["2160", "2,160"], explain: "Multiply by 2, 3, 4, 5, 6" } ],
    [ { q: "How many edges does a cube have?", answers: ["12", "twelve"], explain: "4 top + 4 bottom + 4 vertical" },
      { q: "If today is Wednesday, what day of the week will it be 100 days from now?", answers: ["friday"], explain: "100 = 14 weeks + 2 days" } ],
    [ { q: "What comes next? 1, 5, 14, 30, 55, ___", answers: ["91"], explain: "Add consecutive squares: +36" },
      { q: "A brick weighs 1 kg plus half a brick. How many kg does a whole brick weigh?", answers: ["2", "2 kg", "two"], explain: "Half a brick = 1 kg" } ],
    [ { q: "How many diagonals does a hexagon have?", answers: ["9", "nine"], explain: "6 × 3 ÷ 2" },
      { q: "What word is spelled incorrectly in every dictionary?", answers: ["incorrectly"], explain: "The word \"incorrectly\"" } ],
    [ { q: "Pipe A fills a tank in 6 hours; pipe B fills it in 3 hours. How many hours do they take together?", answers: ["2", "2 hours", "two"], explain: "1/6 + 1/3 = 1/2 tank per hour" },
      { q: "What comes next? 4, 6, 9, 13.5, ___", answers: ["20.25"], explain: "Multiply by 1.5" } ],
    [ { q: "How many zeros are at the end of 25! (25 factorial)?", answers: ["6", "six"], explain: "25/5 + 25/25 = 6" },
      { q: "What breaks when you say its name?", answers: ["silence"], explain: "Silence" } ],
    [ { q: "Tom is 5th from the front and 5th from the back of a single-file line. How many people are in the line?", answers: ["9", "nine"], explain: "4 ahead + Tom + 4 behind" },
      { q: "What is the largest three-digit number divisible by 7?", answers: ["994"], explain: "7 × 142 = 994" } ],
    // ---- APPENDED Brain Teaser week 2 (month1/week2.js) (staged 2026-10-28) ----
    [{"cat":"thinking","kind":"logic","q":"You are facing north. You turn right, then right again, then left. Which direction are you facing now?","answers":["east","e"],"aliases":["facing east","due east","to the east","the east"],"wrong":["north","south","west"],"noSurname":true,"explain":"Right: east. Right again: south. Left: back to east"},{"cat":"fun","type":"mc","kind":"illusion","img":"tf-w2-d1-fun","q":"Which curved orange band is bigger?","options":["The top band","The bottom band","They are exactly the same size"],"a":0,"explain":"The top band really is bigger (about 8% wider). Its short inner edge sits next to the long outer edge of the other band, so it looks smaller (Jastrow illusion)"}],
    [{"cat":"thinking","kind":"math","q":"A $100 jacket gets a 10% price rise. Then the new price is cut by 10%. What is the final price, in dollars?","answers":["99","$99","99 dollars"],"aliases":["ninety nine","ninetynine","ninety-nine","ninety nine dollars","$99.00","99.00"],"wrong":["100","$100","101","98"],"explain":"+10% makes $110. 10% of $110 is $11, so the final price is $99, not $100"},{"cat":"fun","kind":"riddle","q":"What has one head, one foot and four legs?","answers":["bed","a bed"],"aliases":["beds","the bed","bedframe","bed frame","a bed frame"],"explain":"A bed: a headboard, a footboard and four legs"}],
    [{"cat":"thinking","kind":"sequence","q":"What letter comes next? A, Z, B, Y, C, ___","answers":["x"],"aliases":["letter x","the letter x"],"textOnly":true,"wrong":["d","w"],"explain":"Two alphabets take turns, one forwards (A, B, C) and one backwards (Z, Y, then X)"},{"cat":"fun","type":"guess","kind":"guesstimate","q":"Guesstimate: how many legs do 12 spiders have altogether?","answer":96,"unit":"legs","explain":"Spiders have 8 legs: 12 × 8 = 96 (Britannica, \"spider\")"}],
    [{"cat":"thinking","kind":"logic","q":"In a family, each girl has as many brothers as sisters, but each boy has twice as many sisters as brothers. How many children are in the family?","answers":["7","seven"],"aliases":["7 children","seven children","7 kids","seven kids"],"wrong":["4","3","6"],"explain":"4 girls and 3 boys. A girl sees 3 brothers and 3 sisters; a boy sees 4 sisters and 2 brothers"},{"cat":"fun","type":"mc","kind":"illusion","img":"tf-w2-d4-fun","q":"Which orange dot is bigger?","options":["The left dot","The right dot","They are exactly the same size"],"a":1,"explain":"The right dot is about 12% wider. A tight ring makes the left dot look bigger, and a wide ring makes the right one look smaller (Delboeuf illusion)"}],
    [{"cat":"thinking","kind":"math","q":"Half of a number is 8 more than a quarter of it. What is the number?","answers":["32","thirty two"],"aliases":["thirtytwo","thirty-two"],"wrong":["16","8","24"],"explain":"Half minus a quarter is a quarter, so a quarter is 8 and the number is 32. Check: 16 = 8 + 8"},{"cat":"fun","kind":"riddle","q":"I have hands but I can't clap, and a face but I can't smile. What am I?","answers":["clock","a clock"],"aliases":["clocks","the clock","watch","a watch","wristwatch","wall clock","alarm clock","clock face"],"wrong":["lock","cloak"],"explain":"A clock (a watch works too)"}],
    [{"cat":"thinking","kind":"sequence","q":"What comes next? 1, 2, 3, 6, 11, 20, ___","answers":["37","thirty seven"],"aliases":["thirtyseven","thirty-seven"],"wrong":["31","33","39"],"explain":"Each term is the sum of the three before it: 6 + 11 + 20 = 37"},{"cat":"fun","type":"guess","kind":"guesstimate","q":"Guesstimate: add up the days in every month that has 31 days. What is the total?","answer":217,"unit":"days","explain":"Seven months have 31 days (Jan, Mar, May, Jul, Aug, Oct, Dec): 7 × 31 = 217"}],
    [{"cat":"thinking","kind":"logic","q":"You have 9 coins that look the same, but one is lighter. Using a balance scale, what is the fewest weighings that always finds the light coin?","answers":["2","two"],"aliases":["2 weighings","two weighings","2 times","twice"],"wrong":["3","1","4","8"],"explain":"Weigh 3 against 3. The lighter side holds it, or it is in the 3 left off. Then weigh 1 against 1 from that group the same way"},{"cat":"fun","kind":"riddle","q":"I have a ring but no finger, and I can call but I have no voice. What am I?","answers":["phone","a phone","telephone","a telephone"],"aliases":["phones","the phone","cell phone","cellphone","mobile phone","mobile","smartphone"],"explain":"A phone"}]
  ,
    [
      {
        "cat": "thinking",
        "kind": "logic",
        "q": "Sam says: \"Tia is lying.\" Tia says: \"Uma is lying.\" Uma says: \"Sam and Tia are both lying.\" Exactly one of the three is telling the truth. Who?",
        "answers": [
          "tia"
        ],
        "aliases": [
          "tia is telling the truth",
          "it is tia",
          "its tia",
          "tia is truthful"
        ],
        "wrong": [
          "sam",
          "uma"
        ],
        "noSurname": true,
        "explain": "If Sam were truthful, Tia would be lying, which makes Uma truthful too: two truth-tellers, impossible. If Uma were truthful, Sam would be lying, so Tia would be truthful: again two. Only Tia works: Sam and Uma are then both lying, exactly as Tia says Uma is."
      },
      {
        "cat": "fun",
        "type": "mc",
        "kind": "illusion",
        "img": "illusion-07",
        "q": "Which labeled segment on the right continues the diagonal line from the left?",
        "options": [
          "Segment A",
          "Segment B",
          "Segment C"
        ],
        "a": 1,
        "explain": "Segment B lines up exactly with the line on the left. The gray bar fools your eye into shifting the line (Poggendorff illusion)."
      }
    ]
,
    [
      {
        "cat": "thinking",
        "kind": "logic",
        "q": "Priya, Ben and Zoe each own exactly one pet: a cat, a dog or a parrot. Priya does not own the dog. Ben owns neither the cat nor the dog. Who owns the dog?",
        "answers": [
          "zoe"
        ],
        "aliases": [
          "zoe owns the dog",
          "it is zoe",
          "its zoe",
          "zoe tiene el perro",
          "es zoe"
        ],
        "wrong": [
          "priya",
          "ben"
        ],
        "noSurname": true,
        "explain": "Ben owns neither the cat nor the dog, so Ben has the parrot. Priya cannot have the dog, so Priya has the cat, which leaves the dog for Zoe."
      },
      {
        "cat": "fun",
        "type": "slider",
        "kind": "guesstimate",
        "prompt": "Guesstimate: how many jelly beans are in the jar?",
        "min": 20,
        "max": 120,
        "step": 1,
        "answer": 57,
        "unit": "jelly beans",
        "scale": "percent",
        "per_pct": 5,
        "typed": true,
        "image": "assets/tf-n14-jellybeans.jpg",
        "explain": "There are exactly 57 jelly beans."
      }
    ],
    [
      {
        "cat": "thinking",
        "kind": "logic",
        "q": "On an island, knights always tell the truth and knaves always lie. Alex says: \"Blake is a knave.\" Blake says: \"Alex and I are the same type.\" Is Alex a knight or a knave?",
        "answers": [
          "knight",
          "a knight",
          "alex is a knight",
          "alex is the knight",
          "caballero",
          "un caballero",
          "alex es un caballero",
          "alex es caballero"
        ],
        "aliases": [
          "the knight"
        ],
        "wrong": [
          "knave",
          "a knave",
          "alex is a knave",
          "bribon",
          "bribón",
          "un bribon",
          "un bribón",
          "alex es un bribon",
          "alex es un bribón"
        ],
        "noSurname": true,
        "explain": "Suppose Alex were a knave: then Blake is NOT a knave, so Blake is a knight, and Blake's claim that they are the same type would be false, which a knight cannot say. So Alex is a knight, which makes Blake a knave; Blake's false claim (they are the same type) fits a knave."
      },
      {
        "cat": "fun",
        "kind": "riddle",
        "q": "What begins with the letter E, ends with the letter E, but usually contains only one letter?",
        "answers": [
          "envelope",
          "an envelope"
        ],
        "aliases": [
          "the envelope",
          "envelopes",
          "a envelope",
          "sobre",
          "un sobre",
          "el sobre"
        ],
        "wrong": [
          "eye",
          "eagle",
          "elephant",
          "eraser",
          "ojo",
          "aguila",
          "águila",
          "elefante"
        ],
        "explain": "An envelope begins and ends with E, and it usually holds just one letter (a piece of mail)."
      }
    ],
    [
      {
        "cat": "thinking",
        "type": "mc",
        "kind": "logic",
        "q": "Which number is the odd one out?",
        "options": [
          "64",
          "27",
          "125",
          "36",
          "8"
        ],
        "a": 3,
        "explain": "64, 27, 125 and 8 are perfect cubes (4×4×4, 3×3×3, 5×5×5, 2×2×2). 36 is not a cube."
      },
      {
        "cat": "fun",
        "type": "mc",
        "kind": "illusion",
        "img": "illusion-09",
        "q": "Are the gray lines between the rows of tiles straight and parallel, or do they slope?",
        "options": [
          "They slope toward each other in wedges",
          "They are all perfectly straight and parallel",
          "They bend into curves"
        ],
        "a": 1,
        "explain": "Every gray line is perfectly horizontal and parallel. The shifted rows of tiles make them look tilted (café wall illusion)."
      }
    ],
    [
      {
        "cat": "thinking",
        "kind": "logic",
        "q": "Three friends are each either honest (always tells the truth) or a liar (always lies). Kit says: \"Roz is a liar.\" Roz says: \"Sal is a liar.\" Sal says: \"Kit and Roz are both honest.\" Who is honest?",
        "answers": [
          "roz",
          "roz es honesta",
          "roz dice la verdad",
          "es roz"
        ],
        "aliases": [
          "roz is honest",
          "roz is the honest one",
          "roz tells the truth",
          "roz is telling the truth",
          "roz is truthful",
          "it is roz",
          "its roz",
          "roz es la honesta",
          "roz es sincera",
          "la honesta es roz"
        ],
        "wrong": [
          "kit",
          "sal"
        ],
        "noSurname": true,
        "explain": "Step 1: suppose Sal is honest. Then Kit and Roz are both honest. But honest Kit says Roz is a liar, which would be false. That is impossible, so Sal is a liar. Step 2: Roz says Sal is a liar, and that is true, so Roz is honest. Step 3: Kit says Roz is a liar, which is false, so Kit is a liar too. Check: Sal's claim that Kit and Roz are both honest is false, as a liar's claim should be. Only Roz is honest."
      },
      {
        "cat": "fun",
        "type": "slider",
        "kind": "guesstimate",
        "prompt": "Guesstimate: how many marbles are in the jar?",
        "min": 10,
        "max": 90,
        "step": 1,
        "answer": 38,
        "unit": "marbles",
        "scale": "percent",
        "per_pct": 5,
        "typed": true,
        "image": "assets/tf-n17-marbles.jpg",
        "explain": "There are exactly 38 marbles."
      }
    ],
    [
      {
        "kind": "logic",
        "q": "At a kite stall, every kite is red, yellow or pink. No yellow kite is for sale. Every pink kite hangs on the high hook. Pip's kite is for sale and does not hang on the high hook. What color is Pip's kite?",
        "answers": [
          "red",
          "roja",
          "rojo",
          "es roja",
          "la cometa es roja"
        ],
        "aliases": [
          "its red",
          "it is red",
          "red kite",
          "pips kite is red",
          "pip's kite is red",
          "la roja",
          "de color rojo",
          "color rojo",
          "es de color rojo"
        ],
        "wrong": [
          "yellow",
          "pink",
          "amarilla",
          "amarillo",
          "rosa",
          "rosada"
        ],
        "noSurname": true,
        "explain": "Start with the three possible colors: red, yellow, pink. Pip's kite is for sale, and no yellow kite is for sale, so it is not yellow. Pip's kite is not on the high hook, and every pink kite is on the high hook, so it is not pink. Only red is left."
      },
      {
        "kind": "illusion",
        "type": "text",
        "img": "tf-n11-sd1",
        "q": "How many differences are there between the top picture and the bottom picture?",
        "answers": [
          "5",
          "five"
        ],
        "aliases": [
          "5 differences",
          "five differences",
          "5 changes"
        ],
        "wrong": [
          "4",
          "6",
          "3",
          "7"
        ],
        "explain": "Five: the chimney color, the right-hand window, an apple on the tree, one fence post, and one flower's color."
      }
    ],
    [
      {
        "kind": "logic",
        "q": "Four friends sit side by side in a row of four seats. Pia does not sit at either end. Rex sits directly to the left of Sue. Sue sits somewhere to the left of Pia. The fourth friend is Tim. Who sits in the left-most seat?",
        "answers": [
          "rex"
        ],
        "aliases": [
          "rex sits in the left-most seat",
          "rex is on the left",
          "it is rex",
          "its rex"
        ],
        "wrong": [
          "pia",
          "sue",
          "tim"
        ],
        "explain": "Rex sits directly to the left of Sue, and Sue is to the left of Pia, so the order Rex, Sue, Pia must appear left to right. Pia is not at an end, so Tim must be at the far end after her: Rex, Sue, Pia, Tim."
      },
      {
        "type": "slider",
        "kind": "guesstimate",
        "prompt": "Guesstimate: how many beads are in the jar?",
        "min": 150,
        "max": 650,
        "step": 1,
        "answer": 347,
        "unit": "beads",
        "scale": "percent",
        "per_pct": 5,
        "typed": true,
        "image": "assets/tf-n19-beads.jpg",
        "explain": "There are exactly 347 beads in the jar."
      }
    ],
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "What is Scotland's official national animal?",
        "options": [
          "Wolf",
          "Loch Ness Monster",
          "Sword",
          "Unicorn"
        ],
        "a": 3,
        "explain": "The unicorn. Scotland's official national animal is a mythical creature, which appears on the Scottish royal coat of arms."
      },
      {
        "kind": "illusion",
        "type": "mc",
        "img": "illusion-08",
        "q": "Which gray square is darker?",
        "options": [
          "The left square",
          "The right square",
          "They are exactly the same shade"
        ],
        "a": 2,
        "explain": "Both squares are exactly the same gray. The dark and light backgrounds change how you see them (simultaneous contrast)."
      }
    ],
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "Four of these belong to the same biological kingdom. Which one doesn't?",
        "options": [
          "Mushroom",
          "Truffle",
          "Yeast",
          "Mold",
          "Moss"
        ],
        "a": 4,
        "explain": "Moss is a plant. Mushrooms, truffles, yeast and mold are all fungi, a kingdom of their own: yeast is a single-celled fungus, a truffle is a fungus that grows underground, and mold is a fungus too, even though it looks like moss."
      },
      {
        "type": "slider",
        "kind": "guesstimate",
        "prompt": "Guesstimate: how many stars are in the jar?",
        "min": 25,
        "max": 125,
        "step": 1,
        "answer": 64,
        "unit": "stars",
        "scale": "percent",
        "per_pct": 5,
        "typed": true,
        "image": "assets/tf-n21-stars.jpg",
        "explain": "There are exactly 64 stars."
      }
    ],
    [
      {
        "kind": "logic",
        "q": "Three rival bakers, Bram, Cora and Dax, each entered a different dessert (pie, cake or cookies) at the county fair, and each won a different ribbon (blue for 1st, red for 2nd, white for 3rd). Bram baked neither the pie nor the cake. The cake did not win the blue ribbon. Dax finished ahead of whoever baked the pie. Who baked the cake?",
        "answers": [
          "dax"
        ],
        "aliases": [
          "dax baked the cake",
          "it was dax",
          "it is dax"
        ],
        "wrong": [
          "bram",
          "cora"
        ],
        "noSurname": true,
        "match": {
          "people": [
            "Bram",
            "Cora",
            "Dax"
          ],
          "rows": {
            "dessert": [
              "pie",
              "cake",
              "cookies"
            ],
            "ribbon": [
              "blue",
              "red",
              "white"
            ]
          },
          "solution": {
            "Bram": {
              "dessert": "cookies",
              "ribbon": "blue"
            },
            "Cora": {
              "dessert": "pie",
              "ribbon": "white"
            },
            "Dax": {
              "dessert": "cake",
              "ribbon": "red"
            }
          }
        },
        "explain": "Bram baked the cookies. Dax finished ahead of whoever baked the pie, so Dax did not bake the pie; Dax baked the cake and Cora the pie. The cake did not win blue, but it beat the pie, so it took red, the pie took white, and Bram's cookies took blue."
      },
      {
        "kind": "illusion",
        "type": "mc",
        "img": "illusion-10",
        "q": "These two dark bars have tick marks at their ends. Which dark bar is the longer one?",
        "options": [
          "The top bar",
          "The bottom bar",
          "They are exactly the same length"
        ],
        "a": 2,
        "explain": "Both bars are exactly the same length. The extra tick marks on the top bar make it look longer (Oppel–Kundt illusion)."
      }
    ],
    [
      {
        "kind": "logic",
        "q": "Exactly one of three friends always tells the truth; the other two always lie. Kai says: \"Lia is lying.\" Lia says: \"Max is lying.\" Max says: \"Kai and Lia are both lying.\" Who is the truth-teller?",
        "answers": [
          "lia"
        ],
        "aliases": [
          "lia is the truth-teller",
          "lia is telling the truth",
          "it is lia",
          "its lia",
          "lia tells the truth"
        ],
        "wrong": [
          "kai",
          "max"
        ],
        "explain": "If Kai told the truth, Lia would be lying, which makes Max truthful too, so there would be two truth-tellers. If Max told the truth, Kai's claim about Lia would be true, so Kai would not be lying. Only Lia works: Kai and Max both lie, and Max's claim that Kai and Lia are both lying is false because Lia is truthful."
      },
      {
        "type": "slider",
        "kind": "guesstimate",
        "prompt": "Guesstimate: how many gumballs are in the big jar?",
        "min": 150,
        "max": 750,
        "step": 1,
        "answer": 360,
        "unit": "gumballs",
        "scale": "percent",
        "per_pct": 5,
        "typed": true,
        "image": "assets/tf-n23-gumballs.jpg",
        "explain": "There are exactly 360 gumballs."
      }
    ],
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "Which one does not belong?",
        "options": [
          "Gravy",
          "Biscuit",
          "Parade",
          "Stuffing",
          "Cranberry"
        ],
        "a": 2,
        "explain": "Gravy, biscuits, stuffing and cranberry sauce are all foods on a Thanksgiving table. A parade is something you watch."
      },
      {
        "kind": "riddle",
        "q": "I'm a bird named after a country, and I'm usually served stuffed. What am I?",
        "answers": [
          "turkey",
          "pavo",
          "un pavo",
          "el pavo"
        ],
        "aliases": [
          "a turkey",
          "the turkey",
          "turkeys",
          "turky",
          "turkey bird",
          "pavos",
          "guajolote",
          "chompipe"
        ],
        "wrong": [
          "chicken",
          "duck",
          "goose",
          "canary",
          "peacock",
          "pheasant",
          "pollo",
          "pato",
          "ganso",
          "canario",
          "pavo real",
          "faisán"
        ],
        "explain": "A turkey. It shares its name with the country Turkey, and it's often roasted with stuffing."
      }
    ],
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "Four friends ran a race with no ties. Omar beat Leo. Leo beat Ana. Nina crossed the line right after Omar. Who finished third?",
        "options": [
          "Omar",
          "Nina",
          "Leo",
          "Ana"
        ],
        "a": 2,
        "explain": "Omar beat Leo, and Leo beat Ana, so the order is Omar, then Leo, then Ana. Nina came right after Omar, which puts her ahead of Leo: Omar, Nina, Leo, Ana. Leo was third."
      },
      {
        "kind": "illusion",
        "type": "mc",
        "img": "illusion-08",
        "q": "Which gray square is darker?",
        "options": [
          "The left square",
          "The right square",
          "They are exactly the same shade"
        ],
        "a": 2,
        "explain": "Both squares are exactly the same gray. The dark and light backgrounds change how you see them (simultaneous contrast)."
      }
    ],
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "Two friends played five games of checkers. Each of them won the same number of games, and none of the games ended in a tie, and every game was played to the end. How is that possible?",
        "options": [
          "One game was never finished",
          "They weren't playing against each other",
          "One of them won a game twice",
          "They switched sides halfway through"
        ],
        "a": 1,
        "explain": "They each played other opponents, not each other. Five games can't split evenly between two players with no ties, so the two friends can't have been playing one another."
      },
      {
        "kind": "riddle",
        "q": "It was given to you for free, it belongs only to you, and you never lose it, yet other people use it far more often than you do. What is it?",
        "answers": [
          "your name",
          "name",
          "my name",
          "a name",
          "tu nombre",
          "nombre",
          "mi nombre",
          "el nombre"
        ],
        "aliases": [
          "ur name",
          "one's name",
          "your first name",
          "first name",
          "the name",
          "names",
          "su nombre",
          "un nombre",
          "tu nombre propio"
        ],
        "wrong": [
          "phone number",
          "address",
          "birthday",
          "número de teléfono",
          "dirección",
          "cumpleaños"
        ],
        "explain": "Your name. Your parents gave it to you for free, it's yours alone, but other people say, write and call out your name far more often than you do."
      }
    ],
    // 2026-11-22, 2026-11-23 and 2026-11-24 Brain Teaser replacements.
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "A truck gets stuck under a low bridge. It's only 2 cm too tall to fit, the driver can't back up, and he has no tools. A kid walking by suggests an easy fix. What is it?",
        "options": [
          "Let some air out of the tires",
          "Push the truck from behind",
          "Wait for the bridge to be raised",
          "Take the mirrors off"
        ],
        "a": 0,
        "explain": "Let some air out of the tires. The truck sits a few centimeters lower and can roll under the bridge."
      },
      {
        "kind": "riddle",
        "q": "What can you hold in your left hand but never in your right hand?",
        "answers": [
          "your right hand",
          "right hand",
          "tu mano derecha",
          "mano derecha"
        ],
        "aliases": [
          "my right hand",
          "the right hand",
          "ur right hand",
          "your other hand",
          "mi mano derecha",
          "la mano derecha",
          "tu otra mano",
          "la otra mano"
        ],
        "wrong": [
          "left hand",
          "ball",
          "cup",
          "mano izquierda",
          "pelota",
          "taza"
        ],
        "explain": "Your right hand. Your left hand can grab it, but your right hand can't hold itself."
      }
    ],
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "PICTURE: an equation built from matchsticks reads 5 + 7 = 2. Move exactly ONE matchstick to make the equation true. What does it say now?",
        "options": [
          "9 − 7 = 2",
          "5 + 7 = 12",
          "3 + 7 = 10",
          "6 + 1 = 7"
        ],
        "a": 0,
        "explain": "Take the upright stick out of the '+' (it becomes '−') and add it to the top right of the 5, which turns it into a 9: 9 − 7 = 2.",
        "image": "assets/tf-n23-sticks.jpg"
      },
      {
        "kind": "riddle",
        "q": "Sailors throw me out when they need me and pull me back in when they don't. What am I?",
        "answers": [
          "anchor",
          "an anchor",
          "ancla",
          "el ancla",
          "un ancla"
        ],
        "aliases": [
          "the anchor",
          "boat anchor",
          "ship anchor",
          "anchors",
          "anclas",
          "el ancla del barco"
        ],
        "wrong": [
          "net",
          "fishing net",
          "sail",
          "rope",
          "red",
          "red de pesca",
          "cuerda"
        ],
        "explain": "An anchor. It goes overboard when the boat needs to stay put and comes back up when it's time to sail."
      }
    ],
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "You throw a ball as hard as you can. It stops, then comes straight back to you, and nothing touches it: no wall, no net, no string, no person. How?",
        "options": [
          "You threw it straight up",
          "The wind pushed it back",
          "It's a special boomerang ball",
          "It bounced off the ceiling"
        ],
        "a": 0,
        "explain": "You threw it straight up. Gravity stops it and brings it right back down to you."
      },
      {
        "kind": "riddle",
        "q": "I'm a bird named after a country, and I'm usually served stuffed. What am I?",
        "answers": [
          "turkey",
          "pavo",
          "un pavo",
          "el pavo"
        ],
        "aliases": [
          "a turkey",
          "the turkey",
          "turkeys",
          "turky",
          "turkey bird",
          "pavos",
          "guajolote",
          "chompipe"
        ],
        "wrong": [
          "chicken",
          "duck",
          "goose",
          "canary",
          "peacock",
          "pheasant",
          "pollo",
          "pato",
          "ganso",
          "canario",
          "pavo real",
          "faisán"
        ],
        "explain": "A turkey. It shares its name with the country Turkey, and it's often roasted with stuffing."
      }
    ],
    [
      {
        "kind": "logic",
        "type": "mc",
        "q": "A truck gets stuck under a low bridge. It's only 2 cm too tall to fit, the driver can't back up, and he has no tools. A kid walking by suggests an easy fix. What is it?",
        "options": [
          "Let some air out of the tires",
          "Push the truck from behind",
          "Wait for the bridge to be raised",
          "Take the mirrors off"
        ],
        "a": 0,
        "explain": "Let some air out of the tires. The truck sits a few centimeters lower and can roll under the bridge."
      },
      {
        "kind": "riddle",
        "q": "What kind of tree can you carry in your hand?",
        "answers": [
          "palm",
          "a palm",
          "palm tree",
          "palma",
          "la palma",
          "palmera"
        ],
        "aliases": [
          "the palm",
          "a palm tree",
          "your palm",
          "palms",
          "una palma",
          "una palmera",
          "tu palma",
          "la palmera"
        ],
        "wrong": [
          "pine",
          "oak",
          "bonsai",
          "pino",
          "roble",
          "bonsái"
        ],
        "explain": "A palm! The palm of your hand shares its name with the palm tree."
      }
    ]
  ]
};
// 2026-11-12 only. Nazca Lines and the Bruce Smith sack slider are approved alternates and are not scheduled.
// 2026-11-14, 2026-11-15 and 2026-11-16 pin appended sets. Banked alternates are not scheduled.
// 2026-11-17 pins the appended tennis day. Banked alternates are not scheduled.
// 2026-11-18 through 2026-11-29 pin appended World, Time Warp, and MVP sets. 2026-11-26 Think Fast is scheduled separately. 2026-11-29 Think Fast is Reaction Tap. 2026-11-30 slot 5 is City Street (scheduled in city-street.js DAYS). 2026-12-01 pins World, Time Warp, MVP, and Imposter. Slot 5 is Memory Match (scheduled separately). 2026-12-02 pins World, Time Warp, MVP, and Anagram Rush. 2026-12-03 pins World, Time Warp, MVP, and Unscramble. Slot 5 is Reaction Tap (scheduled in reaction-tap.js). 2026-12-04 pins World, Time Warp, MVP, and Word Bridge. Slot 5 is City Street (scheduled in city-street.js DAYS). 2026-12-05 pins World, Time Warp, MVP, and Clusters. Slot 5 is Memory Match (scheduled in memory-match.js DAYS). Slot 5 is Brain Teaser (scheduled in eagle-eye.js).
// 2026-11-20 through 2026-11-24 pin appended replacements. banked-* keeps the replaced indexes out of the fresh queue.
window.DAY_OVERRIDES = window.DAY_OVERRIDES || {};
window.DAY_OVERRIDES["2026-11-12"] = {"worldRush":46,"history":46,"sports":46,"thinkFast":48,"anagram":12};
window.DAY_OVERRIDES["2026-11-14"] = {"worldRush":47,"history":47,"sports":47,"thinkFast":49,"wordBridge":11};
window.DAY_OVERRIDES["2026-11-15"] = {"worldRush":48,"history":48,"sports":48,"thinkFast":50,"connections":11};
window.DAY_OVERRIDES["2026-11-16"] = {"worldRush":49,"history":49,"sports":49,"thinkFast":51,"oddOneOut":11};
window.DAY_OVERRIDES["2026-11-17"] = {"worldRush":50,"history":50,"sports":50,"thinkFast":52,"anagram":13};
window.DAY_OVERRIDES["2026-11-18"] = {"worldRush":51,"history":51,"sports":51,"thinkFast":53,"wordFlip":11};
window.DAY_OVERRIDES["2026-11-19"] = {"worldRush":52,"history":52,"sports":52,"thinkFast":54,"wordBridge":12};
window.DAY_OVERRIDES["2026-11-20"] = {"worldRush":53,"history":53,"sports":58,"thinkFast":60,"connections":13};
window.DAY_OVERRIDES["2026-11-21"] = {"worldRush":58,"history":58,"sports":54,"thinkFast":61,"oddOneOut":12};
window.DAY_OVERRIDES["2026-11-22"] = {"worldRush":59,"history":59,"sports":55,"thinkFast":65,"anagram":14};
window.DAY_OVERRIDES["banked-1120"] = {"sports":53,"thinkFast":55,"connections":12};
window.DAY_OVERRIDES["banked-1121"] = {"worldRush":54,"history":54,"thinkFast":56};
window.DAY_OVERRIDES["banked-1122"] = {"worldRush":55,"history":55,"thinkFast":57};
window.DAY_OVERRIDES["banked-1122b"] = {"thinkFast":62};
window.DAY_OVERRIDES["2026-11-23"] = {"worldRush":60,"history":60,"sports":59,"thinkFast":63,"wordFlip":12};
window.DAY_OVERRIDES["2026-11-24"] = {"worldRush":57,"history":61,"sports":57,"thinkFast":64,"wordBridge":13};
window.DAY_OVERRIDES["2026-11-25"] = {"worldRush":61,"history":62,"sports":60};
window.DAY_OVERRIDES["2026-11-26"] = {"worldRush":62,"history":63,"sports":61};
window.DAY_OVERRIDES["2026-11-27"] = {"worldRush":63,"history":64,"sports":62};
window.DAY_OVERRIDES["2026-11-28"] = {"worldRush":64,"history":65,"sports":63};
window.DAY_OVERRIDES["2026-11-29"] = {"worldRush":65,"history":66,"sports":64};
// 2026-11-30 approved: World, Time Warp, MVP, and Clusters. Slot 5 is City Street (city-street.js DAYS).
window.DAY_OVERRIDES["2026-11-30"] = {"worldRush":66,"history":67,"sports":65,"connections":14};
// 2026-12-01 approved: World, Time Warp, MVP, and Imposter. Slot 5 is Memory Match (scheduled separately; not pinned here).
window.DAY_OVERRIDES["2026-12-01"] = {"worldRush":67,"history":68,"sports":66,"oddOneOut":13};
// 2026-12-02 approved: World, Time Warp, MVP, and Anagram Rush. Slot 5 is Brain Teaser (scheduled in eagle-eye.js; not pinned here).
window.DAY_OVERRIDES["2026-12-02"] = {"worldRush":68,"history":69,"sports":67,"anagram":15};
// 2026-12-03 approved: World, Time Warp, MVP, and Unscramble. Slot 5 is Reaction Tap (scheduled in reaction-tap.js; not pinned here).
window.DAY_OVERRIDES["2026-12-03"] = {"worldRush":69,"history":70,"sports":68,"wordFlip":13};
// 2026-12-04 approved: World (Sydney, Auburn), Time Warp, MVP, and Word Bridge. Slot 5 is City Street (scheduled in city-street.js DAYS; not pinned here).
window.DAY_OVERRIDES["2026-12-04"] = {"worldRush":70,"history":71,"sports":69,"wordBridge":14};
// 2026-12-05 approved: World (Florence, Arches), Time Warp, MVP, and Clusters. Slot 5 is Memory Match (scheduled in memory-match.js DAYS; not pinned here).
window.DAY_OVERRIDES["2026-12-05"] = {"worldRush":71,"history":72,"sports":70,"connections":15};
// 2026-12-06 approved: World (Porto, Acadia), Time Warp, MVP, and Imposter. Slot 5 Path Recall is a separate PR (not pinned here).
window.DAY_OVERRIDES["2026-12-06"] = {"worldRush":72,"history":73,"sports":71,"oddOneOut":14};
// 2026-12-07: World (Bruges, Monument Valley), Time Warp, MVP, and Anagram Rush. Slot 5 is Reaction Tap (scheduled in reaction-tap.js; not pinned here).
window.DAY_OVERRIDES["2026-12-07"] = {"worldRush":73,"history":74,"sports":72,"anagram":16};
// 2026-12-08 approved (live): World (Hallstatt, Nashville), Time Warp (Mulan to Mario), MVP (Carli Lloyd, Miley Cyrus, Margot Robbie), and Unscramble. Slot 5 is City Street, Winter Square (scheduled in city-street.js; not pinned here).
window.DAY_OVERRIDES["2026-12-08"] = {"worldRush":74,"history":75,"sports":73,"wordFlip":14};
// 2026-12-09 approved (live): World (Mumbai, Moscow), Time Warp (Napster to Threads), Spotlight/MVP (Batman four-actor match, Alex Rodriguez clue reveal, Drake album order), and Word Bridge. Slot 5 is Memory Match (scheduled in memory-match.js; not pinned here).
window.DAY_OVERRIDES["2026-12-09"] = {"worldRush":75,"history":76,"sports":74,"wordBridge":15};
// 2026-12-10 approved (live): World (Munich, Sagrada Família), Time Warp ("Headlines the whole world remembers": Dolly the sheep 1996, France World Cup 1998, millennium 2000, bin Laden 2011, COVID 2020), Spotlight/MVP (holiday-hits match, Odell Beckham Jr. career path, Dwayne Johnson movie order), and Clusters. Slot 5 is a riddle (250) + Reaction Tap (750; scheduled in reaction-tap.js; not pinned here).
window.DAY_OVERRIDES["2026-12-10"] = {"worldRush":76,"history":77,"sports":75,"connections":16};
// 2026-12-11 approved (live): World (Patagonia Argentina, Mount Fuji), Time Warp ("Unforgettable sports moments": Dream Team 1992, U.S. women's World Cup 1999, Phelps 2008, Cubs 2016, Tiger Woods 2019), Spotlight/MVP ("I'll be back" who-said-it, sports four-names match [LeBron/Howard/Pujols/Roethlisberger: two basketball], Timberlake career path), and Imposter. Slot 5 is a number sequence (250) + Path Recall and Track the Dot (750; scheduled in eagle-eye.js; not pinned here).
window.DAY_OVERRIDES["2026-12-11"] = {"worldRush":77,"history":78,"sports":76,"oddOneOut":15};
// 2026-12-12 approved (live): World (Taj Mahal, Dubrovnik), Time Warp ("Modern space milestones": first ISS crew 2000, Pluto 2006, Curiosity 2012, black hole image 2019, Webb deep field 2022), Spotlight/MVP (hit songs release order, TV-comedy four-names match, Tony Romo career path). Word Nerd is Anagram Rush set 10 (WINTER); the rotation already schedules it for this day, so it is deliberately NOT pinned (pinning would drop set 10 from the fresh queue and shift every later Anagram day). Slot 5 is a riddle (250) + Memory Match (750; scheduled in memory-match.js; not pinned here).
window.DAY_OVERRIDES["2026-12-12"] = {"worldRush":78,"history":79,"sports":77};
// 2026-12-13 approved (Luke): World (Great Wall at Badaling, Milford Sound), Time Warp ("Toy crazes": Bratz 2001, Webkinz 2005, Zhu Zhu Pets 2009, Hatchimals 2016, Bitzee 2023), Spotlight/MVP (hit songs release order, movie/show four-names match, Kawhi Leonard NBA career path), Unscramble (wordFlip[0]: CASTLE, BRIGHT, SILENT, GARDEN, JOURNEY, FORTUNE). Slot 5 is a Statue of Liberty guesstimate + Reaction Tap (scheduled in reaction-tap.js; not pinned here).
// wordFlip[0] is already the rotation pick for 2026-12-13, so it is deliberately not pinned (same as the Dec 12 Anagram Rush set).
window.DAY_OVERRIDES["2026-12-13"] = {"worldRush":79,"history":80,"sports":78};
// 2026-12-14 approved by Luke Dec 13: World (Bali, Salar de Uyuni), Time Warp ("News stories the world followed"), Spotlight (Taylor Swift Which came first?, Zendaya reveal ladder, Mohamed Salah Career Path), Think Fast riddle (the future) + Track the Dot alone (750 = 375 + 375).
// wordBridge[0] is already the rotation pick for 2026-12-14, so it is deliberately not pinned (same as Dec 12 and Dec 13).
window.DAY_OVERRIDES["2026-12-14"] = {"worldRush":80,"history":81,"sports":79};
// 2026-12-15 approved by Luke Dec 14: World (Great Barrier Reef, Lucerne), Time Warp ("Moments the world watched"), Spotlight (Q1 "Tribute to Liv and Dan: congrats to the newlyweds!" 3-round two-card picks, Ed Sheeran reveal ladder, Lionel Messi milestones in order), Word Nerd (new harder Clusters set connections[17]: SUN ___ kept, plus categories Parts of a flower and Things with a dial).
// Word Nerd: Luke (Dec 14) found the rotation pick Clusters connections[0] way too easy, so 2026-12-15 pins the new harder set connections[17]. The pin keeps 17 out of the rotation pool, so other dates are not shifted.
window.DAY_OVERRIDES["2026-12-15"] = {"worldRush":81,"history":82,"sports":80,"connections":17};
// 2026-12-16 approved by Luke Dec 15: World (Louisville, Kentucky; Plitvice Lakes, Croatia), Time Warp ("Stories that took over the headlines"), Spotlight (Q1 harder actors-to-characters match, Q2 Kendrick Lamar multiple choice, Q3 Saquon Barkley Career Path), Word Nerd (new Imposter set oddOneOut[16]), Think Fast riddle (keyboard) + Rule Breaker (750). Imposter rows 5 (Beatles) and 7 (Disney princesses) are approved by Luke Dec 15; Imposter row 3 (New Seven Wonders) is approved by Luke Dec 15; only the harder Rule Breaker rounds are pending Luke's OK.
// Word Nerd: Dec 16 is the Imposter day of the fixed 5-day cycle. The rotation pick oddOneOut[0] is replaced by the new harder set oddOneOut[16], pinned for 2026-12-16 only (the pin keeps 16 out of the rotation pool, so other dates are not shifted).
window.DAY_OVERRIDES["2026-12-16"] = {"worldRush":82,"history":83,"sports":81,"oddOneOut":16};
// 2026-12-17 DRAFT (not yet approved by Luke): World (Grand Canyon, Arizona; Stonehenge, England), Time Warp ("Premieres, champions and big-screen finales"), Spotlight (Q1 Stephen Curry multiple choice, Q2 Anne Hathaway reveal ladder, Q3 Billie Eilish albums in order), Word Nerd Anagram Rush (HUNTER, appended as anagram set 17, a copy of set 11 so pinning it does not shift the rotation for other dates; HUNTER was never played as Anagram Rush before), Think Fast number sequence (3, 6, 11, 18, 27 -> 38; 250) + Memory Match (750; scheduled in memory-match.js).
// Word Nerd: Dec 17 is the Anagram Rush day of the fixed 5-day cycle (Dec 13 Unscramble, Dec 14 Word Bridge, Dec 15 Clusters, Dec 16 Imposter). Without the pin the fallback would deal the reserve set STREAK. Set 17 is an appended copy of set 11 (HUNTER), pinned here, so no existing index leaves the rotation.
window.DAY_OVERRIDES["2026-12-17"] = {"worldRush":83,"history":84,"sports":82,"anagram":17};
// 2026-12-18 DRAFT (not yet approved by Luke): World (Pyramids of Giza, Egypt; Mount Everest, Nepal/China), Time Warp ("Final voyages, rescues and farewells"), Spotlight (Q1 Ja Morant reveal ladder, Q2 Succession Roy family actor-to-character match, Q3 SZA SOS multiple choice).
// Word Nerd: Dec 18 is the Unscramble day of the fixed 5-day cycle (Dec 13 Unscramble, Dec 17 Anagram Rush). Without the pin the fallback would deal the reserve set (BLANKET...). Set 15 is a new appended set, pinned here, so no existing index leaves the rotation.
window.DAY_OVERRIDES["2026-12-18"] = {"worldRush":84,"history":85,"sports":83,"wordFlip":15};
// 2026-12-19 approved by Luke (Dec 19): World (Panama Canal / Miraflores Locks; Victoria Falls, Zambia/Zimbabwe), Time Warp ("TV moments everyone talked about"), Spotlight (Q1 actor-to-character match with Eddie Murphy as Donkey, Q2 Phil Mickelson major he never won, multiple choice, Q3 Bruce Springsteen career clues), Word Nerd Word Bridge (ICE ? SODA = CREAM). Think Fast is the Empire State Building guesstimate (250, THINK_RIDDLES) + Simon-style Path Recall (750; scheduled in eagle-eye.js). Like Dec 15, Think Fast part 1 is keyed by date, so there is no thinkFast index to pin. Sunday 2026-12-20 is not pinned.
window.DAY_OVERRIDES["2026-12-19"] = {"worldRush":85,"history":86,"sports":84,"wordBridge":16};
// 2026-12-20: World, Time Warp, Spotlight and Word Nerd locked by Luke (Dec 19, 6:41 PM). Think Fast is the map riddle (250) + Slice It (750; scheduled in slice-it.js). Like Dec 15, Think Fast part 1 is keyed by date, so there is no thinkFast index to pin.
window.DAY_OVERRIDES["2026-12-20"] = {"worldRush":86,"history":87,"sports":85,"connections":18};
// 2026-12-21 locked by Luke: World Rush (Grand Palace, Bangkok; Oslo), Time Warp ("Wars from Korea to Ukraine"), Spotlight (NBA champions 2019-2023, Morgan Freeman, band and song pairs), Word Nerd Imposter. Think Fast is the octopus guesstimate (250, THINK_RIDDLES) + Harbor Pier Spot the Difference (750; scheduled in city-street.js).
window.DAY_OVERRIDES["2026-12-21"] = {"worldRush":87,"history":88,"sports":86,"oddOneOut":17};
// 2026-12-22 locked by Luke: World Rush (The Alamo, San Antonio; Kingston, Jamaica), Time Warp ("Video game consoles take off"), Spotlight (Justin Jefferson, Disney Channel stars, Usher), Word Nerd Anagram Rush (BREATH, set 18; 1,000 at 60% raw). Think Fast is the stairs riddle (250, THINK_RIDDLES) + Crowd Guess (750; scheduled in crowd-guess.js).
window.DAY_OVERRIDES["2026-12-22"] = {"worldRush":88,"history":89,"sports":87,"anagram":18};
// 2026-12-23 locked by Luke: World Rush (The Alhambra, Granada; Ha Long Bay, Vietnam), Time Warp ("Summer blockbusters hit theaters"), Spotlight (David Beckham, Reese Witherspoon, singer and song pairs), Word Nerd Unscramble (ANCHOR, VELVET, FALCON, MOSAIC, CITADEL, BLIZZARD). Think Fast is the chessboard guesstimate (250, THINK_RIDDLES) + Rule Breaker (750; scheduled in rule-breaker.js).
window.DAY_OVERRIDES["2026-12-23"] = {"worldRush":89,"history":90,"sports":88,"wordFlip":16};
// 2026-12-24 locked by Luke: World Rush (Leaning Tower of Pisa; Petra, Jordan), Time Warp ("Famous snacks and drinks go on sale"), Spotlight (Lamine Yamal, actor and character match, Michael Jackson songs pick-all), Word Nerd Word Bridge (PAPER, BOARD, FISH, DOWN, YARD, BOW). Think Fast is Memory Match alone, 1,000, with no riddle (scheduled in memory-match.js).
window.DAY_OVERRIDES["2026-12-24"] = {"worldRush":90,"history":91,"sports":89,"wordBridge":17};
// 2026-12-25 locked by Luke: World Rush (Aberdeen; Alexandria, Luke override of the Nov 18 repeat), Time Warp ("Christmas favorites arrive"), Spotlight (Max Verstappen, Emma Stone, singer and song pairs), Word Nerd Clusters (4 groups of 3, 250 each). Think Fast is Path Recall alone, 1,000, with no riddle (scheduled in eagle-eye.js).
window.DAY_OVERRIDES["2026-12-25"] = {"worldRush":91,"history":92,"sports":90,"connections":19};
// 2026-12-26 locked by Luke: World Rush (Mount Kilimanjaro; Giant's Causeway), Time Warp ("Landmark albums hit record stores"), Spotlight (Peyton Manning, actor and character match, Rihanna), Word Nerd Imposter (8 questions). Think Fast is Reaction Tap alone, 1,000, with no riddle (scheduled in reaction-tap.js).
window.DAY_OVERRIDES["2026-12-26"] = {"worldRush":92,"history":93,"sports":91,"oddOneOut":18};
// 2026-12-27 locked by Luke: World Rush (Gateway Arch; Blue Lagoon, Grindavik, Iceland), Time Warp ("Iconic food chains open their first store"), Spotlight (Chris Evert, Superman actors pick-all, Johnny Cash), Word Nerd Anagram Rush (THREAD, set 19; 1,000 at 60% raw). Think Fast is Memory Match alone, 1,000, with no riddle (scheduled in memory-match.js).
window.DAY_OVERRIDES["2026-12-27"] = {"worldRush":93,"history":94,"sports":92,"anagram":19};
// 2026-12-28 draft for Luke: World Rush (Graceland, Memphis; Great Blue Hole, Belize), Time Warp ("Social media giants launch"), Spotlight (Tim Duncan, actor and character match, Freddie Mercury), Word Nerd Unscramble (MELODY, FOSSIL, ENCORE, TUNDRA, BALCONY, DINOSAUR). Think Fast is Slice It alone, 1,000, with no riddle (scheduled in slice-it.js).
window.DAY_OVERRIDES["2026-12-28"] = {"worldRush":94,"history":95,"sports":93,"wordFlip":17};
// 2026-12-29 locked by Luke: World Rush (the Liberty Bell, Philadelphia; Bran Castle, Transylvania), Time Warp ("Landmark moments in politics"), Spotlight (Phil Jackson, Friends characters pick-all, song and artist match), Word Nerd Word Bridge (WEB, FRONT, BLIND, WASH, SCREEN, FORTH). Think Fast is City Street alone, 1,000, with no riddle (scheduled in city-street.js).
window.DAY_OVERRIDES["2026-12-29"] = {"worldRush":95,"history":96,"sports":94,"wordBridge":18};
// 2026-12-30 locked by Luke: World Rush (Lake Como; Tikal), Time Warp ("Famous books"), Spotlight (March Madness, Knives Out pick-all, Ray Charles), Word Nerd Clusters (4 groups of 3, 250 each). Think Fast is Rule Breaker alone, 1,000, with no riddle (scheduled in rule-breaker.js).
window.DAY_OVERRIDES["2026-12-30"] = {"worldRush":96,"history":97,"sports":95,"connections":20};
// 2026-12-31 draft for Luke: World Rush (Napa Valley; Ephesus), Time Warp ("Party songs that filled the dance floor"), Spotlight (Shai Gilgeous-Alexander, The Walking Dead, Steve Carell), Word Nerd Imposter (8 puzzles). Think Fast is Memory Match alone, 1,000, with no riddle (scheduled in memory-match.js).
window.DAY_OVERRIDES["2026-12-31"] = {"worldRush":97,"history":98,"sports":96,"oddOneOut":19};
// 2027-01-01 draft for Luke: World Rush (Walt Disney World; Meteora), Time Warp ("Famous New Year's moments"), Spotlight (Green Bay Packers, actor and character match, Elvis Presley songs), Word Nerd Anagram Rush (CLOSET, set 20; 1,000 at 60% raw). Think Fast is Path Recall alone, 1,000, with no riddle (scheduled in eagle-eye.js).
window.DAY_OVERRIDES["2027-01-01"] = {"worldRush":98,"history":99,"sports":97,"anagram":20};
// 2027-01-02 draft for Luke: World Rush (San Diego; Krakow), Time Warp ("Famous paintings"), Spotlight (soccer red card, Best Picture pick-all, Bob Marley), Word Nerd Unscramble (VOLCANO, DOLPHIN, SPHINX, BREAD, TELESCOPE, CATHEDRAL). Think Fast is Reaction Tap alone, 1,000, with no riddle (scheduled in reaction-tap.js).
window.DAY_OVERRIDES["2027-01-02"] = {"worldRush":99,"history":100,"sports":98,"wordFlip":18};
// Extra same-letter dictionary words Unscramble accepts on top of the Anagram Rush word lists (the tiles must still be the exact letters of the answer).
// CLEATS for CASTLE (Luke, Dec 13).
window.FLIP_EXTRA_WORDS = ["CLEATS"];
// THINK FAST RIDDLE DAYS (think-riddle.js): slot 5 = one riddle, then the day's interactive game.
// `pts` is the riddle's share of the 1,000-point slot; the game gets the rest (default 250 + 750). Change `pts` to
// change the split for that day. A day with no entry here keeps its game-only 1,000-point slot 5.
// 2026-12-09 approved (live): classic folk riddle, no known author; digging removes earth so the hole grows.
window.THINK_RIDDLES = window.THINK_RIDDLES || {};
window.THINK_RIDDLES["2026-12-09"] = {
  pts: 250,
  q: "What gets bigger the more you take away from it?",
  answers: ["a hole", "hole", "holes", "the hole"],
  aliases: ["a big hole", "a deep hole", "hole in the ground", "a hole in the ground", "a pit", "pit"],
  wrong: ["home", "hale", "hose", "hope", "holy", "hold", "hoe"],  // one-letter slips of "hole" that are other words
  explain: "A hole. Every scoop of dirt you take out makes it bigger."
};
// 2026-12-10 approved (live): Think Fast part 1 is a GUESSTIMATE (Luke, Dec 9: drop the fence riddle; "What's in the Box?" style).
// George Washington's nose on Mount Rushmore is 21 ft (6.4 m) (National Park Service, "How Big Are The Heads?").
// Scoring (closeness, partial credit, max 250): full points within ±5% of 21 ft; then straight down to 0 at ±60% or more (zeroAt: 60).
window.THINK_RIDDLES["2026-12-10"] = {
  part: "guesstimate",
  pts: 250,
  q: "Guesstimate: How long is George Washington's nose on Mount Rushmore?",
  answer: 21,
  unit: "feet",
  min: 0,
  max: 60,
  step: 1,
  start: 0,  // Luke, Dec 9: the bar starts at 0
  typed: true,
  fullWithinPct: 5,
  zeroAt: 60,  // Luke, Dec 9: points hit 0 at 60% off (was 50), so 30 ft is worth ~78
  source: "National Park Service",
  explain: "George Washington's nose on Mount Rushmore is 21 feet (6.4 m) long, and his whole head is 60 feet tall (National Park Service)."
};
// 2026-12-11 approved (live): Think Fast part 1 is a NUMBER SEQUENCE (Luke: part 1 rotates riddle / sequence / illusion / guesstimate; Dec 10 was a guesstimate).
// 1, 2, 6, 15, 31, ? : the gaps are the square numbers (+1, +4, +9, +16), so the next gap is +25 and the answer is 56.
// Scoring: exact number only, all or nothing (250 or 0). The player types the next number.
window.THINK_RIDDLES["2026-12-11"] = {
  part: "sequence",
  pts: 250,
  q: "What number comes next in this sequence?",
  seq: [1, 2, 6, 15, 31],
  answers: ["56"],
  aliases: ["fifty six", "fifty-six"],
  explain: "56. The gaps between the numbers are the square numbers: +1, +4, +9, +16, so the next gap is +25 and 31 + 25 = 56."
};
// 2026-12-12 approved (live): Think Fast part 1 is a RIDDLE again (rotation: Dec 9 riddle, Dec 10 guesstimate, Dec 11 sequence), then Memory Match (750).
// Classic folk riddle, no known author. Typed answer, all or nothing (250 or 0).
window.THINK_RIDDLES["2026-12-12"] = {
  pts: 250,
  q: "The more of me there is, the less you see. What am I?",
  answers: ["darkness", "dark", "the dark", "the darkness", "fog", "the fog"],
  aliases: [],
  wrong: [],
  explain: "Darkness (fog also works). The more darkness, or fog, there is, the less you can see."
};
// 2026-12-13 approved (Luke): Think Fast part 1 is a GUESSTIMATE (rotation: Dec 9 riddle, Dec 10 guesstimate, Dec 11 sequence, Dec 12 riddle), then Reaction Tap (750).
// Statue of Liberty: 305 ft 1 in from the ground to the tip of the torch (including the pedestal and foundation); 151 ft 1 in from the top of the base to the torch (National Park Service, "Statue Statistics").
// Scoring (closeness, partial credit, max 250): full points within ±5% of 305 ft; then straight down to 0 at ±60% or more (zeroAt: 60).
window.THINK_RIDDLES["2026-12-13"] = {
  part: "guesstimate",
  pts: 250,
  q: "Guesstimate: How tall is the Statue of Liberty from the ground to the tip of the torch, including its pedestal, in feet?",
  answer: 305,
  unit: "feet",
  min: 0,
  max: 600,
  step: 1,
  start: 0,
  typed: true,
  fullWithinPct: 5,
  zeroAt: 60,
  source: "National Park Service",
  explain: "The Statue of Liberty is 305 feet 1 inch (92.99 m) tall from the ground to the tip of the torch, including its pedestal and foundation. The statue alone, from the top of the base to the torch, is 151 feet 1 inch (46.05 m) (National Park Service)."
};
// 2026-12-14 approved by Luke Dec 13: Think Fast part 1 is a RIDDLE (rotation: Dec 11 sequence, Dec 12 riddle, Dec 13 guesstimate), then Track the Dot alone (750 = 375 + 375; Luke, Dec 13: no Path Recall, it ran Dec 11).
// Classic folk riddle (the future), no known author. Typed answer, all or nothing (250 or 0).
window.THINK_RIDDLES["2026-12-14"] = {
  "pts": 250,
  "q": "What is always in front of you, but you can never see it?",
  "answers": [
    "the future",
    "future",
    "your future",
    "my future",
    "tomorrow"
  ],
  "aliases": [],
  "wrong": [],
  "explain": "The future. It is always ahead of you, but it has not happened yet, so you can never see it."
};
// 2026-12-15 approved by Luke Dec 14: Think Fast part 1 is a GUESSTIMATE (rotation: Dec 11 sequence, Dec 12 riddle, Dec 13 guesstimate, Dec 14 riddle), then Path Recall (750).
// Earth's equatorial circumference: about 40,075 km = 24,901 miles (NASA Earth Fact Sheet).
// Scoring (closeness, partial credit, max 250): full points within ±5% of 24,901 miles; then straight down to 0 at ±60% or more (zeroAt: 60).
window.THINK_RIDDLES["2026-12-15"] = {
  part: "guesstimate",
  pts: 250,
  q: "Guesstimate: How many miles is it around the Earth at the equator?",
  answer: 24901,
  unit: "miles",
  min: 0,
  max: 50000,
  step: 1,
  start: 0,
  typed: true,
  fullWithinPct: 5,
  zeroAt: 60,
  source: "NASA",
  explain: "The distance around the Earth at the equator is about 24,901 miles (40,075 km) (NASA Earth Fact Sheet)."
};
// 2026-12-16 approved by Luke Dec 15: Think Fast part 1 is a RIDDLE (rotation: Dec 13 guesstimate, Dec 14 riddle, Dec 15 guesstimate), then Rule Breaker alone as part 2 (750 = 180 + 270 + 300).
// Luke, Dec 15: the echo riddle was used before, so Dec 16 gets a brand-new riddle. Classic folk riddle (keys / space / enter), no known author. Not used anywhere in the archive, the old pool, the reserve, or earlier THINK_RIDDLES.
// Typed answer, all or nothing (250 or 0). No numbers, nothing to work out on paper.
window.THINK_RIDDLES["2026-12-16"] = {
  pts: 250,
  q: "I have keys but open no locks. I have a space but no room. You can press enter, but you can never go inside. What am I?",
  answers: ["keyboard", "a keyboard", "the keyboard", "my keyboard", "computer keyboard", "a computer keyboard", "keyboards", "laptop keyboard", "a laptop keyboard"],
  aliases: [],
  wrong: ["piano", "a piano", "computer", "a computer", "laptop", "a laptop", "typewriter", "a typewriter", "keychain", "a keychain", "keypad", "a keypad"],
  explain: "A keyboard. Its keys open no locks, its space bar is a space with no room, and you can press Enter but never walk in."
};
// 2026-12-19 approved by Luke (Dec 19): Think Fast part 1 is the Empire State Building GUESSTIMATE (250), then Simon-style Path Recall (750). Same schema and scoring as Dec 15.
// Empire State Building: 1,454 feet (443.2 m) to the tip of its lightning rod; 1,250 feet to the roof.
window.THINK_RIDDLES["2026-12-19"] = {
  part: "guesstimate",
  pts: 250,
  q: "Guesstimate: How tall is the Empire State Building to the tip of its lightning rod, in feet?",
  answer: 1454,
  unit: "feet",
  min: 0,
  max: 50000,
  step: 1,
  start: 0,
  typed: true,
  fullWithinPct: 5,
  zeroAt: 60,
  source: "Empire State Building",
  explain: "The Empire State Building stands 1,454 feet (443.2 meters) tall to the tip of its lightning rod (1,250 feet to the roof) (Empire State Building; CTBUH; Wikipedia)."
};
// 2026-12-22 locked by Luke: Think Fast part 1 is the stairs riddle (250). Part 2 is Crowd Guess (750).
window.THINK_RIDDLES["2026-12-22"] = {
  "pts": 250,
  "q": "What goes up and down but never moves?",
  "answers": ["stairs", "a stairs", "the stairs", "stair", "a stair", "staircase", "a staircase", "the staircase", "stairway", "a stairway", "the stairway", "staircases", "stairways", "steps", "a step", "the steps"],
  "aliases": ["flight of stairs", "a flight of stairs", "stair case", "stair way"],
  "wrong": ["elevator", "an elevator", "escalator", "an escalator", "temperature", "the temperature", "age", "your age", "smoke", "the sun", "a mountain", "prices"],
  "explain": "Stairs. You can go up and down them, but the stairs themselves never move."
};
// 2026-12-23 locked by Luke: Think Fast part 1 is the chessboard guesstimate (250). Part 2 is Rule Breaker (750).
window.THINK_RIDDLES["2026-12-23"] = {
  "part": "guesstimate",
  "pts": 250,
  "q": "Guesstimate: How many squares are on a standard chessboard?",
  "answer": 64,
  "unit": "squares",
  "min": 0,
  "max": 128,
  "step": 1,
  "start": 0,
  "typed": true,
  "fullWithinPct": 5,
  "zeroAt": 60,
  "source": "standard chessboard",
  "explain": "A standard chessboard is an 8-by-8 grid, so it has 64 squares."
};
// 2026-12-21 locked by Luke: Think Fast part 1 is the octopus guesstimate (250). Part 2 is Harbor Pier Spot the Difference (750).
window.THINK_RIDDLES["2026-12-21"] = {
  "part": "guesstimate",
  "pts": 250,
  "q": "Guesstimate: How many hearts does an octopus have?",
  "answer": 3,
  "unit": "hearts",
  "min": 0,
  "max": 12,
  "step": 1,
  "start": 0,
  "typed": true,
  "fullWithinPct": 5,
  "zeroAt": 60,
  "source": "Smithsonian Ocean",
  "explain": "An octopus has three hearts. Two pump blood through the gills, and a third pumps oxygen-rich blood through the rest of the body (Smithsonian Ocean; Smithsonian Magazine)."
};
// 2026-12-20 locked by Luke (Dec 19, 6:46 PM: "lock in the map riddle"): Think Fast part 1 is the map riddle (250). Part 2 is Slice It (750).
window.THINK_RIDDLES["2026-12-20"] = {
  pts: 250,
  q: "I have cities, but no houses. I have forests, but no trees. I have water, but no fish. What am I?",
  answers: ["a map", "map", "the map", "maps"],
  aliases: ["a mape"],
  wrong: [],
  explain: "A map. It shows cities, forests and water, but none of the real things."
};
window.DAY_OVERRIDES["banked-1123"] = {"worldRush":56,"history":56,"sports":56,"thinkFast":58};
window.DAY_OVERRIDES["banked-1124"] = {"history":57,"thinkFast":59};
// 2026-12-17 (Luke, Dec 16 9:44 PM): Think Fast is ONLY Memory Match, worth 1,000, so Dec 17 has no part 1. The number sequence below is kept here, unused, for a later day.
// // 2026-12-17 DRAFT (not yet approved by Luke): Think Fast part 1 is a NUMBER SEQUENCE (Dec 16 was a riddle, so a different type), then Memory Match (750).
// // 3, 6, 11, 18, 27, ? : the gaps between the numbers are the odd numbers (+3, +5, +7, +9), so the next gap is +11 and the answer is 38.
// // The only earlier number sequence day is Dec 11 (1, 2, 6, 15, 31 -> 56), six days before. Never played before (it is only the unused fallback candidate).
// // Scoring: exact number only, all or nothing (250 or 0). The player types the next number.
// window.THINK_RIDDLES["2026-12-17"] = {
//   part: "sequence",
//   pts: 250,
//   q: "What number comes next in this sequence?",
//   seq: [3, 6, 11, 18, 27],
//   answers: ["38"],
//   aliases: ["thirty eight", "thirty-eight"],
//   explain: "38. The gaps between the numbers are the odd numbers: +3, +5, +7, +9, so the next gap is +11 and 27 + 11 = 38."
// };

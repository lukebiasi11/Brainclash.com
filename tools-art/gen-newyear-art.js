// Original New Year's theme SVGs in assets/newyear/. Run: node tools-art/gen-newyear-art.js
// Hand-drawn here: no licensed characters, no third-party images.
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "assets", "newyear");
fs.mkdirSync(OUT, { recursive: true });
const C = {
  ink: "#120B2E", midnight: "#152454", deep: "#0E1738", gold: "#F2C230", gold2: "#E0A81A",
  cream: "#FFF6E8", mag: "#E23D7A", cyan: "#3DD6FF", white: "#FFFFFF", glass: "#F7E7A8"
};
const svg = (vb, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra}>${body}</svg>\n`;
const o = (w = 3) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const write = (n, s) => fs.writeFileSync(path.join(OUT, n), s);

// Party hat for the D in DAILY. Cone leans; the gold brim stays level so it rests on the letter.
// viewBox 128x110. Brim bottom edge y ≈ 102, brim centre x = 64.
write("hat.svg", svg("0 0 128 110", `
  <g transform="rotate(8 64 86)">
    <path d="M28 86 L64 10 L100 86 Z" fill="${C.mag}" ${o(3.2)}/>
    <path d="M40 62 L88 62" stroke="${C.gold}" stroke-width="7"/>
    <path d="M46 44 L82 44" stroke="${C.cream}" stroke-width="6"/>
    <path d="M52 28 L76 28" stroke="${C.gold}" stroke-width="5"/>
    <circle cx="64" cy="12" r="9" fill="${C.mag}" ${o(3)}/>
    <circle cx="61" cy="9" r="2.2" fill="#fff" opacity=".7"/>
  </g>
  <path d="M14 82 Q14 76 22 76 L106 76 Q114 76 114 82 L114 94 Q114 102 106 102 L22 102 Q14 102 14 94 Z" fill="${C.gold2}" ${o(3.2)}/>
  <path d="M22 88 H106" stroke="${C.cream}" stroke-width="2.4" opacity=".7"/>
`));

write("clock.svg", svg("0 0 120 120", `
  <circle cx="60" cy="60" r="54" fill="${C.gold}" ${o(4)}/>
  <circle cx="60" cy="60" r="44" fill="${C.cream}" ${o(2.5)}/>
  <circle cx="60" cy="60" r="4.5" fill="${C.midnight}" ${o(2)}/>
  <path d="M60 60 V28" stroke="${C.midnight}" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M60 60 H86" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/>
  <circle cx="60" cy="24" r="2.6" fill="${C.midnight}"/>
  <circle cx="60" cy="96" r="2.6" fill="${C.midnight}"/>
  <circle cx="24" cy="60" r="2.6" fill="${C.midnight}"/>
  <circle cx="96" cy="60" r="2.6" fill="${C.midnight}"/>
  <text x="60" y="48" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="12" fill="${C.midnight}">12</text>
`));

write("glasses.svg", svg("0 0 140 90", `
  <path d="M28 18 h22 l-4 34 a12 12 0 0 1 -24 0 z" fill="${C.glass}" ${o(3)}/>
  <path d="M90 18 h22 l-4 34 a12 12 0 0 1 -24 0 z" fill="${C.glass}" ${o(3)}/>
  <path d="M39 64 v14 M101 64 v14" stroke="${C.ink}" stroke-width="3"/>
  <path d="M30 80 h18 M92 80 h18" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
  <path d="M50 28 Q70 8 90 28" fill="none" stroke="${C.gold}" stroke-width="3"/>
  <circle cx="36" cy="30" r="2" fill="#fff" opacity=".8"/>
  <circle cx="98" cy="30" r="2" fill="#fff" opacity=".8"/>
`));

write("horn.svg", svg("0 0 120 70", `
  <path d="M18 40 Q8 40 10 28 Q28 8 70 18 L108 10 L112 28 L74 36 Q40 48 18 40 Z" fill="${C.mag}" ${o(3)}/>
  <path d="M70 18 L108 10" stroke="${C.gold}" stroke-width="5"/>
  <circle cx="22" cy="34" r="7" fill="${C.gold}" ${o(2.5)}/>
  <path d="M78 22 q10 -8 18 -2" fill="none" stroke="${C.cream}" stroke-width="2" opacity=".7"/>
`));

write("balloon-gold.svg", svg("0 0 60 100", `
  <line x1="30" y1="62" x2="30" y2="100" stroke="${C.ink}" stroke-width="2"/>
  <ellipse cx="30" cy="36" rx="22" ry="28" fill="${C.gold}" ${o(3)}/>
  <path d="M24 62 h12 l-6 8 z" fill="${C.gold2}" ${o(2.4)}/>
  <ellipse cx="22" cy="26" rx="5" ry="8" fill="#fff" opacity=".45" transform="rotate(20 22 26)"/>
`));

write("balloon-night.svg", svg("0 0 60 100", `
  <line x1="30" y1="62" x2="30" y2="100" stroke="${C.ink}" stroke-width="2"/>
  <ellipse cx="30" cy="36" rx="22" ry="28" fill="${C.midnight}" ${o(3)}/>
  <path d="M24 62 h12 l-6 8 z" fill="${C.deep}" ${o(2.4)}/>
  <ellipse cx="22" cy="26" rx="5" ry="8" fill="#fff" opacity=".35" transform="rotate(20 22 26)"/>
`));

write("balloon-pink.svg", svg("0 0 60 100", `
  <line x1="30" y1="62" x2="30" y2="100" stroke="${C.ink}" stroke-width="2"/>
  <ellipse cx="30" cy="36" rx="22" ry="28" fill="${C.mag}" ${o(3)}/>
  <path d="M24 62 h12 l-6 8 z" fill="#B4275C" ${o(2.4)}/>
  <ellipse cx="22" cy="26" rx="5" ry="8" fill="#fff" opacity=".4" transform="rotate(20 22 26)"/>
`));

write("streamer.svg", svg("0 0 80 40", `
  <path d="M0 18 C16 4 24 34 40 18 C56 2 64 32 80 16" fill="none" stroke="${C.gold}" stroke-width="6" stroke-linecap="round"/>
  <path d="M0 26 C18 12 26 38 42 24 C58 10 66 36 80 22" fill="none" stroke="${C.mag}" stroke-width="4" stroke-linecap="round"/>
`));

write("garland.svg", svg("0 0 80 36", `
  <path d="M0 8 Q20 28 40 8 Q60 28 80 8" fill="none" stroke="${C.ink}" stroke-width="2"/>
  <circle cx="12" cy="16" r="5" fill="${C.gold}" ${o(2)}/>
  <circle cx="28" cy="20" r="5" fill="${C.mag}" ${o(2)}/>
  <circle cx="44" cy="16" r="5" fill="${C.cyan}" ${o(2)}/>
  <circle cx="60" cy="20" r="5" fill="${C.gold}" ${o(2)}/>
  <circle cx="74" cy="14" r="5" fill="${C.midnight}" ${o(2)}/>
`));

write("burst.svg", svg("0 0 120 120", `
  <g fill="none" stroke-linecap="round">
    <path d="M60 60 L60 12" stroke="${C.gold}" stroke-width="4"/>
    <path d="M60 60 L96 28" stroke="${C.mag}" stroke-width="4"/>
    <path d="M60 60 L108 60" stroke="${C.cyan}" stroke-width="4"/>
    <path d="M60 60 L94 94" stroke="${C.gold}" stroke-width="4"/>
    <path d="M60 60 L60 108" stroke="${C.cream}" stroke-width="4"/>
    <path d="M60 60 L26 94" stroke="${C.mag}" stroke-width="4"/>
    <path d="M60 60 L12 60" stroke="${C.gold}" stroke-width="4"/>
    <path d="M60 60 L26 28" stroke="${C.cyan}" stroke-width="4"/>
  </g>
  <circle cx="60" cy="60" r="7" fill="${C.gold}" ${o(2.5)}/>
`));

write("skyline.svg", svg("0 0 400 70", `
  <path d="M0 70 V42 H28 V28 H46 V42 H70 V18 H78 V10 H86 V18 H104 V36 H128 V22 H150 V36 H168 V14 H176 V8 H184 V14 H206 V40 H230 V26 H258 V40 H280 V20 H304 V40 H330 V30 H356 V44 H400 V70 Z" fill="${C.midnight}" ${o(2.5)}/>
  <rect x="34" y="34" width="5" height="6" fill="${C.gold}"/>
  <rect x="80" y="24" width="4" height="5" fill="${C.gold}"/>
  <rect x="136" y="28" width="5" height="6" fill="${C.gold}"/>
  <rect x="174" y="18" width="4" height="5" fill="${C.gold}"/>
  <rect x="240" y="32" width="5" height="6" fill="${C.gold}"/>
  <rect x="290" y="28" width="5" height="6" fill="${C.gold}"/>
`));

write("year.svg", svg("0 0 160 48", `
  <rect x="4" y="4" width="152" height="40" rx="6" fill="${C.gold}" ${o(3)}/>
  <text x="80" y="34" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="28" fill="${C.midnight}">2027</text>
`));

console.log("wrote", fs.readdirSync(OUT).length, "svgs");

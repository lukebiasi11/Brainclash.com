// Original New Year's theme SVGs in assets/newyear/. Run: node tools-art/gen-newyear-art.js
// Hand-drawn here: no licensed characters, no third-party images.
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "assets", "newyear");
fs.mkdirSync(OUT, { recursive: true });
const C = {
  ink: "#120B2E", midnight: "#152454", deep: "#0E1738", gold: "#F2C230", gold2: "#C99212",
  cream: "#FFF6E8", mag: "#E23D7A", mag2: "#B4275C", cyan: "#3DD6FF", white: "#FFFFFF", glass: "#F4D56A"
};
const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>\n`;
const o = (w = 3) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const write = (n, s) => fs.writeFileSync(path.join(OUT, n), s);

// Party hat. viewBox 140x124. Level gold brim, bottom edge y ≈ 114, centre x = 70, brim width ≈ 108.
write("hat.svg", svg("0 0 140 124", `
  <defs>
    <linearGradient id="cone" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F06A9A"/>
      <stop offset="1" stop-color="${C.mag2}"/>
    </linearGradient>
    <linearGradient id="brim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE08A"/>
      <stop offset="1" stop-color="${C.gold2}"/>
    </linearGradient>
  </defs>
  <g transform="rotate(10 70 92)">
    <path d="M34 94 L70 16 L106 94 Z" fill="url(#cone)" ${o(3)}/>
    <path d="M46 68 Q70 60 94 68" fill="none" stroke="${C.gold}" stroke-width="7" stroke-linecap="round"/>
    <path d="M52 48 Q70 42 88 48" fill="none" stroke="${C.cream}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M58 32 Q70 27 82 32" fill="none" stroke="${C.gold}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="70" cy="16" r="8.5" fill="${C.gold}" ${o(2.6)}/>
    <circle cx="67" cy="13" r="2.2" fill="#fff" opacity=".75"/>
  </g>
  <ellipse cx="70" cy="104" rx="54" ry="12" fill="url(#brim)" ${o(3)}/>
  <ellipse cx="70" cy="101" rx="40" ry="5" fill="#FFF3C4" opacity=".55"/>
`));

write("clock.svg", svg("0 0 120 120", `
  <circle cx="60" cy="60" r="54" fill="${C.gold}" ${o(3.5)}/>
  <circle cx="60" cy="60" r="44" fill="${C.cream}" ${o(2.4)}/>
  <circle cx="60" cy="22" r="2.4" fill="${C.midnight}"/>
  <circle cx="60" cy="98" r="2.4" fill="${C.midnight}"/>
  <circle cx="22" cy="60" r="2.4" fill="${C.midnight}"/>
  <circle cx="98" cy="60" r="2.4" fill="${C.midnight}"/>
  <path d="M60 60 V30" stroke="${C.midnight}" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M60 60 H84" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="60" cy="60" r="4.2" fill="${C.gold}" ${o(1.8)}/>
  <text x="60" y="46" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" fill="${C.midnight}">12</text>
`));

// Two champagne flutes, clearly stemmed, with gold pour and bubbles.
write("glasses.svg", svg("0 0 160 120", `
  <g transform="rotate(-16 52 70)">
    <path d="M34 14 h36 l-6 46 a16 16 0 0 1 -24 0 z" fill="#FFF8E4" ${o(2.6)}/>
    <path d="M38 40 h28 l-3 18 a12 12 0 0 1 -22 0 z" fill="${C.glass}"/>
    <path d="M52 74 v28" stroke="${C.ink}" stroke-width="3"/>
    <path d="M38 104 h28" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="46" cy="48" r="1.6" fill="#fff"/>
    <circle cx="54" cy="54" r="1.3" fill="#fff"/>
    <path d="M40 22 h10" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
  </g>
  <g transform="rotate(16 108 70)">
    <path d="M90 14 h36 l-6 46 a16 16 0 0 1 -24 0 z" fill="#FFF8E4" ${o(2.6)}/>
    <path d="M94 40 h28 l-3 18 a12 12 0 0 1 -22 0 z" fill="${C.glass}"/>
    <path d="M108 74 v28" stroke="${C.ink}" stroke-width="3"/>
    <path d="M94 104 h28" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="102" cy="48" r="1.6" fill="#fff"/>
    <circle cx="110" cy="55" r="1.3" fill="#fff"/>
    <path d="M96 22 h10" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
  </g>
`));

// Party horn: mouthpiece, tapered tube, flared bell, paper fringe.
write("horn.svg", svg("0 0 160 80", `
  <path d="M18 46c0-8 8-12 16-10l62-16 8 28-64 14c-10 2-22-4-22-16z" fill="${C.mag}" ${o(2.8)}/>
  <path d="M96 20 L138 8 L150 40 L104 48 Z" fill="${C.gold}" ${o(2.8)}/>
  <path d="M138 8 L150 40" stroke="${C.ink}" stroke-width="2.4"/>
  <path d="M142 14 l10 4 M144 22 l10 3 M145 30 l9 3" stroke="${C.mag}" stroke-width="2.2" stroke-linecap="round"/>
  <rect x="10" y="38" width="16" height="16" rx="4" fill="${C.gold}" ${o(2.4)}/>
  <path d="M40 40 h28" stroke="${C.cream}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <circle cx="78" cy="34" r="3" fill="${C.gold}"/>
`));

function balloon(fill, knot, hi) {
  return `
  <path d="M30 8c14 0 24 12 24 28 0 18-12 30-24 34-12-4-24-16-24-34C6 20 16 8 30 8z" fill="${fill}" ${o(2.8)}/>
  <path d="M24 68 h12 l-6 8 z" fill="${knot}" ${o(2.2)}/>
  <path d="M30 76c0 8 6 12 2 22" fill="none" stroke="${C.ink}" stroke-width="1.8"/>
  <ellipse cx="20" cy="26" rx="5" ry="9" fill="${hi}" opacity=".55" transform="rotate(18 20 26)"/>
`;
}
write("balloon-gold.svg", svg("0 0 60 100", balloon(C.gold, C.gold2, "#fff")));
write("balloon-night.svg", svg("0 0 60 100", balloon("#2A3F86", C.deep, "#9BB0FF")));
write("balloon-pink.svg", svg("0 0 60 100", balloon(C.mag, C.mag2, "#fff")));

write("streamer.svg", svg("0 0 220 48", `
  <path d="M4 18 C40 2 70 40 110 18 C150 -2 180 36 216 16" fill="none" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>
  <path d="M8 30 C48 14 78 46 118 28 C156 12 186 42 214 28" fill="none" stroke="${C.mag}" stroke-width="3.4" stroke-linecap="round"/>
`));

write("garland.svg", svg("0 0 96 28", `
  <path d="M0 8 Q24 24 48 8 Q72 24 96 8" fill="none" stroke="${C.gold}" stroke-width="2.2"/>
  <circle cx="16" cy="16" r="4.2" fill="${C.gold}" ${o(1.6)}/>
  <circle cx="36" cy="18" r="4.2" fill="${C.mag}" ${o(1.6)}/>
  <circle cx="56" cy="16" r="4.2" fill="${C.cream}" ${o(1.6)}/>
  <circle cx="76" cy="18" r="4.2" fill="${C.gold}" ${o(1.6)}/>
`));

write("burst.svg", svg("0 0 120 120", `
  <g fill="none" stroke-linecap="round">
    <path d="M60 60 L60 10" stroke="${C.gold}" stroke-width="4"/>
    <path d="M60 60 L98 26" stroke="${C.mag}" stroke-width="4"/>
    <path d="M60 60 L110 60" stroke="${C.cyan}" stroke-width="4"/>
    <path d="M60 60 L96 96" stroke="${C.gold}" stroke-width="4"/>
    <path d="M60 60 L60 110" stroke="${C.cream}" stroke-width="4"/>
    <path d="M60 60 L24 96" stroke="${C.mag}" stroke-width="4"/>
    <path d="M60 60 L10 60" stroke="${C.gold}" stroke-width="4"/>
    <path d="M60 60 L24 26" stroke="${C.cyan}" stroke-width="4"/>
  </g>
  <circle cx="60" cy="60" r="8" fill="${C.gold}" ${o(2.4)}/>
`));

write("star.svg", svg("0 0 120 120", `
  <path d="M60 8 L73 42 L110 44 L82 68 L92 104 L60 84 L28 104 L38 68 L10 44 L47 42 Z" fill="${C.gold}" ${o(3)}/>
  <path d="M60 28 L67 46 L86 47 L71 59 L76 78 L60 67 L44 78 L49 59 L34 47 L53 46 Z" fill="#FFF3C4"/>
`));

write("sun.svg", svg("0 0 120 120", `
  <g stroke="${C.gold2}" stroke-width="5" stroke-linecap="round">
    <path d="M60 8 V22"/><path d="M60 98 V112"/><path d="M8 60 H22"/><path d="M98 60 H112"/>
    <path d="M22 22 L32 32"/><path d="M88 88 L98 98"/><path d="M98 22 L88 32"/><path d="M32 88 L22 98"/>
  </g>
  <circle cx="60" cy="60" r="28" fill="${C.gold}" ${o(3)}/>
  <circle cx="50" cy="52" r="6" fill="#fff" opacity=".55"/>
`));

write("lights.svg", svg("0 0 160 36", `
  <path d="M0 8 H160" stroke="${C.ink}" stroke-width="2.4"/>
  <circle cx="20" cy="20" r="7" fill="${C.gold}" ${o(2)}/>
  <circle cx="52" cy="22" r="7" fill="${C.mag}" ${o(2)}/>
  <circle cx="84" cy="20" r="7" fill="${C.cyan}" ${o(2)}/>
  <circle cx="116" cy="22" r="7" fill="${C.gold}" ${o(2)}/>
  <circle cx="148" cy="20" r="7" fill="${C.mag}" ${o(2)}/>
`));

write("bunting.svg", svg("0 0 180 42", `
  <path d="M0 8 H180" stroke="${C.ink}" stroke-width="2.2"/>
  <path d="M8 8 L28 8 L18 34 Z" fill="${C.gold}" ${o(2)}/>
  <path d="M40 8 L60 8 L50 34 Z" fill="#E23D7A" ${o(2)}/>
  <path d="M72 8 L92 8 L82 34 Z" fill="#FFF6E8" ${o(2)}/>
  <path d="M104 8 L124 8 L114 34 Z" fill="${C.gold}" ${o(2)}/>
  <path d="M136 8 L156 8 L146 34 Z" fill="#E23D7A" ${o(2)}/>
`));

write("popper.svg", svg("0 0 120 80", `
  <path d="M18 58 L62 18 L78 34 L34 74 Z" fill="${C.gold}" ${o(2.6)}/>
  <path d="M62 18 L78 34" stroke="${C.ink}" stroke-width="2.4"/>
  <path d="M78 22 L104 8" stroke="${C.mag}" stroke-width="3" stroke-linecap="round"/>
  <path d="M82 32 L112 28" stroke="${C.cyan}" stroke-width="3" stroke-linecap="round"/>
  <path d="M74 40 L100 52" stroke="${C.gold2}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="108" cy="12" r="3" fill="${C.mag}"/>
  <circle cx="114" cy="30" r="2.6" fill="${C.cyan}"/>
`));

write("skyline.svg", svg("0 0 400 70", `
  <path d="M0 70 V44 H30 V30 H48 V44 H72 V20 H80 V12 H88 V20 H108 V38 H132 V24 H154 V38 H172 V16 H180 V8 H188 V16 H210 V42 H234 V28 H262 V42 H286 V22 H310 V42 H336 V32 H362 V46 H400 V70 Z" fill="${C.deep}" ${o(2.2)}/>
  <rect x="36" y="36" width="5" height="6" fill="${C.gold}"/>
  <rect x="82" y="26" width="4" height="5" fill="${C.gold}"/>
  <rect x="138" y="30" width="5" height="6" fill="${C.gold}"/>
  <rect x="176" y="20" width="4" height="5" fill="${C.gold}"/>
  <rect x="244" y="34" width="5" height="6" fill="${C.gold}"/>
  <rect x="294" y="30" width="5" height="6" fill="${C.gold}"/>
`));

console.log("wrote", fs.readdirSync(OUT).length, "svgs");

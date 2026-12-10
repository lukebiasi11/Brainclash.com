// Generates the original Christmas-theme SVGs in assets/xmas/. Run: node tools-art/gen-xmas-art.js
// All art is hand-drawn here (no licensed characters, no third-party images). The reindeer has a plain dark nose on purpose.
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "assets", "xmas");
fs.mkdirSync(OUT, { recursive: true });
const C = { ink: "#120B2E", red: "#D41F36", dred: "#A5132A", green: "#0B5233", lgreen: "#1E8A52", gold: "#F2C230", snow: "#FFFFFF", ice: "#BFE3F7", brown: "#A8693A", dbrown: "#7C4A26", tan: "#EBC892", skin: "#F7C8A0", pink: "#FF9DB0" };
const svg = (vb, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra}>${body}</svg>\n`;
const o = (w = 3) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const write = (n, s) => fs.writeFileSync(path.join(OUT, n), s);

// ---- ornaments (hang from the top; string runs off the top edge) ----
function ornament(name, col, hi, pattern) {
  write(name, svg("0 0 60 100", `
  <line x1="30" y1="0" x2="30" y2="26" stroke="${C.ink}" stroke-width="2"/>
  <rect x="23" y="22" width="14" height="9" rx="2.5" fill="${C.gold}" ${o(2.5)}/>
  <circle cx="30" cy="62" r="26" fill="${col}" ${o(3)}/>
  ${pattern}
  <ellipse cx="20" cy="50" rx="5.5" ry="9" fill="#fff" opacity=".55" transform="rotate(25 20 50)"/>
  <circle cx="42" cy="78" r="2.4" fill="#fff" opacity=".55"/>`, 'width="60" height="100"'));
}
ornament("ornament-red.svg", C.red, "#fff", `<path d="M6 60 Q30 74 54 60" fill="none" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/><path d="M8 70 Q30 84 52 70" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`);
ornament("ornament-gold.svg", C.gold, "#fff", `<path d="M12 48 L30 90 L48 48" fill="none" stroke="${C.red}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><circle cx="30" cy="62" r="5" fill="${C.red}"/>`);
ornament("ornament-green.svg", C.lgreen, "#fff", `<path d="M10 52 L50 52 M8 62 L52 62 M10 72 L50 72" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>`);

// ---- Santa hat for the D in DAILY. The red body leans 10deg; the white brim stays level so it rests flat on the D.
// viewBox 128x102. Key points (viewBox units): brim bottom edge y = 94, from x 20 to x 114; brim centre x = 67. ----
write("hat.svg", svg("0 0 128 102", `
  <g transform="rotate(10 63 80)">
  <path d="M20 82 C20 42 42 14 76 12 C86 11 94 16 92 26 C90 34 88 42 94 54 C99 64 102 74 102 82 Z" fill="${C.red}" ${o(3.2)}/>
  <path d="M40 32 C52 22 66 18 80 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>
  <circle cx="86" cy="14" r="10" fill="#fff" ${o(3.2)}/>
  </g>
  <path d="M12 78 Q12 72 20 72 L106 72 Q114 72 114 78 L114 88 Q114 94 106 94 L20 94 Q12 94 12 88 Z" fill="#fff" ${o(3.2)}/>`));

// ---- reindeer (side view, happy). Plain dark nose, scarf and bells. Original design. ----
function reindeerBody(scale = 1) {
  return `
  <g stroke-linejoin="round" stroke-linecap="round">
   <path d="M26 74 q-14 -6 -12 -16 q10 2 16 12z" fill="#fff" ${o(2.5)}/>
   <rect x="36" y="92" width="11" height="30" rx="5" fill="${C.dbrown}" ${o(3)}/><rect x="36" y="116" width="11" height="8" rx="3" fill="${C.ink}"/>
   <rect x="80" y="92" width="11" height="30" rx="5" fill="${C.dbrown}" ${o(3)}/><rect x="80" y="116" width="11" height="8" rx="3" fill="${C.ink}"/>
   <ellipse cx="62" cy="82" rx="38" ry="25" fill="${C.brown}" ${o(3.5)}/>
   <ellipse cx="64" cy="94" rx="24" ry="11" fill="${C.tan}" opacity=".85"/>
   <rect x="49" y="94" width="11" height="30" rx="5" fill="${C.brown}" ${o(3)}/><rect x="49" y="116" width="11" height="8" rx="3" fill="${C.ink}"/>
   <rect x="92" y="94" width="11" height="30" rx="5" fill="${C.brown}" ${o(3)}/><rect x="92" y="116" width="11" height="8" rx="3" fill="${C.ink}"/>
   <path d="M86 66 L108 36 L126 46 L104 86 Z" fill="${C.brown}" ${o(3.5)}/>
   <path d="M84 70 Q98 80 112 66 L108 56 Q96 66 88 58 Z" fill="${C.red}" ${o(3)}/>
   <path d="M94 64 l4 -10 M104 66 l4 -10" stroke="#fff" stroke-width="4"/>
   <path d="M88 74 q-4 14 -14 18 q-1 -10 6 -18 z" fill="${C.red}" ${o(3)}/>
   <circle cx="98" cy="80" r="6" fill="${C.gold}" ${o(2.5)}/>
   <ellipse cx="116" cy="44" rx="21" ry="16" transform="rotate(-18 116 44)" fill="${C.brown}" ${o(3.5)}/>
   <ellipse cx="133" cy="51" rx="11" ry="8.5" transform="rotate(-18 133 51)" fill="${C.tan}" ${o(3)}/>
   <ellipse cx="141" cy="48" rx="4.2" ry="3.4" fill="${C.ink}"/>
   <path d="M128 56 q5 4 11 0" fill="none" stroke="${C.ink}" stroke-width="2.4"/>
   <ellipse cx="102" cy="34" rx="6" ry="11" transform="rotate(-38 102 34)" fill="${C.brown}" ${o(3)}/><ellipse cx="103" cy="35" rx="2.6" ry="6" transform="rotate(-38 103 35)" fill="${C.pink}"/>
   <circle cx="118" cy="40" r="4" fill="${C.ink}"/><circle cx="119.4" cy="38.6" r="1.4" fill="#fff"/>
   <ellipse cx="125" cy="53" rx="4" ry="2.6" fill="${C.pink}" opacity=".7"/>
   <path d="M108 30 Q104 10 112 0" fill="none" stroke="${C.ink}" stroke-width="9"/><path d="M112 14 Q120 12 124 4" fill="none" stroke="${C.ink}" stroke-width="8"/><path d="M106 20 Q98 14 96 6" fill="none" stroke="${C.ink}" stroke-width="8"/>
   <path d="M108 30 Q104 10 112 0" fill="none" stroke="${C.tan}" stroke-width="4.6"/><path d="M112 14 Q120 12 124 4" fill="none" stroke="${C.tan}" stroke-width="3.6"/><path d="M106 20 Q98 14 96 6" fill="none" stroke="${C.tan}" stroke-width="3.6"/>
   <circle cx="112" cy="2" r="4.2" fill="${C.gold}" ${o(2)}/><circle cx="124" cy="5" r="4" fill="${C.red}" ${o(2)}/><circle cx="96" cy="7" r="4" fill="${C.lgreen}" ${o(2)}/>
  </g>`;
}
write("reindeer.svg", svg("0 -4 150 132", reindeerBody()));

// ---- reindeer peeking (front view head + hooves, cropped by whatever it peeks over) ----
write("reindeer-peek.svg", svg("0 0 120 100", `
  <g stroke-linejoin="round" stroke-linecap="round">
   <g fill="none"><path d="M44 36 Q34 14 40 2" stroke="${C.ink}" stroke-width="10"/><path d="M38 18 Q28 16 24 8" stroke="${C.ink}" stroke-width="9"/><path d="M41 12 Q50 10 54 3" stroke="${C.ink}" stroke-width="9"/>
    <path d="M76 36 Q86 14 80 2" stroke="${C.ink}" stroke-width="10"/><path d="M82 18 Q92 16 96 8" stroke="${C.ink}" stroke-width="9"/><path d="M79 12 Q70 10 66 3" stroke="${C.ink}" stroke-width="9"/>
    <path d="M44 36 Q34 14 40 2" stroke="${C.tan}" stroke-width="5.4"/><path d="M38 18 Q28 16 24 8" stroke="${C.tan}" stroke-width="4.4"/><path d="M41 12 Q50 10 54 3" stroke="${C.tan}" stroke-width="4.4"/>
    <path d="M76 36 Q86 14 80 2" stroke="${C.tan}" stroke-width="5.4"/><path d="M82 18 Q92 16 96 8" stroke="${C.tan}" stroke-width="4.4"/><path d="M79 12 Q70 10 66 3" stroke="${C.tan}" stroke-width="4.4"/></g>
   <circle cx="40" cy="3" r="4.4" fill="${C.gold}" ${o(2)}/><circle cx="24" cy="9" r="4.2" fill="${C.red}" ${o(2)}/><circle cx="80" cy="3" r="4.4" fill="${C.gold}" ${o(2)}/><circle cx="96" cy="9" r="4.2" fill="${C.lgreen}" ${o(2)}/>
   <ellipse cx="28" cy="46" rx="12" ry="7" transform="rotate(-25 28 46)" fill="${C.brown}" ${o(3)}/><ellipse cx="92" cy="46" rx="12" ry="7" transform="rotate(25 92 46)" fill="${C.brown}" ${o(3)}/>
   <ellipse cx="28" cy="46" rx="6" ry="3" transform="rotate(-25 28 46)" fill="${C.pink}"/><ellipse cx="92" cy="46" rx="6" ry="3" transform="rotate(25 92 46)" fill="${C.pink}"/>
   <ellipse cx="60" cy="60" rx="33" ry="30" fill="${C.brown}" ${o(3.5)}/>
   <ellipse cx="60" cy="74" rx="19" ry="15" fill="${C.tan}" ${o(3)}/>
   <ellipse cx="60" cy="66" rx="7" ry="5" fill="${C.ink}"/>
   <path d="M60 71 v6 M52 78 q8 6 16 0" fill="none" stroke="${C.ink}" stroke-width="2.6"/>
   <ellipse cx="46" cy="52" rx="5" ry="6" fill="${C.ink}"/><ellipse cx="74" cy="52" rx="5" ry="6" fill="${C.ink}"/>
   <circle cx="47.6" cy="49.6" r="1.8" fill="#fff"/><circle cx="75.6" cy="49.6" r="1.8" fill="#fff"/>
   <ellipse cx="36" cy="66" rx="6" ry="4" fill="${C.pink}" opacity=".75"/><ellipse cx="84" cy="66" rx="6" ry="4" fill="${C.pink}" opacity=".75"/>
   <ellipse cx="38" cy="96" rx="11" ry="8" fill="${C.dbrown}" ${o(3)}/><ellipse cx="82" cy="96" rx="11" ry="8" fill="${C.dbrown}" ${o(3)}/>
  </g>`));

// ---- Santa (waving bust). Original character art. ----
write("santa.svg", svg("0 0 120 130", `
  <g stroke-linejoin="round" stroke-linecap="round">
   <path d="M18 130 C18 98 36 88 60 88 C84 88 102 98 102 130 Z" fill="${C.red}" ${o(3.5)}/>
   <path d="M54 92 h12 v38 h-12z" fill="#fff" ${o(3)}/>
   <rect x="14" y="116" width="92" height="9" fill="${C.ink}" opacity="0"/>
   <path d="M20 110 L34 130 M100 110 L86 130" stroke="${C.ink}" stroke-width="0"/>
   <circle cx="60" cy="112" r="0" />
   <g class="xm-arm"><path d="M96 104 Q112 92 108 66" fill="none" stroke="${C.ink}" stroke-width="16"/><path d="M96 104 Q112 92 108 66" fill="none" stroke="${C.red}" stroke-width="10"/>
    <circle cx="108" cy="60" r="10" fill="#fff" ${o(3)}/></g>
   <ellipse cx="60" cy="58" rx="30" ry="29" fill="${C.skin}" ${o(3.5)}/>
   <ellipse cx="45" cy="64" rx="6" ry="4.4" fill="${C.pink}" opacity=".8"/><ellipse cx="75" cy="64" rx="6" ry="4.4" fill="${C.pink}" opacity=".8"/>
   <path d="M28 62 C26 90 44 102 60 102 C76 102 94 90 92 62 C84 72 74 74 60 74 C46 74 36 72 28 62 Z" fill="#fff" ${o(3.5)}/>
   <path d="M44 72 Q60 62 76 72 Q68 80 60 76 Q52 80 44 72 Z" fill="#fff" ${o(3)}/>
   <ellipse cx="60" cy="62" rx="6.5" ry="5" fill="#F29A9A" ${o(2.4)}/>
   <path d="M44 50 q5 -5 10 0 M66 50 q5 -5 10 0" fill="none" stroke="${C.ink}" stroke-width="3.2"/>
   <path d="M52 86 q8 7 16 0" fill="${C.dred}" ${o(2.4)}/>
   <path d="M26 44 C26 14 52 4 82 10 C76 20 78 28 88 36 L92 46 C80 40 40 40 26 44 Z" fill="${C.red}" ${o(3.5)}/>
   <rect x="22" y="38" width="76" height="16" rx="8" fill="#fff" ${o(3.5)}/>
   <circle cx="88" cy="12" r="9" fill="#fff" ${o(3.2)}/>
  </g>`));

// ---- sleigh with Santa and two flying reindeer (flies across the screen) ----
const rd = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${reindeerBody()}</g>`;
write("sleigh.svg", svg("0 -10 500 170", `
  <g stroke-linejoin="round" stroke-linecap="round">
   <path d="M290 100 Q330 92 380 78" fill="none" stroke="${C.ink}" stroke-width="3"/>
   ${rd(312, 36, 0.78, -6)}
   ${rd(372, 22, 0.78, -10)}
   <circle cx="334" cy="92" r="3.6" fill="${C.gold}" ${o(2)}/>
   <path d="M20 120 Q30 150 60 148 L250 148 Q282 150 292 112" fill="none" stroke="${C.gold}" stroke-width="7"/>
   <path d="M20 120 Q30 150 60 148 L250 148 Q282 150 292 112" fill="none" stroke="${C.ink}" stroke-width="2" opacity=".5"/>
   <path d="M44 100 L46 138 M150 106 L150 144 M250 106 L250 144" stroke="${C.gold}" stroke-width="6"/>
   <path d="M30 70 Q30 118 70 126 L262 126 Q296 118 300 74 Q270 96 240 90 L90 90 Q50 96 30 70 Z" fill="${C.red}" ${o(3.5)}/>
   <path d="M44 112 L286 112" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>
   <path d="M70 98 q10 8 20 0 M120 98 q10 8 20 0 M170 98 q10 8 20 0 M220 98 q10 8 20 0" fill="none" stroke="#fff" stroke-width="3.4" opacity=".85"/>
   <ellipse cx="70" cy="78" rx="30" ry="26" fill="${C.green}" ${o(3.5)}/>
   <path d="M44 66 q8 -8 16 0 M70 58 q8 -8 16 0" fill="none" stroke="${C.gold}" stroke-width="3.5"/>
   <rect x="52" y="72" width="36" height="20" rx="4" fill="${C.red}" ${o(3)}/><rect x="66" y="72" width="8" height="20" fill="${C.gold}"/>
   <path d="M172 92 C172 62 190 52 214 52 C238 52 256 62 256 92 Z" fill="${C.red}" ${o(3.5)}/>
   <ellipse cx="214" cy="50" rx="24" ry="22" fill="${C.skin}" ${o(3.5)}/>
   <path d="M192 52 C192 74 202 84 214 84 C226 84 236 74 236 52 C230 60 224 62 214 62 C204 62 198 60 192 52Z" fill="#fff" ${o(3)}/>
   <ellipse cx="214" cy="50" rx="5" ry="4" fill="#F29A9A" ${o(2)}/>
   <path d="M200 40 q4 -4 8 0 M220 40 q4 -4 8 0" fill="none" stroke="${C.ink}" stroke-width="2.8"/>
   <path d="M190 34 C190 10 212 2 238 8 C232 16 234 22 242 28 L244 38 C232 32 202 32 190 34 Z" fill="${C.red}" ${o(3.5)}/>
   <rect x="186" y="30" width="62" height="12" rx="6" fill="#fff" ${o(3.2)}/><circle cx="238" cy="8" r="7.5" fill="#fff" ${o(3)}/>
   <path d="M246 92 Q290 80 300 70" fill="none" stroke="${C.ink}" stroke-width="3"/>
   <g fill="${C.gold}" ${o(1.5)}><path d="M10 40 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path d="M-0 100 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/></g>
  </g>`, 'width="500" height="170"'));

// ---- pine tree with ornaments ----
write("tree.svg", svg("0 0 80 110", `
  <g stroke-linejoin="round" stroke-linecap="round">
   <rect x="33" y="92" width="14" height="16" rx="2" fill="${C.dbrown}" ${o(3)}/>
   <path d="M40 4 L68 44 H12 Z" fill="${C.lgreen}" ${o(3.5)}/>
   <path d="M40 26 L74 70 H6 Z" fill="${C.lgreen}" ${o(3.5)}/>
   <path d="M40 50 L78 96 H2 Z" fill="${C.green}" ${o(3.5)}/>
   <path d="M18 62 q10 -6 22 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>
   <path d="M40 -2 l3 7 7 1 -5 5 2 8 -7 -4 -7 4 2 -8 -5 -5 7 -1z" fill="${C.gold}" ${o(2.5)} transform="translate(0 3)"/>
   <circle cx="30" cy="38" r="4.4" fill="${C.red}" ${o(2)}/><circle cx="50" cy="60" r="4.4" fill="${C.gold}" ${o(2)}/><circle cx="26" cy="80" r="4.4" fill="${C.gold}" ${o(2)}/><circle cx="56" cy="84" r="4.4" fill="${C.red}" ${o(2)}/><circle cx="44" cy="40" r="3.8" fill="#fff" ${o(2)}/>
   <path d="M2 96 Q40 88 78 96 L78 104 Q40 98 2 104z" fill="#fff" opacity="0"/>
  </g>`));

// ---- gifts ----
write("gifts.svg", svg("0 0 120 70", `
  <g stroke-linejoin="round" stroke-linecap="round">
   <rect x="4" y="30" width="44" height="38" rx="3" fill="${C.red}" ${o(3.2)}/><rect x="22" y="30" width="8" height="38" fill="${C.gold}"/><rect x="4" y="44" width="44" height="7" fill="${C.gold}"/>
   <path d="M26 30 Q10 8 18 6 Q28 6 26 30 Q24 6 36 8 Q42 12 26 30z" fill="${C.gold}" ${o(2.6)}/>
   <rect x="54" y="14" width="34" height="54" rx="3" fill="${C.lgreen}" ${o(3.2)}/><rect x="66" y="14" width="10" height="54" fill="#fff"/><rect x="54" y="30" width="34" height="8" fill="#fff"/>
   <path d="M71 14 Q56 -6 62 -8 Q74 -6 71 14 Q70 -6 82 -6 Q88 -4 71 14z" fill="#fff" ${o(2.6)}/>
   <rect x="90" y="40" width="28" height="28" rx="3" fill="${C.gold}" ${o(3.2)}/><rect x="100" y="40" width="8" height="28" fill="${C.red}"/><rect x="90" y="50" width="28" height="7" fill="${C.red}"/>
  </g>`));

// ---- snowy hill (stretches along the bottom). Used behind content. ----
write("hill.svg", svg("0 0 400 60", `<path d="M0 60 V34 C40 14 90 10 140 24 C190 38 220 40 270 22 C320 6 366 12 400 30 V60Z" fill="#fff"/><path d="M0 60 V44 C60 30 110 30 160 40 C220 52 300 30 400 44 V60Z" fill="${C.ice}"/>`, 'preserveAspectRatio="none"'));
// card-bottom snowy hill (stretches to the card width) and two little pines (fixed size, sits on the hill)
write("board-hill.svg", svg("0 0 400 70", `
  <path d="M0 70 V40 C50 22 100 22 150 34 C210 48 270 46 320 30 C350 22 380 26 400 34 V70Z" fill="${C.ice}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
  <path d="M0 70 V52 C60 40 120 44 180 54 C250 64 330 44 400 52 V70Z" fill="#fff"/>`, 'preserveAspectRatio="none"'));
write("pines.svg", svg("0 0 64 54", `<g stroke-linejoin="round" stroke="${C.ink}" stroke-width="2.4"><path d="M4 48 L20 14 L36 48Z" fill="${C.lgreen}"/><path d="M9 34 L20 6 L31 34Z" fill="${C.green}"/><rect x="17" y="48" width="6" height="6" fill="${C.dbrown}"/>
  <path d="M38 50 L50 26 L62 50Z" fill="${C.green}"/><path d="M42 40 L50 20 L58 40Z" fill="${C.lgreen}"/><rect x="47.5" y="50" width="5" height="4" fill="${C.dbrown}"/></g>`, 'width="64" height="54"'));
// snow drift that caps the top edge of a card
write("drift.svg", svg("0 0 200 18", `<path d="M0 18 V10 C14 2 30 2 44 8 C58 14 72 14 88 6 C104 -1 120 0 136 8 C152 15 168 12 182 5 C190 2 196 3 200 6 V18Z" fill="#fff" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`, 'preserveAspectRatio="none"'));
// frost corner (top-left; mirrored in CSS for the other corners)
write("frost-corner.svg", svg("0 0 120 120", `
  <g fill="none" stroke="#fff" stroke-linecap="round" opacity=".92">
   <path d="M0 0 L96 96" stroke-width="3"/><path d="M0 40 L60 60 L40 0" stroke-width="2"/><path d="M40 40 L68 12 M40 40 L12 68" stroke-width="2"/><path d="M60 60 L92 40 M60 60 L40 92" stroke-width="2"/>
   <path d="M0 80 Q30 70 40 40 Q70 30 80 0" stroke-width="2.4"/><path d="M0 110 Q50 96 66 66 Q96 50 110 0" stroke-width="1.6" opacity=".7"/>
  </g>
  <path d="M0 0 H120 C90 6 60 20 36 44 C20 62 6 86 0 120Z" fill="#fff" opacity=".35"/>`));
// icicle strip (tiles horizontally; hangs from the top)
write("icicles.svg", svg("0 0 120 30", `<g fill="#EAF6FF" stroke="#8FC4E6" stroke-width="1.6" stroke-linejoin="round"><path d="M0 0 H120 V4 L112 4 L108 26 L102 4 L90 4 L84 16 L78 4 L64 4 L58 28 L50 4 L36 4 L30 14 L24 4 L10 4 L5 22 L0 4Z"/></g>`, 'preserveAspectRatio="none"'));
// twinkling light strings (tile 80x38): wire and 4 bulbs; two colourways swap opacity in CSS
function lights(name, cols) {
  const bulbs = [10, 30, 50, 70].map((x, i) => { const y = 14 + Math.round(8 * Math.sin((x / 80) * Math.PI)); return `<line x1="${x}" y1="${y - 3}" x2="${x}" y2="${y + 3}" stroke="${C.ink}" stroke-width="2"/><rect x="${x - 3}" y="${y + 2}" width="6" height="5" rx="1" fill="${C.ink}"/><ellipse cx="${x}" cy="${y + 12}" rx="5.5" ry="7.5" fill="${cols[i % cols.length]}" stroke="${C.ink}" stroke-width="2"/><ellipse cx="${x - 1.8}" cy="${y + 9.6}" rx="1.6" ry="2.6" fill="#fff" opacity=".7"/>`; }).join("");
  write(name, svg("0 0 80 40", `<path d="M0 8 Q20 24 40 8 T80 8" fill="none" stroke="${C.ink}" stroke-width="2.5"/>${bulbs}`, 'width="80" height="40"'));
}
lights("lights-a.svg", [C.red, C.gold, C.lgreen, "#4FB3FF"]);
lights("lights-b.svg", [C.gold, "#4FB3FF", C.red, C.lgreen]);
console.log("wrote", fs.readdirSync(OUT).length, "files to", OUT);

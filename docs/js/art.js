// ゲームの絵。ぜんぶSVGで描いているので、どの大きさでもきれい。
const INK = '#17324d';
const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2f36"/><circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="#dfe5ec"/><circle cx="${x}" cy="${y}" r="${r * 0.18}" fill="#8a95a3"/>`;
const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.25}" cy="${y}" r="${r * 0.55}" fill="${INK}"/><circle cx="${x + r * 0.45}" cy="${y - r * 0.25}" r="${r * 0.18}" fill="#fff"/>`;

const car = (main, dark) => ['10 34 184 104', `
<path d="M46 78q8-38 36-38h38q22 0 34 38z" fill="${dark}"/><path d="M60 76q7-26 24-26h11v26zM103 50h15q13 0 21 26h-36z" fill="#cdeeff"/>
<path d="M18 92q0-18 22-18h124q22 0 22 20v14q0 8-8 8H26q-8 0-8-8z" fill="${main}"/><path d="M18 100h168v8q0 8-8 8H26q-8 0-8-8z" fill="${dark}"/>
<path d="M36 80h50" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/><rect x="104" y="83" width="14" height="5" rx="2.5" fill="${dark}"/>
<circle cx="176" cy="90" r="7" fill="#ffe27a"/><rect x="18" y="85" width="7" height="11" rx="3" fill="#ffb3a8"/>${wheel(58, 116, 19)}${wheel(146, 116, 19)}`];

const robot = (main, dark, head) => ['34 0 132 140', `
<path d="M100 28V13" stroke="#5a6b80" stroke-width="5"/><circle cx="100" cy="11" r="8" fill="#ffd23c"/>
<rect x="52" y="38" width="10" height="18" rx="4" fill="#5a6b80"/><rect x="138" y="38" width="10" height="18" rx="4" fill="#5a6b80"/>
<rect x="60" y="24" width="80" height="47" rx="14" fill="${head}"/><rect x="69" y="32" width="62" height="31" rx="10" fill="${INK}"/>
<circle cx="86" cy="45" r="7" fill="#7df0ff"/><circle cx="114" cy="45" r="7" fill="#7df0ff"/><path d="M91 56q9 6 18 0" stroke="#7df0ff" stroke-width="3" fill="none" stroke-linecap="round"/>
<rect x="40" y="76" width="18" height="36" rx="9" fill="#5a78a0"/><rect x="142" y="76" width="18" height="36" rx="9" fill="#5a78a0"/><circle cx="49" cy="113" r="9" fill="#ffd23c"/><circle cx="151" cy="113" r="9" fill="#ffd23c"/>
<rect x="72" y="112" width="21" height="24" rx="6" fill="#5a78a0"/><rect x="107" y="112" width="21" height="24" rx="6" fill="#5a78a0"/>
<rect x="62" y="74" width="76" height="46" rx="11" fill="${main}"/><path d="M62 104h76v5q0 11-11 11H73q-11 0-11-11z" fill="${dark}"/>
<circle cx="100" cy="91" r="10" fill="#ffd23c"/><path d="M72 84h10M118 84h10M72 94h10M118 94h10" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`];

const ART = {
  car: car('#ee3b32', '#b8241d'),
  bluecar: car('#2f86ea', '#1c5fb4'),
  robot: robot('#2f7de0', '#2262b5', '#9db3cd'),
  redrobot: robot('#ee3b32', '#b8241d', '#d9dfe6'),

  trex: ['4 10 184 128', `
<path d="M8 104q28 6 46-18 16-24 48-24 8-46 48-46 36 0 36 27 0 21-26 21h-18q2 34-14 50H72q-38 8-64-10z" fill="#3aa655"/>
<path d="M74 116q2-26 27-32 19 0 21 31z" fill="#c4eaaa"/>
<path d="M56 80l3-19 14 9 4-20 14 10 5-19 11 9-6 13q-26 2-45 17z" fill="#f28a1d"/>
<path d="M130 78q14 0 16 8" stroke="#2c8744" stroke-width="8" fill="none" stroke-linecap="round"/>
<rect x="70" y="106" width="23" height="30" rx="9" fill="#2c8744"/><rect x="108" y="106" width="23" height="30" rx="9" fill="#2c8744"/>
${eye(150, 34, 9)}<circle cx="178" cy="34" r="2.5" fill="#1f6b36"/><path d="M148 52q18 6 36-3" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M160 54l4 7 4-7zM171 53l4 6 3-8z" fill="#fff"/>`],

  tric: ['2 16 192 122', `
<path d="M6 96q18 0 28-18 14-26 54-26 42 0 48 34 2 34-30 34H62q-30 0-40-16z" fill="#8a63d2"/><path d="M50 118q8-20 34-20t34 20z" fill="#d9c8f7"/>
<rect x="44" y="104" width="24" height="32" rx="9" fill="#6b46b0"/><rect x="96" y="104" width="24" height="32" rx="9" fill="#6b46b0"/>
<path d="M112 30q34-20 40 14l-6 56q-40 2-46-28-4-26 12-42z" fill="#f2a33a"/><circle cx="119" cy="46" r="5" fill="#d97f14"/><circle cx="112" cy="64" r="5" fill="#d97f14"/><circle cx="119" cy="82" r="5" fill="#d97f14"/>
<path d="M128 62q6-18 28-16 26 4 32 34 2 14-12 14-10 12-28 8-26-8-20-40z" fill="#9b76de"/>
<path d="M140 50l12-32 9 31zM158 50l24-24-9 32z" fill="#fff4d6"/><path d="M178 70l10-16 3 22z" fill="#fff4d6"/>
${eye(150, 68, 8)}<path d="M156 90q12 4 22-4" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`],

  dump: ['8 20 184 118', `
<path d="M36 40q10-18 26-8 18-16 32 8z" fill="#8a5a33"/><path d="M10 38h106l-12 52H28z" fill="#ffb31a"/><path d="M14 58h98l-8 32H28z" fill="#e08e00"/><path d="M42 44l6 40M64 44v40M88 44l-4 40" stroke="#c77a00" stroke-width="4" stroke-linecap="round"/>
<path d="M120 44h32q14 0 20 18l10 26v20h-62z" fill="#ffc83d"/><path d="M131 55h19q8 0 11 11l4 13h-34z" fill="#cdeeff"/>
<rect x="18" y="90" width="168" height="19" rx="6" fill="#4a5058"/><circle cx="180" cy="94" r="5" fill="#ffe27a"/>${wheel(50, 116, 20)}${wheel(148, 116, 20)}`],

  shovel: ['2 6 194 132', `
<path d="M108 70L136 22l34 22" stroke="#e08e00" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M170 44l2 34" stroke="#ffb31a" stroke-width="11" stroke-linecap="round"/><path d="M152 74h36q4 32-20 34-20-2-16-34z" fill="#5a6470"/><path d="M154 104l-4 10M164 108l-2 10M175 106l3 10" stroke="#5a6470" stroke-width="6" stroke-linecap="round"/>
<path d="M12 62h48V40q0-8 8-8h32q8 0 10 8l10 34v24H12z" fill="#ffc83d"/><path d="M12 82h108v16H12z" fill="#e08e00"/><path d="M70 42h26l8 28H70z" fill="#cdeeff"/>
<rect x="8" y="100" width="120" height="34" rx="17" fill="#2b2f36"/>${[26, 56, 84, 110].map((x) => `<circle cx="${x}" cy="117" r="10" fill="#8a95a3"/>`).join('')}`],

  fire: ['4 14 190 124', `
<path d="M14 40L128 24" stroke="#dfe5ec" stroke-width="13" stroke-linecap="round"/><path d="M28 34l3 9M48 31l3 9M68 28l3 9M88 25l3 9M108 23l3 9" stroke="#8a95a3" stroke-width="4"/>
<path d="M10 52h112V44h40q14 0 18 16l8 26v28H10z" fill="#ee3b32"/><path d="M10 92h178v22H10z" fill="#b8241d"/><path d="M134 54h22q9 0 12 12l4 16h-38z" fill="#cdeeff"/>
<rect x="20" y="60" width="28" height="22" rx="4" fill="#dfe5ec"/><rect x="54" y="60" width="28" height="22" rx="4" fill="#dfe5ec"/><circle cx="104" cy="71" r="12" fill="#ffd23c"/><circle cx="104" cy="71" r="5" fill="#b8241d"/>
<rect x="138" y="33" width="20" height="12" rx="5" fill="#2f86ea"/>${wheel(46, 116, 19)}${wheel(150, 116, 19)}`],

  police: ['10 22 184 116', `
<rect x="88" y="26" width="28" height="15" rx="6" fill="#ee3b32"/><path d="M46 78q8-38 36-38h38q22 0 34 38z" fill="#fff"/><path d="M60 76q7-26 24-26h11v26zM103 50h15q13 0 21 26h-36z" fill="#8fd0f4"/>
<path d="M18 92q0-18 22-18h124q22 0 22 20v14q0 8-8 8H26q-8 0-8-8z" fill="#fff"/><path d="M18 94h168v14q0 8-8 8H26q-8 0-8-8z" fill="#252a33"/>
<path d="M101 80l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" fill="#ffd23c"/><circle cx="176" cy="87" r="6" fill="#ffe27a"/>${wheel(58, 116, 19)}${wheel(146, 116, 19)}`],

  train: ['8 34 186 98', `
<path d="M12 40h132q34 8 46 52 2 18-14 18H12z" fill="#fff"/><path d="M12 90h178q2 20-14 20H12z" fill="#d3dce6"/><path d="M12 78h172l5 12H12z" fill="#2f7de0"/>
<path d="M142 50q18 6 28 24h-30q-6 0-6-6V56q0-6 8-6z" fill="${INK}"/>${[22, 54, 86].map((x) => `<rect x="${x}" y="50" width="24" height="20" rx="5" fill="#7cc4ec"/>`).join('')}<circle cx="180" cy="84" r="5" fill="#ffe27a"/>
<rect x="12" y="110" width="160" height="6" fill="#4a5058"/>${wheel(36, 118, 12)}${wheel(66, 118, 12)}${wheel(122, 118, 12)}${wheel(152, 118, 12)}`],

  rocket: ['30 0 140 142', `
<path d="M84 112q16 44 32 0z" fill="#ffd23c"/><path d="M90 110q10 26 20 0z" fill="#ff7a1a"/>
<path d="M70 66q-28 14-28 48l30-12zM130 66q28 14 28 48l-30-12z" fill="#2f7de0"/><path d="M100 4q36 32 36 74 0 20-10 34H74q-10-14-10-34 0-42 36-74z" fill="#fff"/><path d="M100 4q36 32 36 74 0 20-10 34h-20q14-50-6-108z" fill="#dbe4ee"/>
<path d="M100 4q19 17 28 37H72q9-20 28-37z" fill="#ee3b32"/><circle cx="100" cy="66" r="16" fill="#2f7de0"/><circle cx="100" cy="66" r="11" fill="#a9e2ff"/><path d="M93 63q3-6 9-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="72" y="98" width="56" height="14" rx="5" fill="#ee3b32"/>`],

  plane: ['4 18 192 106', `
<path d="M16 32h20l26 36H26z" fill="#ee3b32"/><path d="M20 62h118q44 2 52 26-8 16-44 16H60Q24 98 20 62z" fill="#fff"/><path d="M34 88q60 8 156 0-8 16-44 16H60q-16-4-26-16z" fill="#cfdae6"/>
<path d="M146 66q22 4 32 14h-28q-8 0-8-7t4-7z" fill="${INK}"/>${[56, 76, 96, 116].map((x) => `<circle cx="${x}" cy="76" r="6" fill="#7cc4ec"/>`).join('')}<path d="M78 90h44l-34 30H62z" fill="#2f86ea"/><path d="M74 62l-16-30h18l30 30z" fill="#7fb6f3"/>`],

  apple: ['14 6 112 122', `
<path d="M70 38Q68 20 78 10" stroke="#7a4a24" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 24q14-20 36-12-8 22-36 12z" fill="#4caf3f"/>
<path d="M70 38q-14-12-32-6-20 8-18 38 4 38 28 52 12 4 22-2 10 6 22 2 24-14 28-52 2-30-18-38-18-6-32 6z" fill="#ee3b32"/><path d="M120 70q-4 38-28 52-12 4-22-2 36-8 40-76 11 8 10 26z" fill="#c42720"/><path d="M36 50q-6 8-4 20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>`],

  mikan: ['12 10 116 116', `
<circle cx="70" cy="72" r="52" fill="#ff9a1f"/><path d="M116 48q14 44-22 70-24 12-48 0 60-4 70-70z" fill="#ec7f0a"/><path d="M70 30q10-18 32-14-6 20-32 14z" fill="#4caf3f"/><path d="M56 32l14-7 13 7-8 5H64z" fill="#3a8f31"/>
<path d="M34 58q-7 10-4 24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/><g fill="#d96f00"><circle cx="58" cy="64" r="2.5"/><circle cx="76" cy="78" r="2.5"/><circle cx="54" cy="90" r="2.5"/><circle cx="88" cy="58" r="2.5"/></g>`],

  ichigo: ['14 8 112 122', `
<path d="M70 34q48-14 50 18-4 42-50 76Q24 94 20 52q2-32 50-18z" fill="#f0364c"/><path d="M120 52q-4 42-50 76 34-48 30-94 20 2 20 18z" fill="#cc2138"/>
<path d="M70 40L40 46l8-16-16-8 22-4 16-10 16 10 22 4-16 8 8 16z" fill="#4caf3f"/><g fill="#ffe08a"><ellipse cx="44" cy="62" rx="3" ry="4.5"/><ellipse cx="68" cy="60" rx="3" ry="4.5"/><ellipse cx="94" cy="62" rx="3" ry="4.5"/><ellipse cx="56" cy="80" rx="3" ry="4.5"/><ellipse cx="82" cy="80" rx="3" ry="4.5"/><ellipse cx="70" cy="100" rx="3" ry="4.5"/></g>`],

  rock: ['8 20 124 104', `
<path d="M16 92l12-42 34-24 40 8 24 36-4 38-22 12H34z" fill="#a47148"/><path d="M62 26l40 8 24 36-34 4-32-14z" fill="#c4926a"/><path d="M92 74l34-4-4 38-22 12z" fill="#7d5231"/><path d="M36 66l12-10" stroke="#e5c3a2" stroke-width="6" stroke-linecap="round"/>`],

  meat: ['6 22 134 100', `
<path d="M104 76l22 14" stroke="#fff6e3" stroke-width="15" stroke-linecap="round"/><circle cx="130" cy="84" r="9" fill="#fff6e3"/><circle cx="123" cy="99" r="9" fill="#fff6e3"/>
<path d="M14 72q0-44 48-44 46 0 52 40-2 46-54 48-44 0-46-44z" fill="#b5562b"/><path d="M114 68q-2 46-54 48-22 0-34-12 58 2 78-58 8 10 10 22z" fill="#8e3d1a"/><path d="M34 60q6-14 22-16" stroke="#e59a6c" stroke-width="8" fill="none" stroke-linecap="round"/>`],

  star: ['8 8 124 120', `
<path d="M70 12l17 37 41 5-30 28 8 40-36-20-36 20 8-40-30-28 41-5z" fill="#ffd23c" stroke="#ffd23c" stroke-width="6" stroke-linejoin="round"/><path d="M70 102l36 20-8-40 30-28-41-5q8 34-17 53z" fill="#f5b400"/>${eye(58, 66, 6)}${eye(80, 66, 6)}<path d="M62 80q8 7 16 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`],
};

export const ART_NAMES = Object.keys(ART);

export function svg(name, cls = '') {
  const [box, body] = ART[name];
  return `<svg class="art ${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
}
export const box = (name) => ART[name][0].split(' ').map(Number);

// じゅんばん タッチ の点をならべる、りんかく線（絵と同じ座標）
export const OUTLINES = {
  car: 'M18 112V90q2-16 28-16Q56 40 84 40h36q20 0 34 34 32 0 32 20v18h-20a20 20 0 0 0-40 0H78a20 20 0 0 0-40 0z',
  trex: 'M8 104q28 6 46-18 16-24 48-24 8-46 48-46 36 0 36 27 0 21-26 21h-18q2 34-12 46v26h-22v-20H94v20H70v-24q-38 8-62-8z',
  robot: 'M92 24V8h16v16h32v47h20v48h-22v17h-30v-14h-16v14H62v-17H40V71h20V24z',
  rocket: 'M100 4q28 26 34 62 24 14 24 48l-32-6-26 32-26-32-32 6q0-34 24-48Q72 30 100 4z',
  dump: 'M10 38h106v8h36q14 0 20 16l12 28v20h-16a20 20 0 0 1-40 0H70a20 20 0 0 1-40 0H18V90h8z',
  train: 'M12 40h132q34 8 46 52 2 18-14 18l-14 18h-36l-12-12H78l-12 12H28l-16-18z',
};

export const ICONS = {
  home: '<path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z"/>',
  speak: '<path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8q3 4 0 8M19 5q6 7 0 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  play: '<path d="M7 4v16l13-8z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  ok: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="4"/>',
  again: '<path d="M18.5 8A8 8 0 1 0 20 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M20.500 3v7h-7z"/>',
};
export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[name]}</svg>`;

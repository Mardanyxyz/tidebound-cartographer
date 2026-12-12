// Original SVG art, drawn from shapes in code — no image files at all.
// enemyArt(kind, hue) returns a creature; glyph(name) a small UI/card icon.

const wrap = (inner) =>
  `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

export function enemyArt(kind, hue) {
  const body = `hsl(${hue} 62% 46%)`;
  const dark = `hsl(${hue} 65% 30%)`;
  const light = `hsl(${hue} 80% 68%)`;
  const eye = `<circle cx="48" cy="52" r="5" fill="#fff"/><circle cx="72" cy="52" r="5" fill="#fff"/>
    <circle cx="48" cy="53" r="2.6" fill="#14202e"/><circle cx="72" cy="53" r="2.6" fill="#14202e"/>`;
  switch (kind) {
    case "crab":
      return wrap(`<path d="M18 78 Q4 60 14 44 Q30 52 34 68Z" fill="${dark}"/>
        <path d="M102 78 Q116 60 106 44 Q90 52 86 68Z" fill="${dark}"/>
        <ellipse cx="60" cy="72" rx="34" ry="24" fill="${body}"/>
        <path d="M30 66 Q60 50 90 66" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M38 94 l-10 12 M52 97 l-5 13 M82 94 l10 12 M68 97 l5 13" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>
        <path d="M48 50 v-12 M72 50 v-12" stroke="${dark}" stroke-width="4"/>${eye}
        <path d="M50 82 q10 6 20 0" stroke="#14202e" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    case "eel":
      return wrap(`<path d="M14 92 Q40 60 58 82 Q78 106 96 66 Q104 46 88 34" stroke="${body}" stroke-width="17" fill="none" stroke-linecap="round"/>
        <path d="M14 92 Q40 60 58 82 Q78 106 96 66" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".65"/>
        <circle cx="88" cy="34" r="13" fill="${dark}"/>
        <circle cx="84" cy="30" r="3.4" fill="#fff"/><circle cx="84" cy="31" r="1.8" fill="#14202e"/>
        <path d="M96 40 l10 4 l-10 4" fill="#fff"/>
        <circle cx="34" cy="66" r="4" fill="#14202e" opacity=".35"/><circle cx="58" cy="88" r="3" fill="#14202e" opacity=".35"/>`);
    case "gull":
      return wrap(`<path d="M8 44 Q38 18 58 40 Q78 14 112 40 Q84 44 70 58 L50 58 Q30 44 8 44Z" fill="${light}"/>
        <ellipse cx="60" cy="72" rx="24" ry="20" fill="#f4f7fa"/>
        <circle cx="60" cy="50" r="14" fill="#f4f7fa"/>
        <path d="M70 52 l20 5 l-19 6Z" fill="#f2b705"/>
        <circle cx="58" cy="47" r="3.2" fill="#14202e"/>
        <path d="M44 66 q16 10 32 0" stroke="${body}" stroke-width="4" fill="none"/>
        <path d="M52 92 v12 M68 92 v12" stroke="#f2b705" stroke-width="4" stroke-linecap="round"/>`);
    case "hermit":
      return wrap(`<path d="M26 96 Q14 52 52 34 Q94 16 100 56 Q104 92 66 100 Q40 104 26 96Z" fill="${body}"/>
        <path d="M44 84 Q34 56 62 46 Q88 38 88 62 Q88 82 66 84 Q54 84 54 72 Q54 62 66 62" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <circle cx="34" cy="98" r="11" fill="${light}"/><circle cx="58" cy="104" r="9" fill="${light}"/>
        <path d="M30 88 v-14 M44 92 v-14" stroke="${dark}" stroke-width="4"/>
        <circle cx="30" cy="70" r="4.4" fill="#fff"/><circle cx="44" cy="74" r="4.4" fill="#fff"/>
        <circle cx="30" cy="71" r="2.2" fill="#14202e"/><circle cx="44" cy="75" r="2.2" fill="#14202e"/>`);
    case "wraith":
      return wrap(`<path d="M34 104 Q26 44 60 22 Q94 44 86 104 L74 90 L62 104 L50 90 L40 104Z" fill="${body}" opacity=".88"/>
        <ellipse cx="60" cy="52" rx="17" ry="20" fill="#0b1622"/>
        <circle cx="53" cy="50" r="3.6" fill="#a5f3fc"/><circle cx="67" cy="50" r="3.6" fill="#a5f3fc"/>
        <path d="M52 66 q8 5 16 0" stroke="#a5f3fc" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M28 70 q-12 6 -8 18 M92 70 q12 6 8 18" stroke="${light}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`);
    case "brute":
      return wrap(`<rect x="30" y="34" width="60" height="62" rx="18" fill="${body}"/>
        <circle cx="40" cy="44" r="8" fill="${light}"/><circle cx="80" cy="40" r="6" fill="${light}"/>
        <circle cx="86" cy="66" r="7" fill="${dark}"/><circle cx="34" cy="74" r="6" fill="${dark}"/>
        <path d="M18 96 Q8 62 28 48 M102 96 Q112 62 92 48" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>
        ${eye}<path d="M46 78 h28 M52 78 v8 M60 78 v8 M68 78 v8" stroke="#14202e" stroke-width="3.4" stroke-linecap="round"/>`);
    case "siren":
      return wrap(`<path d="M38 108 Q30 70 46 58 Q34 96 56 108Z M82 108 Q90 70 74 58 Q86 96 64 108Z" fill="${dark}"/>
        <path d="M44 62 Q60 48 76 62 L72 96 Q60 104 48 96Z" fill="${body}"/>
        <circle cx="60" cy="40" r="16" fill="${light}"/>
        <path d="M44 38 Q46 16 60 18 Q76 16 76 38 Q68 28 60 34 Q52 28 44 38Z" fill="${dark}"/>
        <circle cx="54" cy="41" r="2.6" fill="#14202e"/><circle cx="66" cy="41" r="2.6" fill="#14202e"/>
        <ellipse cx="60" cy="50" rx="4" ry="5" fill="#7f1d3a"/>
        <path d="M30 30 q6 -8 12 0 M78 24 q6 -8 12 0" stroke="${light}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
    case "krakenling":
      return wrap(`<ellipse cx="60" cy="48" rx="30" ry="30" fill="${body}"/>
        <path d="M34 70 Q20 92 30 108 M50 76 Q44 98 54 110 M70 76 Q76 98 66 110 M86 70 Q100 92 90 108"
          stroke="${dark}" stroke-width="11" fill="none" stroke-linecap="round"/>
        <circle cx="42" cy="34" r="5" fill="${light}"/><circle cx="78" cy="30" r="4" fill="${light}"/>
        ${eye}<path d="M48 66 q12 8 24 0" stroke="#14202e" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
    case "herald":
      return wrap(`<path d="M60 10 L78 44 L96 34 L84 66 L96 96 L60 82 L24 96 L36 66 L24 34 L42 44Z" fill="${body}"/>
        <circle cx="60" cy="56" r="19" fill="${light}"/>
        <path d="M50 52 l7 4 M70 52 l-7 4" stroke="#14202e" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M52 68 q8 -5 16 0" stroke="#14202e" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M60 82 v24 M48 106 h24" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>`);
    case "admiral":
      return wrap(`<path d="M26 112 L34 66 Q60 54 86 66 L94 112Z" fill="#1e3a5f"/>
        <path d="M34 66 L60 104 L86 66 L74 60 L60 82 L46 60Z" fill="#d9b45b"/>
        <circle cx="60" cy="42" r="19" fill="#cfe3d8"/>
        <path d="M24 34 Q60 8 96 34 L88 42 Q60 28 32 42Z" fill="#12283f"/>
        <circle cx="60" cy="24" r="6" fill="#d9b45b"/>
        <circle cx="52" cy="42" r="3.4" fill="#0b1622"/><circle cx="68" cy="42" r="3.4" fill="#0b1622"/>
        <path d="M44 56 Q60 48 76 56 Q70 70 60 68 Q50 70 44 56Z" fill="#9fb8ad"/>
        <path d="M96 60 q16 10 8 34 M24 60 q-16 10 -8 34" stroke="#2b5878" stroke-width="9" fill="none" stroke-linecap="round"/>`);
    default:
      return wrap(`<circle cx="60" cy="60" r="34" fill="${body}"/>${eye}`);
  }
}

export function heroArt() {
  return wrap(`
    <path d="M34 112 L42 64 Q60 54 78 64 L86 112Z" fill="#0f766e"/>
    <path d="M42 64 L60 100 L78 64 L68 58 L60 76 L52 58Z" fill="#f2d492"/>
    <circle cx="60" cy="42" r="17" fill="#f0c297"/>
    <path d="M38 38 Q60 14 82 38 L74 44 Q60 34 46 44Z" fill="#b45309"/>
    <circle cx="54" cy="42" r="2.6" fill="#14202e"/><circle cx="66" cy="42" r="2.6" fill="#14202e"/>
    <path d="M54 52 q6 4 12 0" stroke="#14202e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M84 66 q18 -8 20 -28" stroke="#0f766e" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="105" cy="34" r="11" fill="#f8e7b8" stroke="#b45309" stroke-width="3"/>
    <path d="M105 26 v16 M97 34 h16 M100 28 l10 12 M110 28 l-10 12" stroke="#b45309" stroke-width="2"/>
    <path d="M36 70 q-14 8 -12 26" stroke="#0f766e" stroke-width="9" fill="none" stroke-linecap="round"/>
    <rect x="14" y="92" width="20" height="14" rx="2" fill="#f8e7b8" stroke="#b45309" stroke-width="2"/>
    <path d="M17 99 q4 -4 7 0 q4 4 8 0" stroke="#0e7490" stroke-width="2" fill="none"/>`);
}

const GLYPHS = {
  harpoon: "M14 86 L78 22 M78 22 l-16 2 M78 22 l-2 16 M30 70 l14 14",
  reef: "M20 84 Q26 44 48 52 Q54 30 72 44 Q92 38 88 84Z",
  compass: "M50 12 a38 38 0 1 0 0 76 a38 38 0 1 0 0-76 M50 24 L60 50 L50 76 L40 50Z",
  wave: "M8 62 Q26 34 44 62 Q62 90 80 62 Q92 44 96 52",
  breaker: "M10 84 Q14 34 56 26 Q92 20 88 52 Q84 76 62 66 Q48 60 56 44",
  veil: "M26 88 Q22 40 50 18 Q78 40 74 88 Q62 76 50 88 Q38 76 26 88Z",
  jab: "M16 78 Q50 30 88 24 M88 24 l-20 0 M88 24 l-4 18",
  shell: "M22 78 Q20 38 52 30 Q86 38 80 78 Q64 66 50 78 Q36 66 22 78Z M50 34 v40",
  barnacle: "M28 82 a14 14 0 0 1 24-10 a16 16 0 0 1 26 6 a12 12 0 0 1 6 4Z",
  hook: "M64 14 v44 a18 18 0 1 1 -34 -8 M64 14 l-10 12 M64 14 l12 10",
  crest: "M8 78 Q30 78 38 48 Q46 20 74 18 Q58 34 66 52 Q78 74 94 72",
  whirl: "M50 50 m-6 0 a6 6 0 1 1 6 6 a14 14 0 1 1 -14 -14 a24 24 0 1 1 24 24 a34 34 0 1 1 -34 -34",
  anchor: "M50 14 a8 8 0 1 0 0 16 a8 8 0 1 0 0-16 M50 30 v52 M22 62 Q24 88 50 88 Q76 88 78 62 M22 62 l-4 14 M22 62 l14 2 M78 62 l4 14 M78 62 l-14 2 M34 42 h32",
  sextant: "M24 84 L50 22 L78 84 Q50 68 24 84Z M50 22 v34 M38 58 h26",
  flask: "M42 16 h16 M46 16 v22 L30 76 a10 10 0 0 0 10 12 h20 a10 10 0 0 0 10-12 L54 38 V16",
  lantern: "M38 26 h24 M42 26 v-8 h16 v8 M36 88 h28 M40 26 L36 88 M60 26 L64 88 M50 44 q10 12 0 24 q-10-12 0-24Z",
  hooks: "M34 16 v38 a14 14 0 1 1 -26 -6 M68 16 v38 a14 14 0 1 1 -26 -6",
  spring: "M14 84 Q32 60 50 84 Q68 108 86 84 M14 52 Q32 28 50 52 Q68 76 86 52",
  calm: "M12 56 h76 M22 72 h56 M34 40 h32",
  leviathan: "M10 72 Q34 30 62 44 Q84 54 92 30 L86 58 Q70 86 40 82 Q18 80 10 72Z M74 44 a3 3 0 1 0 0.1 0",
  moon: "M66 14 Q34 30 34 56 Q34 84 68 90 Q44 78 44 52 Q44 28 66 14Z",
  kraken: "M30 44 a20 20 0 0 1 40 0 M30 44 q-8 26 4 40 M44 50 q-4 24 6 36 M58 50 q4 24 -4 36 M70 44 q8 26 -4 40",
  cannon: "M18 66 L74 40 l8 14 L30 82Z M30 86 a9 9 0 1 0 0.1 0 M62 78 a9 9 0 1 0 0.1 0 M82 30 l8-12",
  soggy: "M28 18 h44 v64 h-44Z M36 34 q8-6 14 0 q8 6 14 0 M36 52 q8-6 14 0 q8 6 14 0",
  swords: "M22 22 L72 72 M78 22 L28 72 M18 62 l10 10 M82 62 l-10 10",
  shield: "M50 12 L80 24 V52 Q80 80 50 92 Q20 80 20 52 V24Z",
  buff: "M50 84 V24 M28 44 L50 20 L72 44",
  curse: "M34 20 h32 v52 h-32Z M42 38 q8-6 16 0 M42 54 q8 6 16 0",
  heal: "M50 22 v56 M22 50 h56",
  summon: "M50 18 a14 14 0 1 0 0.1 0 M28 86 Q32 62 50 62 Q68 62 72 86",
  skull: "M28 62 a22 22 0 1 1 44 0 v14 h-12 v10 h-20 v-10 h-12Z M40 58 a5 5 0 1 0 0.1 0 M60 58 a5 5 0 1 0 0.1 0",
  camp: "M50 20 L88 84 H12Z M50 48 L68 84 H32Z",
  coin: "M50 14 a36 36 0 1 0 0.1 0 M50 34 v32 M38 42 q12-8 24 0 q-2 12-12 12 q-12 0-12 10 q10 8 24 0",
  scroll: "M30 18 h44 v64 h-44Z M40 36 h24 M40 50 h24 M40 64 h14",
  crown: "M16 78 L22 34 L40 56 L50 26 L60 56 L78 34 L84 78Z M20 88 h60",
  bell: "M50 16 a6 6 0 1 0 0.1 0 M32 72 Q32 36 50 30 Q68 36 68 72 L76 82 H24Z M44 90 a6 6 0 0 0 12 0",
  key: "M36 36 a18 18 0 1 0 12 32 L82 34 M66 50 l12 12 M78 38 l10 10",
  heart: "M50 86 Q14 58 22 32 Q30 14 50 30 Q70 14 78 32 Q86 58 50 86Z",
  feather: "M78 16 Q34 22 24 66 L16 86 L34 76 Q76 66 78 16Z M24 76 Q44 46 70 26",
  keel: "M18 30 Q50 88 82 30 L74 30 Q50 72 26 30Z M50 30 v34",
  glass: "M34 16 h32 M34 88 h32 M38 16 Q38 40 50 50 Q62 40 62 16 M38 88 Q38 64 50 50 Q62 64 62 88",
  case: "M20 34 h60 v48 h-60Z M36 34 v-10 h28 v10 M20 56 h60",
};

export function glyph(name, color = "currentColor", width = 5) {
  const d = GLYPHS[name] || GLYPHS.compass;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"
      stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

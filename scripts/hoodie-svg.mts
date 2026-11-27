/**
 * Illustrations vectorielles de sweats à capuche (face / profil / dos),
 * rendues ensuite en PNG transparents par generate-placeholders.mts.
 *
 * Repères : vue de face/dos 720×864, vue de profil 432×864.
 * Le crochet du cintre s'accroche au centre horizontal, à y≈48.
 */

type RGB = [number, number, number];

const hexToRgb = (hex: string): RGB => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
};
const toHex = (c: RGB) =>
  "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const luminance = ([r, g, b]: RGB) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

export interface HoodieStyle {
  color: string;
  melange?: boolean;
  brand: string;
  tagline: string;
  monogram: string;
  /** Graine du bruit, pour que chaque sweat ait sa propre texture. */
  seed?: number;
}

interface Palette {
  base: string;
  light: string;
  lighter: string;
  shade: string;
  deep: string;
  seam: string;
  lining: string;
  print: string;
  printSoft: string;
  cord: string;
  cordShade: string;
  lum: number;
}

function palette(hex: string): Palette {
  const base = hexToRgb(hex);
  const lum = luminance(base);
  const dark: RGB = [26, 22, 19];
  const white: RGB = [255, 253, 248];
  const darkBoost = lum < 0.2 ? 0.1 : 0;
  return {
    base: hex,
    light: toHex(mix(base, white, 0.1 + darkBoost)),
    lighter: toHex(mix(base, white, 0.22 + darkBoost)),
    shade: toHex(mix(base, dark, lum > 0.8 ? 0.13 : 0.2)),
    deep: toHex(mix(base, dark, lum > 0.8 ? 0.3 : 0.42)),
    seam: toHex(mix(base, dark, lum > 0.8 ? 0.22 : 0.32)),
    lining: toHex(mix(base, dark, lum > 0.8 ? 0.26 : 0.36)),
    print: lum > 0.52 ? "#2b2825" : "#f3eee4",
    printSoft: lum > 0.52 ? "rgba(43,40,37,0.55)" : "rgba(243,238,228,0.6)",
    cord: lum > 0.72 ? toHex(mix(base, dark, 0.08)) : "#f1ece2",
    cordShade: lum > 0.72 ? toHex(mix(base, dark, 0.25)) : "#cfc8bb",
    lum,
  };
}

const mirrorPath = (d: string, width: number) =>
  d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_m, x: string, y: string) => `${width - Number(x)} ${y}`);

/* ------------------------------------------------------------------ */
/* Définitions communes (filtres, textures)                            */
/* ------------------------------------------------------------------ */

function defs(p: Palette, style: HoodieStyle) {
  const seed = style.seed ?? 7;
  const edge = p.lum > 0.8 ? 0.22 : p.lum < 0.2 ? 0.5 : 0.34;
  return `
  <defs>
    <filter id="b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="b5" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="b9" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="b16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="vol" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="13" result="blur"/>
      <feComposite in="SourceAlpha" in2="blur" operator="arithmetic" k2="1" k3="-1" result="rim"/>
      <feFlood flood-color="#15110d" flood-opacity="${edge}"/>
      <feComposite in2="rim" operator="in" result="rimShade"/>
      <feOffset in="SourceAlpha" dx="-3" dy="-4" result="off"/>
      <feGaussianBlur in="off" stdDeviation="7" result="offBlur"/>
      <feComposite in="SourceAlpha" in2="offBlur" operator="arithmetic" k2="1" k3="-1" result="lightRim"/>
      <feFlood flood-color="#ffffff" flood-opacity="${p.lum > 0.8 ? 0.0 : 0.1}"/>
      <feComposite in2="lightRim" operator="in" result="lightRimFill"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rimShade"/><feMergeNode in="lightRimFill"/></feMerge>
    </filter>
    <filter id="fleece" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}" result="n"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 0.95"/>
    </filter>
    <filter id="mottle" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="3" seed="${seed + 11}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.25"/>
    </filter>
    <filter id="heatherDark" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.4 0.22" numOctaves="2" seed="${seed + 3}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.25  0 0 0 0 0.27  0 0 0 -9 4.6"/>
    </filter>
    <filter id="heatherLight" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.3 0.2" numOctaves="2" seed="${seed + 5}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 9 -5"/>
    </filter>
    <pattern id="rib" width="9" height="40" patternUnits="userSpaceOnUse">
      <rect width="9" height="40" fill="none"/>
      <rect x="0" width="3.2" height="40" fill="#000" opacity="${p.lum > 0.8 ? 0.07 : 0.12}"/>
      <rect x="4.6" width="1.6" height="40" fill="#fff" opacity="${p.lum > 0.8 ? 0.18 : 0.08}"/>
    </pattern>
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="${p.lum > 0.8 ? 0.1 : 0.16}"/>
      <stop offset="0.42" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.7" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${p.lum > 0.8 ? 0.1 : 0.2}"/>
    </linearGradient>
    <linearGradient id="foot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.62" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${p.lum > 0.8 ? 0.06 : 0.12}"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e9c9a0"/>
      <stop offset="0.55" stop-color="#d3a676"/>
      <stop offset="1" stop-color="#b98a5b"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8d8f93"/>
      <stop offset="0.45" stop-color="#eef0f2"/>
      <stop offset="1" stop-color="#9a9ca0"/>
    </linearGradient>
  </defs>`;
}

/** Surcouches d'éclairage + matière, découpées à la silhouette. */
function finish(p: Palette, style: HoodieStyle, clipId: string, w: number, h: number) {
  const heather = style.melange
    ? `<rect width="${w}" height="${h}" filter="url(#heatherDark)" opacity="0.2"/>
       <rect width="${w}" height="${h}" filter="url(#heatherLight)" opacity="0.22"/>`
    : "";
  return `
  <g clip-path="url(#${clipId})">
    <rect width="${w}" height="${h}" filter="url(#mottle)" opacity="${p.lum > 0.8 ? 0.035 : 0.06}"/>
    ${heather}
    <rect width="${w}" height="${h}" filter="url(#fleece)" opacity="${p.lum > 0.8 ? 0.03 : 0.05}"/>
    <rect width="${w}" height="${h}" fill="url(#light)"/>
    <rect width="${w}" height="${h}" fill="url(#foot)"/>
  </g>`;
}

const fold = (d: string, color: string, width: number, opacity: number, blur = "b9") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}" filter="url(#${blur})"/>`;

const stitch = (d: string, color: string, opacity = 0.55) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.3" stroke-dasharray="5 4" stroke-linecap="round" opacity="${opacity}"/>`;

/* ------------------------------------------------------------------ */
/* Vue de face                                                          */
/* ------------------------------------------------------------------ */

const F = {
  hood: "M 214 116 C 218 66 284 28 360 26 C 436 28 502 66 506 116 L 360 136 Z",
  torso:
    "M 360 50 C 336 50 316 53 298 58 C 252 72 192 96 146 124 C 140 260 146 480 158 712 C 230 716 300 718 360 718 C 420 718 490 716 562 712 C 574 480 580 260 574 124 C 528 96 468 72 422 58 C 404 53 384 50 360 50 Z",
  hem: "M 160 702 C 240 707 300 709 360 709 C 420 709 480 707 560 702 C 562 730 561 758 556 786 C 480 793 420 795 360 795 C 300 795 240 793 164 786 C 159 758 158 730 160 702 Z",
  sleeveL:
    "M 196 102 C 146 108 110 128 98 188 C 88 330 70 540 46 710 C 78 720 112 720 140 712 C 148 560 156 420 164 300 C 170 210 192 150 196 102 Z",
  cuffL:
    "M 52 702 C 80 709 110 709 136 702 C 137 732 135 762 132 790 C 108 797 80 797 56 790 C 53 762 51 732 52 702 Z",
  lining:
    "M 296 60 C 314 51 338 47 360 47 C 382 47 406 51 424 60 C 422 100 400 142 360 172 C 320 142 298 100 296 60 Z",
  rimL: "M 322 36 C 298 52 286 80 290 106 C 296 134 320 160 368 182 L 374 168 C 334 150 314 128 310 104 C 306 82 316 60 336 46 Z",
  pocket:
    "M 252 466 C 316 461 404 461 468 466 C 488 516 510 576 526 632 L 530 706 L 190 706 L 194 632 C 210 576 232 516 252 466 Z",
};

function frontSVG(style: HoodieStyle) {
  const p = palette(style.color);
  const W = 720;
  const H = 864;
  const sleeveR = mirrorPath(F.sleeveL, W);
  const cuffR = mirrorPath(F.cuffL, W);
  const rimR = mirrorPath(F.rimL, W);
  const silhouette = [F.hood, F.torso, F.hem, F.sleeveL, sleeveR, F.cuffL, cuffR];

  const sleeveFolds = (m: (d: string) => string) => `
    ${fold(m("M 100 230 C 92 330 84 420 78 500"), "#fff", 16, p.lum > 0.8 ? 0.35 : 0.14)}
    ${fold(m("M 84 420 C 104 436 126 446 152 450"), p.deep, 9, 0.35)}
    ${fold(m("M 76 500 C 98 512 122 520 148 520"), p.deep, 8, 0.28)}
    ${fold(m("M 58 640 C 86 652 112 656 140 650"), p.deep, 7, 0.3, "b5")}
    ${fold(m("M 54 676 C 82 688 110 690 140 684"), p.deep, 6, 0.32, "b5")}
    ${fold(m("M 140 330 C 146 420 148 520 144 640"), p.deep, 14, 0.25)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${defs(p, style)}
  <defs><clipPath id="sil">${silhouette.map((d) => `<path d="${d}"/>`).join("")}</clipPath>
  <clipPath id="torsoClip"><path d="${F.torso}"/></clipPath>
  <clipPath id="sleeveLClip"><path d="${F.sleeveL}"/></clipPath>
  <clipPath id="sleeveRClip"><path d="${sleeveR}"/></clipPath>
  <clipPath id="liningClip"><path d="${F.lining}"/></clipPath></defs>

  <!-- capuche (dos), visible au-dessus des épaules -->
  <path d="${F.hood}" fill="${p.shade}" filter="url(#vol)"/>

  <!-- manches -->
  <g filter="url(#vol)"><path d="${F.sleeveL}" fill="${p.base}"/></g>
  <g filter="url(#vol)"><path d="${sleeveR}" fill="${p.base}"/></g>
  <g clip-path="url(#sleeveLClip)">${sleeveFolds((d) => d)}
    <path d="${F.torso}" fill="${p.deep}" opacity="0.45" filter="url(#b9)" transform="translate(-6 6)"/></g>
  <g clip-path="url(#sleeveRClip)">${sleeveFolds((d) => mirrorPath(d, W))}
    <path d="${F.torso}" fill="${p.deep}" opacity="0.4" filter="url(#b9)" transform="translate(6 6)"/></g>
  <!-- poignets côtelés -->
  ${[F.cuffL, cuffR]
    .map(
      (d) => `<g filter="url(#vol)"><path d="${d}" fill="${p.shade}"/></g>
  <path d="${d}" fill="url(#rib)"/>`,
    )
    .join("")}

  <!-- corps -->
  <g filter="url(#vol)"><path d="${F.torso}" fill="${p.base}"/></g>
  <g clip-path="url(#torsoClip)">
    ${fold("M 214 150 C 224 260 228 360 214 456", p.deep, 18, 0.22)}
    ${fold("M 506 150 C 496 260 492 360 506 456", p.deep, 18, 0.2)}
    ${fold("M 186 140 C 194 260 196 380 190 520", "#fff", 20, p.lum > 0.8 ? 0.4 : 0.12)}
    ${fold("M 168 160 C 166 300 168 500 176 700", p.deep, 12, 0.14)}
    ${fold("M 552 160 C 554 300 552 500 544 700", p.deep, 12, 0.14)}
    ${fold("M 300 190 C 300 250 296 320 300 400", p.deep, 10, 0.12)}
    ${fold("M 420 190 C 420 250 424 320 420 400", p.deep, 10, 0.1)}
    ${fold("M 360 176 C 340 196 320 210 300 214", p.deep, 22, 0.25, "b16")}
    ${fold("M 360 176 C 380 196 400 210 420 214", p.deep, 22, 0.25, "b16")}
    ${fold("M 214 640 C 222 664 232 684 244 702", p.deep, 7, 0.3, "b5")}
    ${fold("M 506 640 C 498 664 488 684 476 702", p.deep, 7, 0.3, "b5")}
    ${fold("M 300 690 C 302 696 304 700 306 706", p.deep, 6, 0.25, "b5")}
    ${fold("M 420 690 C 418 696 416 700 414 706", p.deep, 6, 0.25, "b5")}
    <path d="${F.hood}" fill="${p.deep}" opacity="0.35" filter="url(#b9)" transform="translate(4 18)"/>
  </g>

  <!-- poche kangourou -->
  <path d="${F.pocket}" fill="${p.deep}" opacity="0.35" filter="url(#b5)" transform="translate(2 5)"/>
  <g filter="url(#vol)"><path d="${F.pocket}" fill="${p.base}"/></g>
  ${fold("M 254 468 C 234 518 212 578 196 632", p.deep, 6, 0.75, "b2")}
  ${fold("M 466 468 C 486 518 508 578 524 632", p.deep, 6, 0.75, "b2")}
  ${fold("M 260 476 C 242 522 222 580 206 630", "#fff", 5, p.lum > 0.8 ? 0.5 : 0.16, "b2")}
  ${stitch("M 258 476 C 318 471 402 471 462 476", p.lum > 0.5 ? p.seam : p.lighter)}
  ${stitch("M 264 478 C 246 524 226 580 210 632", p.lum > 0.5 ? p.seam : p.lighter, 0.4)}
  ${stitch("M 456 478 C 474 524 494 580 510 632", p.lum > 0.5 ? p.seam : p.lighter, 0.4)}

  <!-- bord côte -->
  <path d="${F.hem}" fill="${p.deep}" opacity="0.4" filter="url(#b5)" transform="translate(0 -4)"/>
  <g filter="url(#vol)"><path d="${F.hem}" fill="${p.shade}"/></g>
  <path d="${F.hem}" fill="url(#rib)"/>

  <!-- encolure : doublure, cintre, bords de capuche -->
  <path d="${F.lining}" fill="${p.lining}"/>
  <g clip-path="url(#liningClip)">
    <path d="M 298 60 C 316 51 338 47 360 47 C 382 47 404 51 422 60" stroke="#000" stroke-width="26" opacity="0.35" fill="none" filter="url(#b9)"/>
    <path d="M 290 100 C 320 84 340 80 360 80 C 380 80 400 84 430 100" stroke="#000" stroke-width="14" opacity="0.28" fill="none" filter="url(#b5)"/>
    <path d="M 290 90 C 318 76 340 70 360 70 C 380 70 402 76 430 90 L 430 104 C 402 90 380 85 360 85 C 340 85 318 90 290 104 Z" fill="url(#wood)"/>
    <path d="M 290 90 C 318 76 340 70 360 70 C 380 70 402 76 430 90" stroke="#fff" stroke-opacity="0.45" stroke-width="2" fill="none"/>
  </g>
  <rect x="353" y="54" width="14" height="20" rx="4" fill="url(#wood)"/>
  <rect x="356" y="44" width="8" height="12" rx="2" fill="url(#metal)"/>
  <path d="${rimR}" fill="${p.deep}" opacity="0.45" filter="url(#b5)" transform="translate(3 6)"/>
  <g filter="url(#vol)"><path d="${rimR}" fill="${p.base}"/></g>
  <path d="${F.rimL}" fill="${p.deep}" opacity="0.5" filter="url(#b5)" transform="translate(4 6)"/>
  <g filter="url(#vol)"><path d="${F.rimL}" fill="${p.light}"/></g>
  ${stitch("M 318 48 C 300 64 296 86 300 106 C 306 130 328 154 366 174", p.lum > 0.5 ? p.seam : p.lighter, 0.35)}

  <!-- cordons -->
  ${[
    ["M 336 150 C 331 200 337 250 333 296", 333, 296],
    ["M 386 150 C 391 206 385 262 389 306", 389, 306],
  ]
    .map(
      ([d, x, y]) => `
  <path d="${d}" stroke="#000" stroke-width="10" opacity="0.22" fill="none" filter="url(#b5)" transform="translate(5 6)"/>
  <path d="${d}" stroke="${p.cordShade}" stroke-width="10" stroke-linecap="round" fill="none"/>
  <path d="${d}" stroke="${p.cord}" stroke-width="6.5" stroke-linecap="round" fill="none" transform="translate(-1 0)"/>
  <rect x="${Number(x) - 5}" y="${Number(y) - 4}" width="10" height="26" rx="4" fill="${p.cordShade}"/>
  <rect x="${Number(x) - 3.5}" y="${Number(y) - 2}" width="4" height="22" rx="2" fill="#fff" opacity="0.5"/>`,
    )
    .join("")}
  ${[336, 386]
    .map(
      (x) => `<circle cx="${x}" cy="148" r="7.5" fill="url(#metal)"/><circle cx="${x}" cy="148" r="3.8" fill="${p.deep}"/>`,
    )
    .join("")}

  <!-- logo poitrine -->
  <g opacity="0.93">
    <text x="360" y="394" text-anchor="middle" font-family="Instrument Serif" font-size="56" fill="${p.print}" letter-spacing="1">${style.brand}</text>
    <text x="360" y="420" text-anchor="middle" font-family="Inter" font-weight="500" font-size="11" fill="${p.printSoft}" letter-spacing="4.4">${style.tagline.toUpperCase()}</text>
  </g>

  ${finish(p, style, "sil", W, H)}
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Vue de dos                                                           */
/* ------------------------------------------------------------------ */

const B = {
  hood: "M 258 66 C 300 46 420 46 462 66 C 476 150 468 252 424 314 C 404 340 382 352 360 354 C 338 352 316 340 296 314 C 252 252 244 150 258 66 Z",
};

function backSVG(style: HoodieStyle) {
  const p = palette(style.color);
  const W = 720;
  const H = 864;
  const torso = F.torso;
  const sleeveR = mirrorPath(F.sleeveL, W);
  const cuffR = mirrorPath(F.cuffL, W);
  const silhouette = [torso, F.hem, F.sleeveL, sleeveR, F.cuffL, cuffR];
  const emblemR = 82;
  const ringR = emblemR - 14;
  const ringText = `${style.brand} · ${style.tagline} · Est. 2026 · `.toUpperCase();

  const sleeveFolds = (m: (d: string) => string) => `
    ${fold(m("M 100 230 C 92 330 84 420 78 500"), "#fff", 16, p.lum > 0.8 ? 0.3 : 0.12)}
    ${fold(m("M 86 410 C 108 428 128 438 152 444"), p.deep, 9, 0.32)}
    ${fold(m("M 58 646 C 86 656 112 660 140 654"), p.deep, 7, 0.3, "b5")}
    ${fold(m("M 54 680 C 82 690 110 692 140 686"), p.deep, 6, 0.3, "b5")}
    ${fold(m("M 140 330 C 146 420 148 520 144 640"), p.deep, 14, 0.25)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${defs(p, style)}
  <defs><clipPath id="sil">${silhouette.map((d) => `<path d="${d}"/>`).join("")}</clipPath>
  <clipPath id="torsoClip"><path d="${torso}"/></clipPath>
  <clipPath id="sleeveLClip"><path d="${F.sleeveL}"/></clipPath>
  <clipPath id="sleeveRClip"><path d="${sleeveR}"/></clipPath>
  <path id="ring" d="M ${360 - ringR} 470 a ${ringR} ${ringR} 0 1 1 ${2 * ringR} 0 a ${ringR} ${ringR} 0 1 1 ${-2 * ringR} 0"/></defs>

  <g filter="url(#vol)"><path d="${F.sleeveL}" fill="${p.base}"/></g>
  <g filter="url(#vol)"><path d="${sleeveR}" fill="${p.base}"/></g>
  <g clip-path="url(#sleeveLClip)">${sleeveFolds((d) => d)}
    <path d="${torso}" fill="${p.deep}" opacity="0.45" filter="url(#b9)" transform="translate(-6 6)"/></g>
  <g clip-path="url(#sleeveRClip)">${sleeveFolds((d) => mirrorPath(d, W))}
    <path d="${torso}" fill="${p.deep}" opacity="0.4" filter="url(#b9)" transform="translate(6 6)"/></g>
  ${[F.cuffL, cuffR]
    .map((d) => `<g filter="url(#vol)"><path d="${d}" fill="${p.shade}"/></g><path d="${d}" fill="url(#rib)"/>`)
    .join("")}

  <g filter="url(#vol)"><path d="${torso}" fill="${p.base}"/></g>
  <g clip-path="url(#torsoClip)">
    ${fold("M 214 150 C 224 260 228 380 214 520", p.deep, 18, 0.18)}
    ${fold("M 506 150 C 496 260 492 380 506 520", p.deep, 18, 0.18)}
    ${fold("M 186 140 C 194 260 196 380 190 560", "#fff", 20, p.lum > 0.8 ? 0.4 : 0.12)}
    ${fold("M 168 160 C 166 300 168 500 176 700", p.deep, 12, 0.14)}
    ${fold("M 552 160 C 554 300 552 500 544 700", p.deep, 12, 0.14)}
    ${fold("M 230 640 C 236 668 240 688 246 704", p.deep, 7, 0.28, "b5")}
    ${fold("M 490 640 C 484 668 480 688 474 704", p.deep, 7, 0.28, "b5")}
    <path d="${B.hood}" fill="#000" opacity="${p.lum > 0.8 ? 0.22 : 0.3}" filter="url(#b9)" transform="translate(6 14)"/>
  </g>

  <!-- emblème imprimé dans le dos -->
  <g opacity="0.92" fill="none" stroke="${p.print}">
    <circle cx="360" cy="470" r="${emblemR}" stroke-width="2.4"/>
    <circle cx="360" cy="470" r="${emblemR - 28}" stroke-width="1.1"/>
  </g>
  <text font-family="Inter" font-weight="600" font-size="11.5" fill="${p.print}" opacity="0.92" dominant-baseline="central">
    <textPath href="#ring" startOffset="0" textLength="${(2 * Math.PI * ringR - 4).toFixed(1)}" lengthAdjust="spacing">${ringText}</textPath>
  </text>
  <text x="360" y="492" text-anchor="middle" font-family="Instrument Serif" font-size="66" fill="${p.print}" opacity="0.94">${style.monogram}</text>
  <text x="360" y="598" text-anchor="middle" font-family="Instrument Serif" font-size="34" fill="${p.print}" opacity="0.9" letter-spacing="1">${style.brand}</text>
  <text x="360" y="620" text-anchor="middle" font-family="Inter" font-weight="500" font-size="9.5" fill="${p.printSoft}" letter-spacing="4">EST. 2026 · MADE TO LAST</text>

  <path d="${F.hem}" fill="${p.deep}" opacity="0.4" filter="url(#b5)" transform="translate(0 -4)"/>
  <g filter="url(#vol)"><path d="${F.hem}" fill="${p.shade}"/></g>
  <path d="${F.hem}" fill="url(#rib)"/>

  <!-- capuche vue de dos -->
  <g filter="url(#vol)"><path d="${B.hood}" fill="${p.base}"/></g>
  <clipPath id="hoodClip"><path d="${B.hood}"/></clipPath>
  <g clip-path="url(#hoodClip)">
    ${fold("M 360 60 C 358 160 360 260 360 350", p.deep, 8, 0.3, "b5")}
    ${fold("M 300 90 C 296 170 300 250 330 320", "#fff", 18, p.lum > 0.8 ? 0.4 : 0.12)}
    ${fold("M 430 90 C 440 170 436 250 400 320", p.deep, 18, 0.25)}
  </g>
  <path d="M 360 58 C 358 160 360 260 360 352" stroke="${p.seam}" stroke-width="2" fill="none" opacity="0.7"/>
  ${stitch("M 352 70 C 350 160 352 260 352 344", p.lum > 0.5 ? p.seam : p.lighter, 0.35)}
  ${stitch("M 368 70 C 370 160 368 260 368 344", p.lum > 0.5 ? p.seam : p.lighter, 0.35)}
  <rect x="356" y="44" width="8" height="12" rx="2" fill="url(#metal)"/>

  ${finish(p, style, "sil", W, H)}
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Vue de profil (capuche vers la droite)                               */
/* ------------------------------------------------------------------ */

const S = {
  hood: "M 206 52 C 272 32 354 50 386 114 C 406 156 400 226 374 272 C 350 314 316 334 288 326 C 288 240 268 128 206 52 Z",
  body: "M 202 54 C 168 74 142 108 134 156 C 126 300 122 470 124 600 C 112 640 112 690 120 712 L 320 712 C 324 600 324 420 318 300 C 312 200 290 110 236 56 Z",
  hem: "M 118 702 C 180 708 260 708 324 702 C 326 730 325 760 322 788 C 260 794 182 794 122 788 C 118 760 117 730 118 702 Z",
  sleeve:
    "M 150 92 C 188 70 250 72 292 104 C 304 200 302 360 292 520 C 286 600 280 660 274 708 C 230 718 166 718 118 706 C 122 600 128 400 134 250 C 136 170 136 116 150 92 Z",
  cuff: "M 128 700 C 170 708 226 708 266 700 C 267 730 265 760 262 788 C 226 795 170 795 132 788 C 129 760 127 730 128 700 Z",
};

function sideSVG(style: HoodieStyle) {
  const p = palette(style.color);
  const W = 432;
  const H = 864;
  const silhouette = [S.hood, S.body, S.hem, S.sleeve, S.cuff];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${defs(p, style)}
  <defs><clipPath id="sil">${silhouette.map((d) => `<path d="${d}"/>`).join("")}</clipPath>
  <clipPath id="sleeveClip"><path d="${S.sleeve}"/></clipPath>
  <clipPath id="hoodClip"><path d="${S.hood}"/></clipPath>
  <clipPath id="bodyClip"><path d="${S.body}"/></clipPath></defs>

  <!-- capuche (à l'arrière) -->
  <g filter="url(#vol)"><path d="${S.hood}" fill="${p.base}"/></g>
  <g clip-path="url(#hoodClip)">
    ${fold("M 262 62 C 320 70 366 112 384 196", "#fff", 20, p.lum > 0.8 ? 0.4 : 0.14)}
    ${fold("M 246 110 C 286 170 306 240 312 320", p.deep, 16, 0.3)}
    ${fold("M 340 150 C 356 200 358 250 350 300", p.deep, 10, 0.2)}
  </g>
  <path d="M 214 56 C 274 40 350 54 382 106" stroke="${p.seam}" stroke-width="1.8" fill="none" opacity="0.5"/>

  <!-- corps -->
  <g filter="url(#vol)"><path d="${S.body}" fill="${p.shade}"/></g>
  <g clip-path="url(#bodyClip)">
    <path d="${S.hood}" fill="#000" opacity="0.32" filter="url(#b9)" transform="translate(-6 14)"/>
    ${fold("M 126 560 C 122 610 122 660 126 706", p.deep, 10, 0.4, "b5")}
    ${fold("M 306 360 C 312 480 314 600 312 706", "#fff", 10, p.lum > 0.8 ? 0.3 : 0.1)}
  </g>
  <path d="${S.hem}" fill="${p.deep}" opacity="0.4" filter="url(#b5)" transform="translate(0 -4)"/>
  <g filter="url(#vol)"><path d="${S.hem}" fill="${p.shade}"/></g>
  <path d="${S.hem}" fill="url(#rib)"/>

  <!-- manche -->
  <path d="${S.sleeve}" fill="#000" opacity="0.28" filter="url(#b9)" transform="translate(8 8)"/>
  <g filter="url(#vol)"><path d="${S.sleeve}" fill="${p.base}"/></g>
  <g clip-path="url(#sleeveClip)">
    ${fold("M 160 120 C 150 260 146 420 140 600", "#fff", 24, p.lum > 0.8 ? 0.4 : 0.15)}
    ${fold("M 276 130 C 284 260 284 420 276 600", p.deep, 24, 0.3)}
    ${fold("M 136 420 C 180 436 226 446 292 446", p.deep, 10, 0.3)}
    ${fold("M 134 496 C 178 508 226 516 290 514", p.deep, 9, 0.24)}
    ${fold("M 124 644 C 170 656 222 660 276 654", p.deep, 7, 0.3, "b5")}
    ${fold("M 122 680 C 168 692 222 694 276 688", p.deep, 6, 0.32, "b5")}
  </g>
  <path d="M 154 98 C 192 80 250 82 288 108" stroke="${p.seam}" stroke-width="1.8" fill="none" opacity="0.55"/>
  ${stitch("M 156 106 C 194 90 248 92 284 116", p.lum > 0.5 ? p.seam : p.lighter, 0.35)}
  <g filter="url(#vol)"><path d="${S.cuff}" fill="${p.shade}"/></g>
  <path d="${S.cuff}" fill="url(#rib)"/>

  <!-- cordon (devant) -->
  <path d="M 160 96 C 142 160 132 230 124 300" stroke="#000" stroke-width="9" opacity="0.22" fill="none" filter="url(#b5)" transform="translate(5 5)"/>
  <path d="M 160 96 C 142 160 132 230 124 300" stroke="${p.cordShade}" stroke-width="9" stroke-linecap="round" fill="none"/>
  <path d="M 160 96 C 142 160 132 230 124 300" stroke="${p.cord}" stroke-width="5.5" stroke-linecap="round" fill="none" transform="translate(-1 0)"/>
  <rect x="119" y="296" width="10" height="26" rx="4" fill="${p.cordShade}" transform="rotate(8 124 300)"/>

  <!-- cintre vu par la tranche -->
  <path d="M 205 50 C 205 44 227 44 227 50 L 229 74 C 229 80 203 80 203 74 Z" fill="url(#wood)"/>
  <rect x="212" y="40" width="8" height="12" rx="2" fill="url(#metal)"/>

  ${finish(p, style, "sil", W, H)}
</svg>`;
}

export function hoodieSVG(view: "front" | "side" | "back", style: HoodieStyle): string {
  if (view === "front") return frontSVG(style);
  if (view === "back") return backSVG(style);
  return sideSVG(style);
}

/** Masque « teinture » : transparent en haut, opaque en bas, bord ondulé doux. */
export function dyeMaskSVG(): string {
  const W = 256;
  const H = 1024;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0 9"/></filter></defs>
  <path filter="url(#soft)" fill="#000" d="M -20 512 C 30 478 70 476 112 500 C 156 526 196 532 276 488 L 276 1100 L -20 1100 Z"/>
</svg>`;
}

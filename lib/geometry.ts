import { clamp } from "./motion";

/**
 * Toutes les cotes de la scène, calculées à partir de la taille de l'écran.
 * Référence : vidéo redressée en 390×844 (iPhone, encoche 47 px, barre d'accueil 34 px).
 *
 * Repère d'une pièce (en unités de S, sa largeur) :
 *   y = 0      → le fil (haut du crochet)
 *   y = 0.10   → haut de l'image du sweat (720×864 → hauteur 1.2 S)
 *   y = 1.204  → bas des poignets
 */
export const PIECE = {
  hook: 0.1,
  imageHeight: 1.2,
  boxHeight: 1.34,
  /** Accroche du crochet dans l'image (y = 48 / 864). */
  neck: 0.1 + (48 / 864) * 1.2,
  /** Bas des poignets (y = 795 / 864). */
  bottom: 0.1 + (795 / 864) * 1.2,
  /** Largeur de la vue de profil (432 / 720). */
  sideWidth: 0.6,
  /** Demi-largeur visible de la vue de face. */
  frontHalf: 0.44,
  /** Silhouette de profil à droite du crochet (capuche). */
  sideRight: 0.27,
} as const;

export interface Metrics {
  width: number;
  height: number;
  safeTop: number;
  safeBottom: number;
  /* Portant */
  railWireY: number;
  /** Largeur d'une pièce mise en avant (taille de la boîte layoutId). */
  sFocus: number;
  /** Échelle d'une pièce au repos sur le portant. */
  railScale: number;
  slotW: number;
  firstCenter: number;
  minX: number;
  /** Écartement des voisins quand une pièce est mise en avant. */
  shift: number;
  sag: number;
  footerBottom: number;
  /* Fiche produit */
  sheetWireY: number;
  sSheet: number;
  /** Haut du bloc texte (ligne « 02 / 10 »). */
  sheetContentTop: number;
}

export function computeMetrics(width: number, height: number, safeTop = 0, safeBottom = 0, count = 10): Metrics {
  const W = width;
  const H = height;

  // Portant
  const railWireY = safeTop + Math.round(clamp(H * 0.161, 104, 140));
  const footerBottom = safeBottom + 16;
  const footerTop = H - footerBottom - 64;
  const railRoom = footerTop - railWireY - 24;
  const sFocus = Math.round(clamp(Math.min(W * 0.795, railRoom / PIECE.boxHeight), 150, 330));
  const railScale = 0.835;
  const sRail = sFocus * railScale;
  const slotW = Math.round(sRail * 0.435);
  const firstCenter = Math.round(W * 0.167);
  const lastCenter = firstCenter + (count - 1) * slotW;
  const minX = Math.min(0, W - (lastCenter + sRail * PIECE.sideRight + W * 0.05));
  const shift = Math.max(0, Math.round(sFocus * PIECE.frontHalf + sRail * 0.18 - slotW));

  // Fiche produit : texte sous le sweat (index → description), relevé sur la vidéo.
  const sheetWireY = safeTop + Math.round(clamp(H * 0.069, 52, 72));
  const sheetText = 396;
  // Sur les écrans courts la fiche défile (le fil suit) plutôt que de rapetisser le sweat.
  const sSheet = Math.round(
    clamp(Math.min(W * 0.64, (H - safeBottom - 10 - sheetWireY - sheetText) / PIECE.bottom), 196, 290),
  );
  const sheetContentTop = Math.round(sheetWireY + sSheet * PIECE.bottom + 40);

  return {
    width: W,
    height: H,
    safeTop,
    safeBottom,
    railWireY,
    sFocus,
    railScale,
    slotW,
    firstCenter,
    minX,
    shift,
    sag: Math.max(3, W * 0.011),
    footerBottom,
    sheetWireY,
    sSheet,
    sheetContentTop,
  };
}

/** Flèche du fil à l'abscisse x (parabole = Bézier quadratique du fil). */
export function sagAt(x: number, width: number, sag: number) {
  const t = x / width;
  return 4 * sag * t * (1 - t);
}

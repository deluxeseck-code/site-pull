import type { Transition } from "framer-motion";

/** Tous les mouvements sont des ressorts — jamais d'interpolation linéaire. */
export const springs = {
  /** Transition partagée portant ↔ fiche produit (layoutId). */
  layout: { type: "spring", stiffness: 210, damping: 28, mass: 1 },
  /** Recentrage du portant, écartement des voisins. */
  rail: { type: "spring", stiffness: 170, damping: 26, mass: 1 },
  /** Le sweat qui pivote sur lui-même. */
  turn: { type: "spring", stiffness: 120, damping: 17, mass: 1 },
  /** Grossissement au premier toucher. */
  grow: { type: "spring", stiffness: 210, damping: 22, mass: 1 },
  /** Fondus (aucun dépassement). */
  fade: { type: "spring", bounce: 0, visualDuration: 0.32 },
  fadeSlow: { type: "spring", bounce: 0, visualDuration: 0.55 },
  /** Petits éléments d'interface (pastilles, pilule de taille). */
  ui: { type: "spring", stiffness: 520, damping: 38, mass: 0.8 },
  /** Rebond du bouton / du sac. */
  pop: { type: "spring", stiffness: 600, damping: 14, mass: 0.6 },
  /** Teinture qui remonte depuis l'ourlet. */
  dye: { type: "spring", stiffness: 42, damping: 15.5, mass: 1 },
} satisfies Record<string, Transition>;

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ramène un angle dans ]-180, 180]. */
export const wrapAngle = (deg: number) => {
  const a = ((deg + 180) % 360 + 360) % 360 - 180;
  return a === -180 ? 180 : a;
};

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

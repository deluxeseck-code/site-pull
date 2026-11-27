/**
 * Catalogue — aucune base de données, tout vit ici.
 *
 * Images : PNG détourés (fond transparent) dans /public/products/<produit>/
 *   <coloris>-front.png  720×864  vue de face (obligatoire)
 *   <coloris>-side.png   432×864  vue de profil, capuche vers la droite (optionnelle)
 *   <coloris>-back.png   720×864  vue de dos (optionnelle — sans elle, pas de rotation)
 * Le point d'accroche du crochet est centré horizontalement, à ~5 % du haut.
 * `npm run placeholders` régénère les images de démonstration à partir de ce fichier.
 */

export type SizeKey = "S" | "M" | "L" | "XL";
export type ViewKey = "front" | "side" | "back";

export interface Colorway {
  id: string;
  /** Nom affiché sous les pastilles (« Original », « Cobalt »…). */
  name: string;
  /** Couleur de la pastille (et du placeholder généré). */
  swatch: string;
  /** Effet chiné pour le placeholder généré. */
  melange?: boolean;
  images: { front: string; side?: string; back?: string };
}

export interface Product {
  id: string;
  name: string;
  /** Prix en dollars. */
  price: number;
  description: string;
  colorways: Colorway[];
  sizes: Record<SizeKey, { chest: number; length: number }>;
}

export const SIZE_KEYS: SizeKey[] = ["S", "M", "L", "XL"];

const SIZES: Product["sizes"] = {
  S: { chest: 54, length: 68 },
  M: { chest: 57, length: 70 },
  L: { chest: 60, length: 72 },
  XL: { chest: 63, length: 74 },
};

const DESCRIPTION =
  "Heavyweight 480gsm brushed fleece. Dropped shoulder, oversized fit, ribbed cuffs and hem.";

/** Teintes alternatives proposées dans la fiche produit. */
const TINTS = {
  cobalt: { name: "Cobalt", swatch: "#2552e6" },
  tangerine: { name: "Tangerine", swatch: "#f07524" },
  fuchsia: { name: "Fuchsia", swatch: "#d9236f" },
  bone: { name: "Bone", swatch: "#e8e1d3" },
  oat: { name: "Oat", swatch: "#d9c8a6" },
  sky: { name: "Sky", swatch: "#94b6d8" },
  clay: { name: "Clay", swatch: "#b4623d" },
  moss: { name: "Moss", swatch: "#646d3c" },
  pine: { name: "Pine", swatch: "#24473a" },
  ink: { name: "Ink", swatch: "#20263a" },
  rust: { name: "Rust", swatch: "#9b4824" },
  plum: { name: "Plum", swatch: "#5b2b47" },
  butter: { name: "Butter", swatch: "#efd88c" },
  stone: { name: "Stone", swatch: "#a29d91" },
  black: { name: "Black", swatch: "#1e1d1c" },
  cocoa: { name: "Cocoa", swatch: "#6b4733" },
} as const;

type TintKey = keyof typeof TINTS;

function images(productId: string, colorwayId: string): Colorway["images"] {
  const base = `/products/${productId}/${colorwayId}`;
  return { front: `${base}-front.png`, side: `${base}-side.png`, back: `${base}-back.png` };
}

function product(
  id: string,
  name: string,
  price: number,
  original: { swatch: string; melange?: boolean },
  tints: TintKey[],
): Product {
  return {
    id,
    name,
    price,
    description: DESCRIPTION,
    sizes: SIZES,
    colorways: [
      { id: "original", name: "Original", ...original, images: images(id, "original") },
      ...tints.map((key) => ({ id: key, ...TINTS[key], images: images(id, key) })),
    ],
  };
}

export const PRODUCTS: Product[] = [
  product("coal", "Coal Hoodie", 89, { swatch: "#3b3a38" }, ["bone", "clay", "sky"]),
  product("heather", "Heather Hoodie", 79, { swatch: "#c7c7c9", melange: true }, [
    "cobalt",
    "tangerine",
    "fuchsia",
  ]),
  product("royal", "Royal Hoodie", 95, { swatch: "#2446b0" }, ["ink", "oat", "fuchsia"]),
  product("forest", "Forest Hoodie", 85, { swatch: "#2f5541" }, ["oat", "rust", "black"]),
  product("chalk", "Chalk Hoodie", 75, { swatch: "#f2f1ec" }, ["sky", "butter", "stone"]),
  product("crimson", "Crimson Hoodie", 88, { swatch: "#a2222d" }, ["black", "oat", "pine"]),
  product("sage", "Sage Hoodie", 69, { swatch: "#a9b69e" }, ["bone", "moss", "plum"]),
  product("cocoa", "Cocoa Hoodie", 84, { swatch: "#6b4733" }, ["oat", "pine", "tangerine"]),
  product("tangerine", "Tangerine Hoodie", 78, { swatch: "#e9712b" }, ["cobalt", "bone", "ink"]),
  product("cream", "Cream Hoodie", 72, { swatch: "#ebe2cd" }, ["cocoa", "moss", "sky"]),
];

export function formatPrice(price: number, cents = false): string {
  return cents ? `$${price.toFixed(2)}` : `$${price}`;
}

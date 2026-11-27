"use client";

import { motion, type MotionValue } from "framer-motion";
import { forwardRef, type CSSProperties } from "react";
import type { Colorway, Product } from "@/data/products";
import { PIECE } from "@/lib/geometry";
import { springs } from "@/lib/motion";
import { Garment } from "./Garment";
import { Hanger } from "./Hanger";
import { PriceTag } from "./PriceTag";

/**
 * Une pièce du portant : crochet + sweat + étiquette.
 * La boîte extérieure porte le `layoutId` partagé avec la fiche produit ;
 * le balancement (pendule autour du crochet) et le grossissement sont sur des
 * calques intérieurs pour que la transition partagée reste propre.
 */
export const Piece = forwardRef<
  HTMLDivElement,
  {
    product: Product;
    colorway: Colorway;
    size: number;
    theta: MotionValue<number>;
    swing: MotionValue<number>;
    tagSwing?: MotionValue<number>;
    tagOpacity?: MotionValue<number> | number;
    scale?: MotionValue<number> | number;
    layoutId?: string;
    reducedMotion: boolean;
    eager?: boolean;
    style?: CSSProperties;
    className?: string;
  }
>(function Piece(
  { product, colorway, size, theta, swing, tagSwing, tagOpacity, scale = 1, layoutId, reducedMotion, eager, style, className },
  ref,
) {
  return (
    <motion.div
      ref={ref}
      layoutId={layoutId}
      transition={{ layout: springs.layout }}
      className={`pointer-events-none absolute top-0 ${className ?? ""}`}
      style={{ width: size, height: size * PIECE.boxHeight, ...style }}
    >
      <motion.div className="absolute inset-0" style={{ scale, originX: 0.5, originY: 0 }}>
        <motion.div data-part="swing" className="absolute inset-0" style={{ rotate: swing, originX: 0.5, originY: 0 }}>
          <Hanger size={size} />
          <Garment colorway={colorway} theta={theta} size={size} reducedMotion={reducedMotion} eager={eager} />
          {tagSwing && tagOpacity !== 0 && (
            <PriceTag size={size} price={product.price} swing={tagSwing} theta={theta} opacity={tagOpacity} />
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
});

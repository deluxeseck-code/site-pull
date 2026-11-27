"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { BRAND } from "@/data/brand";
import { PIECE } from "@/lib/geometry";

/**
 * Étiquette en carton crème, accrochée au col par une ficelle.
 * Elle a son propre petit pendule (`swing`) en plus de celui du cintre.
 */
export function PriceTag({
  size,
  price,
  swing,
  theta,
  opacity,
}: {
  size: number;
  price: number;
  swing: MotionValue<number>;
  /** Orientation du sweat : de profil l'étiquette pend devant l'épaule, de face au centre. */
  theta: MotionValue<number>;
  opacity?: MotionValue<number> | number;
}) {
  const s = size;
  const w = s * 0.118;
  const h = s * 0.158;
  // De profil (θ≈90) l'étiquette pend plus bas, devant l'épaule ; de face, au centre du col.
  const side = useTransform(theta, (t) => Math.abs(Math.sin((t * Math.PI) / 180)));
  const offset = useTransform(side, (k) => -s * (0.02 + 0.045 * k));
  const string = useTransform(side, (k) => s * (0.1 + 0.07 * k));
  // ficelle : on tourne puis on étire (ordre explicite, framer appliquerait l'échelle avant la rotation)
  const stringTransform = useTransform(
    [offset, string],
    ([o, l]: number[]) => `rotate(${(Math.atan2(-o, l) * 180) / Math.PI}deg) scaleY(${Math.hypot(o, l) / 100})`,
  );
  const cardTop = useTransform(string, (l) => l - s * 0.016);

  return (
    <motion.div
      aria-hidden="true"
      data-part="tag"
      className="pointer-events-none absolute"
      style={{
        left: s / 2,
        top: s * PIECE.neck - s * 0.004,
        width: 0,
        height: 0,
        rotate: swing,
        originX: 0,
        originY: 0,
        opacity,
      }}
    >
      {/* ficelle */}
      <motion.div
        className="absolute left-0 top-0"
        style={{
          width: Math.max(0.6, s * 0.0028),
          height: 100,
          background: "#cfc5b4",
          transform: stringTransform,
          transformOrigin: "0 0",
        }}
      />
      <motion.div
        className="absolute"
        style={{
          x: offset,
          y: cardTop,
          left: -w / 2,
          top: 0,
          width: w,
          height: h,
          borderRadius: s * 0.009,
          background: "linear-gradient(168deg, #f6f1e6 0%, #efe7d7 62%, #e8dfcd 100%)",
          boxShadow: `0 ${s * 0.004}px ${s * 0.008}px rgba(52,38,24,0.16), ${s * 0.01}px ${s * 0.022}px ${s * 0.035}px rgba(52,38,24,0.14), inset 0 0 0 0.5px rgba(80,60,40,0.12)`,
        }}
      >
        <span
          className="absolute left-1/2 -translate-x-1/2 rounded-full"
          style={{
            top: s * 0.011,
            width: s * 0.013,
            height: s * 0.013,
            background: "#d9cfbd",
            boxShadow: "inset 0 0.5px 1px rgba(60,40,20,0.35)",
          }}
        />
        <span
          className="absolute inset-x-0 text-center font-sans font-semibold uppercase text-[#8a7f70]"
          style={{ top: s * 0.038, fontSize: s * 0.017, letterSpacing: "0.2em", lineHeight: 1 }}
        >
          {BRAND.name}
        </span>
        <span
          className="absolute inset-x-0 text-center font-display text-[#2a241e]"
          style={{ top: s * 0.062, fontSize: s * 0.052, lineHeight: 1 }}
        >
          ${price}
        </span>
      </motion.div>
    </motion.div>
  );
}

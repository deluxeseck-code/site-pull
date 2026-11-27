"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

/**
 * Le fil tendu d'un bord à l'autre : une Bézier quadratique qui « pend »
 * (flèche `sag`, qui vibre quand le portant bouge) et descend/monte avec `y`.
 */
export function Wire({ width, y, sag }: { width: number; y: MotionValue<number>; sag: MotionValue<number> }) {
  const pad = 14;
  const d = useTransform(sag, (s) => `M -2 ${pad} Q ${width / 2} ${pad + 2 * s} ${width + 2} ${pad}`);
  const shadowD = useTransform(sag, (s) => `M -2 ${pad + 7} Q ${width / 2} ${pad + 7 + 2 * s} ${width + 2} ${pad + 7}`);
  const top = useTransform(y, (v) => v - pad);
  return (
    <motion.svg
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0"
      width={width}
      height={pad * 2 + 24}
      viewBox={`0 0 ${width} ${pad * 2 + 24}`}
      style={{ y: top, overflow: "visible" }}
    >
      <motion.path d={shadowD} fill="none" stroke="#5b4a3a" strokeOpacity={0.07} strokeWidth={4} />
      <motion.path d={d} fill="none" stroke="#97918a" strokeWidth={1.6} />
      <motion.path d={d} fill="none" stroke="#e9e6e1" strokeOpacity={0.7} strokeWidth={0.5} transform="translate(0 -0.4)" />
    </motion.svg>
  );
}

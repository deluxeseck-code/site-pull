"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { springs } from "@/lib/motion";
import { BagIcon, CheckIcon } from "./icons";

type Phase = "idle" | "adding" | "added";

/**
 * Gros bouton noir : petit rebond au clic, remplissage « Adding… »,
 * puis « ✓ Added to bag ». `onAdd` déclenche l'envol vers le sac.
 */
export function AddToBagButton({ onAdd, disabled }: { onAdd: () => void; disabled?: boolean }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const scale = useMotionValue(1);
  const fill = useMotionValue(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const press = () => {
    if (phase !== "idle" || disabled) return;
    scale.set(0.95);
    animate(scale, 1, springs.pop);
    setPhase("adding");
    fill.set(0);
    onAdd();
    animate(fill, 1, { type: "spring", bounce: 0, visualDuration: 0.6, restDelta: 0.004 }).then(() => {
      setPhase("added");
      timer.current = setTimeout(() => setPhase("idle"), 1700);
    });
  };

  return (
    <motion.button
      type="button"
      onClick={press}
      aria-live="polite"
      className="relative h-[50px] w-full overflow-hidden rounded-full text-[14px] font-semibold tracking-[0.005em] text-white shadow-[0_10px_24px_-10px_rgba(17,17,17,0.55)] outline-none focus-visible:ring-2 focus-visible:ring-[#1d1b19]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
      style={{ scale }}
      initial={false}
      animate={{ backgroundColor: phase === "added" ? "#4a4643" : "#111111" }}
      whileTap={phase === "idle" ? { scale: 0.97 } : undefined}
      transition={springs.fade}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 origin-left bg-[#4a4643]"
        style={{ scaleX: fill, opacity: phase === "adding" ? 1 : 0 }}
      />
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={phase}
          className="relative flex items-center justify-center gap-2"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -30, opacity: 0 }}
          transition={springs.ui}
        >
          {phase === "idle" && (
            <>
              <BagIcon size={16} strokeWidth={1.7} />
              Add to bag
            </>
          )}
          {phase === "adding" && "Adding…"}
          {phase === "added" && (
            <>
              <CheckIcon size={16} strokeWidth={2} />
              Added to bag
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import { useEffect, useRef, type Ref } from "react";
import { BRAND } from "@/data/brand";
import { springs } from "@/lib/motion";
import { BagIcon, ChevronDownIcon, SearchIcon, UserIcon } from "./icons";

/**
 * En-tête persistant : logo + loupe/compte/sac sur le portant,
 * bouton « ⌄ » + sac dans une pastille blanche sur la fiche produit.
 */
export function Header({
  mode,
  top,
  bagCount,
  onClose,
  closeRef,
  bagRef,
}: {
  mode: "rail" | "sheet";
  top: number;
  bagCount: number;
  onClose: () => void;
  closeRef: Ref<HTMLButtonElement>;
  bagRef: Ref<HTMLButtonElement>;
}) {
  const sheet = mode === "sheet";
  const bump = useMotionValue(1);
  const previous = useRef(bagCount);

  useEffect(() => {
    if (bagCount > previous.current) {
      bump.set(1.32);
      const controls = animate(bump, 1, springs.pop);
      previous.current = bagCount;
      return () => controls.stop();
    }
    previous.current = bagCount;
  }, [bagCount, bump]);

  return (
    <header className="pointer-events-none absolute inset-x-0 z-50 px-5" style={{ top }}>
      <div className="relative flex h-10 items-center justify-between">
        <div className="relative h-10 w-28">
          <AnimatePresence initial={false}>
            {sheet ? (
              <motion.button
                key="close"
                ref={closeRef}
                type="button"
                aria-label="Close product details"
                onClick={onClose}
                className="pointer-events-auto absolute left-2 top-1 grid size-8 place-items-center rounded-full bg-white/80 text-ink shadow-[0_1px_2px_rgba(40,30,20,0.06),0_6px_18px_rgba(40,30,20,0.08)] outline-none ring-[#1d1b19]/30 backdrop-blur-sm focus-visible:ring-1"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                whileTap={{ scale: 0.9 }}
                transition={springs.ui}
              >
                <ChevronDownIcon size={15} strokeWidth={1.6} />
              </motion.button>
            ) : (
              <motion.a
                key="logo"
                href="/"
                aria-label={`${BRAND.name} — home`}
                className="pointer-events-auto absolute left-0 top-1/2 -translate-y-1/2 font-logo text-[29px] font-light leading-none tracking-[0.005em] text-[#2b2724]"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={springs.fade}
              >
                {BRAND.name}
              </motion.a>
            )}
          </AnimatePresence>
        </div>

        <div className="pointer-events-auto flex items-center gap-[18px] text-[#2b2724]">
          <motion.button
            type="button"
            aria-label="Search"
            tabIndex={sheet ? -1 : 0}
            aria-hidden={sheet || undefined}
            className="grid size-6 place-items-center"
            animate={{ opacity: sheet ? 0 : 1, scale: sheet ? 0.8 : 1 }}
            transition={springs.fade}
            style={{ pointerEvents: sheet ? "none" : "auto" }}
          >
            <SearchIcon size={19} />
          </motion.button>
          <motion.button
            type="button"
            aria-label="Account"
            tabIndex={sheet ? -1 : 0}
            aria-hidden={sheet || undefined}
            className="grid size-6 place-items-center"
            animate={{ opacity: sheet ? 0 : 1, scale: sheet ? 0.8 : 1 }}
            transition={springs.fade}
            style={{ pointerEvents: sheet ? "none" : "auto" }}
          >
            <UserIcon size={19} />
          </motion.button>
          <motion.button
            ref={bagRef}
            type="button"
            aria-label={`Bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
            className="relative -m-1 grid size-8 place-items-center rounded-full"
            whileTap={{ scale: 0.9 }}
            transition={springs.ui}
          >
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-white/80 shadow-[0_1px_2px_rgba(40,30,20,0.06),0_6px_18px_rgba(40,30,20,0.08)]"
              initial={false}
              animate={{ opacity: sheet ? 1 : 0, scale: sheet ? 1 : 0.6 }}
              transition={springs.ui}
            />
            <motion.span className="relative grid place-items-center" style={{ scale: bump }}>
              <BagIcon size={19} />
              <span
                aria-hidden="true"
                className="absolute -right-[5px] -top-[4px] grid h-[13px] min-w-[13px] place-items-center rounded-full bg-ink px-[3px] text-[7.5px] font-semibold leading-none text-white tabular-nums"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={bagCount}
                    initial={{ y: 7, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -7, opacity: 0 }}
                    transition={springs.ui}
                  >
                    {bagCount}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.span>
          </motion.button>
        </div>
      </div>

      <motion.p
        className="mt-[15px] text-center text-[9px] font-medium uppercase tracking-[0.27em] text-[#8f8983]"
        initial={false}
        animate={{ opacity: sheet ? 0 : 1, y: sheet ? -6 : 0 }}
        transition={springs.fade}
        aria-hidden={sheet || undefined}
      >
        {BRAND.collection[0]}
        <span className="mx-[0.9em] text-[#b9b3ab]">·</span>
        {BRAND.collection[1]}
      </motion.p>
    </header>
  );
}

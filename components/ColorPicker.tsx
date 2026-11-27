"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { KeyboardEvent } from "react";
import type { Colorway } from "@/data/products";
import { springs } from "@/lib/motion";

/** Pastilles de couleur verticales ; l'anneau glisse vers la pastille choisie. */
export function ColorPicker({
  colorways,
  value,
  onChange,
}: {
  colorways: Colorway[];
  value: number;
  onChange: (index: number) => void;
}) {
  const onKeyDown = (event: KeyboardEvent) => {
    const delta = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (value + delta + colorways.length) % colorways.length;
    onChange(next);
    (event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[next])?.focus();
  };

  return (
    <div className="flex flex-col items-center">
      <div role="radiogroup" aria-label="Colour" className="flex flex-col items-center gap-[10px]" onKeyDown={onKeyDown}>
        {colorways.map((colorway, index) => {
          const selected = index === value;
          return (
            <button
              key={colorway.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={colorway.name}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(index)}
              className="relative grid size-[30px] place-items-center rounded-full outline-none focus-visible:ring-1 focus-visible:ring-[#1d1b19]/40"
            >
              {selected && (
                <motion.span
                  layoutId="swatch-ring"
                  className="absolute inset-[1px] rounded-full border border-[#2b2825]/50"
                  transition={springs.ui}
                />
              )}
              <motion.span
                className="block size-[21px] rounded-full"
                style={{
                  background: colorway.swatch,
                  boxShadow: "inset 0 0 0 0.5px rgba(30,20,10,0.18), inset 0 -3px 5px rgba(0,0,0,0.08)",
                }}
                initial={false}
                animate={{ scale: selected ? 1 : 0.6 }}
                whileHover={{ scale: selected ? 1 : 0.72 }}
                whileTap={{ scale: selected ? 0.92 : 0.5 }}
                transition={springs.ui}
              />
            </button>
          );
        })}
      </div>
      <div className="relative mt-2 h-3 w-16 overflow-hidden" aria-live="polite">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={colorways[value].id}
            className="absolute inset-x-0 top-0 text-center text-[7.5px] font-medium uppercase tracking-[0.22em] text-[#8f8983]"
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={springs.ui}
          >
            {colorways[value].name}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

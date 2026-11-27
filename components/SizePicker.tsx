"use client";

import { motion } from "framer-motion";
import type { KeyboardEvent } from "react";
import { SIZE_KEYS, type SizeKey } from "@/data/products";
import { springs } from "@/lib/motion";

/** S / M / L / XL dans une pilule ; le fond noir glisse d'une taille à l'autre (layoutId). */
export function SizePicker({ value, onChange }: { value: SizeKey; onChange: (size: SizeKey) => void }) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const index = SIZE_KEYS.indexOf(value);
    const next = Math.min(SIZE_KEYS.length - 1, Math.max(0, index + delta));
    onChange(SIZE_KEYS[next]);
    event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Size"
      onKeyDown={onKeyDown}
      className="flex h-[38px] w-full items-stretch rounded-full border border-[#e2ddd5] bg-white/35 p-[4px]"
    >
      {SIZE_KEYS.map((size) => {
        const selected = size === value;
        return (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(size)}
            className="relative flex-1 rounded-full text-[12px] outline-none focus-visible:ring-1 focus-visible:ring-[#1d1b19]/40"
          >
            {selected && (
              <motion.span
                layoutId="size-pill"
                className="absolute inset-y-0 left-[3%] right-[3%] rounded-full bg-ink shadow-[0_2px_8px_rgba(17,17,17,0.18)]"
                transition={springs.ui}
              />
            )}
            <motion.span
              className="relative z-10"
              initial={false}
              animate={{ color: selected ? "#ffffff" : "#8f8983", fontWeight: selected ? 600 : 400 }}
              transition={springs.fade}
            >
              {size}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}

"use client";

import { AnimatePresence, motion, useTransform, type MotionValue } from "framer-motion";
import type { Product } from "@/data/products";
import { formatPrice } from "@/data/products";
import { springs } from "@/lib/motion";
import { ArrowRightIcon, TapIcon } from "./icons";

const TRACK = 92;
const THUMB = 22;

/** Bas du portant : aide / nom du sweat mis en avant, progression, lien boutique. */
export function RailFooter({
  product,
  total,
  progress,
  hidden,
  bottom,
  onShop,
}: {
  product: Product | null;
  total: number;
  progress: MotionValue<number>;
  hidden: boolean;
  bottom: number;
  onShop: () => void;
}) {
  const thumbX = useTransform(progress, (p) => p * (TRACK - THUMB));

  return (
    <motion.footer
      className="absolute inset-x-0 flex items-end justify-between gap-4 px-5"
      style={{ bottom }}
      initial={false}
      animate={{ opacity: hidden ? 0 : 1, y: hidden ? 12 : 0 }}
      transition={hidden ? springs.fade : { ...springs.fadeSlow, delay: 0.12 }}
      inert={hidden}
      aria-hidden={hidden || undefined}
    >
      <div className="min-w-0 flex-1">
        <div className="relative h-[46px]" aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            {product ? (
              <motion.div
                key={product.id}
                className="absolute bottom-0 left-0"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={springs.fade}
              >
                <p className="font-display text-[25px] leading-[1.05] tracking-[-0.005em] text-ink">{product.name}</p>
                <p className="mt-1 text-[11px] tracking-[0.02em] text-stone">{formatPrice(product.price, true)}</p>
              </motion.div>
            ) : (
              <motion.div
                key="hint"
                className="absolute bottom-0 left-0 flex items-start gap-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={springs.fade}
              >
                <TapIcon size={15} className="mt-[1px] shrink-0 text-[#c4beb6]" />
                <p className="text-[10.5px] leading-[1.6] text-[#9c968f]">
                  Tap a piece to turn it,
                  <br />
                  again to look closer
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="relative h-px overflow-hidden bg-[#dcd6cd]" style={{ width: TRACK }}>
            <motion.div className="absolute inset-y-0 left-0 h-[1.5px] -translate-y-[0.25px] bg-ink" style={{ width: THUMB, x: thumbX }} />
          </div>
          <span className="text-[9.5px] tracking-[0.04em] text-[#b2aca4]">{total} pieces</span>
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end text-right">
        <p className="text-[10.5px] leading-[1.6] text-[#9c968f]">
          Crafted in heavyweight fleece.
          <br />
          Cut oversized. Made to last.
        </p>
        <motion.button
          type="button"
          onClick={onShop}
          whileHover="hover"
          whileTap={{ scale: 0.97 }}
          transition={springs.ui}
          className="mt-2.5 flex items-center gap-3 border-b border-ink pb-1 text-[11.5px] font-medium text-ink"
        >
          Shop the collection
          <motion.span variants={{ hover: { x: 3 } }} transition={springs.ui}>
            <ArrowRightIcon size={13} />
          </motion.span>
        </motion.button>
      </div>
    </motion.footer>
  );
}

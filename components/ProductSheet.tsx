"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useMotionValueEvent,
  type MotionValue,
  type PanInfo,
  type Variants,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Product, SizeKey } from "@/data/products";
import { formatPrice } from "@/data/products";
import { PIECE, type Metrics } from "@/lib/geometry";
import { springs } from "@/lib/motion";
import { preloadAll } from "@/lib/preload";
import { AddToBagButton } from "./AddToBagButton";
import { ColorPicker } from "./ColorPicker";
import { SwipeIcon } from "./icons";
import { Piece } from "./Piece";
import { SizePicker } from "./SizePicker";

const content: Variants = {
  hidden: { transition: { staggerChildren: 0.02, staggerDirection: -1 } },
  shown: { transition: { delayChildren: 0.12, staggerChildren: 0.035 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 14, transition: springs.fade },
  shown: { opacity: 1, y: 0, transition: springs.fadeSlow },
};

const fadeOnly: Variants = {
  hidden: { opacity: 0, transition: springs.fade },
  shown: { opacity: 1, transition: springs.fadeSlow },
};

export interface AddPayload {
  rect: DOMRect;
  src: string;
}

/** Fiche produit : le sweat reste sur son cintre, au centre, et tout le reste apparaît autour. */
export function ProductSheet({
  product,
  index,
  total,
  metrics,
  colorwayIndex,
  onColorway,
  onAdd,
  reducedMotion,
  scrollY,
}: {
  product: Product;
  index: number;
  total: number;
  metrics: Metrics;
  colorwayIndex: number;
  onColorway: (index: number) => void;
  onAdd: (payload: AddPayload) => void;
  reducedMotion: boolean;
  scrollY: MotionValue<number>;
}) {
  const isPresent = useIsPresent();
  const S = metrics.sSheet;
  const colorway = product.colorways[colorwayIndex];
  const canTurn = Boolean(colorway.images.back);

  const theta = useMotionValue(0);
  const swing = useMotionValue(0);
  const tagSwing = useMotionValue(0);
  const tagOpacity = useMotionValue(1);
  const [size, setSize] = useState<SizeKey>("M");
  const [view, setView] = useState<"front" | "back">("front");
  const pieceRef = useRef<HTMLDivElement>(null);
  const panFrom = useRef(0);
  const panned = useRef(false);

  const kick = (velocity: number) => {
    if (reducedMotion) return;
    animate(swing, 0, { type: "spring", stiffness: 70, damping: 4.5, velocity });
  };

  // Arrivée : l'étiquette s'efface, le cintre balance un peu ; on précharge tous les coloris.
  useEffect(() => {
    product.colorways.forEach((c) => preloadAll([c.images.front, c.images.side, c.images.back], 0));
    animate(tagOpacity, 0, springs.fade);
    const t = setTimeout(() => kick(-22), 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(theta, "change", (t) => {
    const k = Math.round(t / 180);
    const next = ((k % 2) + 2) % 2 === 0 ? "front" : "back";
    if (next !== view) setView(next);
  });

  const turnTo = (target: "front" | "back") => {
    const k = Math.round(theta.get() / 180);
    const isFront = ((k % 2) + 2) % 2 === 0;
    const goal = (isFront === (target === "front") ? k : k + 1) * 180;
    animate(theta, goal, reducedMotion ? { duration: 0 } : springs.turn);
  };

  const degPerPx = 180 / (S * 0.95);
  const onPanStart = () => {
    panned.current = true;
    theta.stop();
    panFrom.current = theta.get();
  };
  const onPan = (_: PointerEvent, info: PanInfo) => {
    if (!canTurn) return;
    theta.set(panFrom.current - info.offset.x * degPerPx);
  };
  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    if (!canTurn) return;
    const velocity = -info.velocity.x * degPerPx;
    const projected = theta.get() + velocity * 0.16;
    const goal = Math.round(projected / 180) * 180;
    animate(theta, goal, reducedMotion ? { duration: 0 } : { ...springs.turn, velocity });
  };

  const changeColor = (next: number) => {
    if (next === colorwayIndex) return;
    onColorway(next);
    kick(next > colorwayIndex ? 26 : -26);
  };

  const add = () => {
    const rect = pieceRef.current?.getBoundingClientRect();
    if (!rect) return;
    const src = view === "back" && colorway.images.back ? colorway.images.back : colorway.images.front;
    onAdd({ rect, src });
  };

  const measures = product.sizes[size];
  const garmentTop = metrics.sheetWireY;

  return (
    <motion.section
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
      className="absolute inset-0 z-40 overflow-y-auto overflow-x-hidden overscroll-contain"
      onScroll={(e) => scrollY.set(e.currentTarget.scrollTop)}
      variants={content}
      initial="hidden"
      animate="shown"
      exit="hidden"
    >
      <div className="relative" style={{ minHeight: "100%" }}>
        {/* zone du sweat : glisser pour le faire pivoter */}
        <motion.div
          className="absolute"
          style={{
            left: (metrics.width - S) / 2,
            top: garmentTop,
            width: S,
            height: S * PIECE.boxHeight,
            touchAction: "pan-y",
            cursor: canTurn ? "grab" : "default",
          }}
          onPointerDown={() => {
            panned.current = false;
          }}
          onPanStart={onPanStart}
          onPan={onPan}
          onPanEnd={onPanEnd}
          onClick={() => {
            if (!panned.current && canTurn) turnTo(view === "front" ? "back" : "front");
          }}
          role="img"
          aria-label={`${product.name} in ${colorway.name}, ${view} view`}
        >
          {isPresent && (
            <Piece
              ref={pieceRef}
              layoutId={`piece-${product.id}`}
              product={product}
              colorway={colorway}
              size={S}
              theta={theta}
              swing={swing}
              tagSwing={tagSwing}
              tagOpacity={tagOpacity}
              reducedMotion={reducedMotion}
              eager
              style={{ left: 0 }}
            />
          )}
        </motion.div>

        <motion.div
          variants={fadeOnly}
          className="absolute z-10"
          style={{ right: 18, top: garmentTop + S * 0.51 - 15 }}
        >
          <ColorPicker colorways={product.colorways} value={colorwayIndex} onChange={changeColor} />
        </motion.div>

        <div className="flex flex-col items-center px-5" style={{ paddingTop: metrics.sheetContentTop, paddingBottom: metrics.safeBottom + 18 }}>
          <motion.p variants={rise} className="text-[9.5px] leading-[14px] font-medium tracking-[0.32em] text-[#8f8983] tabular-nums">
            {String(index + 1).padStart(2, "0")}
            <span className="mx-[0.55em] text-[#b9b3ab]">/</span>
            {String(total).padStart(2, "0")}
          </motion.p>
          <motion.h2
            id="sheet-title"
            variants={rise}
            className="mt-[8.5px] font-display text-[35px] leading-[35px] tracking-[-0.012em] text-[#1b1917]"
          >
            {product.name}
          </motion.h2>
          <motion.p variants={rise} className="mt-[4.5px] text-[13.5px] leading-[20px] tracking-[0.01em] text-[#6f6a64]">
            {formatPrice(product.price, true)}
          </motion.p>

          <motion.div variants={rise} className="mt-[11px] flex h-3 items-center gap-[5px]" role="group" aria-label="View">
            {(["front", "back"] as const).map((side) => (
              <button
                key={side}
                type="button"
                aria-label={`Show ${side}`}
                aria-pressed={view === side}
                disabled={!canTurn}
                onClick={() => turnTo(side)}
                className="grid h-3 place-items-center outline-none focus-visible:ring-1 focus-visible:ring-[#1d1b19]/40"
              >
                <motion.span
                  className="block h-[3.5px] rounded-full"
                  initial={false}
                  animate={{ width: view === side ? 15 : 4, backgroundColor: view === side ? "#1b1917" : "#cdc7be" }}
                  transition={springs.ui}
                />
              </button>
            ))}
          </motion.div>
          <motion.p variants={rise} className="mt-[5px] flex h-4 items-center gap-1.5 text-[11px] text-[#8a8580]">
            <SwipeIcon size={14} className="text-[#7d7873]" />
            <span className="relative inline-block min-w-[30px]">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={view}
                  className="inline-block capitalize text-[#5f5a55]"
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  transition={springs.ui}
                >
                  {view}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="text-[#b9b3ab]">·</span>
            {canTurn ? "swipe to turn" : "front view"}
          </motion.p>

          <motion.div variants={rise} className="mt-[23px] flex h-4 w-full items-center justify-between">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#3a3632]">Size</span>
            <span className="relative h-4 overflow-hidden text-[11px] text-[#8a8580]">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={size}
                  className="block whitespace-nowrap"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={springs.ui}
                >
                  Chest {measures.chest} cm · Length {measures.length} cm
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.div>
          <motion.div variants={rise} className="mt-[9px] w-full">
            <SizePicker value={size} onChange={setSize} />
          </motion.div>
          <motion.div variants={rise} className="mt-[18px] w-full">
            <AddToBagButton onAdd={add} />
          </motion.div>
          <motion.div variants={fadeOnly} className="mt-[23px] h-px w-full bg-[#e4dfd7]" />
          <motion.p
            variants={rise}
            className="mt-[17px] max-w-[340px] text-center text-[10.5px] leading-[18px] text-[#a29c94]"
          >
            {product.description}
          </motion.p>
        </div>
      </div>
    </motion.section>
  );
}

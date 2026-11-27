"use client";

import { animate, motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Colorway, Product } from "@/data/products";
import { formatPrice } from "@/data/products";
import { PIECE, sagAt, type Metrics } from "@/lib/geometry";
import { clamp, springs } from "@/lib/motion";
import { preload } from "@/lib/preload";
import { usePendulum } from "@/lib/usePendulum";
import { Piece } from "./Piece";

interface RailProps {
  products: Product[];
  colorwayOf: (index: number) => Colorway;
  metrics: Metrics;
  /** Décalage horizontal du portant (partagé avec le footer et le fil). */
  x: MotionValue<number>;
  /** Flèche du fil (vibre). */
  sag: MotionValue<number>;
  /** Hauteur courante du fil (monte quand la fiche s'ouvre). */
  wireY: MotionValue<number>;
  focused: number | null;
  openIndex: number | null;
  onFocus: (index: number | null) => void;
  onOpen: (index: number) => void;
  reducedMotion: boolean;
  itemRefs: React.RefObject<(HTMLButtonElement | null)[]>;
}

/**
 * Le portant : un fil, des cintres, un défilement horizontal au doigt
 * (inertie + snap doux) et des sweats qui se balancent comme des pendules.
 */
export function Rail({
  products,
  colorwayOf,
  metrics,
  x,
  sag,
  wireY,
  focused,
  openIndex,
  onFocus,
  onOpen,
  reducedMotion,
  itemRefs,
}: RailProps) {
  const { width, slotW, firstCenter, minX } = metrics;
  const dragged = useRef(false);
  const dragging = useRef(false);
  const [active, setActive] = useState(0);
  const offsetY = useTransform(wireY, (v) => v - metrics.railWireY);

  const centerX = (index: number) => width / 2 - (firstCenter + index * slotW);
  const snap = (target: number) => clamp(-Math.round(-target / slotW) * slotW, minX, 0);
  // Quand une pièce est centrée, les bornes du glisser s'élargissent pour l'inclure.
  const focusTarget = focused !== null ? centerX(focused) : null;
  const bounds =
    focusTarget !== null
      ? { left: Math.min(minX, focusTarget), right: Math.max(0, focusTarget) }
      : { left: minX, right: 0 };

  // Arrivée : les cintres glissent le long du fil depuis la droite.
  useEffect(() => {
    if (reducedMotion) return;
    x.set(width * 0.9);
    const controls = animate(x, 0, { type: "spring", stiffness: 46, damping: 14, mass: 1, delay: 0.25 });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Une fois l'arrivée jouée, on précharge les vues de face (premier toucher instantané).
  useEffect(() => {
    const timer = setTimeout(() => {
      products.forEach((_, index) => preload(colorwayOf(index).images.front));
    }, 1600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mise en avant : on centre la pièce ; sinon on revient sur un cran du portant.
  useEffect(() => {
    if (focused !== null) {
      const controls = animate(x, centerX(focused), springs.rail);
      return () => controls.stop();
    }
    if (dragging.current) return;
    const current = x.get();
    if (current > 0 || current < minX || Math.abs(snap(current) - current) > 1) {
      const controls = animate(x, snap(current), springs.rail);
      return () => controls.stop();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused, minX, slotW, width, firstCenter]);

  const handleItem = (index: number) => {
    if (dragged.current) return;
    setActive(index);
    if (focused === index) onOpen(index);
    else onFocus(index);
  };

  const ensureVisible = (index: number) => {
    const screen = x.get() + firstCenter + index * slotW;
    if (screen < slotW * 0.5 || screen > width - slotW * 0.6) {
      animate(x, snap(centerX(index)), springs.rail);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = products.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = Math.min(last, active + 1);
    else if (event.key === "ArrowLeft") next = Math.max(0, active - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "Escape" && focused !== null) {
      event.preventDefault();
      onFocus(null);
      return;
    }
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    itemRefs.current[next]?.focus({ preventScroll: true });
    if (focused !== null) onFocus(next);
    else ensureVisible(next);
  };

  // Molette / trackpad horizontal (desktop) : on fait glisser le portant puis on se cale sur un cran.
  const wheelTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wheelTimer.current), []);
  const onWheel = (event: React.WheelEvent) => {
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.shiftKey ? event.deltaY : 0;
    if (!delta || sheetOpen) return;
    if (focused !== null) onFocus(null);
    x.stop();
    x.set(clamp(x.get() - delta, minX - 40, 40));
    clearTimeout(wheelTimer.current);
    wheelTimer.current = setTimeout(() => animate(x, snap(x.get()), springs.rail), 140);
  };

  const contentWidth = firstCenter * 2 + products.length * slotW;
  const sheetOpen = openIndex !== null;

  return (
    <motion.div
      className="absolute inset-x-0"
      style={{ top: metrics.railWireY, height: metrics.sFocus * PIECE.boxHeight, y: offsetY }}
      inert={sheetOpen}
      aria-hidden={sheetOpen || undefined}
      onWheel={onWheel}
    >
      <motion.div
        role="list"
        aria-label="Collection"
        className="absolute left-0 top-0 h-full"
        style={{ x, width: contentWidth, touchAction: "pan-y", cursor: "grab" }}
        drag={sheetOpen ? false : "x"}
        dragConstraints={bounds}
        dragElastic={0.14}
        dragMomentum
        dragTransition={{
          power: 0.24,
          timeConstant: 300,
          modifyTarget: snap,
          bounceStiffness: 220,
          bounceDamping: 30,
        }}
        onPointerDown={() => {
          dragged.current = false;
        }}
        onDragStart={() => {
          dragged.current = true;
          dragging.current = true;
          if (focused !== null) onFocus(null);
        }}
        onDragEnd={() => {
          dragging.current = false;
        }}
        onClick={(event) => {
          if (dragged.current || event.target !== event.currentTarget) return;
          if (focused !== null) onFocus(null);
        }}
        onKeyDown={onKeyDown}
        whileDrag={{ cursor: "grabbing" }}
      >
        {products.map((product, index) => (
          <RailItem
            key={product.id}
            index={index}
            product={product}
            colorway={colorwayOf(index)}
            metrics={metrics}
            x={x}
            sag={sag}
            focused={focused}
            openIndex={openIndex}
            reducedMotion={reducedMotion}
            tabIndex={index === active ? 0 : -1}
            buttonRef={(el) => {
              itemRefs.current[index] = el;
            }}
            onPress={() => handleItem(index)}
            onFocusItem={() => setActive(index)}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}

function RailItem({
  index,
  product,
  colorway,
  metrics,
  x,
  sag,
  focused,
  openIndex,
  reducedMotion,
  tabIndex,
  buttonRef,
  onPress,
  onFocusItem,
}: {
  index: number;
  product: Product;
  colorway: Colorway;
  metrics: Metrics;
  x: MotionValue<number>;
  sag: MotionValue<number>;
  focused: number | null;
  openIndex: number | null;
  reducedMotion: boolean;
  tabIndex: number;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onPress: () => void;
  onFocusItem: () => void;
}) {
  const S = metrics.sFocus;
  const isFocused = focused === index;
  const isOpen = openIndex === index;
  const sheetOpen = openIndex !== null;
  const center = metrics.firstCenter + index * metrics.slotW;

  const shift = useMotionValue(0);
  const theta = useMotionValue(90);
  const scale = useMotionValue(metrics.railScale);
  const fade = useMotionValue(1);
  const tagOpacity = useMotionValue(1);

  useEffect(() => {
    let target = 0;
    const anchor = openIndex ?? focused;
    if (anchor !== null && anchor !== index) {
      target = index < anchor ? -metrics.shift : metrics.shift;
      if (sheetOpen) target += (index < anchor ? -1 : 1) * metrics.width * 0.22;
    }
    const turn = reducedMotion ? { duration: 0 } : springs.turn;
    const controls = [
      animate(shift, target, springs.rail),
      animate(theta, isFocused ? 0 : 90, turn),
      animate(scale, isFocused ? 1 : metrics.railScale, springs.grow),
      animate(fade, sheetOpen && !isOpen ? 0 : 1, sheetOpen ? springs.fade : springs.fadeSlow),
    ];
    if (isOpen) tagOpacity.set(0);
    else controls.push(animate(tagOpacity, 1, { ...springs.fadeSlow, delay: 0.35 }));
    return () => controls.forEach((c) => c.stop());
  }, [focused, openIndex, isFocused, isOpen, sheetOpen, index, metrics, reducedMotion, shift, theta, scale, fade, tagOpacity]);

  // Position à l'écran → flèche du fil et vitesse pour le balancement.
  const screenX = useTransform([x, shift], ([a, b]: number[]) => a + b + center);
  const y = useTransform([screenX, sag], ([sx, s]: number[]) => sagAt(sx, metrics.width, s));
  // Pendules : le cintre (≈1 s de période) et l'étiquette, plus courte et plus vive.
  const swing = usePendulum(screenX, {
    length: S * metrics.railScale * (1 + (index % 3) * 0.06),
    damping: 2.2 + (index % 4) * 0.2,
    gain: 0.17,
    max: 6,
    disabled: reducedMotion,
  });
  const tagSwing = usePendulum(screenX, {
    length: 62 + (index % 3) * 9,
    damping: 2.4,
    gain: 0.3,
    max: 26,
    disabled: reducedMotion,
  });

  const buttonW = isFocused ? S * 0.9 : metrics.slotW;
  const buttonH = isFocused ? S * 1.26 : S * metrics.railScale * 1.24;

  return (
    <motion.div
      role="listitem"
      className="absolute top-0"
      style={{ left: center, x: shift, y, zIndex: isFocused ? 30 : 10 - Math.abs((focused ?? index) - index), opacity: fade }}
    >
      {!isOpen && (
        <Piece
          // seule la pièce mise en avant participe à la transition partagée (mesures DOM minimales)
          layoutId={isFocused ? `piece-${product.id}` : undefined}
          product={product}
          colorway={colorway}
          size={S}
          theta={theta}
          swing={swing}
          tagSwing={tagSwing}
          tagOpacity={tagOpacity}
          scale={scale}
          reducedMotion={reducedMotion}
          eager={index < 5}
          left={-S / 2}
        />
      )}
      <button
        ref={buttonRef}
        type="button"
        tabIndex={tabIndex}
        aria-label={`${product.name}, ${formatPrice(product.price)}. ${
          isFocused ? "Press again to look closer." : "Press to turn it."
        }`}
        className="absolute top-0 cursor-pointer rounded-[32px] outline-none focus-visible:ring-1 focus-visible:ring-[#1d1b19]/40"
        style={{ left: -buttonW / 2, width: buttonW, height: buttonH, WebkitTapHighlightColor: "transparent" }}
        onClick={onPress}
        onFocus={onFocusItem}
      />
    </motion.div>
  );
}

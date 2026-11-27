"use client";

import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { computeMetrics, PIECE } from "@/lib/geometry";
import { clamp, springs } from "@/lib/motion";
import { Header } from "./Header";
import { ProductSheet, type AddPayload } from "./ProductSheet";
import { Rail } from "./Rail";
import { RailFooter } from "./RailFooter";
import { Wire } from "./Wire";

interface Box {
  w: number;
  h: number;
  top: number;
  bottom: number;
}

interface Flight {
  id: number;
  src: string;
  from: { x: number; y: number; w: number; h: number };
  to: { x: number; y: number };
}

export function Shop({ products }: { products: Product[] }) {
  const deviceRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bagRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const flightId = useRef(0);

  const [box, setBox] = useState<Box | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [bagCount, setBagCount] = useState(0);
  const [choice, setChoice] = useState<Record<string, number>>({});
  const [flights, setFlights] = useState<Flight[]>([]);
  const reducedMotion = useReducedMotion() ?? false;

  // Taille de l'« écran » (plein écran sur mobile, maquette de téléphone sur desktop).
  useLayoutEffect(() => {
    const device = deviceRef.current;
    const probe = probeRef.current;
    if (!device || !probe) return;
    const measure = () => {
      const rect = device.getBoundingClientRect();
      const style = getComputedStyle(probe);
      // `?safe=47,34` simule l'encoche / la barre d'accueil (captures de test).
      const forced = new URLSearchParams(window.location.search).get("safe")?.split(",").map(Number);
      const next = {
        w: Math.round(rect.width),
        h: Math.round(rect.height),
        top: forced?.[0] ?? (parseFloat(style.paddingTop) || 0),
        bottom: forced?.[1] ?? (parseFloat(style.paddingBottom) || 0),
      };
      setBox((prev) =>
        prev && Math.abs(prev.w - next.w) < 2 && Math.abs(prev.h - next.h) < 2 && prev.top === next.top ? prev : next,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(device);
    return () => observer.disconnect();
  }, []);

  const metrics = useMemo(
    () => (box ? computeMetrics(box.w, box.h, box.top, box.bottom, products.length) : null),
    [box, products.length],
  );

  /* --- valeurs animées partagées --- */
  const x = useMotionValue(0);
  const wireY = useMotionValue(0);
  const sheetScroll = useMotionValue(0);
  const baseSag = useMotionValue(5);
  const minX = useRef(-1);
  const velocity = useVelocity(x);
  const sagTarget = useTransform([velocity, baseSag], ([v, base]: number[]) =>
    reducedMotion ? base : base + Math.min(Math.abs(v) * 0.0016, base * 0.9),
  );
  const sag = useSpring(sagTarget, { stiffness: 150, damping: 6.5, mass: 1 });
  const visibleWireY = useTransform([wireY, sheetScroll], ([w, s]: number[]) => w - s);
  const progress = useTransform(x, (v) => clamp(v / minX.current, 0, 1));

  const placed = useRef(false);
  useLayoutEffect(() => {
    if (!metrics) return;
    baseSag.set(metrics.sag);
    minX.current = Math.min(-1, metrics.minX);
    const target = openIndex === null ? metrics.railWireY : metrics.sheetWireY;
    if (!placed.current) {
      placed.current = true;
      wireY.set(target);
      return;
    }
    const controls = animate(wireY, target, reducedMotion ? { duration: 0 } : springs.layout);
    return () => controls.stop();
  }, [metrics, openIndex, wireY, baseSag, reducedMotion]);

  /* --- actions --- */
  const open = useCallback((index: number) => {
    setFocused(index);
    setOpenIndex(index);
    sheetScroll.set(0);
    requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
  }, [sheetScroll]);

  const close = useCallback(() => {
    setOpenIndex((current) => {
      if (current !== null) {
        requestAnimationFrame(() => itemRefs.current[current]?.focus({ preventScroll: true }));
      }
      return null;
    });
    sheetScroll.set(0);
  }, [sheetScroll]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (openIndex !== null) close();
      else if (focused !== null) setFocused(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, focused, close]);

  const colorwayIndexOf = (index: number) => choice[products[index].id] ?? 0;
  const colorwayOf = (index: number) => products[index].colorways[colorwayIndexOf(index)];

  const shopTheCollection = () => {
    if (!metrics) return;
    if (focused !== null) return open(focused);
    const nearest = Math.round((metrics.width / 2 - metrics.firstCenter - x.get()) / metrics.slotW);
    setFocused(clamp(nearest, 0, products.length - 1));
  };

  const addToBag = ({ rect, src }: AddPayload) => {
    const device = deviceRef.current?.getBoundingClientRect();
    const bag = bagRef.current?.getBoundingClientRect();
    if (!device || !bag || reducedMotion) {
      setBagCount((c) => c + 1);
      return;
    }
    const w = rect.width * 0.9;
    const h = w * (PIECE.imageHeight / 1);
    setFlights((list) => [
      ...list,
      {
        id: ++flightId.current,
        src,
        from: {
          x: rect.left - device.left + rect.width / 2,
          y: rect.top - device.top + rect.height * 0.52,
          w,
          h,
        },
        to: { x: bag.left - device.left + bag.width / 2, y: bag.top - device.top + bag.height / 2 },
      },
    ]);
  };

  const focusedProduct = focused !== null ? products[focused] : null;
  const sheetOpen = openIndex !== null;

  return (
    <MotionConfig reducedMotion="user">
      <main className="stage">
        <div ref={deviceRef} className="device">
          <div ref={probeRef} className="safe-probe" aria-hidden="true" />
          {metrics && (
            <LayoutGroup>
              <Wire width={metrics.width} y={visibleWireY} sag={sag} />
              <Rail
                products={products}
                colorwayOf={colorwayOf}
                metrics={metrics}
                x={x}
                sag={sag}
                wireY={wireY}
                focused={focused}
                openIndex={openIndex}
                onFocus={setFocused}
                onOpen={open}
                reducedMotion={reducedMotion}
                itemRefs={itemRefs}
              />
              <RailFooter
                product={focusedProduct}
                total={products.length}
                progress={progress}
                hidden={sheetOpen}
                bottom={metrics.footerBottom}
                onShop={shopTheCollection}
              />
              <AnimatePresence>
                {openIndex !== null && (
                  <ProductSheet
                    key={products[openIndex].id}
                    product={products[openIndex]}
                    index={openIndex}
                    total={products.length}
                    metrics={metrics}
                    colorwayIndex={colorwayIndexOf(openIndex)}
                    onColorway={(next) => setChoice((c) => ({ ...c, [products[openIndex].id]: next }))}
                    onAdd={addToBag}
                    reducedMotion={reducedMotion}
                    scrollY={sheetScroll}
                  />
                )}
              </AnimatePresence>
              <Header
                mode={sheetOpen ? "sheet" : "rail"}
                top={metrics.safeTop + 17}
                bagCount={bagCount}
                onClose={close}
                closeRef={closeRef}
                bagRef={bagRef}
              />
              <div className="pointer-events-none absolute inset-0 z-[60] overflow-hidden">
                {flights.map((flight) => (
                  <FlyingPiece
                    key={flight.id}
                    flight={flight}
                    onLanded={() => {
                      setFlights((list) => list.filter((f) => f.id !== flight.id));
                      setBagCount((c) => c + 1);
                    }}
                  />
                ))}
              </div>
            </LayoutGroup>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}

/** Copie du sweat qui s'envole vers le sac en rétrécissant (trajectoire en arc). */
function FlyingPiece({ flight, onLanded }: { flight: Flight; onLanded: () => void }) {
  const { from, to } = flight;
  const x = useMotionValue(from.x);
  const y = useMotionValue(from.y);
  const scale = useMotionValue(0.92);
  const opacity = useMotionValue(0.95);

  useEffect(() => {
    const controls = [
      animate(x, to.x, { type: "spring", stiffness: 42, damping: 11, mass: 1 }),
      animate(y, to.y, { type: "spring", stiffness: 70, damping: 14, mass: 1 }),
      animate(scale, 0.06, { type: "spring", stiffness: 36, damping: 12, mass: 1 }),
      animate(opacity, 0, { type: "spring", bounce: 0, visualDuration: 0.25, delay: 0.62 }),
    ];
    controls[3].then(onLanded);
    return () => controls.forEach((c) => c.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.img
      src={flight.src}
      alt=""
      className="absolute max-w-none"
      style={{ left: -from.w / 2, top: -from.h / 2, width: from.w, height: from.h, x, y, scale, opacity }}
    />
  );
}

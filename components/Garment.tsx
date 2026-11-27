"use client";

/* eslint-disable @next/next/no-img-element -- images animées en 3D : <img> brut, sans wrapper */
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { memo, useEffect, useState } from "react";
import type { Colorway } from "@/data/products";
import { PIECE } from "@/lib/geometry";
import { smoothstep, springs, wrapAngle } from "@/lib/motion";
import { preloadAll } from "@/lib/preload";
import { useShadow } from "@/lib/shadow";

type FaceKind = "front" | "back" | "side" | "sideMirror";

const FACE_CENTER: Record<FaceKind, number> = { front: 0, side: 90, back: 180, sideMirror: 270 };

/**
 * Une face du sweat (photo PNG) posée sur un plan qui pivote en Y.
 * θ = 0 face, 90 profil (capuche à droite), 180 dos, 270 profil miroir.
 * Face et dos sont opaques et disparaissent naturellement par la tranche ;
 * les profils, au-dessus, apparaissent en fondu autour de 90° / 270°.
 */
const Face = memo(function Face({
  src,
  kind,
  theta,
  size,
  eager,
  fake,
}: {
  src: string;
  kind: FaceKind;
  theta: MotionValue<number>;
  size: number;
  eager?: boolean;
  /** Pas de photo de profil : on tourne la photo de face aux 3/4. */
  fake?: boolean;
}) {
  const center = FACE_CENTER[kind];
  const isSide = kind === "side" || kind === "sideMirror";
  const mirrored = kind === "sideMirror";
  const width = isSide && !fake ? size * PIECE.sideWidth : size;
  const height = size * PIECE.imageHeight;
  const perspective = Math.round(size * 4.2);
  const extra = fake ? ` rotateY(${mirrored ? 64 : -64}deg)` : "";

  const transform = useTransform(
    theta,
    (t) => `perspective(${perspective}px) rotateY(${-wrapAngle(t - center)}deg)${extra}`,
  );
  const opacity = useTransform(theta, (t) =>
    isSide ? 1 - smoothstep(24, 68, Math.abs(wrapAngle(t - center))) : 1,
  );
  const display = useTransform(theta, (t) => {
    const d = Math.abs(wrapAngle(t - center));
    return d < 89.5 && (!isSide || d < 68) ? "block" : "none";
  });
  // L'ombre (et l'image) ne sont préparées qu'une fois la face réellement visible.
  const [seen, setSeen] = useState(() => display.get() === "block");
  useMotionValueEvent(display, "change", (v) => {
    if (v === "block" && !seen) setSeen(true);
  });
  const shadow = useShadow(seen ? src : undefined);
  const flip = mirrored && !fake ? " scaleX(-1)" : "";

  return (
    <motion.div
      className="absolute top-0"
      style={{
        left: (size - width) / 2,
        width,
        height,
        transform,
        opacity,
        display,
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        zIndex: isSide ? 2 : 1,
      }}
    >
      {shadow && (
        <img
          src={shadow.url}
          alt=""
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            left: `${-shadow.padX * 100}%`,
            top: `${-shadow.padY * 100}%`,
            width: `${(1 + 2 * shadow.padX) * 100}%`,
            height: `${(1 + 2 * shadow.padY) * 100}%`,
            transform: `translate(${size * 0.05}px, ${size * 0.07}px)${flip}`,
            opacity: 0.44,
          }}
        />
      )}
      <img
        src={src}
        alt=""
        draggable={false}
        decoding="async"
        loading={eager && seen ? "eager" : "lazy"}
        className="absolute inset-0 h-full w-full max-w-none select-none"
        style={flip ? { transform: "scaleX(-1)" } : undefined}
      />
    </motion.div>
  );
});

function Faces({
  colorway,
  theta,
  size,
  eager,
}: {
  colorway: Colorway;
  theta: MotionValue<number>;
  size: number;
  eager?: boolean;
}) {
  const { front, side, back } = colorway.images;
  return (
    <>
      {back && <Face src={back} kind="back" theta={theta} size={size} eager={eager} />}
      <Face src={front} kind="front" theta={theta} size={size} eager={eager} />
      <Face src={side ?? front} kind="sideMirror" theta={theta} size={size} eager={eager} fake={!side} />
      <Face src={side ?? front} kind="side" theta={theta} size={size} eager={eager} fake={!side} />
    </>
  );
}

/** Calque d'un coloris : le nouveau « teint » le sweat en remontant depuis l'ourlet. */
function DyeLayer({
  colorway,
  theta,
  size,
  reveal,
  reducedMotion,
  eager,
  onRevealed,
}: {
  colorway: Colorway;
  theta: MotionValue<number>;
  size: number;
  reveal: boolean;
  reducedMotion: boolean;
  eager?: boolean;
  onRevealed: () => void;
}) {
  const progress = useMotionValue(reveal ? -0.1 : 1.1);
  const maskPosition = useTransform(progress, (p) => `50% ${(p * 100).toFixed(2)}%`);
  const fade = useMotionValue(reveal && reducedMotion ? 0 : 1);
  const [masked, setMasked] = useState(reveal && !reducedMotion);

  useEffect(() => {
    if (!reveal) return;
    let cancelled = false;
    let controls: ReturnType<typeof animate> | undefined;
    // On attend que la nouvelle photo soit décodée pour que la teinture soit visible dès le début.
    const { front, side, back } = colorway.images;
    preloadAll([front, side, back]).then(() => {
      if (cancelled) return;
      controls = reducedMotion ? animate(fade, 1, springs.fade) : animate(progress, 1.1, springs.dye);
      controls.then(() => {
        setMasked(false);
        onRevealed();
      });
    });
    return () => {
      cancelled = true;
      controls?.stop();
    };
    // l'animation ne se joue qu'une fois, au montage du calque
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maskStyle = masked
    ? {
        WebkitMaskImage: "url(/masks/dye.png)",
        maskImage: "url(/masks/dye.png)",
        WebkitMaskSize: "100% 200%",
        maskSize: "100% 200%",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: maskPosition,
        maskPosition,
      }
    : {};

  return (
    <motion.div className="absolute inset-0" style={{ opacity: fade, isolation: "isolate", ...maskStyle }}>
      <Faces colorway={colorway} theta={theta} size={size} eager={eager} />
    </motion.div>
  );
}

/**
 * Le sweat : faces 3D (face / profil / dos) + ombre portée,
 * avec transition « teinture » quand le coloris change.
 */
export const Garment = memo(function Garment({
  colorway,
  theta,
  size,
  reducedMotion,
  eager,
}: {
  colorway: Colorway;
  theta: MotionValue<number>;
  size: number;
  reducedMotion: boolean;
  eager?: boolean;
}) {
  const [state, setState] = useState(() => ({
    current: colorway.id,
    layers: [{ key: 0, colorway, reveal: false }],
  }));

  // Nouveau coloris → on empile un calque qui se révèle depuis le bas.
  if (state.current !== colorway.id) {
    setState((s) => {
      const last = s.layers[s.layers.length - 1];
      return {
        current: colorway.id,
        layers: [...s.layers.slice(-2), { key: last.key + 1, colorway, reveal: true }],
      };
    });
  }

  return (
    <div
      className="pointer-events-none absolute left-0"
      style={{ top: size * PIECE.hook, width: size, height: size * PIECE.imageHeight, isolation: "isolate" }}
    >
      {state.layers.map((layer) => (
        <DyeLayer
          key={layer.key}
          colorway={layer.colorway}
          theta={theta}
          size={size}
          reveal={layer.reveal}
          reducedMotion={reducedMotion}
          eager={eager}
          onRevealed={() =>
            setState((s) => ({ ...s, layers: s.layers.filter((l) => l.key >= layer.key) }))
          }
        />
      ))}
    </div>
  );
});

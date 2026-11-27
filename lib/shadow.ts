"use client";

import { useEffect, useState } from "react";

/**
 * Ombre portée « réaliste » générée une seule fois par image :
 * silhouette alpha floutée sur un petit canvas → data URL.
 * Fonctionne avec n'importe quel PNG détouré, sans filtre CSS coûteux à l'animation.
 */
export interface Shadow {
  url: string;
  /** Marge ajoutée autour de l'image, en fraction de la largeur / hauteur. */
  padX: number;
  padY: number;
}

const cache = new Map<string, Promise<Shadow | null>>();
const ready = new Map<string, Shadow | null>();

function boxBlur(src: Float32Array, dst: Float32Array, w: number, h: number, r: number, horizontal: boolean) {
  const len = horizontal ? w : h;
  const lines = horizontal ? h : w;
  const norm = 1 / (2 * r + 1);
  for (let line = 0; line < lines; line++) {
    const at = (i: number) => {
      const k = Math.min(len - 1, Math.max(0, i));
      return horizontal ? line * w + k : k * w + line;
    };
    let acc = 0;
    for (let i = -r; i <= r; i++) acc += src[at(i)];
    for (let i = 0; i < len; i++) {
      dst[at(i)] = acc * norm;
      acc += src[at(i + r + 1)] - src[at(i - r)];
    }
  }
}

async function build(src: string): Promise<Shadow | null> {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  try {
    await img.decode();
  } catch {
    return null;
  }
  // Petit canvas : l'ombre est floue, inutile de travailler en pleine résolution.
  const scale = 120 / Math.max(img.naturalWidth, img.naturalHeight * 0.833);
  const w = Math.max(8, Math.round(img.naturalWidth * scale));
  const h = Math.max(8, Math.round(img.naturalHeight * scale));
  const pad = Math.round(h * 0.12);
  const cw = w + pad * 2;
  const ch = h + pad * 2;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, pad, pad, w, h);
  const pixels = ctx.getImageData(0, 0, cw, ch);
  const a = new Float32Array(cw * ch);
  const tmp = new Float32Array(cw * ch);
  for (let i = 0; i < a.length; i++) a[i] = pixels.data[i * 4 + 3] / 255;
  const r = Math.max(2, Math.round(h * 0.03));
  for (let pass = 0; pass < 3; pass++) {
    boxBlur(a, tmp, cw, ch, r, true);
    boxBlur(tmp, a, cw, ch, r, false);
  }
  for (let i = 0; i < a.length; i++) {
    pixels.data[i * 4] = 46;
    pixels.data[i * 4 + 1] = 36;
    pixels.data[i * 4 + 2] = 26;
    pixels.data[i * 4 + 3] = Math.round(Math.min(1, a[i] * 1.15) * 255);
  }
  ctx.putImageData(pixels, 0, 0);
  return { url: canvas.toDataURL("image/png"), padX: pad / w, padY: pad / h };
}

export function shadowFor(src: string) {
  let pending = cache.get(src);
  if (!pending) {
    pending = build(src).then((s) => {
      ready.set(src, s);
      return s;
    });
    cache.set(src, pending);
  }
  return pending;
}

export function useShadow(src?: string): Shadow | null {
  const [shadow, setShadow] = useState<{ src?: string; value: Shadow | null }>(() => ({
    src,
    value: src ? (ready.get(src) ?? null) : null,
  }));
  useEffect(() => {
    if (!src) return;
    let alive = true;
    shadowFor(src).then((value) => {
      if (alive) setShadow({ src, value });
    });
    return () => {
      alive = false;
    };
  }, [src]);
  if (shadow.src !== src) return src ? (ready.get(src) ?? null) : null;
  return shadow.value;
}

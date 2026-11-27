"use client";

const cache = new Map<string, Promise<void>>();

/** Charge et décode une image une seule fois (cache navigateur + promesse partagée). */
export function preload(src: string): Promise<void> {
  let pending = cache.get(src);
  if (!pending) {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    pending = img.decode().catch(() => undefined);
    cache.set(src, pending);
  }
  return pending;
}

export function preloadAll(srcs: (string | undefined)[], timeout = 500): Promise<void> {
  const list = srcs.filter((s): s is string => Boolean(s)).map(preload);
  return Promise.race([
    Promise.all(list).then(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, timeout)),
  ]);
}

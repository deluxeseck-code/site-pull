"use client";

import { useMotionValue, type MotionValue } from "framer-motion";
import { useEffect } from "react";

export interface PendulumOptions {
  /** Longueur du pendule en px (période ≈ 2π·√(L/g)). */
  length: number;
  /** Amortissement (1/s). */
  damping: number;
  /** Sensibilité à l'accélération du point d'accroche. */
  gain: number;
  /** Angle maximal en degrés (butée douce). */
  max: number;
  disabled?: boolean;
}

const G = 9800; // px/s² — 1 px ≈ 1 mm

/**
 * Vrai pendule : l'angle (en degrés, sens CSS) répond à l'accélération horizontale
 * du point d'accroche `source`. Le cintre « traîne » quand le portant démarre et
 * part vers l'avant quand il s'arrête, puis oscille et s'amortit.
 * θ'' = −(g/L)·sin θ − c·θ' + k·(a/L)·cos θ  — la boucle s'endort au repos.
 */
export function usePendulum(source: MotionValue<number>, options: PendulumOptions): MotionValue<number> {
  const angle = useMotionValue(0);
  const { length, damping, gain, max, disabled } = options;

  useEffect(() => {
    if (disabled) {
      angle.set(0);
      return;
    }
    const maxRad = (max * Math.PI) / 180;
    let raf = 0;
    let running = false;
    let last = 0;
    let prevX = source.get();
    let velocity = 0;
    let prevVelocity = 0;
    let theta = (angle.get() * Math.PI) / 180;
    let omega = 0;
    let idle = 0;

    const step = (now: number) => {
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      const x = source.get();
      const rawVelocity = (x - prevX) / dt;
      prevX = x;
      // vitesse lissée → accélération moins bruitée (événements tactiles irréguliers)
      velocity += (rawVelocity - velocity) * Math.min(1, dt * 22);
      const acceleration = (velocity - prevVelocity) / dt;
      prevVelocity = velocity;

      const alpha =
        -(G / length) * Math.sin(theta) - damping * omega + gain * (acceleration / length) * Math.cos(theta);
      omega += alpha * dt;
      theta += omega * dt;
      // butée douce : on absorbe l'énergie au-delà de l'angle max
      if (Math.abs(theta) > maxRad) {
        theta = Math.sign(theta) * maxRad;
        omega *= -0.25;
      }
      angle.set((theta * 180) / Math.PI);

      const still = Math.abs(theta) < 0.0004 && Math.abs(omega) < 0.002 && Math.abs(velocity) < 1;
      idle = still ? idle + 1 : 0;
      if (idle > 8) {
        running = false;
        theta = 0;
        omega = 0;
        angle.set(0);
        return;
      }
      raf = requestAnimationFrame(step);
    };

    const wake = () => {
      if (running) return;
      running = true;
      idle = 0;
      last = performance.now() - 16;
      prevX = source.getPrevious() ?? source.get();
      raf = requestAnimationFrame(step);
    };

    const unsubscribe = source.on("change", wake);
    return () => {
      unsubscribe();
      cancelAnimationFrame(raf);
    };
  }, [source, angle, length, damping, gain, max, disabled]);

  return angle;
}

import { useId } from "react";
import { PIECE } from "@/lib/geometry";

/**
 * Crochet métallique du cintre : s'enroule autour du fil (y = 0) et descend
 * jusqu'au col du sweat. Le bois du cintre est dans le PNG ; `withBar` en dessine
 * un pour des photos qui n'en ont pas.
 */
export function Hanger({ size, withBar = false }: { size: number; withBar?: boolean }) {
  const id = useId().replace(/:/g, "");
  const s = size;
  const w = s * 0.12;
  const top = s * 0.035;
  const neck = s * PIECE.neck;
  const h = top + neck + s * 0.01;
  const cx = w / 2;
  const sw = Math.max(1.4, s * 0.0072);
  // Coordonnées locales : le fil passe à y = top.
  const hook = [
    `M ${cx} ${top + neck}`,
    `L ${cx} ${top + s * 0.018}`,
    `C ${cx} ${top - s * 0.012} ${cx + s * 0.008} ${top - s * 0.027} ${cx + s * 0.02} ${top - s * 0.027}`,
    `C ${cx + s * 0.033} ${top - s * 0.027} ${cx + s * 0.04} ${top - s * 0.013} ${cx + s * 0.036} ${top + s * 0.004}`,
  ].join(" ");

  return (
    <svg
      className="pointer-events-none absolute"
      style={{ left: s / 2 - cx, top: -top, overflow: "visible" }}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7d7f83" />
          <stop offset="0.5" stopColor="#d9dbde" />
          <stop offset="1" stopColor="#8b8d91" />
        </linearGradient>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ebcda6" />
          <stop offset="1" stopColor="#c0905f" />
        </linearGradient>
      </defs>
      {/* ombre du crochet sur le mur */}
      <path
        d={hook}
        transform={`translate(${s * 0.012} ${s * 0.016})`}
        fill="none"
        stroke="#3b2f24"
        strokeOpacity={0.13}
        strokeWidth={sw * 1.3}
        strokeLinecap="round"
      />
      <path d={hook} fill="none" stroke="#86888c" strokeWidth={sw} strokeLinecap="round" />
      <path
        d={hook}
        fill="none"
        stroke={`url(#m${id})`}
        strokeWidth={sw * 0.55}
        strokeLinecap="round"
        transform={`translate(${-sw * 0.12} 0)`}
      />
      {withBar && (
        <path
          d={`M ${cx - s * 0.2} ${top + neck + s * 0.05} Q ${cx} ${top + neck - s * 0.01} ${cx + s * 0.2} ${top + neck + s * 0.05}`}
          fill="none"
          stroke={`url(#w${id})`}
          strokeWidth={s * 0.022}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

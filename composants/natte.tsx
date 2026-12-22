import { memo } from "react";
import { BRINS, COLS, RANGS } from "@/lib/natte";

const COULEURS = [
  "#d2492f", "#f1e6c3", "#e8a317", "#e8a317", "#f1e6c3", "#8f9bd0", "#8f9bd0", "#f1e6c3", "#d2492f",
];

/** Losanges emboîtés, comme sur les nattes tressées. */
export function couleur(x: number, y: number) {
  const dx = Math.abs((x % 8) - 4);
  const dy = Math.abs((y % 8) - 4);
  return COULEURS[dx + dy];
}

type Props = { tisses: number; pulsation?: number };

/** Se tisse de bas en haut. Un rang sur deux repart dans l'autre sens, comme le fil. */
export const Natte = memo(function Natte({ tisses, pulsation = 0 }: Props) {
  return (
    <svg
      viewBox={`0 0 ${COLS} ${RANGS}`}
      preserveAspectRatio="none"
      aria-hidden
      className="absolute inset-0 size-full"
    >
      {Array.from({ length: COLS }, (_, x) => (
        <rect key={`c${x}`} x={x + 0.44} y={0} width={0.12} height={RANGS} fill="#33407a" />
      ))}
      {Array.from({ length: Math.min(tisses, BRINS) }, (_, i) => {
        const rang = Math.floor(i / COLS);
        const y = RANGS - 1 - rang;
        const x = rang % 2 ? COLS - 1 - (i % COLS) : i % COLS;
        const couche = (x + y) % 2 === 0;
        const dernier = i === tisses - 1;
        return (
          <rect
            key={dernier ? `d${pulsation}` : i}
            x={x + (couche ? 0 : 0.09)}
            y={y + (couche ? 0.09 : 0)}
            width={couche ? 1 : 0.82}
            height={couche ? 0.82 : 1}
            fill={couleur(x, y)}
            className={dernier && pulsation ? "brin-neuf" : undefined}
          />
        );
      })}
    </svg>
  );
});

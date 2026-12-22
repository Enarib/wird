type Props = { part: number; vide?: string; plein?: string; epaisseur?: number };

/** Anneau d'avancement. `part` va de 0 à 1. */
export function Anneau({ part, vide = "stroke-menthe", plein = "stroke-vert", epaisseur = 6 }: Props) {
  const r = 50 - epaisseur / 2;
  const tour = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full -rotate-90">
      <circle cx="50" cy="50" r={r} fill="none" strokeWidth={epaisseur} className={vide} />
      {part > 0 && (
        <circle
          cx="50" cy="50" r={r} fill="none" strokeWidth={epaisseur} strokeLinecap="round"
          strokeDasharray={`${part * tour} ${tour}`}
          className={`${plein} transition-[stroke-dasharray] duration-300 motion-reduce:transition-none`}
        />
      )}
    </svg>
  );
}

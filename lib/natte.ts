export const COLS = 17;
export const RANGS = 17;
export const BRINS = COLS * RANGS;

/** Sans objectif, la natte vise le prochain palier : 100, 1 000, 10 000… */
export function cible(total: number, objectif: number | null): number {
  if (objectif) return objectif;
  let palier = 100;
  while (palier <= total) palier *= 10;
  return palier;
}

/** Nombre de brins tissés. Pleine seulement quand la cible est atteinte. */
export function brinsTisses(total: number, but: number): number {
  if (total <= 0) return 0;
  if (total >= but) return BRINS;
  return Math.min(BRINS - 1, Math.max(1, Math.floor((total / but) * BRINS)));
}

export const nombre = (n: number) => n.toLocaleString("fr-FR").replace(/\s/g, "\u00a0");

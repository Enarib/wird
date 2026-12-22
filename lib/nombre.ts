/** Sans objectif, le cercle vise le prochain palier : 100, 1 000, 10 000… */
export function cible(total: number, objectif: number | null): number {
  if (objectif) return objectif;
  let palier = 100;
  while (palier <= total) palier *= 10;
  return palier;
}

/** Part du cercle remplie, de 0 à 1. Plein seulement quand la cible est atteinte. */
export function avancement(total: number, but: number): number {
  if (total <= 0) return 0;
  if (total >= but) return 1;
  return Math.min(0.99, Math.max(0.005, total / but));
}

export const nombre = (n: number) => n.toLocaleString("fr-FR").replace(/\s/g, "\u00a0");

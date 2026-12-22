// Sans compte, un lien perdu est un zikr perdu : ce téléphone garde les derniers ouverts.
const CLE = "wird:recents";
export type Recent = { id: string; nom: string; objectif?: number | null };

export function brutRecents(): string {
  try {
    return localStorage.getItem(CLE) ?? "[]";
  } catch {
    return "[]";
  }
}

export function noterRecent({ id, nom, objectif }: Recent) {
  try {
    const autres = (JSON.parse(brutRecents()) as Recent[]).filter((r) => r.id !== id);
    localStorage.setItem(CLE, JSON.stringify([{ id, nom, objectif }, ...autres].slice(0, 8)));
  } catch (e) {
    console.warn("Zikr non mémorisé sur ce téléphone", e);
  }
}

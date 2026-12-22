import { hexa } from "./hasard";

// Ce que ce téléphone a compté. Tout vit dans localStorage, relu à chaque
// opération : rien n'est perdu si la page se ferme ou si le réseau coupe.
export type Local = {
  /** Identifiant au hasard de ce téléphone pour ce zikr. */
  tel: string;
  /** Ce que la personne a compté ici. */
  part: number;
  /** Ce que Firebase a déjà enregistré de cette part. */
  envoye: number;
  /** Dernier total reçu. */
  total: number | null;
  dernierLot: number | null;
};

const VIDE: Local = { tel: "", part: 0, envoye: 0, total: null, dernierLot: null };
const cle = (zikr: string) => `wird:${zikr}`;

export function brut(zikr: string): string | null {
  try {
    return localStorage.getItem(cle(zikr));
  } catch {
    return null;
  }
}

export function decoder(texte: string | null): Local {
  try {
    return texte ? { ...VIDE, ...(JSON.parse(texte) as Partial<Local>) } : VIDE;
  } catch {
    return VIDE;
  }
}

export const lire = (zikr: string): Local => decoder(brut(zikr));

export function modifier(zikr: string, changement: Partial<Local>) {
  const l = lire(zikr);
  localStorage.setItem(cle(zikr), JSON.stringify({ ...l, tel: l.tel || hexa(16), ...changement }));
  globalThis.dispatchEvent?.(new Event("wird"));
}

export const taper = (zikr: string) => modifier(zikr, { part: lire(zikr).part + 1 });

export const ajouterLot = (zikr: string, n: number) =>
  modifier(zikr, { part: lire(zikr).part + n, dernierLot: n });

export function annulerLot(zikr: string) {
  const { part, dernierLot } = lire(zikr);
  if (dernierLot) modifier(zikr, { part: part - dernierLot, dernierLot: null });
}

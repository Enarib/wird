import { hexa } from "./hasard";

// Ce que ce téléphone a compté. Tout vit dans localStorage, relu à chaque
// opération : rien n'est perdu si la page se ferme ou si le réseau coupe.
export type Local = {
  /** Identité anonyme de ce téléphone pour ce zikr (voir lib/base.ts). */
  pub: string;
  cle: string;
  /** Nom choisi par la personne. */
  nom: string;
  /** Nom que Firebase a enregistré. */
  inscrit: string;
  /** Ce que la personne a compté ici. */
  part: number;
  /** Ce que Firebase a déjà enregistré de cette part. */
  envoye: number;
  /** Dernier total reçu. */
  total: number | null;
  dernierLot: number | null;
};

const VIDE: Local = {
  pub: "",
  cle: "",
  nom: "",
  inscrit: "",
  part: 0,
  envoye: 0,
  total: null,
  dernierLot: null,
};
// « wird2 » : la version sans noms rangeait ses parts autrement.
const cle = (zikr: string) => `wird2:${zikr}`;
const CLE_NOM = "wird:nom";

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
  const identite = { pub: l.pub || hexa(8), cle: l.cle || hexa(16) };
  localStorage.setItem(cle(zikr), JSON.stringify({ ...l, ...identite, ...changement }));
  globalThis.dispatchEvent?.(new Event("wird"));
}

export const taper = (zikr: string) => modifier(zikr, { part: lire(zikr).part + 1 });

export const ajouterLot = (zikr: string, n: number) =>
  modifier(zikr, { part: lire(zikr).part + n, dernierLot: n });

export function annulerLot(zikr: string) {
  const { part, dernierLot } = lire(zikr);
  if (dernierLot) modifier(zikr, { part: part - dernierLot, dernierLot: null });
}

/** Le nom sert aussi de proposition pour les prochains zikr. */
export function choisirNom(zikr: string, nom: string) {
  localStorage.setItem(CLE_NOM, nom);
  modifier(zikr, { nom });
}

export function nomHabituel(): string {
  try {
    return localStorage.getItem(CLE_NOM) ?? "";
  } catch {
    return "";
  }
}

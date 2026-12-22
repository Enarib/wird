export type Zikr = {
  id: string;
  nom: string;
  objectif: number | null;
  total: number;
};

// Mêmes limites que dans database.rules.json.
export const AJOUT_MAX = 10_000;
export const OBJECTIF_MAX = 100_000_000;
export const NOM_MAX = 80;
export const NOM_PERSONNE_MAX = 40;

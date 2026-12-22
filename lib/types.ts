export type Zikr = {
  id: string;
  nom: string;
  objectif: number | null;
  total: number;
};

export type Fonction = "wird_lire" | "wird_creer" | "wird_ajouter" | "wird_annuler";

export const AJOUT_MAX = 10_000;
export const OBJECTIF_MAX = 100_000_000;
export const NOM_MAX = 80;

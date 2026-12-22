import { AJOUT_MAX } from "./types";

// Ce que ce téléphone a compté. Tout vit dans localStorage, relu à chaque
// opération : rien n'est perdu si la page se ferme ou si le réseau coupe.
export type Operation =
  | { type: "ajout"; id: string; n: number; lot: boolean; scelle: boolean }
  | { type: "annulation"; id: string; n: number };

export type Local = {
  /** Dernier total reçu du serveur. */
  total: number | null;
  part: number;
  file: Operation[];
  dernierLot: { id: string; n: number } | null;
};

export const VIDE: Local = { total: null, part: 0, file: [], dernierLot: null };
const cle = (zikr: string) => `wird:${zikr}`;

export function brut(zikr: string): string | null {
  try {
    return localStorage.getItem(cle(zikr));
  } catch {
    return null;
  }
}

export const lire = (zikr: string): Local => decoder(brut(zikr));

export function decoder(brut: string | null): Local {
  try {
    return brut ? { ...VIDE, ...(JSON.parse(brut) as Local) } : VIDE;
  } catch {
    return VIDE;
  }
}

function ecrire(zikr: string, local: Local): Local {
  localStorage.setItem(cle(zikr), JSON.stringify(local));
  globalThis.dispatchEvent?.(new Event("wird"));
  return local;
}

/** Un tap rejoint le paquet ouvert, ou en ouvre un nouveau. */
export function taper(zikr: string): Local {
  const l = lire(zikr);
  const fin = l.file.at(-1);
  const file: Operation[] =
    fin?.type === "ajout" && !fin.lot && !fin.scelle && fin.n < AJOUT_MAX
      ? [...l.file.slice(0, -1), { ...fin, n: fin.n + 1 }]
      : [...l.file, { type: "ajout", id: uuid(), n: 1, lot: false, scelle: false }];
  return ecrire(zikr, { ...l, part: l.part + 1, file });
}

export function ajouterLot(zikr: string, n: number): Local {
  const l = lire(zikr);
  const id = uuid();
  return ecrire(zikr, {
    ...l,
    part: l.part + n,
    file: [...l.file, { type: "ajout", id, n, lot: true, scelle: false }],
    dernierLot: { id, n },
  });
}

export function annulerLot(zikr: string): Local {
  const l = lire(zikr);
  if (!l.dernierLot) return l;
  const { id, n } = l.dernierLot;
  const enAttente = l.file.some((o) => o.type === "ajout" && o.id === id && !o.scelle);
  return ecrire(zikr, {
    ...l,
    part: l.part - n,
    file: enAttente ? l.file.filter((o) => o.id !== id) : [...l.file, { type: "annulation", id, n }],
    dernierLot: null,
  });
}

/** Première opération à envoyer. Scellée : son nombre ne bougera plus. */
export function prendre(zikr: string): Operation | null {
  const l = lire(zikr);
  const op = l.file[0];
  if (!op) return null;
  if (op.type === "ajout" && !op.scelle) {
    ecrire(zikr, { ...l, file: [{ ...op, scelle: true }, ...l.file.slice(1)] });
  }
  return op;
}

export function noterTotal(zikr: string, total: number): Local {
  const l = lire(zikr);
  return l.total === total ? l : ecrire(zikr, { ...l, total });
}

/** Retire l'opération et pose le nouveau total d'un coup : l'affichage ne saute pas. */
export function retirer(zikr: string, op: Operation, total?: number): Local {
  const l = lire(zikr);
  return ecrire(zikr, {
    ...l,
    total: total ?? l.total,
    file: l.file.filter((o) => !(o.id === op.id && o.type === op.type)),
  });
}

/** Écart entre le total du serveur et ce que ce téléphone doit afficher. */
export function enAttente(l: Local): number {
  return l.file.reduce((s, o) => s + (o.type === "ajout" ? o.n : -o.n), 0);
}

function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // Adresse locale en http (test sur téléphone) : randomUUID n'existe pas.
  const o = crypto.getRandomValues(new Uint8Array(16));
  o[6] = (o[6] & 0x0f) | 0x40;
  o[8] = (o[8] & 0x3f) | 0x80;
  const h = Array.from(o, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

import { hexa } from "./hasard";
import type { Zikr } from "./types";
import type { Texte } from "./zikrs";

// Realtime Database par son API REST : pas de SDK à télécharger sur les téléphones,
// et ces requêtes ne comptent pas dans les 100 connexions simultanées du plan gratuit.
const BASE =
  process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:9000?ns=demo-wird-default-rtdb");

const HEURE = { ".sv": "timestamp" };

export class Refus extends Error {}

async function requete<T>(
  chemin: string,
  methode: "GET" | "PUT" | "PATCH" = "GET",
  corps?: unknown,
  keepalive = false,
): Promise<T> {
  if (!BASE) throw new Error("NEXT_PUBLIC_FIREBASE_DATABASE_URL n'est pas renseignée");
  const url = new URL(BASE);
  url.pathname = `/${chemin}.json`;
  if (corps) url.searchParams.set("print", "silent");
  const rep = await fetch(url, {
    method: methode,
    body: corps ? JSON.stringify(corps) : undefined,
    cache: "no-store",
    keepalive,
    signal: AbortSignal.timeout(10_000),
  });
  if (rep.status === 401) throw new Refus(`Refusé par les règles : ${chemin || "/"}`);
  if (!rep.ok) throw new Error(`Réponse ${rep.status} de Firebase`);
  return (rep.status === 204 ? null : await rep.json()) as T;
}

type Nouveau = Partial<Texte> & { nom: string; objectif?: number | null };

export async function creer({ nom, objectif = null, arabe, phonetique, francais }: Nouveau): Promise<string> {
  const id = hexa(6);
  // Firebase ignore les champs nuls.
  const texte = { arabe: arabe || null, phonetique: phonetique || null, francais: francais || null };
  await requete(`zikrs/${id}`, "PUT", { nom, objectif, ...texte, total: 0, cree: HEURE });
  return id;
}

const ID = /^[0-9a-f]{12}$/;

export async function lireZikr(id: string): Promise<Zikr | null> {
  if (!ID.test(id)) return null;
  const z = await requete<(Partial<Zikr> & { nom: string; total: number }) | null>(`zikrs/${id}`);
  return (
    z && {
      id,
      nom: z.nom,
      total: z.total,
      objectif: z.objectif ?? null,
      arabe: z.arabe ?? null,
      phonetique: z.phonetique ?? null,
      francais: z.francais ?? null,
    }
  );
}

/** Le total seul : relu toutes les 3 s, il ne doit pas retélécharger le texte. */
export const lireTotal = (id: string) => requete<number | null>(`zikrs/${id}/total`);

/** Identité anonyme d'un téléphone pour un zikr : `pub` est visible, `cle` reste secrète. */
export type Identite = { pub: string; cle: string };
export type Participant = { pub: string; nom: string; n: number };

/** Pose ou change le nom affiché. Rejouable sans risque. */
export async function inscrire(id: string, { pub, cle }: Identite, nom: string): Promise<void> {
  await requete("", "PATCH", {
    [`cles/${id}/${pub}`]: cle,
    [`participants/${id}/${pub}/nom`]: nom,
    [`marques/${id}`]: { p: pub, c: cle, t: HEURE },
  });
}

export async function lireParticipants(id: string): Promise<Participant[]> {
  const tous = await requete<Record<string, { nom: string; n?: number }> | null>(`participants/${id}`);
  return Object.entries(tous ?? {}).map(([pub, p]) => ({ pub, nom: p.nom, n: p.n ?? 0 }));
}

export async function lirePart(id: string, pub: string): Promise<number> {
  return (await requete<number | null>(`participants/${id}/${pub}/n`)) ?? 0;
}

/** Fait passer la part de `avant` à `apres`, et le total d'autant. Tout ou rien. */
export async function ecrirePart(
  id: string,
  { pub, cle }: Identite,
  avant: number,
  apres: number,
  keepalive = false,
): Promise<void> {
  const corps = {
    [`participants/${id}/${pub}/n`]: apres,
    [`zikrs/${id}/total`]: { ".sv": { increment: apres - avant } },
    [`marques/${id}`]: { p: pub, c: cle, t: HEURE },
  };
  await requete("", "PATCH", corps, keepalive);
}

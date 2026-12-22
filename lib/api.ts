import type { Fonction, Zikr } from "./types";

const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
const CLE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigure = Boolean(URL_SUPABASE && CLE);

export class ErreurApi extends Error {
  constructor(readonly statut: number) {
    super(`Réponse ${statut} du serveur`);
  }
  /** Requête refusée pour de bon : la renvoyer ne servirait à rien. */
  get definitive() {
    return this.statut === 400 || this.statut === 409;
  }
}

/** Appelle une fonction SQL : Supabase si les clés existent, sinon le mode démo. */
export async function appeler(
  fn: Fonction,
  args: Record<string, unknown>,
  options: { keepalive?: boolean } = {},
): Promise<Zikr | null> {
  const url = supabaseConfigure ? `${URL_SUPABASE}/rest/v1/rpc/${fn}` : `/api/demo/${fn}`;
  const rep = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(CLE ? { apikey: CLE } : {}) },
    body: JSON.stringify(args),
    cache: "no-store",
    keepalive: options.keepalive,
    signal: AbortSignal.timeout(10_000),
  });
  if (!rep.ok) throw new ErreurApi(rep.status);
  return (await rep.json()) as Zikr | null;
}

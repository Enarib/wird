import { ecrirePart, lirePart, lireZikr, Refus } from "./base";
import { lire, modifier } from "./local";
import { AJOUT_MAX } from "./types";

/** Envoie ce qui attend, puis relit le total. Un seul onglet à la fois. */
export async function synchroniser(zikr: string, keepalive = false): Promise<void> {
  if (!navigator.locks) return envoyer(zikr, keepalive);
  await navigator.locks.request(`wird-${zikr}`, { ifAvailable: true }, async (verrou) => {
    if (verrou) await envoyer(zikr, keepalive);
  });
}

export async function envoyer(zikr: string, keepalive = false): Promise<void> {
  const { tel, part, envoye } = lire(zikr);
  let acquis = envoye;
  while (acquis !== part) {
    const apres = Math.min(part, acquis + AJOUT_MAX);
    try {
      await ecrirePart(zikr, tel, acquis, apres, keepalive);
      acquis = apres;
    } catch (e) {
      if (!(e instanceof Refus)) throw e;
      // Souvent un envoi déjà enregistré dont la réponse s'est perdue : Firebase fait foi.
      const enregistre = await lirePart(zikr, tel);
      if (enregistre === acquis) throw e;
      acquis = enregistre;
    }
  }
  const z = await lireZikr(zikr);
  // Part enregistrée et total changent d'un coup : l'affichage ne saute pas.
  if (z && (z.total !== lire(zikr).total || acquis !== envoye)) {
    modifier(zikr, { envoye: acquis, total: z.total });
  }
}

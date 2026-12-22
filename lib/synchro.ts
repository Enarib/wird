import { ecrirePart, inscrire, lirePart, lireTotal, Refus } from "./base";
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
  const { pub, cle, nom, inscrit, part, envoye } = lire(zikr);
  const moi = { pub, cle };
  // On n'inscrit que ceux qui comptent, pas ceux qui regardent.
  if (nom && nom !== inscrit && part !== 0) {
    await inscrire(zikr, moi, nom);
    modifier(zikr, { inscrit: nom });
  }
  let acquis = envoye;
  while (acquis !== part) {
    const apres = Math.min(part, acquis + AJOUT_MAX);
    try {
      await ecrirePart(zikr, moi, acquis, apres, keepalive);
      acquis = apres;
    } catch (e) {
      if (!(e instanceof Refus)) throw e;
      // Souvent un envoi déjà enregistré dont la réponse s'est perdue : Firebase fait foi.
      const enregistre = await lirePart(zikr, pub);
      if (enregistre === acquis) throw e;
      acquis = enregistre;
    }
  }
  const total = await lireTotal(zikr);
  // Part enregistrée et total changent d'un coup : l'affichage ne saute pas.
  if (total !== null && (total !== lire(zikr).total || acquis !== envoye)) {
    modifier(zikr, { envoye: acquis, total });
  }
}

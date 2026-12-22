import { appeler, ErreurApi } from "./api";
import { noterTotal, prendre, retirer } from "./file";

/** Envoie ce qui attend, sinon relit le total. Un seul onglet à la fois. */
export async function synchroniser(zikr: string, keepalive = false): Promise<void> {
  if (!navigator.locks) return envoyer(zikr, keepalive);
  await navigator.locks.request(`wird-${zikr}`, { ifAvailable: true }, async (verrou) => {
    if (verrou) await envoyer(zikr, keepalive);
  });
}

async function envoyer(zikr: string, keepalive: boolean) {
  let envoye = false;
  for (let op = prendre(zikr); op; op = prendre(zikr)) {
    try {
      const z =
        op.type === "ajout"
          ? await appeler("wird_ajouter", { p_id: zikr, p_ajout: op.id, p_n: op.n }, { keepalive })
          : await appeler("wird_annuler", { p_id: zikr, p_ajout: op.id }, { keepalive });
      retirer(zikr, op, z?.total);
      envoye = true;
    } catch (e) {
      if (!(e instanceof ErreurApi && e.definitive)) throw e;
      // Refus définitif : on l'écarte, sinon il bloquerait tous les suivants.
      console.error("Paquet refusé", op, e);
      retirer(zikr, op);
    }
  }
  if (envoye) return;
  const z = await appeler("wird_lire", { p_id: zikr }, { keepalive });
  if (z) noterTotal(zikr, z.total);
}

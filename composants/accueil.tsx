"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { lireTotal } from "@/lib/base";
import { lire } from "@/lib/local";
import { avancement, cible, nombre } from "@/lib/nombre";
import { brutRecents, type Recent } from "@/lib/recents";
import { debut, MODELES } from "@/lib/zikrs";
import { Anneau } from "./anneau";
import { Installer } from "./installer";
import { Rejoindre } from "./rejoindre";

const fixe = () => () => {};
const LIGNE = "flex min-h-16 items-center gap-4 py-3 active:bg-pale -mx-5 px-5";

function useTotaux(recents: Recent[]) {
  const [totaux, setTotaux] = useState<Record<string, number>>({});
  const ids = recents.map((r) => r.id).join();
  useEffect(() => {
    if (!ids) return;
    let actif = true;
    const relire = () => {
      if (document.hidden) return;
      for (const id of ids.split(",")) {
        lireTotal(id).then(
          (n) => actif && n !== null && setTotaux((t) => ({ ...t, [id]: n })),
          () => undefined, // hors connexion : on garde le dernier total connu
        );
      }
    };
    relire();
    document.addEventListener("visibilitychange", relire);
    return () => {
      actif = false;
      document.removeEventListener("visibilitychange", relire);
    };
  }, [ids]);
  return (id: string) => {
    const l = lire(id);
    return Math.max(0, (totaux[id] ?? l.total ?? 0) + l.part - l.envoye);
  };
}

const progression = (total: number, objectif?: number | null) =>
  objectif ? `${nombre(total)} sur ${nombre(objectif)}` : nombre(total);

export function Accueil() {
  const recents = JSON.parse(useSyncExternalStore(fixe, brutRecents, () => "[]")) as Recent[];
  const total = useTotaux(recents);
  const [dernier, ...autres] = recents;

  return (
    <main className="mx-auto min-h-dvh max-w-lg pb-[max(2rem,env(safe-area-inset-bottom))]">
      <header className="rounded-b-[2rem] bg-vert px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-6 text-blanc">
        <div className="flex min-h-11 items-center justify-between">
          <p className="text-lg font-extrabold">Wird</p>
          <Installer />
        </div>
        <h1 className="mt-4 text-4xl leading-tight font-extrabold text-balance">Le zikr à plusieurs</h1>
        {dernier ? (
          <Link href={`/z/${dernier.id}`} className="mt-5 flex items-center gap-4 rounded-3xl bg-blanc p-4 text-encre active:bg-pale">
            <span className="relative size-16 shrink-0">
              <Anneau part={avancement(total(dernier.id), cible(total(dernier.id), dernier.objectif ?? null))} epaisseur={12} />
            </span>
            <span className="min-w-0 flex-1">
              <span dir="auto" className="block truncate text-xl font-extrabold">{dernier.nom}</span>
              <span className="block text-gris tabular-nums">{progression(total(dernier.id), dernier.objectif)}</span>
            </span>
            <span className="font-bold text-vert">Continuer</span>
          </Link>
        ) : (
          <p className="mt-3 text-lg">
            Choisissez un zikr, envoyez le lien, et comptez tous sur le même compteur. Sans compte.
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 gap-8 px-5 pt-7">
        {autres.length > 0 && (
          <section aria-labelledby="miens">
            <h2 id="miens" className="mb-1 text-xl font-extrabold">Mes autres zikr</h2>
            <ul className="divide-y divide-menthe">
              {autres.map((r) => (
                <li key={r.id}>
                  <Link href={`/z/${r.id}`} className={LIGNE}>
                    <span dir="auto" className="min-w-0 flex-1 truncate text-lg font-semibold">{r.nom}</span>
                    <span className="text-gris tabular-nums">{progression(total(r.id), r.objectif)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="commencer">
          <h2 id="commencer" className="mb-1 text-xl font-extrabold">Commencer un zikr</h2>
          <ul className="divide-y divide-menthe">
            {MODELES.map((m) => (
              <li key={m.cle}>
                <Link href={`/nouveau/${m.cle}`} className={LIGNE}>
                  <span className="shrink-0 text-lg font-semibold">{m.nom}</span>
                  <span lang="ar" dir="rtl" className="min-w-0 flex-1 truncate font-arabe text-xl leading-loose text-gris">{m.arabe && debut(m.arabe)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/nouveau/mon-zikr" className="mt-4 grid min-h-14 place-items-center rounded-full bg-vert px-6 text-lg font-bold text-blanc">
            Écrire mon propre zikr
          </Link>
          <Rejoindre />
        </section>
      </div>
    </main>
  );
}

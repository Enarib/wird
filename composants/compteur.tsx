"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ajouterLot, annulerLot, brut, decoder, lire, taper } from "@/lib/local";
import { brinsTisses, cible, nombre } from "@/lib/natte";
import { noterRecent } from "@/lib/recents";
import { synchroniser } from "@/lib/synchro";
import { AJOUT_MAX, type Zikr } from "@/lib/types";
import { Feuille } from "./feuille";
import { Natte } from "./natte";
import { Partage } from "./partage";

const RYTHME = 3_000;
// Après 20 tours sans changement, on ralentit pour ménager le quota gratuit de Firebase.
const RYTHME_CALME = 10_000;

function ecouter(rappel: () => void) {
  addEventListener("wird", rappel);
  addEventListener("storage", rappel);
  return () => {
    removeEventListener("wird", rappel);
    removeEventListener("storage", rappel);
  };
}

export function Compteur({ zikr, nouveau }: { zikr: Zikr; nouveau: boolean }) {
  const { id, nom, objectif } = zikr;
  const memoire = useSyncExternalStore(ecouter, () => brut(id), () => null);
  const local = useMemo(() => decoder(memoire), [memoire]);
  const [coupe, setCoupe] = useState(false);
  const [feuille, setFeuille] = useState<"partage" | "nombre" | null>(nouveau ? "partage" : null);
  const [taps, setTaps] = useState(0);
  const champ = useRef<HTMLInputElement>(null);

  const attente = local.part - local.envoye;
  const total = Math.max(0, (local.total ?? zikr.total) + attente);
  const but = cible(total, objectif);
  const atteint = objectif !== null && total >= objectif;

  useEffect(() => {
    noterRecent({ id, nom });
    if (nouveau) history.replaceState(null, "", `/z/${id}`);
  }, [id, nom, nouveau]);

  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout>;
    let actif = true;
    let calmes = 0;
    async function tour() {
      clearTimeout(minuteur);
      const avant = lire(id).total;
      try {
        await synchroniser(id);
        calmes = lire(id).total === avant ? calmes + 1 : 0;
        if (actif) setCoupe(false);
      } catch {
        // Rien n'est perdu : la part reste sur le téléphone, on réessaie au tour suivant.
        if (actif) setCoupe(true);
      }
      clearTimeout(minuteur);
      if (actif && !document.hidden) minuteur = setTimeout(tour, calmes < 20 ? RYTHME : RYTHME_CALME);
    }
    function visibilite() {
      if (!document.hidden) return void tour();
      clearTimeout(minuteur);
      synchroniser(id, true).catch(() => undefined); // renvoyé au retour sur la page
    }
    tour();
    document.addEventListener("visibilitychange", visibilite);
    addEventListener("online", tour);
    return () => {
      actif = false;
      clearTimeout(minuteur);
      document.removeEventListener("visibilitychange", visibilite);
      removeEventListener("online", tour);
    };
  }, [id]);

  const compter = useCallback(() => {
    taper(id);
    setTaps((t) => t + 1);
    navigator.vibrate?.(12);
  }, [id]);

  function lot(n: number) {
    ajouterLot(id, n);
    setTaps((t) => t + 1);
    navigator.vibrate?.([12, 40, 12]);
  }

  const chiffres = nombre(total);

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col pb-[env(safe-area-inset-bottom)]">
      <header className="flex items-center justify-between px-5 pt-3">
        <Link href="/" className="grid min-h-12 place-items-center font-titre text-lg font-bold text-brume">
          Wird
        </Link>
        <button type="button" onClick={() => setFeuille("partage")} className="min-h-11 rounded-full bg-safran px-5 font-bold text-nuit">
          Partager
        </button>
      </header>

      <section className="@container px-5 pt-3 pb-4">
        <h1 dir="auto" className="font-titre text-2xl leading-tight font-semibold break-words">{nom}</h1>
        <p
          data-testid="total"
          className="font-titre leading-none font-extrabold whitespace-nowrap tabular-nums"
          style={{ fontSize: `min(6.5rem, ${165 / chiffres.length}cqw)` }}
        >
          {chiffres}
        </p>
        <p className="mt-2 text-brume">
          {atteint ? (
            <strong className="text-safran">
              Objectif de {nombre(objectif)} atteint, alhamdoulillah. Vous pouvez continuer.
            </strong>
          ) : objectif ? (
            <>sur {nombre(objectif)}, encore {nombre(objectif - total)}</>
          ) : (
            <>Prochain palier : {nombre(but)}</>
          )}
        </p>
      </section>

      <button
        type="button"
        aria-label={`Compter 1 pour ${nom}`}
        onPointerDown={(e) => e.button === 0 && compter()}
        onClick={(e) => e.detail === 0 && compter()}
        onContextMenu={(e) => e.preventDefault()}
        className="relative min-h-60 flex-1 touch-manipulation overflow-hidden bg-nuit select-none -outline-offset-4"
      >
        <Natte tisses={brinsTisses(total, but)} pulsation={taps} />
        <span className="absolute inset-x-0 bottom-5 mx-auto w-fit rounded-full bg-nuit px-5 py-2.5 font-semibold">
          {local.part === 0 ? "Touchez la natte pour compter" : `Ma part : ${nombre(local.part)}`}
        </span>
      </button>

      <section className="px-5 pt-4 pb-4" aria-label="Ajouter plusieurs">
        <div className="grid grid-cols-[1fr_1fr_1.6fr] gap-2">
          {[33, 100].map((n) => (
            <button key={n} type="button" onClick={() => lot(n)} className="min-h-14 rounded-2xl bg-voile text-xl font-bold">
              +{n}
            </button>
          ))}
          <button type="button" onClick={() => setFeuille("nombre")} className="min-h-14 rounded-2xl bg-voile font-bold">
            Autre nombre
          </button>
        </div>
        <div className="mt-2 flex min-h-11 items-center justify-between gap-3 text-sm text-brume">
          <p role="status">
            {coupe &&
              (attente > 0
                ? `Connexion perdue. ${nombre(attente)} gardés ici, envoyés au retour.`
                : "Connexion perdue. Vous pouvez continuer à compter.")}
          </p>
          {local.dernierLot && (
            <button type="button" onClick={() => annulerLot(id)} className="min-h-11 shrink-0 font-semibold text-paille underline underline-offset-4">
              Annuler +{nombre(local.dernierLot)}
            </button>
          )}
        </div>
      </section>

      <Feuille titre="Partager ce zikr" ouverte={feuille === "partage"} fermer={() => setFeuille(null)}>
        <Partage zikr={zikr} />
      </Feuille>
      <Feuille titre="Ajouter un nombre" ouverte={feuille === "nombre"} fermer={() => setFeuille(null)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lot(Number(champ.current?.value));
            e.currentTarget.reset();
            setFeuille(null);
          }}
        >
          <label htmlFor="nombre" className="text-brume">
            Combien en avez-vous fait ? {nombre(AJOUT_MAX)} au maximum.
          </label>
          <input
            id="nombre"
            ref={champ}
            type="number"
            inputMode="numeric"
            min={1}
            max={AJOUT_MAX}
            step={1}
            required
            className="mt-3 min-h-14 w-full rounded-2xl bg-indigo px-4 text-2xl font-bold"
          />
          <button type="submit" className="mt-3 min-h-14 w-full rounded-full bg-safran text-lg font-bold text-nuit">
            Ajouter au total
          </button>
        </form>
      </Feuille>
    </main>
  );
}

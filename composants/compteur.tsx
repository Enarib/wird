"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ajouterLot, annulerLot, brut, choisirNom, decoder, lire, nomHabituel, taper } from "@/lib/local";
import { cible, nombre } from "@/lib/nombre";
import { noterRecent } from "@/lib/recents";
import { synchroniser } from "@/lib/synchro";
import { AJOUT_MAX, type Zikr } from "@/lib/types";
import { texteDe } from "@/lib/zikrs";
import { Cercle } from "./cercle";
import { Feuille } from "./feuille";
import { Partage } from "./partage";
import { Participants } from "./participants";
import { Retour } from "./retour";
import { TexteZikr } from "./texte-zikr";
import { VotreNom } from "./votre-nom";

type Panneau = "partage" | "nombre" | "nom" | "qui" | "texte";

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
  const [feuille, setFeuille] = useState<Panneau | null>(nouveau ? "partage" : null);
  const champ = useRef<HTMLInputElement>(null);

  const attente = local.part - local.envoye;
  const total = Math.max(0, (local.total ?? zikr.total) + attente);
  const but = cible(total, objectif);
  const atteint = objectif !== null && total >= objectif;

  useEffect(() => {
    noterRecent({ id, nom, objectif });
    const connu = nomHabituel();
    if (connu && !lire(id).nom) choisirNom(id, connu);
    if (nouveau) history.replaceState(null, "", `/z/${id}`);
  }, [id, nom, objectif, nouveau]);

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
    navigator.vibrate?.(12);
  }, [id]);

  // Un panneau qui se ferme ne doit pas fermer celui qui vient de le remplacer.
  const fermer = (p: Panneau) => () => setFeuille((f) => (f === p ? null : f));
  const texte = texteDe(zikr);
  // Un texte court tient sous le titre, un long s'ouvre en grand.
  const court = texte?.arabe && texte.arabe.length <= 40;

  // Sans nom, tous les boutons qui comptent mènent d'abord à la question du nom.
  const avecNom = (suite: () => void) => () => (local.nom ? suite() : setFeuille("nom"));

  function lot(n: number) {
    ajouterLot(id, n);
    navigator.vibrate?.([12, 40, 12]);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between pt-3">
        <Retour />
        <button type="button" onClick={() => setFeuille("partage")} className="min-h-11 rounded-full bg-vert px-5 font-bold text-blanc">
          Partager
        </button>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-2 text-center">
        <h1 dir="auto" className="max-w-full text-3xl leading-tight font-extrabold text-balance break-words">{nom}</h1>
        {texte && (
          <button
            type="button"
            onClick={() => setFeuille("texte")}
            aria-label={`Lire le texte de ${nom}`}
            className={`min-h-11 max-w-full rounded-full px-5 font-bold ${court ? "" : "bg-menthe"}`}
          >
            {court ? <span lang="ar" dir="rtl" className="font-arabe text-2xl leading-loose font-normal">{texte.arabe}</span> : "Lire le texte"}
          </button>
        )}
        <Cercle
          nom={nom}
          total={total}
          but={but}
          legende={objectif ? `sur ${nombre(objectif)}` : `palier : ${nombre(but)}`}
          compter={compter}
          avant={local.nom ? undefined : () => setFeuille("nom")}
        />
        <div className="flex max-w-full flex-wrap items-center justify-center gap-x-6">
          {local.nom ? (
            <button type="button" onClick={() => setFeuille("nom")} className="min-h-11 max-w-full text-lg font-bold break-words">
              {local.nom} : {nombre(local.part)}
            </button>
          ) : (
            <p className="w-full text-lg font-bold">Touchez le cercle pour compter</p>
          )}
          <button
            type="button"
            onClick={() => setFeuille("qui")}
            className="min-h-11 font-semibold text-vert underline underline-offset-4"
          >
            Voir qui a compté
          </button>
          {atteint && (
            <p className="w-full font-semibold text-vert">Objectif atteint, alhamdoulillah. Vous pouvez continuer.</p>
          )}
        </div>
      </div>

      <section aria-label="Ajouter plusieurs">
        <div className="grid grid-cols-[1fr_1fr_1.6fr] gap-2">
          {[33, 100].map((n) => (
            <button key={n} type="button" onClick={avecNom(() => lot(n))} className="min-h-14 rounded-2xl bg-menthe text-xl font-bold">
              +{n}
            </button>
          ))}
          <button type="button" onClick={avecNom(() => setFeuille("nombre"))} className="min-h-14 rounded-2xl bg-menthe font-bold">
            Autre nombre
          </button>
        </div>
        <div className="mt-2 flex min-h-11 items-center justify-between gap-3 text-sm text-gris">
          <p role="status">
            {coupe &&
              (attente > 0
                ? `Connexion perdue. ${nombre(attente)} gardés ici, envoyés au retour.`
                : "Connexion perdue. Vous pouvez continuer à compter.")}
          </p>
          {local.dernierLot && (
            <button type="button" onClick={() => annulerLot(id)} className="min-h-11 shrink-0 font-semibold text-encre underline underline-offset-4">
              Annuler +{nombre(local.dernierLot)}
            </button>
          )}
        </div>
      </section>

      <Feuille titre="Partager ce zikr" ouverte={feuille === "partage"} fermer={fermer("partage")}>
        <Partage zikr={zikr} />
      </Feuille>
      {texte && (
        <Feuille titre={nom} ouverte={feuille === "texte"} fermer={fermer("texte")}>
          <TexteZikr {...texte} />
          <div className="sticky bottom-0 -mx-6 mt-6 bg-blanc px-6 pt-3 pb-1">
            <button
              type="button"
              onClick={avecNom(compter)}
              className="flex min-h-16 w-full touch-manipulation items-center justify-between gap-4 rounded-full bg-vert px-7 text-lg font-bold text-blanc transition-transform duration-100 select-none active:scale-[0.98] motion-reduce:active:scale-100"
            >
              <span>Compter 1</span>
              <span className="text-2xl font-extrabold tabular-nums">{nombre(total)}</span>
            </button>
          </div>
        </Feuille>
      )}
      <Feuille titre="Votre nom" ouverte={feuille === "nom"} fermer={fermer("nom")}>
        <VotreNom
          key={local.nom}
          actuel={local.nom}
          valider={(n) => {
            choisirNom(id, n);
            setFeuille(null);
          }}
        />
      </Feuille>
      <Feuille titre="Qui a compté" ouverte={feuille === "qui"} fermer={fermer("qui")}>
        {feuille === "qui" && <Participants zikr={id} total={total} moi={local} />}
      </Feuille>
      <Feuille titre="Ajouter un nombre" ouverte={feuille === "nombre"} fermer={fermer("nombre")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lot(Number(champ.current?.value));
            e.currentTarget.reset();
            setFeuille(null);
          }}
        >
          <label htmlFor="nombre" className="text-gris">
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
            className="mt-3 min-h-14 w-full rounded-2xl border border-bord bg-blanc px-4 text-2xl font-bold"
          />
          <button type="submit" className="mt-3 min-h-14 w-full rounded-full bg-vert text-lg font-bold text-blanc">
            Ajouter au total
          </button>
        </form>
      </Feuille>
    </main>
  );
}

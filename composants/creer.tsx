"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { creer as creerZikr } from "@/lib/base";
import { nombre } from "@/lib/nombre";
import { NOM_MAX, OBJECTIF_MAX, TEXTE_MAX } from "@/lib/types";
import type { Modele } from "@/lib/zikrs";
import { Retour } from "./retour";
import { TexteZikr } from "./texte-zikr";

const OBJECTIFS = [1_000, 10_000, 100_000];
const CHAMP =
  "mt-2 w-full rounded-2xl border border-bord bg-blanc px-4 placeholder:font-normal placeholder:text-gris";

/** Sans modèle, la personne écrit son propre zikr. */
export function Creer({ modele }: { modele: Modele | null }) {
  const router = useRouter();
  const [nom, setNom] = useState(modele?.nom ?? "");
  const [arabe, setArabe] = useState("");
  const [francais, setFrancais] = useState("");
  const [objectif, setObjectif] = useState("");
  const [etat, setEtat] = useState<"pret" | "envoi" | "nom" | "objectif" | "reseau">("pret");

  async function creer(e: React.FormEvent) {
    e.preventDefault();
    const but = objectif ? Number(objectif) : null;
    if (!nom.trim()) {
      document.getElementById("nom")?.focus();
      return setEtat("nom");
    }
    if (but !== null && (but < 1 || but > OBJECTIF_MAX)) return setEtat("objectif");
    setEtat("envoi");
    try {
      const texte = modele ?? { arabe: arabe.trim(), francais: francais.trim() };
      const id = await creerZikr({ ...texte, nom: nom.trim(), objectif: but });
      router.replace(`/z/${id}?nouveau`);
    } catch (err) {
      console.error(err);
      setEtat("reseau");
    }
  }

  const erreur = {
    pret: "",
    envoi: "",
    nom: "Donnez un nom à votre zikr.",
    objectif: `L'objectif doit être entre 1 et ${nombre(OBJECTIF_MAX)}.`,
    reseau: "Le zikr n'a pas été créé. Vérifiez votre connexion, puis réessayez.",
  }[etat];

  return (
    <form onSubmit={creer} noValidate className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <header className="px-5 pt-[max(0.75rem,env(safe-area-inset-top))]"><Retour /></header>
      <div className="grid flex-1 grid-cols-1 content-start gap-7 px-5 pt-2 pb-6">
        <h1 className="text-3xl font-extrabold">{modele?.nom ?? "Mon zikr"}</h1>
        {!modele && (
          <>
            <div>
              <label htmlFor="nom" className="text-lg font-bold">Nom du zikr</label>
              <input
                id="nom" dir="auto" value={nom} maxLength={NOM_MAX} autoComplete="off" placeholder="Hasbounallah"
                onChange={(e) => { setNom(e.target.value); setEtat("pret"); }}
                aria-invalid={etat === "nom"} aria-describedby="erreur"
                className={`${CHAMP} min-h-14 text-xl font-semibold`}
              />
            </div>
            <div>
              <label htmlFor="arabe" className="text-lg font-bold">
                Texte en arabe <span className="font-normal text-gris">(facultatif)</span>
              </label>
              <textarea
                id="arabe" lang="ar" dir="rtl" rows={3} value={arabe} maxLength={TEXTE_MAX} placeholder="اكتب هنا"
                onChange={(e) => setArabe(e.target.value)}
                className={`${CHAMP} block resize-none field-sizing-content min-h-28 py-3 font-arabe text-2xl leading-loose`}
              />
            </div>
            <div>
              <label htmlFor="francais" className="text-lg font-bold">
                Texte en français <span className="font-normal text-gris">(facultatif)</span>
              </label>
              <textarea
                id="francais" dir="auto" rows={3} value={francais} maxLength={TEXTE_MAX}
                placeholder="Comment le prononcer, ou ce qu'il veut dire"
                onChange={(e) => setFrancais(e.target.value)}
                className={`${CHAMP} block resize-none field-sizing-content min-h-28 py-3 text-lg`}
              />
            </div>
          </>
        )}
        <div>
          <label htmlFor="objectif" className="text-lg font-bold">
            Objectif du groupe <span className="font-normal text-gris">(facultatif)</span>
          </label>
          <input
            id="objectif" inputMode="numeric" autoComplete="off" placeholder="Sans objectif"
            value={objectif && nombre(Number(objectif))}
            onChange={(e) => { setObjectif(e.target.value.replace(/\D/g, "").slice(0, 10)); setEtat("pret"); }}
            aria-invalid={etat === "objectif"} aria-describedby="erreur"
            className={`${CHAMP} min-h-14 text-xl font-semibold`}
          />
          <div className="mt-3 grid grid-cols-3 gap-2">
            {OBJECTIFS.map((n) => {
              const choisi = objectif === String(n);
              return (
                <button
                  key={n} type="button" aria-pressed={choisi}
                  onClick={() => { setObjectif(choisi ? "" : String(n)); setEtat("pret"); }}
                  className="min-h-12 rounded-full bg-menthe font-bold tabular-nums aria-pressed:bg-encre aria-pressed:text-blanc"
                >
                  {nombre(n)}
                </button>
              );
            })}
          </div>
        </div>
        {modele && (
          <section aria-labelledby="texte">
            <h2 id="texte" className="mb-2 text-lg font-bold">Texte</h2>
            <TexteZikr {...modele} />
          </section>
        )}
      </div>
      <div className="sticky bottom-0 bg-blanc px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p id="erreur" role="alert" className="text-alerte not-empty:mb-3">{erreur}</p>
        <button disabled={etat === "envoi"} className="min-h-16 w-full rounded-full bg-vert px-6 text-xl font-bold text-blanc">
          {etat === "envoi" ? "Création…" : "Créer et partager le lien"}
        </button>
      </div>
    </form>
  );
}

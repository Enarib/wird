"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { creer as creerZikr } from "@/lib/base";
import { nombre } from "@/lib/nombre";
import { NOM_MAX, OBJECTIF_MAX } from "@/lib/types";

const EXEMPLES = ["Astaghfirullah", "La ilaha illa Allah", "Salatoul Fatiha", "Alhamdoulillah"];

export function Creer() {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [objectif, setObjectif] = useState("");
  const [etat, setEtat] = useState<"pret" | "envoi" | "nom" | "objectif" | "reseau">("pret");

  async function creer(e: React.FormEvent) {
    e.preventDefault();
    const but = objectif ? Number(objectif) : null;
    if (!nom.trim()) return setEtat("nom");
    if (but !== null && (but < 1 || but > OBJECTIF_MAX)) return setEtat("objectif");
    setEtat("envoi");
    try {
      router.push(`/z/${await creerZikr(nom.trim(), but)}?nouveau`);
    } catch (err) {
      console.error(err);
      setEtat("reseau");
    }
  }

  const champ = "mt-2 min-h-14 w-full rounded-2xl border border-bord bg-blanc px-4 text-xl font-semibold placeholder:font-normal placeholder:text-gris";

  return (
    <form onSubmit={creer} noValidate className="grid gap-6">
      <div>
        <label htmlFor="nom" className="text-lg font-bold">Quel zikr ?</label>
        <input
          id="nom" dir="auto" value={nom} maxLength={NOM_MAX} autoComplete="off"
          onChange={(e) => { setNom(e.target.value); setEtat("pret"); }}
          aria-invalid={etat === "nom"} aria-describedby="erreur" className={champ}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {EXEMPLES.map((x) => (
            <button
              key={x} type="button" aria-pressed={nom === x}
              onClick={() => { setNom(x); setEtat("pret"); }}
              className="min-h-11 rounded-full bg-menthe px-4 font-semibold aria-pressed:bg-vert aria-pressed:text-blanc"
            >
              {x}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="objectif" className="text-lg font-bold">
          Objectif à atteindre ensemble <span className="font-normal text-gris">(facultatif)</span>
        </label>
        <input
          id="objectif" inputMode="numeric" autoComplete="off" placeholder="100 000"
          value={objectif && nombre(Number(objectif))}
          onChange={(e) => { setObjectif(e.target.value.replace(/\D/g, "").slice(0, 10)); setEtat("pret"); }}
          aria-invalid={etat === "objectif"} aria-describedby="erreur" className={champ}
        />
      </div>
      <div>
        <p id="erreur" role="alert" className="text-alerte not-empty:mb-3">
          {etat === "nom" && "Écrivez le nom du zikr, ou choisissez-en un dans la liste."}
          {etat === "objectif" && `L'objectif doit être entre 1 et ${nombre(OBJECTIF_MAX)}.`}
          {etat === "reseau" && "Le zikr n'a pas été créé. Vérifiez votre connexion, puis réessayez."}
        </p>
        <button disabled={etat === "envoi"} className="min-h-16 w-full rounded-full bg-vert px-6 text-xl font-bold text-blanc">
          {etat === "envoi" ? "Création…" : "Créer et partager le lien"}
        </button>
      </div>
    </form>
  );
}

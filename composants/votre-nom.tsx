"use client";
import { useState } from "react";
import { NOM_PERSONNE_MAX } from "@/lib/types";

export function VotreNom({ actuel, valider }: { actuel: string; valider: (nom: string) => void }) {
  const [nom, setNom] = useState(actuel);
  const [vide, setVide] = useState(false);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const propre = nom.trim().replace(/\s+/g, " ");
        if (propre) valider(propre);
        else setVide(true);
      }}
    >
      <label htmlFor="votre-nom" className="text-gris">
        Pour que le groupe sache qui a compté. Visible par toute personne qui a le lien.
      </label>
      <input
        id="votre-nom"
        dir="auto"
        autoComplete="name"
        placeholder="Awa Diop"
        value={nom}
        maxLength={NOM_PERSONNE_MAX}
        onChange={(e) => {
          setNom(e.target.value);
          setVide(false);
        }}
        aria-invalid={vide}
        aria-describedby="erreur-nom"
        className="mt-3 min-h-14 w-full rounded-2xl border border-bord bg-blanc px-4 text-xl font-semibold placeholder:font-normal placeholder:text-gris"
      />
      <p id="erreur-nom" role="alert" className="text-alerte not-empty:mt-2">
        {vide && "Écrivez votre nom ou un surnom."}
      </p>
      <button type="submit" className="mt-3 min-h-14 w-full rounded-full bg-vert text-lg font-bold text-blanc">
        {actuel ? "Enregistrer" : "Commencer à compter"}
      </button>
    </form>
  );
}

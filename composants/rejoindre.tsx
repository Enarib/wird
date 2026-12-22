"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Feuille } from "./feuille";

/** Dans l'app installée il n'y a pas de barre d'adresse : on colle le lien reçu ici. */
export function Rejoindre() {
  const router = useRouter();
  const [ouverte, setOuverte] = useState(false);
  const [lien, setLien] = useState("");
  const [erreur, setErreur] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOuverte(true)} className="mt-2 min-h-14 w-full rounded-full bg-menthe px-6 text-lg font-bold">
        J&apos;ai reçu un lien
      </button>
      <Feuille titre="Rejoindre un zikr" ouverte={ouverte} fermer={() => setOuverte(false)}>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const id = lien.match(/\/z\/([0-9a-f]{12})\b/)?.[1];
            if (id) router.push(`/z/${id}`);
            else setErreur(true);
          }}
        >
          <label htmlFor="lien" className="text-gris">Collez le lien, ou tout le message reçu sur WhatsApp.</label>
          <textarea
            id="lien" rows={3} value={lien} autoComplete="off"
            onChange={(e) => { setLien(e.target.value); setErreur(false); }}
            aria-invalid={erreur} aria-describedby="erreur-lien"
            className="mt-3 block w-full resize-none rounded-2xl border border-bord bg-blanc px-4 py-3 text-lg"
          />
          <p id="erreur-lien" role="alert" className="text-alerte not-empty:mt-2">
            {erreur && "Aucun lien Wird trouvé. Copiez le message en entier, puis collez-le ici."}
          </p>
          <button type="submit" className="mt-3 min-h-14 w-full rounded-full bg-vert text-lg font-bold text-blanc">Rejoindre</button>
        </form>
      </Feuille>
    </>
  );
}

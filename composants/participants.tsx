"use client";
import { useEffect, useState } from "react";
import { lireParticipants, type Participant } from "@/lib/base";
import type { Local } from "@/lib/local";
import { nombre } from "@/lib/nombre";

type Props = { zikr: string; total: number; moi: Local };

/** Relue à l'ouverture, puis seulement quand le total bouge. */
export function Participants({ zikr, total, moi }: Props) {
  const [tous, setTous] = useState<Participant[] | null>(null);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    let actif = true;
    lireParticipants(zikr).then(
      (p) => {
        if (!actif) return;
        setTous(p);
        setEchec(false);
      },
      () => actif && setEchec(true),
    );
    return () => {
      actif = false;
    };
  }, [zikr, total, moi.envoye]);

  if (!tous) {
    return <p role="status" className="text-gris">{echec ? "Liste indisponible. Vérifiez votre connexion." : "Chargement…"}</p>;
  }

  // Ordre alphabétique : ce n'est pas un classement.
  const autres = tous
    .filter((p) => p.n > 0 && p.pub !== moi.pub)
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  const lignes = [
    ...(moi.part > 0 ? [{ pub: "moi", nom: `${moi.nom} (vous)`, n: moi.part }] : []),
    ...autres,
  ];
  const sansNom = total - lignes.reduce((s, p) => s + p.n, 0);
  if (sansNom > 0 && moi.part === moi.envoye) lignes.push({ pub: "sans-nom", nom: "Sans nom", n: sansNom });

  if (!lignes.length) return <p className="text-gris">Personne n&apos;a encore compté. Commencez !</p>;
  return (
    <ul className="divide-y divide-menthe">
      {lignes.map((p) => (
        <li key={p.pub} className="flex min-h-13 items-center justify-between gap-4 text-lg">
          <span dir="auto" className="min-w-0 break-words">{p.nom}</span>
          <strong className="tabular-nums">{nombre(p.n)}</strong>
        </li>
      ))}
    </ul>
  );
}

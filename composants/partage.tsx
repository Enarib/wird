"use client";
import { useState, useSyncExternalStore } from "react";
import { nombre } from "@/lib/natte";
import type { Zikr } from "@/lib/types";

const fixe = () => () => {};

export function Partage({ zikr }: { zikr: Zikr }) {
  const [copie, setCopie] = useState<"non" | "oui" | "echec">("non");
  const origine = useSyncExternalStore(fixe, () => location.origin, () => "");
  const lien = `${origine}/z/${zikr.id}`;
  const but = zikr.objectif ? ` Objectif : ${nombre(zikr.objectif)}.` : "";
  const message = `On fait ce zikr ensemble : ${zikr.nom}.${but} Ouvre le lien et compte avec nous : ${lien}`;

  async function copier() {
    try {
      await navigator.clipboard.writeText(lien);
      setCopie("oui");
    } catch {
      setCopie("echec");
    }
  }

  return (
    <div className="grid gap-3">
      <p className="mb-2 text-brume">Toute personne qui a ce lien peut compter avec vous.</p>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noreferrer"
        className="grid min-h-14 place-items-center rounded-full bg-safran px-6 text-lg font-bold text-nuit"
      >
        Envoyer sur WhatsApp
      </a>
      <button type="button" onClick={copier} className="min-h-14 rounded-full bg-voile px-6 text-lg font-bold">
        {copie === "oui" ? "Lien copié" : "Copier le lien"}
      </button>
      <p role="status" className="text-center text-sm break-all text-brume select-all">
        {copie === "echec" && "Copie impossible. Sélectionnez le lien : "}
        {lien}
      </p>
    </div>
  );
}

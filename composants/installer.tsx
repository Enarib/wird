"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Feuille } from "./feuille";

type InviteInstallation = Event & { prompt: () => Promise<unknown> };

const fixe = () => () => {};
const iphoneSansApp = () =>
  /iPhone|iPad/.test(navigator.userAgent) && !matchMedia("(display-mode: standalone)").matches;

/** Android propose l'installation lui-même. Sur iPhone, il faut montrer le chemin. */
export function Installer() {
  const iphone = useSyncExternalStore(fixe, iphoneSansApp, () => false);
  const [invite, setInvite] = useState<InviteInstallation | null>(null);
  const [aide, setAide] = useState(false);

  useEffect(() => {
    const garder = (e: Event) => {
      e.preventDefault();
      setInvite(e as InviteInstallation);
    };
    const oublier = () => setInvite(null);
    addEventListener("beforeinstallprompt", garder);
    addEventListener("appinstalled", oublier);
    return () => {
      removeEventListener("beforeinstallprompt", garder);
      removeEventListener("appinstalled", oublier);
    };
  }, []);

  if (!invite && !iphone) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (!invite) return setAide(true);
          void invite.prompt();
          setInvite(null); // l'invitation ne sert qu'une fois
        }}
        className="min-h-11 rounded-full border border-blanc px-5 font-bold"
      >
        Installer
      </button>
      <Feuille titre="Installer Wird" ouverte={aide} fermer={() => setAide(false)}>
        <ol className="grid list-decimal gap-3 pl-5 text-lg">
          <li>Dans Safari, touchez le bouton Partager.</li>
          <li>Choisissez « Sur l&apos;écran d&apos;accueil ».</li>
          <li>Touchez « Ajouter ».</li>
        </ol>
      </Feuille>
    </>
  );
}

"use client";
import { useEffect, useId, useRef } from "react";

type Props = { titre: string; ouverte: boolean; fermer: () => void; children: React.ReactNode };

/** Panneau qui monte du bas de l'écran. */
export function Feuille({ titre, ouverte, fermer, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    if (ouverte) ref.current?.showModal();
    else ref.current?.close();
  }, [ouverte]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={fermer}
      onClick={(e) => e.target === e.currentTarget && fermer()}
      className="mx-auto mt-auto max-h-[90dvh] overscroll-contain overflow-y-auto mb-0 w-full max-w-lg rounded-t-3xl bg-blanc text-encre sm:mb-auto sm:rounded-3xl"
    >
      <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id={id} className="text-2xl font-bold">{titre}</h2>
          <button type="button" onClick={fermer} className="-mr-3 min-h-12 px-3 font-semibold text-gris">
            Fermer
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

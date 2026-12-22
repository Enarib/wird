"use client";

export default function Erreur() {
  return (
    <main className="mx-auto max-w-lg px-5 pt-20">
      <h1 className="font-titre text-4xl font-extrabold">Le compteur ne répond pas</h1>
      <p className="mt-4 mb-8 text-lg text-brume">
        Ce que vous avez déjà compté est gardé sur ce téléphone. Vérifiez votre connexion, puis réessayez.
      </p>
      <button type="button" onClick={() => location.reload()} className="min-h-14 rounded-full bg-safran px-7 text-lg font-bold text-nuit">
        Réessayer
      </button>
    </main>
  );
}

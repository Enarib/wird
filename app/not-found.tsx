import Link from "next/link";

export default function Introuvable() {
  return (
    <main className="mx-auto max-w-lg px-5 pt-20">
      <h1 className="font-titre text-4xl font-extrabold">Ce zikr est introuvable</h1>
      <p className="mt-4 mb-8 text-lg text-brume">
        Le lien est peut-être incomplet. Demandez à la personne de vous le renvoyer.
      </p>
      <Link href="/" className="inline-grid min-h-14 place-items-center rounded-full bg-safran px-7 text-lg font-bold text-nuit">
        Créer un zikr
      </Link>
    </main>
  );
}

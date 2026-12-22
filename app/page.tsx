import { Creer } from "@/composants/creer";
import { Natte } from "@/composants/natte";
import { Recents } from "@/composants/recents";
import { BRINS } from "@/lib/natte";

export default function Accueil() {
  return (
    <main className="mx-auto max-w-lg pb-12">
      <div className="relative h-36 overflow-hidden bg-nuit">
        <Natte tisses={Math.round(BRINS * 0.7)} />
      </div>
      <div className="px-5 pt-7">
        <h1 className="font-titre text-5xl leading-[0.95] font-extrabold text-balance">Le zikr à plusieurs</h1>
        <p className="mt-4 mb-9 text-lg text-brume">
          Créez un zikr, envoyez le lien, et chacun ajoute sa part au même compteur. Sans compte.
        </p>
        <Creer />
        <Recents />
      </div>
    </main>
  );
}

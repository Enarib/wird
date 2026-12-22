import { Creer } from "@/composants/creer";
import { Recents } from "@/composants/recents";

export default function Accueil() {
  return (
    <main className="mx-auto max-w-lg px-5 pt-10 pb-12">
      <h1 className="text-4xl leading-tight font-extrabold text-balance">Le zikr à plusieurs</h1>
      <p className="mt-3 mb-9 text-lg text-gris">
        Créez un zikr, envoyez le lien, et chacun ajoute sa part au même compteur. Sans compte.
      </p>
      <Creer />
      <Recents />
    </main>
  );
}

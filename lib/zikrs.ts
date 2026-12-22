export type Texte = { arabe: string | null; phonetique: string | null; francais: string | null };
export type Modele = Texte & { cle: string; nom: string };

// Salatul Fatihi : texte comparé à tidjaniya.com, Wikipédia et salawat.com (22/12/2026).
// Ne modifier un texte qu'après l'avoir vérifié dans une source.
export const MODELES: Modele[] = [
  {
    cle: "salatul-fatihi",
    nom: "Salatul Fatihi",
    arabe:
      "اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ الْفَاتِحِ لِمَا أُغْلِقَ وَالْخَاتِمِ لِمَا سَبَقَ نَاصِرِ الْحَقِّ بِالْحَقِّ وَالْهَادِي إِلَى صِرَاطِكَ الْمُسْتَقِيمِ وَعَلَى آلِهِ حَقَّ قَدْرِهِ وَمِقْدَارِهِ الْعَظِيمِ",
    phonetique:
      "Allahoumma salli ‘ala sayyidina Mouhammadinil fatihi lima oughliqa, wal khatimi lima sabaqa, nasiril haqqi bil haqqi, wal hadi ila siratikal moustaqimi, wa ‘ala alihi haqqa qadrihi wa miqdarihil ‘azim.",
    francais:
      "Ô Allah, prie sur notre maître Mouhammad, celui qui a ouvert ce qui était fermé et scellé ce qui a précédé, le défenseur de la vérité par la vérité, le guide vers Ton droit chemin, ainsi que sur sa famille, à la hauteur de sa valeur et de son rang immense.",
  },
  {
    cle: "astaghfirullah",
    nom: "Astaghfirullah",
    arabe: "أَسْتَغْفِرُ اللَّهَ",
    phonetique: "Astaghfiroullah",
    francais: "Je demande pardon à Allah.",
  },
  {
    cle: "la-ilaha-illa-allah",
    nom: "La ilaha illa Allah",
    arabe: "لَا إِلَهَ إِلَّا اللَّهُ",
    phonetique: "La ilaha illa-llah",
    francais: "Il n'y a de divinité qu'Allah.",
  },
  {
    cle: "alhamdoulillah",
    nom: "Alhamdoulillah",
    arabe: "الْحَمْدُ لِلَّهِ",
    phonetique: "Al hamdou lillah",
    francais: "Louange à Allah.",
  },
];

/** Les premiers mots, sans jamais couper un mot sacré en deux. */
export function debut(arabe: string): string {
  const mots = arabe.split(" ");
  return mots.length > 6 ? `${mots.slice(0, 5).join(" ")}…` : arabe;
}

/** Texte du zikr, ou celui du modèle du même nom pour les zikr créés avant les textes. */
export function texteDe(z: Texte & { nom: string }): Texte | null {
  if (z.arabe || z.phonetique || z.francais) return z;
  return MODELES.find((m) => m.nom === z.nom) ?? null;
}

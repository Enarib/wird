---
name: Wird
colors:
  blanc: "#ffffff"    # fond, texte sur vert
  pale: "#f0f8f3"     # intérieur du cercle
  menthe: "#d3ebdd"   # anneau vide, boutons secondaires
  vert: "#0b7a4b"     # action principale, anneau rempli
  encre: "#0c2e20"    # texte
  gris: "#4a6357"     # texte secondaire
  bord: "#6f9a85"     # contour des champs
  alerte: "#b3261e"   # texte d'erreur
typography:
  family: { texte: "Manrope", arabe: "Amiri" }
---

## Concept
Blanc, vert, un cercle. On touche le cercle, ça compte.

## Signature
Le cercle est à la fois le bouton et la progression : total commun au centre, anneau qui se remplit jusqu'à l'objectif. Sans objectif, il vise le prochain palier (100, 1 000, 10 000…).

## Écrans
- Accueil : en-tête vert avec le zikr à reprendre, puis les zikr prêts, puis « Écrire mon propre zikr ».
- Nouveau zikr : l'action principale reste collée en bas, sous le pouce.
- Lecture : le texte en grand, avec « Compter 1 » toujours visible.

## Règles
- Arabe : Amiri, de droite à gauche, sans graisse simulée, jamais coupé au milieu d'un mot.
- Vert plein : une seule action principale par écran ou panneau. Texte blanc dessus.
- Le total est toujours le plus grand élément de l'écran.
- Zones à toucher de 44 px minimum.
- Animations : le cercle s'enfonce au tap (100 ms), l'anneau avance (300 ms). Coupées si Reduce Motion.
- Libellés qui disent l'action : « Créer et partager le lien », « Annuler +33 ».

## Interdits
- Emoji, icônes décoratives, motifs, dégradés, ombres, cartes dans des cartes.
- Une autre couleur que le vert, sauf le rouge des erreurs.
- Classement des participants : ce n'est pas une compétition. La liste est alphabétique, soi-même en premier.

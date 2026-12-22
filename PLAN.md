# PLAN

## Fait
- [x] Base : Firebase Realtime Database, règles testées sur l'émulateur officiel
- [x] Créer, partager, compter, lots, annuler le dernier lot, ma part, hors réseau
- [x] Nom demandé avant de compter, liste de qui a compté
- [x] App installable (PWA), qui s'ouvre sans réseau
- [x] Texte du zikr : prédéfini, ou écrit en arabe et en français
- [x] Aperçu WhatsApp, zikr récents sur le téléphone
- [x] Tests : règles et logique, parcours à 2 téléphones

## Mise en ligne
- [x] Firebase : projet `wird-collectif` (plan Spark), base en us-central1
- [x] Règles déployées et testées sur la vraie base (`firebase deploy --only database`)
- [ ] Vercel : importer le dépôt, renseigner les variables de `.env.example`
- [ ] Vérifier sur 2 vrais téléphones (Android et iPhone)

## Limites connues
- Sans compte, toute personne qui a le lien peut ajouter un faux nombre (10 000 maximum par envoi).
- Les noms sont libres : rien n'empêche 2 personnes de prendre le même, ni un nom déplacé.
- Changer de téléphone ou effacer les données du navigateur crée un nouveau participant.
- iPhone : l'app installée et Safari ont des mémoires séparées, donc 2 participants si on compte dans les deux.
- Pas de limite sur le nombre de zikr créés.
- Plan gratuit : 360 Mo téléchargés par jour, 1 Go stocké.
- iPhone : pas de vibration dans le navigateur.

## Plus tard, si besoin
- Wird répété (chaque jour ou semaine)

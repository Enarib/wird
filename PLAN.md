# PLAN

## Fait
- [x] Base : Firebase Realtime Database, règles testées sur l'émulateur officiel
- [x] Créer, partager, compter, lots, annuler le dernier lot, ma part, hors réseau
- [x] Aperçu WhatsApp, zikr récents sur le téléphone
- [x] Tests : règles et logique, parcours à 2 téléphones

## Mise en ligne
- [ ] Firebase : créer le projet (plan Spark), puis Realtime Database en mode verrouillé
- [ ] Règles : `firebase login`, puis `firebase deploy --only database --project <id>`
- [ ] Vercel : importer le dépôt, renseigner les variables de `.env.example`
- [ ] Vérifier sur 2 vrais téléphones (Android et iPhone)

## Limites connues
- Sans compte, toute personne qui a le lien peut ajouter un faux nombre (10 000 maximum par envoi).
- Pas de limite sur le nombre de zikr créés.
- Plan gratuit : 360 Mo téléchargés par jour, 1 Go stocké.
- iPhone : pas de vibration dans le navigateur.

## Plus tard, si besoin
- Wird répété (chaque jour ou semaine)

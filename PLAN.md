# PLAN

## Fait
- [x] Base : 2 tables fermées, 4 fonctions SQL, testées sur un vrai Postgres
- [x] Créer, partager, compter, lots, annuler le dernier lot, ma part, hors réseau
- [x] Aperçu WhatsApp, zikr récents sur le téléphone
- [x] Tests : unitaires, SQL, parcours à 2 téléphones

## Mise en ligne
- [ ] Supabase : créer le projet, puis `supabase login`, `supabase link --project-ref <ref>`, `supabase db push`
- [ ] Vercel : importer le dépôt, renseigner les variables de `.env.example`
- [ ] Vérifier sur 2 vrais téléphones (Android et iPhone)

## Limites connues
- Sans compte, toute personne qui a le lien peut ajouter un faux nombre (10 000 maximum par ajout).
- Pas de limite sur le nombre de zikr créés.
- iPhone : pas de vibration dans le navigateur.

## Plus tard, si besoin
- Wird répété (chaque jour ou semaine)

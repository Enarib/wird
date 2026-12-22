@AGENTS.md

# Wird

Compteur de zikr collectif sans compte : on crée, on partage le lien, tout le monde alimente un seul total. Next.js + Firebase Realtime Database.

## Où trouver quoi
- Avancement et mise en ligne : `PLAN.md`
- Design : `DESIGN.md` (tokens dans `app/globals.css`)
- Structure de la base et règles d'accès : `database.rules.json`

## Commandes
- `pnpm demo` : app + émulateur Firebase local (Java requis, vide à chaque redémarrage)
- `pnpm dev` : app seule, avec la vraie base de `.env.local`
- `pnpm typecheck` · `pnpm lint` · `pnpm test` (règles et logique, sur l'émulateur) · `pnpm e2e` (build de production, Chrome installé, port 3210)
- `pnpm test` et `pnpm e2e` utilisent le même port 9000 : l'un après l'autre.

## Règles
- Rester simple : 2 écrans, pas de compte, pas d'historique.
- Rester sur le plan gratuit Spark : ni Cloud Functions, ni Firestore (50 000 lectures/jour).
- Pas de SDK Firebase : l'API REST suffit (`lib/base.ts`) et ne compte pas dans les 100 connexions simultanées. Le client synchronise toutes les 3 s, puis 10 s quand rien ne bouge.
- Un tap va d'abord dans `localStorage` (`lib/local.ts`), puis `lib/synchro.ts` envoie la part du téléphone.
- `parts/<zikr>/<tel>`, `zikrs/<zikr>/total` et `marques/<zikr>` s'écrivent toujours ensemble : les règles refusent un total qui ne bouge pas comme la part. Un envoi répété est donc refusé, pas recompté.
- Toute modification de `database.rules.json` : ajouter le cas dans `tests/base.test.ts`, puis `firebase deploy --only database`.
- TypeScript strict, jamais `any`. Textes en français, vouvoiement.
